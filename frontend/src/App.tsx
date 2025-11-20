import { Routes, Route, Link } from 'react-router-dom'
import './App.css'
import Home from './pages/Home'
import Browse from './pages/Browse'
import Player from './pages/Player'

function App() {
  return (
    <div style={{ minHeight: '100vh' }}>
      <nav style={{ 
        padding: '15px 20px', 
        backgroundColor: '#333', 
        color: 'white',
        marginBottom: '20px'
      }}>
        <div style={{ display: 'flex', gap: '20px', alignItems: 'center' }}>
          <h1 style={{ margin: 0, fontSize: '1.5em' }}>Media Portal</h1>
          <Link to="/" style={{ color: 'white', textDecoration: 'none' }}>Home</Link>
          <Link to="/browse" style={{ color: 'white', textDecoration: 'none' }}>Browse</Link>
        </div>
      </nav>

      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/browse" element={<Browse />} />
        <Route path="/browse/*" element={<Browse />} />
        <Route path="/player" element={<Player />} />
      </Routes>
    </div>
  )
}

export default App
