@echo off
cd /d "%~dp0"
echo MetaTrace - Open http://127.0.0.1:4316 in your browser once the server starts.
echo Keep this window open while using the app. Press Ctrl+C to stop.
.\.venv\Scripts\python app.py
if errorlevel 1 pause
