# StockSense AI

A full-stack stock research and analysis application built using React, Node.js, MongoDB and Python. It allows users to explore stocks, manage portfolios and watchlists, set price alerts, and generate experimental stock price predictions using Machine Learning.

## Tech Stack

- **Frontend:** React, JavaScript, Material UI, React Query
- **Backend:** Node.js, Express.js
- **Database:** MongoDB, Mongoose
- **ML Service:** Python, FastAPI, NumPy, Pandas, Scikit-learn
- **Market Data:** Alpha Vantage API

## Features

- Stock search and historical price charts
- Portfolio and watchlist management
- Price alerts and notifications
- JWT authentication and protected routes
- ML-based stock price prediction using Linear Regression
- Model evaluation using MAE, RMSE and R²

## Installation & Setup

### 1. Clone the repository

```bash
git clone https://github.com/Hritikk123/stocksense-ai.git
cd stocksense-ai
```

### 2. Frontend

```bash
cd frontend
npm install
```

Create `frontend/.env`:

```env
VITE_API_BASE_URL=/api
```

Start the frontend:

```bash
npm run dev
```

### 3. Backend

Open a new terminal:

```bash
cd backend
npm install
```

Create `backend/.env`:

```env
PORT=3000
NODE_ENV=development
APP_NAME=StockSense AI
MONGO_URI=YOUR_MONGODB_URI
JWT_SECRET=YOUR_SECURE_JWT_SECRET
CORS_ORIGIN=http://localhost:5173
ALPHA_VANTAGE_API_KEY=YOUR_ALPHA_VANTAGE_API_KEY
ML_SERVICE_URL=http://localhost:8000
```

Start the backend:

```bash
npm run dev
```

### 4. Python ML Service

Open another terminal:

```bash
cd ml-service
python -m venv .venv
```

Activate the virtual environment on Windows:

```powershell
.\.venv\Scripts\Activate.ps1
```

Install dependencies:

```bash
python -m pip install -r requirements.txt
```

Start the ML service:

```bash
python -m uvicorn app.main:app --reload --port 8000
```

## Access the Application

| Service | URL |
|---|---|
| Frontend | http://localhost:5173 |
| Backend | http://localhost:3000 |
| ML Service | http://localhost:8000 |
| ML API Documentation | http://localhost:8000/docs |

**Note:** All three services must be running simultaneously.

## Disclaimer

StockSense AI is an educational project. ML predictions are experimental estimates based on historical stock data and are not guaranteed forecasts or financial advice.