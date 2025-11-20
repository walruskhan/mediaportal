import { useLocation, useNavigate } from 'react-router-dom'
import MediaViewer from '../components/MediaViewer'

export default function Player() {
  const location = useLocation();
  const navigate = useNavigate();
  const { filePath, fileName } = location.state || {};

  if (!filePath) {
    return (
      <div style={{ padding: '20px' }}>
        <p>No file selected.</p>
        <button onClick={() => navigate('/browse')}>Go to Browse</button>
      </div>
    );
  }

  return (
    <div style={{ padding: '20px', maxWidth: '1200px', margin: '0 auto' }}>
      <button 
        onClick={() => navigate(-1)}
        style={{ marginBottom: '20px', padding: '8px 16px' }}
      >
        ← Back
      </button>
      
      <h2>{fileName || filePath}</h2>
      
      <MediaViewer 
        path={filePath}
        controls={true}
        autoPlay={true}
        width="100%"
        height="auto"
      />
    </div>
  );
}
