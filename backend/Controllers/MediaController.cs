using Microsoft.AspNetCore.Mvc;
using System.Diagnostics;

namespace MediaPortal.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class MediaController : ControllerBase
{
    private readonly ILogger<MediaController> _logger;
    private readonly IConfiguration _configuration;
    private static readonly HashSet<string> BrowserCompatibleFormats = new(StringComparer.OrdinalIgnoreCase)
    {
        ".mp4", ".webm", ".ogg", ".mp3", ".wav", ".m4a"
    };

    public MediaController(ILogger<MediaController> logger, IConfiguration configuration)
    {
        _logger = logger;
        _configuration = configuration;
    }

    [HttpGet("status")]
    public IActionResult GetStatus()
    {
        return Ok(new { status = "Media API is running", timestamp = DateTime.UtcNow });
    }

    [HttpGet("files")]
    public IActionResult GetFiles([FromQuery] string? directory = null)
    {
        try
        {
            var mediaRoot = _configuration["MediaSettings:RootPath"] ?? "media";
            var mediaRootFullPath = Path.GetFullPath(mediaRoot);
            
            // Determine the target directory
            var targetPath = string.IsNullOrEmpty(directory) 
                ? mediaRootFullPath 
                : Path.GetFullPath(Path.Combine(mediaRootFullPath, directory));

            // Security check: ensure the resolved path is within mediaRoot
            if (!targetPath.StartsWith(mediaRootFullPath, StringComparison.OrdinalIgnoreCase))
            {
                _logger.LogWarning("Attempted path traversal in directory listing: {Directory}", directory);
                return BadRequest(new { error = "Invalid directory path" });
            }

            if (!Directory.Exists(targetPath))
            {
                return NotFound(new { error = "Directory not found", path = directory ?? "" });
            }

            var files = Directory.GetFiles(targetPath)
                .Select(filePath =>
                {
                    var fileInfo = new FileInfo(filePath);
                    var relativePath = Path.GetRelativePath(mediaRootFullPath, filePath);
                    var extension = fileInfo.Extension;
                    
                    return new
                    {
                        name = fileInfo.Name,
                        path = relativePath.Replace('\\', '/'),
                        size = fileInfo.Length,
                        sizeFormatted = FormatFileSize(fileInfo.Length),
                        format = extension.TrimStart('.').ToUpper(),
                        extension = extension,
                        createdDate = fileInfo.CreationTime,
                        modifiedDate = fileInfo.LastWriteTime,
                        streamUrl = $"/api/media/stream/{relativePath.Replace('\\', '/')}",
                        isCompatible = BrowserCompatibleFormats.Contains(extension)
                    };
                })
                .OrderBy(f => f.name)
                .ToList();

            var directories = Directory.GetDirectories(targetPath)
                .Select(dirPath =>
                {
                    var dirInfo = new DirectoryInfo(dirPath);
                    var relativePath = Path.GetRelativePath(mediaRootFullPath, dirPath);
                    
                    return new
                    {
                        name = dirInfo.Name,
                        path = relativePath.Replace('\\', '/'),
                        createdDate = dirInfo.CreationTime,
                        modifiedDate = dirInfo.LastWriteTime,
                        isDirectory = true
                    };
                })
                .OrderBy(d => d.name)
                .ToList();

            return Ok(new
            {
                currentPath = string.IsNullOrEmpty(directory) ? "/" : directory.Replace('\\', '/'),
                directories,
                files,
                totalFiles = files.Count,
                totalDirectories = directories.Count
            });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error listing files in directory: {Directory}", directory);
            return StatusCode(500, new { error = "Failed to list files", details = ex.Message });
        }
    }

    private static string FormatFileSize(long bytes)
    {
        string[] sizes = { "B", "KB", "MB", "GB", "TB" };
        double len = bytes;
        int order = 0;
        while (len >= 1024 && order < sizes.Length - 1)
        {
            order++;
            len = len / 1024;
        }
        return $"{len:0.##} {sizes[order]}";
    }

    [HttpGet("stream/{*filePath}")]
    public async Task<IActionResult> StreamMedia(string filePath)
    {
        try
        {
            var mediaRoot = _configuration["MediaSettings:RootPath"] ?? "media";
            var mediaRootFullPath = Path.GetFullPath(mediaRoot);
            var requestedFullPath = Path.GetFullPath(Path.Combine(mediaRootFullPath, filePath));

            // Security check: ensure the resolved path is within mediaRoot
            if (!requestedFullPath.StartsWith(mediaRootFullPath, StringComparison.OrdinalIgnoreCase))
            {
                _logger.LogWarning("Attempted path traversal attack: {Path}", filePath);
                return BadRequest(new { error = "Invalid file path" });
            }

            if (!System.IO.File.Exists(requestedFullPath))
            {
                return NotFound(new { error = "File not found", path = filePath });
            }

            var extension = Path.GetExtension(requestedFullPath);
            
            // If format is browser-compatible, stream directly
            if (BrowserCompatibleFormats.Contains(extension))
            {
                _logger.LogInformation("Streaming compatible file directly: {Path}", filePath);
                return StreamFileDirectly(requestedFullPath, extension);
            }

            // Otherwise, transcode on-the-fly using FFmpeg
            _logger.LogInformation("Transcoding incompatible file: {Path} ({Extension})", filePath, extension);
            return await StreamWithTranscoding(requestedFullPath);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error streaming media file: {Path}", filePath);
            return StatusCode(500, new { error = "Failed to stream media", details = ex.Message });
        }
    }

    private IActionResult StreamFileDirectly(string filePath, string extension)
    {
        var contentType = extension.ToLower() switch
        {
            ".mp4" => "video/mp4",
            ".webm" => "video/webm",
            ".ogg" => "video/ogg",
            ".mp3" => "audio/mpeg",
            ".wav" => "audio/wav",
            ".m4a" => "audio/mp4",
            _ => "application/octet-stream"
        };

        var fileStream = new FileStream(filePath, FileMode.Open, FileAccess.Read, FileShare.Read);
        return File(fileStream, contentType, enableRangeProcessing: true);
    }

    private async Task<IActionResult> StreamWithTranscoding(string inputPath)
    {
        var ffmpegPath = _configuration["MediaSettings:FFmpegPath"] ?? "ffmpeg";
        
        // FFmpeg arguments for web-compatible MP4 output to stdout
        var arguments = $"-i \"{inputPath}\" " +
                       "-c:v libx264 -preset ultrafast -crf 23 -profile:v baseline -level 3.0 -pix_fmt yuv420p " +
                       "-c:a aac -b:a 128k " +
                       "-movflags +frag_keyframe+empty_moov+default_base_moof " + // Enable streaming from pipe
                       "-f mp4 " +
                       "pipe:1";

        var processStartInfo = new ProcessStartInfo
        {
            FileName = ffmpegPath,
            Arguments = arguments,
            RedirectStandardOutput = true,
            RedirectStandardError = true,
            UseShellExecute = false,
            CreateNoWindow = true
        };

        var process = new Process { StartInfo = processStartInfo };
        
        try
        {
            process.Start();
            
            // Log errors asynchronously
            _ = Task.Run(async () =>
            {
                var error = await process.StandardError.ReadToEndAsync();
                if (!string.IsNullOrEmpty(error))
                {
                    _logger.LogWarning("FFmpeg output: {Error}", error);
                }
            });

            // Stream the output directly to the response
            Response.ContentType = "video/mp4";
            await process.StandardOutput.BaseStream.CopyToAsync(Response.Body, HttpContext.RequestAborted);
            
            await process.WaitForExitAsync();
            
            if (process.ExitCode != 0)
            {
                _logger.LogError("FFmpeg process exited with code {ExitCode}", process.ExitCode);
            }

            return new EmptyResult();
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error during transcoding");
            process.Kill(true);
            throw;
        }
    }
}