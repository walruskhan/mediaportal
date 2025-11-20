import { useEffect, useRef, useState } from 'react';

interface VideoPlayerProps {
  path: string;
  autoPlay?: boolean;
  controls?: boolean;
  width?: string;
  height?: string;
}

export default function VideoPlayer({ 
  path, 
  autoPlay = false, 
  controls = true,
  width = '100%',
  height = 'auto'
}: VideoPlayerProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const streamUrl = `/api/media/stream/${path}`;

  useEffect(() => {
    setError(null);
    setLoading(true);
    
    // Reset video when path changes
    if (videoRef.current) {
      videoRef.current.load();
    }
  }, [path]);

  const handleLoadedData = () => {
    setLoading(false);
  };

  const handleError = () => {
    setError('Failed to load video. Please check the file path.');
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
          color: '#666'
        }}>
          Loading video...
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

      <video
        ref={videoRef}
        style={{ width, height, display: loading ? 'none' : 'block' }}
        controls={controls}
        autoPlay={autoPlay}
        onLoadedData={handleLoadedData}
        onError={handleError}
      >
        <source src={streamUrl} type="video/mp4" />
        Your browser does not support the video tag.
      </video>

      <div style={{ 
        marginTop: '10px', 
        fontSize: '0.9em', 
        color: '#666' 
      }}>
        Playing: {path}
      </div>
    </div>
  );
}
