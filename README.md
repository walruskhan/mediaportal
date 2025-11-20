# Media Portal

A full-stack media management application with ASP.NET Core backend and React frontend.

## Project Structure

```
media-portal/
├── backend/              # ASP.NET Core Web API
│   ├── Controllers/      # API controllers
│   ├── Properties/       # Launch settings
│   ├── wwwroot/         # Static files (built React app)
│   └── media/           # Media files directory
├── frontend/            # React + TypeScript + Vite
│   ├── src/            # React source code
│   └── public/         # Public assets
├── start-dev.ps1       # Start development servers
├── start-production.ps1 # Build and run production
└── build-frontend.ps1   # Build frontend only
```

## Features

- **ASP.NET Core Backend**:
  - RESTful API for media management
  - Serves static files from a known root directory
  - Media conversion endpoints (extensible)
  - CORS configuration for development

- **React Frontend**:
  - TypeScript for type safety
  - Vite for fast development and builds
  - Axios for API communication
  - Proxy configuration for seamless API calls

## Prerequisites

- [.NET 9.0 SDK](https://dotnet.microsoft.com/download)
- [Node.js](https://nodejs.org/) (v18 or later)
- PowerShell (Windows)

## Getting Started

### Development Mode

Run both frontend and backend development servers:

```powershell
.\start-dev.ps1
```

- Frontend: http://localhost:5173 (with hot reload)
- Backend API: http://localhost:5000

### Production Mode

Build the frontend and run the backend:

```powershell
.\start-production.ps1
```

The backend will serve the built React app from http://localhost:5000

### Build Frontend Only

```powershell
.\build-frontend.ps1
```

This builds the React app into `backend/wwwroot/`

## API Endpoints

### Media API (`/api/media`)

- `GET /api/media/status` - Check API status
- `GET /api/media/files` - List all media files
- `POST /api/media/convert` - Convert media file
  ```json
  {
    "filePath": "path/to/file.avi",
    "targetFormat": "mp4"
  }
  ```

## Configuration

### Backend Settings (`backend/appsettings.json`)

```json
{
  "MediaSettings": {
    "RootPath": "media",
    "AllowedExtensions": [".mp4", ".avi", ".mkv", ...],
    "MaxFileSizeMB": 500
  }
}
```

### Frontend Proxy (`frontend/vite.config.ts`)

The Vite dev server proxies API requests to the backend:
- `/api/*` → `http://localhost:5000/api/*`

## Development Workflow

1. **Start development servers**: `.\start-dev.ps1`
2. **Make changes** to frontend (`frontend/src/`) or backend (`backend/`)
3. **Frontend changes** auto-reload via Vite HMR
4. **Backend changes** require manual restart (or use `dotnet watch`)

## Adding Media Files

Place media files in the `backend/media/` directory. They will be listed automatically via the `/api/media/files` endpoint.

## Next Steps

- Implement actual media conversion logic in `MediaController.cs`
- Add file upload functionality
- Implement progress tracking for conversions
- Add authentication/authorization
- Configure media processing libraries (FFmpeg, etc.)

## Troubleshooting

**Frontend can't connect to API**:
- Ensure backend is running on port 5000
- Check CORS settings in `Program.cs`

**Build errors**:
- Run `dotnet restore` in backend/
- Run `npm install` in frontend/

**Media files not appearing**:
- Verify `backend/media/` directory exists
- Check file permissionsif it is