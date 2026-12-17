# MedStock

Medical inventory management application built with **Node.js, Express, MongoDB Atlas, and React (Vite)**.

## Features
- Add, update, and delete medicine records (Name, Batch No, Expiry Date, Quantity, Reorder Level, Price)
- Search medicines by name or batch number
- Filter by `All`, `Low Stock`, and `Expiring Soon` (within 30 days)
- Live dashboard summary cards for total items, low-stock items, and expiring-soon items

## Project Structure
- `backend/` — Express server, MongoDB connection (`config/db.js`), Mongoose model (`models/Medicine.js`), controller, routes, and error middleware
- `frontend/` — React + Vite dashboard (`src/App.jsx`, `src/api.js`, `src/App.css`)

## Local Setup

### 1. Backend
cd backend
npm install

Create `backend/.env`:
PORT=5000
MONGO_URI=your_mongodb_atlas_connection_string

Start backend:
npm run dev

### 2. Frontend
cd frontend
npm install
npm run dev

Open `http://localhost:5173/` in your browser.

## API Endpoints
- `GET /api/health` — Health check
- `GET /api/medicines?search=&filter=all|low-stock|expiring-soon` — Fetch medicines
- `POST /api/medicines` — Create a medicine
- `PUT /api/medicines/:id` — Update a medicine
- `DELETE /api/medicines/:id` — Delete a medicine
