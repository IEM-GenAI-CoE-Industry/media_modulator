# Media Modulator Platform

A full-stack application with FastAPI backend and React frontend for content generation and modulation.

## Project Structure

```
media_modulator/
├── media_modulator_backend/    # FastAPI backend
│   ├── api_services.py         # API endpoints
│   ├── app.py                  # FastAPI application
│   ├── base_requests.py        # Request/Response models
│   ├── config.py               # Configuration settings
│   ├── test_run.py             # Content generation logic
│   └── requirements.txt        # Python dependencies
└── media_modulator_frontend/   # React + TypeScript frontend
    ├── src/                    # Source files
    ├── public/                 # Static assets
    └── package.json            # Node dependencies
```

## Backend Setup

### Prerequisites
- Python 3.8+

### Installation

1. Navigate to backend directory:
```bash
cd media_modulator_backend
```

2. Create virtual environment:
```bash
python -m venv venv
```

3. Activate virtual environment:
- Windows: `venv\Scripts\activate`
- Unix/MacOS: `source venv/bin/activate`

4. Install dependencies:
```bash
pip install -r requirements.txt
```

### Running the Backend

```bash
python app.py
```

The API will be available at `http://localhost:8001`
- API Documentation: `http://localhost:8001/docs`
- API Base Path: `/MM/content/v1`

## Frontend Setup

### Prerequisites
- Node.js 16+

### Installation

1. Navigate to frontend directory:
```bash
cd media_modulator_frontend
```

2. Install dependencies:
```bash
npm install
```

### Running the Frontend

```bash
npm run dev
```

The application will be available at `http://localhost:5173`

## API Endpoints

### POST /MM/content/v1/generate
Generate content based on user input.

**Request Body:**
```json
{
  "question": "Your input text"
}
```

**Response:**
```json
{
  "status": "success",
  "message": "Content generated successfully",
  "data": "Generated content"
}
```

## Development

- Backend runs on port 8001
- Frontend runs on port 5173
- CORS is configured to allow frontend-backend communication

## License

Private project
