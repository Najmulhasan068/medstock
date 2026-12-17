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
## AI Development Experience (Code0)

I used the **Code0 VS Code Extension (`frigga.code0`)** connected via OpenRouter to review and verify key parts of **MedStock** during development. Below are 4 specific tasks where I used Code0:

### 1. Backend Controller & Model Validation Review
* **How Code0 helped:** Reviewed `backend/controllers/medicineController.js` and `backend/models/Medicine.js`, identifying a ReDoS risk in unescaped regex search (`new RegExp(search.trim(), 'i')`), redundant controller-level defaults, in-memory filtering for `low-stock` / `expiring-soon`, and the `res.status(404); throw new Error(...)` pattern.
* **Independent verification:** Inspected the controller, schema, and routes directly in VS Code and verified how Mongoose validators and `runValidators: true` behave on invalid inputs and updates.
* **Final outcome:** Identified the validation and error-handling gaps and documented the priority improvements for regex escaping, explicit error objects, and DB-level filtering.

### 2. Database Connection & Error Middleware Review
* **How Code0 helped:** Audited `backend/config/db.js` and `backend/middleware/errorHandler.js`, highlighting missing startup `MONGO_URI` validation, calling `connectDB()` without awaiting it before `app.listen`, missing runtime connection event listeners, and how reading `res.statusCode` can cause malformed JSON (`SyntaxError`) to fall back to HTTP `500`.
* **Independent verification:** Checked `db.js`, `errorHandler.js`, and `server.js` directly in the project to confirm how `CastError`, `ValidationError`, and connection failures are currently handled.
* **Final outcome:** Documented reliability and error-formatting improvements, including checking `err.statusCode || err.status`, handling `entity.parse.failed`, and returning clearer error details.

### 3. Frontend Filtering & API Integration Review
* **How Code0 helped:** Reviewed `frontend/src/App.jsx` and `frontend/src/api.js` for how Low Stock, Expiring Soon, and search filters work alongside loading and error states.
* **Independent verification:** Tested and verified the filtering and API request workflows directly in the frontend code and browser (`http://localhost:5173/`).
* **Final outcome:** Confirmed core inventory workflows and noted areas to tighten error feedback and edge cases.

### 4. README & Setup Documentation Review
* **How Code0 helped:** Reviewed `README.md` to verify that the overview, features, project structure, setup steps, and API endpoints are clear for a first-time reviewer.
* **Independent verification:** Checked every setup command, `.env` variable (`PORT`, `MONGO_URI`), and folder path against the `medstock` repository.
* **Final outcome:** Confirmed the setup instructions and appended the Code0 AI development experience section.

### 5. Test Cases

### 1. Add Medicine
- **Input:** Valid Medicine Name, Batch No, Expiry Date, Quantity, Reorder Level, and Price.
- **Expected Result:** Medicine is saved to MongoDB Atlas, appears in the inventory table, and summary cards update accordingly.

### 2. Low Stock Filter (`Low Stock`)
- **Precondition:** At least one medicine has `Quantity <= Reorder Level` (or `< Reorder Level` per app rule).
- **Expected Result:** Clicking `Low Stock` filters the table to show low-stock medicines and matches the Low Stock summary count.

### 3. Expiring Soon Filter (`Expiring Soon` — 30 Days)
- **Precondition:** At least one medicine has an expiry date within the next 30 days.
- **Expected Result:** Clicking `Expiring Soon` displays expiring items with the `Expiring Soon` status badge and matches the Expiring summary count.

### 4. Search, Edit & Delete
- **Search:** Typing a medicine name or batch number filters matching records.
- **Edit:** Updating quantity, price, or expiry date updates both the UI and database.
- **Delete:** Removing a medicine deletes it from the table and updates dashboard counters.

