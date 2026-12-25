# MetaTrace · Before you share a photo

Inspect JPEG and PNG metadata on this computer. Export a fresh PNG without the original EXIF fields.

## Try this feature

The report now includes the number of EXIF tags before and after export. The app reopens the encoded PNG to check its metadata. GPS parsing checks the hemisphere and coordinate ranges.

## Quick demonstration

Load the synthetic photo, inspect the coordinates, download the PNG and reimport it to verify removal.

![Example session](preview.png)

## Run locally

Open PowerShell in this folder. Use Python 3.13. No environment variables required.

```powershell
python -m venv .venv
.\.venv\Scripts\python -m pip install -r requirements.txt
.\.venv\Scripts\python app.py
```

Open http://127.0.0.1:4316 and stop the process with Ctrl+C. Keep this learning application local.

## Architecture and features

Python Flask receives photos locally. Pillow decodes pixels and reads EXIF tags.

app.py reads selected camera, date and GPS tags. It applies rotation, copies pixels into a new image and returns a PNG to the browser.

- public/index.html defines controls and labels.
- public/style.css handles responsive cards and narrow screens.
- public/app.js handles user events, results and failures.
- test.cjs drives the browser and regenerates preview.png from example data.

### Data model

No database or account. Requests use temporary upload storage and memory. The application does not archive originals.

### API

GET /example returns a synthetic JPEG. POST /api/inspect accepts multipart photo and returns fields and a base64 PNG. Invalid files return 400 or 413.

### Engineering decisions

Removing the orientation tag alone can rotate the displayed photo. Applying orientation first preserves the intended view.

## Tests

Install Node 24 and Microsoft Edge. Stop the app first. Use the same terminal and runtime environment as above.

```powershell
npm install --no-save --package-lock=false playwright-core@1.66.1
node test.cjs
```

## Limitations and next steps

Visible landmarks and text remain identifiable. Only still JPEG and PNG files up to 12 MP are supported. I would add explicit color profile handling and batch export.

See [interview guide](INTERVIEW.md).
