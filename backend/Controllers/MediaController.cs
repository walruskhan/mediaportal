using Microsoft.AspNetCore.Mvc;

namespace MediaPortal.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class MediaController : ControllerBase
{
    private readonly ILogger<MediaController> _logger;
    private readonly IConfiguration _configuration;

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

    [HttpPost("convert")]
    public async Task<IActionResult> ConvertMedia([FromBody] MediaConversionRequest request)
    {
        if (string.IsNullOrEmpty(request.FilePath))
        {
            return BadRequest(new { error = "FilePath is required" });
        }

        try
        {
            _logger.LogInformation("Converting media file: {FilePath}", request.FilePath);

            // TODO: Implement actual media conversion logic
            // This is a placeholder for your media conversion implementation
            await Task.Delay(100); // Simulate processing

            return Ok(new
            {
                success = true,
                message = "Media conversion initiated",
                filePath = request.FilePath,
                format = request.TargetFormat ?? "mp4"
            });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error converting media");
            return StatusCode(500, new { error = "Failed to convert media", details = ex.Message });
        }
    }

    [HttpGet("files")]
    public IActionResult GetMediaFiles()
    {
        try
        {
            var mediaRoot = _configuration["MediaSettings:RootPath"] ?? "media";
            var fullPath = Path.Combine(Directory.GetCurrentDirectory(), mediaRoot);

            if (!Directory.Exists(fullPath))
            {
                Directory.CreateDirectory(fullPath);
            }

            var files = Directory.GetFiles(fullPath, "*.*", SearchOption.AllDirectories)
                .Select(f => new
                {
                    name = Path.GetFileName(f),
                    path = Path.GetRelativePath(fullPath, f),
                    size = new FileInfo(f).Length,
                    extension = Path.GetExtension(f)
                })
                .ToList();

            return Ok(files);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error listing media files");
            return StatusCode(500, new { error = "Failed to list media files" });
        }
    }
}

public record MediaConversionRequest
{
    public string FilePath { get; init; } = string.Empty;
    public string? TargetFormat { get; init; }
}
