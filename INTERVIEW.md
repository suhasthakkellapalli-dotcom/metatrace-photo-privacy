# Learning MetaTrace

## First walkthrough

1. Load the synthetic photo, inspect the coordinates, download the PNG and reimport it to verify removal.
2. Open public/app.js and trace the handler. app.py reads selected camera, date and GPS tags. It applies rotation, copies pixels into a new image and returns a PNG to the browser.
3. Follow the data. No database or account. Requests use temporary upload storage and memory. The application does not archive originals.
4. Read test.cjs and change a sample input. Predict the result before running it.

## One-minute pitch

I built MetaTrace to help users inspect JPEG and PNG metadata on this computer. Export a fresh PNG without the original EXIF fields. Python Flask receives photos locally. Pillow decodes pixels and reads EXIF tags. app.py reads selected camera, date and GPS tags. It applies rotation, copies pixels into a new image and returns a PNG to the browser. Removing the orientation tag alone can rotate the displayed photo. Applying orientation first preserves the intended view. For a quick demo, here is what I would do. Load the synthetic photo, inspect the coordinates, download the PNG and reimport it to verify removal. I used browser automation to check the main workflow and a narrow screen. Visible landmarks and text remain identifiable. Only still JPEG and PNG files up to 12 MP are supported. I would add explicit color profile handling and batch export.

## Interview practice

### 1. What problem does it solve?

Inspect JPEG and PNG metadata on this computer. Export a fresh PNG without the original EXIF fields.

### 2. Who would use it?

Load the synthetic photo, inspect the coordinates, download the PNG and reimport it to verify removal.

### 3. What technologies did you choose?

Python Flask receives photos locally. Pillow decodes pixels and reads EXIF tags.

### 4. Where do you start reading?

Start with public/index.html and locate the control for the demo. Find its event handler in public/app.js.

### 5. How does data move?

app.py reads selected camera, date and GPS tags. It applies rotation, copies pixels into a new image and returns a PNG to the browser.

### 6. What gets stored?

No database or account. Requests use temporary upload storage and memory. The application does not archive originals.

### 7. How does the UI communicate?

GET /example returns a synthetic JPEG. POST /api/inspect accepts multipart photo and returns fields and a base64 PNG. Invalid files return 400 or 413.

### 8. What was a tricky part?

Removing the orientation tag alone can rotate the displayed photo. Applying orientation first preserves the intended view.

### 9. What is EXIF?

Metadata embedded by a camera or image editor. It can describe the device and location.

### 10. How are GPS values converted?

Degrees plus minutes divided by 60 plus seconds divided by 3600. South and west are negative.

### 11. Why limit pixel count?

A small compressed file can expand to a large decoded image.

### 12. How would you reproduce the demo?

Load the synthetic photo, inspect the coordinates, download the PNG and reimport it to verify removal.

### 13. How do you test the interface?

Run node test.cjs. Playwright starts the app, drives Edge, checks for uncaught page errors and checks horizontal overflow at 390 pixels.

### 14. What is a limitation?

Visible landmarks and text remain identifiable. Only still JPEG and PNG files up to 12 MP are supported.

### 15. What would you build next?

I would add explicit color profile handling and batch export.


## Release walkthrough

The report now includes the number of EXIF tags before and after export. The app reopens the encoded PNG to check its metadata. GPS parsing checks the hemisphere and coordinate ranges.
