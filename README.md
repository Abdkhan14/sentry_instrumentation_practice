# Sentry Instrumentation Practice

A simple Task Manager CRUD app built with React + Flask + SQLite, designed as a sandbox for learning [Sentry](https://sentry.io) manual instrumentation.

## Project Structure

```
.
├── backend/          # Flask API
│   ├── app.py        # Routes + SQLite helpers
│   ├── requirements.txt
│   └── db.sqlite     # Created automatically on first run
└── frontend/         # React app (Vite)
    ├── src/
    │   ├── App.jsx
    │   ├── App.css
    │   └── main.jsx
    └── vite.config.js
```

## Running Locally

### Backend (Flask)

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate      # Windows: .venv\Scripts\activate
pip install -r requirements.txt
python app.py
```

The API will be available at `http://localhost:5001`.

### Frontend (React)

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173` in your browser. API calls are proxied to Flask automatically.

## API Endpoints

| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/tasks` | List all tasks |
| POST | `/api/tasks` | Create a task `{ title, description }` |
| PUT | `/api/tasks/:id` | Update a task `{ title, description, completed }` |
| DELETE | `/api/tasks/:id` | Delete a task |

## Next Steps: Adding Sentry

### Backend
```bash
pip install "sentry-sdk[flask]"
```

```python
import sentry_sdk
from sentry_sdk.integrations.flask import FlaskIntegration

sentry_sdk.init(dsn="YOUR_DSN", integrations=[FlaskIntegration()], traces_sample_rate=1.0)
```

### Frontend
```bash
npm install @sentry/react
```

```js
import * as Sentry from "@sentry/react";

Sentry.init({ dsn: "YOUR_DSN", tracesSampleRate: 1.0 });
```
