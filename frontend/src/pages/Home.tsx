import { useState, useEffect } from 'react'
import axios from 'axios'

export default function Home() {
  const [status, setStatus] = useState<string>('Loading...');

  useEffect(() => {
    checkApiStatus();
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

  return (
    <div style={{ padding: '20px' }}>
      <h1>Welcome to Media Portal</h1>
      <div style={{ 
        marginBottom: '20px', 
        padding: '15px', 
        backgroundColor: '#f0f0f0', 
        borderRadius: '5px' 
      }}>
        <strong>API Status:</strong> {status}
      </div>
      
      <p>Use the navigation above to browse your media library.</p>
    </div>
  );
}
