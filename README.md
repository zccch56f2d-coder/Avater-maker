# Avater maker — Version 1, Step 1

A visitor opens a link, presses ALLOW, sees a camera preview, confirms, and one selfie is uploaded automatically.

## Tech stack (beginner-friendly)
- **Python + Flask** – the server (one small file, `app.py`)
- **Plain HTML / CSS / JavaScript** – the visitor page (no build tools)
- **Step 2 will add SQLite** (a database that is just one file) for links + login

## Install and run on your computer
1. Install Python 3.10+ from https://www.python.org/downloads/ (on Windows tick "Add Python to PATH").
2. Open a terminal in this folder (`avater-maker`).
3. Create a private Python environment and install Flask:
   - Mac/Linux: `python3 -m venv venv && source venv/bin/activate`
   - Windows:   `python -m venv venv` then `venv\Scripts\activate`
   - then: `pip install -r requirements.txt`
4. Start the server: `python app.py`
5. Open **http://localhost:5000/s/test-link** in Chrome, Edge, Firefox or Safari.
   (`localhost` is allowed to use the camera without HTTPS. A normal address like http://192.168.x.x:5000 will NOT work until we add HTTPS.)
6. Press ALLOW → allow the camera in the browser popup → press "Take my selfie".
7. Your photo appears in the `uploads/` folder. Stop the server with Ctrl+C.

## What was tested
Fake-camera browser run: page → ALLOW → preview → capture → upload → thank-you screen; JPEG saved; invalid links return 404; non-photo uploads are rejected; `uploads/` can't be fetched from the web.
