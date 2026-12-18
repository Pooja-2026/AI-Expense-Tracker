# AI Expense Tracker ✨

A modern, full-stack expense tracking application with AI-powered insights, interactive charts, and PDF reporting.

## 🚀 Tech Stack

- **Frontend**: React, Vite, Tailwind CSS, Lucide Icons, Recharts (for data visualization)
- **Backend**: Flask (Python), SQLAlchemy, Flask-CORS
- **Database**: PostgreSQL
- **Reporting**: ReportLab (PDF Generation)

## ✨ key Features

- **Smart Dashboard**: Real-time spending stats and logic-driven wellness scores.
- **Interactive Charts**: Category breakdowns and 7-day spending trends.
- **Persistence**: Session data saved to `localStorage` to keep you logged in.
- **AI Insights**: Personalized savings recommendations based on your habits.
- **PDF Export**: Professional financial reports available at the click of a button.
- **Goal Tracking**: Monitor your savings goals with predicted completion dates.
- **Badges**: Gamified financial health milestones.

---

## 🛠️ Setup Instructions

### 1. Prerequisites
- **Node.js** (v18+)
- **Python** (v3.8+)
- **PostgreSQL** installed and running on your system.

### 2. Database Configuration
1. Open your **SQL Shell (psql)** or any PostgreSQL client.
2. Create the database:
   ```sql
   CREATE DATABASE expense_db;
   ```
3. The default configuration in `app.py` expects:
   - **User**: `postgres`
   - **Password**: `password` (Change this in `app.py` if yours is different!)

### 3. Backend Setup
1. Open a terminal in the project root.
2. Install Python dependencies:
   ```bash
   pip install -r requirements.txt
   ```
3. Start the Flask server:
   ```bash
   python app.py
   ```
   *The server will run on `http://127.0.0.1:5000` and automatically create the required plural tables (`users`, `expenses`, `goals`, `badges`).*

### 4. Frontend Setup
1. Open another terminal in the project root.
2. Install Node dependencies:
   ```bash
   npm install
   ```
3. Start the development server:
   ```bash
   npm run dev
   ```
4. Open `http://localhost:5173` in your browser.

---

## 📂 Utility Scripts

If you need to manage your data during development, use these scripts:
- `python check_db.py`: Quick diagnostic of your current tables and rows.
- `python clean_db.py`: Safely clears all tables to resolve naming conflicts or start fresh.
- `python reset_db.py`: Hard reset for all tables.

## 💡 Pro Tips for SQL Shell
Since we renamed the tables to plural, you can easily query them in your shell:
```sql
SELECT * FROM users;
SELECT * FROM expenses;
```

---

## 🗺️ Project Structure

- `/src/app/App.tsx`: Main logic, state management, and routing.
- `/src/app/components/`: Modular UI components like Charts, Forms, and Stats.
- `app.py`: Flask API endpoints and Database models.
- `tsconfig.json`: TypeScript configuration for path aliases (`@/`).