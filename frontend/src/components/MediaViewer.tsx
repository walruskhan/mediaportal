import { useEffect, useRef, useState } from 'react';

interface MediaViewerProps {
  path: string;
  autoPlay?: boolean;
  controls?: boolean;
  width?: string;
  height?: string;
}

const IMAGE_EXTENSIONS = ['.jpg', '.jpeg', '.png', '.gif', '.webp', '.bmp', '.svg'];
const VIDEO_EXTENSIONS = ['.mp4', '.webm', '.ogg', '.avi', '.mkv', '.mov', '.wmv', '.flv'];
const AUDIO_EXTENSIONS = ['.mp3', '.wav', '.m4a', '.ogg', '.flac'];

export default function MediaViewer({ 
  path, 
  autoPlay = false, 
  controls = true,
  width = '100%',
  height = 'auto'
}: MediaViewerProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [mediaType, setMediaType] = useState<'image' | 'video' | 'audio' | 'unknown'>('unknown');

  const streamUrl = `/api/media/stream/${path}`;
  const extension = '.' + path.split('.').pop()?.toLowerCase();

  useEffect(() => {
    setError(null);
    setLoading(true);
    
    // Determine media type
    if (IMAGE_EXTENSIONS.includes(extension)) {
      setMediaType('image');
      setLoading(false); // Images load via onLoad event
    } else if (VIDEO_EXTENSIONS.includes(extension)) {
      setMediaType('video');
    } else if (AUDIO_EXTENSIONS.includes(extension)) {
      setMediaType('audio');
    } else {
      setMediaType('unknown');
      setLoading(false);
    }
    
    // Reset video when path changes
    if (videoRef.current) {
      videoRef.current.load();
    }
  }, [path, extension]);

  const handleLoadedData = () => {
    setLoading(false);
  };

  const handleImageLoad = () => {
    setLoading(false);
  };

  const handleError = () => {
    setError('Failed to load media. Please check the file path.');
    setLoading(false);
  };

  return (
    <div style={{ width, position: 'relative' }}>
      {loading && (
        <div style={{
          position: 'absolute',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          color: '#666',
          zIndex: 10
        }}>
          Loading media...
        </div>
      )}
      
      {error && (
        <div style={{
          padding: '20px',
          backgroundColor: '#fee',
          color: '#c00',
          borderRadius: '5px',
          marginBottom: '10px'
        }}>
          {error}
        </div>
      )}

      {mediaType === 'image' && (
        <img
          src={streamUrl}
          alt={path}
          style={{ 
            width, 
            height, 
            objectFit: 'contain',
            display: error ? 'none' : 'block'
          }}
          onLoad={handleImageLoad}
          onError={handleError}
        />
      )}

      {(mediaType === 'video' || mediaType === 'audio') && (
        <video
          ref={videoRef}
          style={{ width, height, display: loading || error ? 'none' : 'block' }}
          controls={controls}
          autoPlay={autoPlay}
          onLoadedData={handleLoadedData}
          onError={handleError}
        >
          <source src={streamUrl} type={mediaType === 'audio' ? 'audio/mpeg' : 'video/mp4'} />
          Your browser does not support the {mediaType} tag.
        </video>
      )}

      {mediaType === 'unknown' && !error && (
        <div style={{
          padding: '20px',
          backgroundColor: '#fff3cd',
          color: '#856404',
          borderRadius: '5px'
        }}>
          Unsupported media type: {extension}
        </div>
      )}

      <div style={{ 
        marginTop: '10px', 
        fontSize: '0.9em', 
        color: '#666' 
      }}>
        {mediaType === 'image' ? 'Viewing' : 'Playing'}: {path}
      </div>
    </div>
  );
}
