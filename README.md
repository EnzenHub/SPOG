# SPOG Dashboard - Single Pane of Glass IT Operations

A real-time IT operations monitoring dashboard that provides hierarchical visibility into directorate, department, and application health status with incident tracking.

## Architecture

- **Frontend**: Next.js 14 with React, TypeScript, Tailwind CSS, shadcn/ui
- **Backend**: FastAPI (Python) with async support
- **Database**: MongoDB for flexible document storage
- **Containerization**: Docker Compose for easy deployment

## Features

- ✅ Hierarchical monitoring (Directorate → Department → Application → Incident)
- ✅ Real-time health status indicators (HEALTHY/WARNING/CRITICAL)
- ✅ Automated status calculation based on incident priorities
- ✅ Excel data import for hierarchy and incidents
- ✅ Interactive dashboards with charts and metrics
- ✅ Responsive design matching wireframe specifications
- ✅ Auto-refresh every 60 seconds

## Prerequisites

- Docker and Docker Compose
- Node.js 20+ (for local development)
- Python 3.11+ (for local development)

## Quick Start with Docker

1. **Clone the repository**
   ```bash
   cd "SPOG CURSOR"
   ```

2. **Create environment file**
   ```bash
   cp .env.example .env
   ```

3. **Start all services**
   ```bash
   docker-compose up -d
   ```

4. **Access the application**
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:8000
   - API Documentation: http://localhost:8000/docs

5. **Generate sample data** (optional)
   ```bash
   cd sample_data
   python create_sample_data.py
   ```

## Manual Setup (Without Docker)

### Backend Setup

1. **Navigate to backend directory**
   ```bash
   cd backend
   ```

2. **Create virtual environment**
   ```bash
   python -m venv venv
   venv\Scripts\activate  # Windows
   # source venv/bin/activate  # Linux/Mac
   ```

3. **Install dependencies**
   ```bash
   pip install -r requirements.txt
   ```

4. **Start MongoDB** (if not using Docker)
   ```bash
   # Install MongoDB locally or use MongoDB Atlas
   ```

5. **Run the backend**
   ```bash
   uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
   ```

### Frontend Setup

1. **Navigate to frontend directory**
   ```bash
   cd frontend
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set environment variable**
   ```bash
   # Create .env.local file
   echo NEXT_PUBLIC_API_URL=http://localhost:8000 > .env.local
   ```

4. **Run the frontend**
   ```bash
   npm run dev
   ```

## Data Import

### Upload Hierarchy Mapping

1. Create an Excel file with columns: `Directorate`, `Department`, `Application`, `Icon`, `Contact Center`
2. Navigate to API docs: http://localhost:8000/docs
3. Use the `/api/v1/upload/mapping` endpoint
4. Upload your Excel file

Example format:
```
Directorate         | Department              | Application  | Icon    | Contact Center
Finance             | Accounts Payable        | SAP ECC      | wallet  | Wilson House
Network Operations  | General Enquiry         | PowerBIMS    | network | Field Ops
```

### Upload Incidents

1. Create an Excel file with columns: `Incident ID`, `Application`, `Priority`, `Severity`, `Status`, `Raised Date`, `Description`
2. Use the `/api/v1/upload/incidents` endpoint
3. Upload your Excel file

Example format:
```
Incident ID | Application | Priority | Severity | Status      | Raised Date | Description
INC001681   | MPRS        | P2       | MAJOR    | In Progress | 2026-03-01  | System slow
```

## API Endpoints

### Directorates
- `GET /api/v1/directorates` - List all directorates
- `GET /api/v1/directorates/{id}` - Get directorate details
- `POST /api/v1/directorates` - Create directorate

### Departments
- `GET /api/v1/departments` - List all departments
- `GET /api/v1/departments/{id}` - Get department details

### Applications
- `GET /api/v1/applications` - List all applications
- `GET /api/v1/applications/{id}` - Get application details

### Incidents
- `GET /api/v1/incidents` - List incidents (with filters)
- `POST /api/v1/incidents` - Create incident

### Metrics
- `GET /api/v1/metrics/overview` - Global metrics
- `GET /api/v1/metrics/directorate/{id}` - Directorate metrics

### Upload
- `POST /api/v1/upload/mapping` - Upload hierarchy Excel
- `POST /api/v1/upload/incidents` - Upload incidents Excel

## Status Calculation Logic

The system automatically calculates health status every 60 seconds:

### Application Status
- **CRITICAL (Red)**: Has open P1 incident
- **WARNING (Yellow)**: Has open P2 incident
- **HEALTHY (Green)**: Only P3/P4 or no incidents

### Department Status
- Rolls up from child applications (worst status wins)

### Directorate Status
- Rolls up from child departments (worst status wins)

## Project Structure

```
SPOG CURSOR/
├── backend/
│   ├── app/
│   │   ├── models/          # Pydantic/Beanie models
│   │   ├── routes/          # API endpoints
│   │   ├── services/        # Business logic
│   │   ├── database.py      # MongoDB connection
│   │   ├── config.py        # Settings
│   │   └── main.py          # FastAPI app
│   ├── requirements.txt
│   └── Dockerfile
├── frontend/
│   ├── app/                 # Next.js pages
│   ├── components/          # React components
│   ├── lib/                 # Utilities and API client
│   ├── package.json
│   └── Dockerfile
├── sample_data/             # Sample Excel files
├── docker-compose.yml
└── README.md
```

## Development

### Backend Development

The backend uses:
- **FastAPI** for high-performance async APIs
- **Beanie** ODM for MongoDB document modeling
- **APScheduler** for periodic status calculations
- **Pandas** for Excel file processing

### Frontend Development

The frontend uses:
- **Next.js 14** with App Router
- **React Query** for data fetching and caching
- **Tailwind CSS** for styling
- **Recharts** for data visualization
- **Lucide React** for icons

## Troubleshooting

### Backend won't start
- Ensure MongoDB is running
- Check `MONGODB_URL` in environment variables
- Verify Python dependencies are installed

### Frontend won't start
- Ensure Node.js 20+ is installed
- Run `npm install` to install dependencies
- Check `NEXT_PUBLIC_API_URL` points to backend

### Data not showing
- Upload hierarchy mapping first
- Then upload incidents
- Check browser console for errors
- Verify API is accessible at http://localhost:8000/docs

### Docker issues
- Run `docker-compose down -v` to clean volumes
- Run `docker-compose up --build` to rebuild images
- Check logs: `docker-compose logs -f`

## Production Deployment

### Environment Variables

Set these in production:
```
MONGODB_URL=mongodb://your-production-mongodb:27017
DATABASE_NAME=spog_production
NEXT_PUBLIC_API_URL=https://your-api-domain.com
```

### Security Considerations

1. Add authentication/authorization
2. Use HTTPS for all connections
3. Secure MongoDB with authentication
4. Set up proper CORS origins
5. Add rate limiting
6. Implement audit logging

## Future Enhancements

- [ ] ServiceNow API integration
- [ ] Real-time WebSocket updates
- [ ] Advanced filtering and search
- [ ] Historical trend analysis
- [ ] Email/Slack notifications
- [ ] Role-based access control
- [ ] Export reports (PDF/Excel)
- [ ] Custom alert rules

## Support

For issues or questions:
1. Check the API documentation at `/docs`
2. Review logs: `docker-compose logs`
3. Verify data format in Excel files

## License

Internal use only - Enzen Global
