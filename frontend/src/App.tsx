import { useState, useEffect } from 'react'
import axios from 'axios'
import './App.css'

interface MediaFile {
  name: string;
  path: string;
  size: number;
  extension: string;
}

function App() {
  const [status, setStatus] = useState<string>('Loading...');
  const [mediaFiles, setMediaFiles] = useState<MediaFile[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    checkApiStatus();
    loadMediaFiles();
  }, []);

  const checkApiStatus = async () => {
    try {
      const response = await axios.get('/api/media/status');
      setStatus(response.data.status);
    } catch (error) {
      setStatus('API connection failed');
      console.error('Error checking API status:', error);
    }
  };

  const loadMediaFiles = async () => {
    setLoading(true);
    try {
      const response = await axios.get('/api/media/files');
      setMediaFiles(response.data);
    } catch (error) {
      console.error('Error loading media files:', error);
    } finally {
      setLoading(false);
    }
  };

  const convertMedia = async (filePath: string) => {
    try {
      const response = await axios.post('/api/media/convert', {
        filePath,
        targetFormat: 'mp4'
      });
      alert(response.data.message);
    } catch (error) {
      alert('Conversion failed');
      console.error('Error converting media:', error);
    }
  };

  return (
    <>
      <div style={{ padding: '20px' }}>
        <h1>Media Portal</h1>
        <div style={{ marginBottom: '20px', padding: '10px', backgroundColor: '#f0f0f0', borderRadius: '5px' }}>
          <strong>API Status:</strong> {status}
        </div>
        
        <h2>Media Files</h2>
        {loading ? (
          <p>Loading files...</p>
        ) : mediaFiles.length > 0 ? (
          <div style={{ display: 'grid', gap: '10px' }}>
            {mediaFiles.map((file, index) => (
              <div key={index} style={{ 
                padding: '15px', 
                border: '1px solid #ddd', 
                borderRadius: '5px',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center'
              }}>
                <div>
                  <strong>{file.name}</strong>
                  <div style={{ fontSize: '0.9em', color: '#666' }}>
                    {file.extension} • {(file.size / 1024 / 1024).toFixed(2)} MB
                  </div>
                </div>
                <button onClick={() => convertMedia(file.path)}>
                  Convert
                </button>
              </div>
            ))}
          </div>
        ) : (
          <p>No media files found. Add files to the 'media' folder in the backend directory.</p>
        )}
      </div>
    </>
  )
}

export default App
