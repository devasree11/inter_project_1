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

## Deploy on PythonAnywhere

1. Create a PythonAnywhere account and open **Consoles > Bash**.
2. Clone this repository:
   ```bash
   git clone https://github.com/devasree11/inter_project_1.git
   ```
3. Create and install into a virtual environment using a Python version available in your account:
   ```bash
   mkvirtualenv --python=/usr/bin/python3.13 quick-notes
   pip install -r ~/inter_project_1/requirements.txt
   ```
   If Python 3.13 is unavailable, choose an installed Python 3 version instead.
4. Open **Web > Add a new web app**, choose **Manual configuration**, and select the same Python version.
5. In the generated WSGI configuration file, set the project path and secret before importing the app:
   ```python
   import os
   import sys

   project = "/home/YOUR_USERNAME/inter_project_1"
   if project not in sys.path:
       sys.path.insert(0, project)

   os.environ["SECRET_KEY"] = "PASTE_A_RANDOM_SECRET_HERE"

   from app import app as application
   ```
   Generate a secret in the Bash console with `python -c "import secrets; print(secrets.token_hex(32))"` and paste it into the WSGI file. Do not commit the secret to GitHub.
6. On the Web tab, set the virtualenv to `/home/YOUR_USERNAME/.virtualenvs/quick-notes`, then click **Reload**.

The site URL is shown on the PythonAnywhere **Web** tab and follows `https://YOUR_USERNAME.pythonanywhere.com/`. The SQLite database is created in the project directory on first load; keep that directory in place to preserve notes.

## API
- `GET /api/notes` - list notes
- `POST /api/notes` - create note with `{ "content": "..." }`
