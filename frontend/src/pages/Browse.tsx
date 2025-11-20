import { useState, useEffect, useRef } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import axios from 'axios'

interface MediaFile {
  name: string;
  path: string;
  size: number;
  sizeFormatted: string;
  format: string;
  extension: string;
  createdDate: string;
  modifiedDate: string;
  streamUrl: string;
  isCompatible: boolean;
}

interface Directory {
  name: string;
  path: string;
  isDirectory: boolean;
}

interface CachedData {
  files: MediaFile[];
  directories: Directory[];
  currentPath: string;
  timestamp: number;
}

const CACHE_DURATION_MS = 5 * 60 * 1000; // 5 minutes

export default function Browse() {
  const navigate = useNavigate();
  const location = useLocation();
  const [files, setFiles] = useState<MediaFile[]>([]);
  const [directories, setDirectories] = useState<Directory[]>([]);
  const [currentPath, setCurrentPath] = useState<string>('/');
  const [loading, setLoading] = useState(false);
  const cache = useRef<Map<string, CachedData>>(new Map());

  // Get directory from URL path
  const urlPath = location.pathname.replace('/browse', '').replace(/^\//, '');

  useEffect(() => {
    loadFiles(urlPath);
  }, [urlPath]);

  const loadFiles = async (directory: string) => {
    const cacheKey = directory || '/';
    const now = Date.now();
    
    // Check if we have valid cached data
    const cachedData = cache.current.get(cacheKey);
    if (cachedData && (now - cachedData.timestamp) < CACHE_DURATION_MS) {
      setFiles(cachedData.files);
      setDirectories(cachedData.directories);
      setCurrentPath(cachedData.currentPath);
      return;
    }

    setLoading(true);
    try {
      const url = directory 
        ? `/api/media/files?directory=${encodeURIComponent(directory)}`
        : '/api/media/files';
      
      const response = await axios.get(url);
      const files = response.data.files || [];
      const directories = response.data.directories || [];
      const currentPath = response.data.currentPath || '/';
      
      setFiles(files);
      setDirectories(directories);
      setCurrentPath(currentPath);
      
      // Cache the data
      cache.current.set(cacheKey, {
        files,
        directories,
        currentPath,
        timestamp: now
      });
    } catch (error) {
      console.error('Error loading media files:', error);
    } finally {
      setLoading(false);
    }
  };

  const navigateToDirectory = (dirPath: string) => {
    navigate(`/browse/${dirPath}`);
  };

  const navigateUp = () => {
    const parts = urlPath.split('/').filter(p => p);
    parts.pop();
    const newPath = parts.length > 0 ? parts.join('/') : '';
    navigate(newPath ? `/browse/${newPath}` : '/browse');
  };

  const playFile = (file: MediaFile) => {
    navigate('/player', { state: { filePath: file.path, fileName: file.name } });
  };

  return (
    <div style={{ padding: '20px', maxWidth: '1200px', margin: '0 auto' }}>
      <div style={{ marginBottom: '20px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '10px' }}>
          {currentPath !== '/' && (
            <button onClick={navigateUp} style={{ padding: '8px 16px' }}>
              ← Back
            </button>
          )}
          <h2 style={{ margin: 0 }}>
            Current: {currentPath === '/' ? 'Root' : currentPath}
          </h2>
        </div>
      </div>

      {loading ? (
        <p>Loading...</p>
      ) : (
        <>
          {directories.length > 0 && (
            <div style={{ marginBottom: '30px' }}>
              <h3>Folders</h3>
              <div style={{ display: 'grid', gap: '10px' }}>
                {directories.map((dir, index) => (
                  <div
                    key={index}
                    onClick={() => navigateToDirectory(dir.path)}
                    style={{
                      padding: '15px',
                      border: '2px solid #ddd',
                      borderRadius: '5px',
                      cursor: 'pointer',
                      backgroundColor: '#f9f9f9',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '10px'
                    }}
                  >
                    <span style={{ fontSize: '1.5em' }}>📁</span>
                    <strong>{dir.name}</strong>
                  </div>
                ))}
              </div>
            </div>
          )}

          {files.length > 0 ? (
            <div>
              <h3>Files ({files.length})</h3>
              <div style={{ display: 'grid', gap: '10px' }}>
                {files.map((file, index) => (
                  <div
                    key={index}
                    style={{
                      padding: '15px',
                      border: '1px solid #ddd',
                      borderRadius: '5px',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      backgroundColor: 'white'
                    }}
                  >
                    <div style={{ flex: 1 }}>
                      <strong>{file.name}</strong>
                      <div style={{ fontSize: '0.9em', color: '#666', marginTop: '5px' }}>
                        {file.format} • {file.sizeFormatted}
                        {file.isCompatible && <span style={{ marginLeft: '10px', color: 'green' }}>✓ Compatible</span>}
                      </div>
                    </div>
                    <button 
                      onClick={() => playFile(file)}
                      style={{ padding: '8px 16px', cursor: 'pointer' }}
                    >
                      ▶ Play
                    </button>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            !loading && directories.length === 0 && (
              <p>No media files found in this directory.</p>
            )
          )}
        </>
      )}
    </div>
  );
}
