# SPOG Dashboard - Quick Start Guide

## 🚀 Get Started in 5 Minutes

### Step 1: Start the Application

Open PowerShell in the project directory and run:

```powershell
docker-compose up -d
```

This will start:
- MongoDB on port 27017
- Backend API on port 8000
- Frontend on port 3000

### Step 2: Generate Sample Data

```powershell
cd sample_data
python create_sample_data.py
```

This creates two Excel files:
- `mapping.xlsx` - Hierarchy data
- `incidents.xlsx` - Incident data

### Step 3: Upload Data

1. Open your browser to http://localhost:8000/docs
2. Find the `/api/v1/upload/mapping` endpoint
3. Click "Try it out"
4. Upload `sample_data/mapping.xlsx`
5. Click "Execute"

6. Find the `/api/v1/upload/incidents` endpoint
7. Click "Try it out"
8. Upload `sample_data/incidents.xlsx`
9. Click "Execute"

### Step 4: View the Dashboard

Open http://localhost:3000 in your browser

You should see:
- 4 Directorate cards (Finance, Network Operations, Customer Services, Capital Programme)
- Operational metrics (Uptime, Active Incidents, CSAT)
- Click any directorate to see detailed view with charts

## 📊 What You'll See

### Main Dashboard
- **Directorate Health Overview**: Cards showing each directorate's status
- **Operational Metrics**: Average uptime, active incidents, global CSAT
- **Color Coding**: Green (Healthy), Yellow (Warning), Red (Critical)

### Directorate Detail Page
- **Business Areas**: Department availability percentages
- **Applications**: Application-level availability metrics
- **Open Incidents**: Table of high-priority incidents
- **Severity Distribution**: Pie chart of P1/P2/P3/P4 incidents
- **Service Volume**: Bar chart of closed vs raised incidents
- **Overall Health Score**: 30-day health percentage

## 🔄 How Status Updates Work

The system automatically recalculates status every 60 seconds:

1. **Application Status** = Based on highest priority open incident
   - P1 incident → CRITICAL (Red)
   - P2 incident → WARNING (Yellow)
   - P3/P4 only → HEALTHY (Green)

2. **Department Status** = Worst status from child applications

3. **Directorate Status** = Worst status from child departments

## 🛠️ Troubleshooting

### Containers won't start
```powershell
docker-compose down -v
docker-compose up --build
```

### Can't access frontend
- Check if port 3000 is available
- View logs: `docker-compose logs frontend`

### Can't access backend
- Check if port 8000 is available
- View logs: `docker-compose logs backend`

### No data showing
1. Verify MongoDB is running: `docker-compose ps`
2. Check if data was uploaded successfully
3. Look at backend logs: `docker-compose logs backend`

## 📝 Next Steps

1. **Customize Data**: Edit the Excel files in `sample_data/` with your actual data
2. **Add More Directorates**: Upload additional rows in mapping.xlsx
3. **Track Incidents**: Upload new incidents as they occur
4. **Monitor Health**: Watch status updates happen automatically

## 🔗 Useful Links

- Frontend: http://localhost:3000
- Backend API: http://localhost:8000
- API Docs: http://localhost:8000/docs
- MongoDB: mongodb://localhost:27017

## 💡 Tips

- The dashboard auto-refreshes every 60 seconds
- Status colors match the wireframe design
- Click directorate cards to drill down into details
- Use the API docs to explore all available endpoints

## 🆘 Need Help?

1. Check logs: `docker-compose logs -f`
2. Restart services: `docker-compose restart`
3. Clean start: `docker-compose down -v && docker-compose up -d`

Enjoy your SPOG Dashboard! 🎉
