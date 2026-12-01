# Quick Note Application

Single-page note app with a Flask backend and SQLite storage.

## Features
- Write and save notes from one page
- Notes sent to Python/Flask backend via JSON
- Notes stored in SQLite (`notes.db`)
- Saved notes displayed on the same page

## Run
1. Install dependency:
   ```bash
   pip install -r requirements.txt
   ```
2. Start the app:
   ```bash
   python app.py
   ```
3. Open: `http://127.0.0.1:5000`

## API
- `GET /api/notes` - list notes
- `POST /api/notes` - create note with `{ "content": "..." }`
