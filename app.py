from base64 import b64encode
from io import BytesIO

from flask import Flask, request, send_file
from PIL import Image, ImageOps, ImageDraw

app = Flask(__name__, static_folder="public", static_url_path="")


@app.get("/")
def index():
    return app.send_static_file("index.html")


@app.get("/example")
def example():
    image = Image.new("RGB", (640, 320), "#f5b777")
    draw = ImageDraw.Draw(image)
    draw.ellipse((355, 42, 501, 188), fill="#fff1bb")
    draw.polygon([(0, 240), (165, 68), (400, 240), (530, 122), (640, 230), (640, 320), (0, 320)], fill="#87505a")
    draw.polygon([(0, 151), (240, 261), (640, 174), (640, 320), (0, 320)], fill="#243c4b")
    tags = Image.Exif()
    tags[272] = "Demo Camera"
    tags[306] = "2026:01:02 10:30:00"
    tags[34853] = {1: "N", 2: (12.0, 30.0, 0.0), 3: "E", 4: (77.0, 0.0, 0.0)}
    stream = BytesIO()
    image.save(stream, "JPEG", exif=tags)
    stream.seek(0)
    return send_file(stream, mimetype="image/jpeg")


def location(gps):
    if not gps:
        return "No GPS tags"
    try:
        def coordinate(key):
            d, m, s = map(float, gps[key])
            ref = gps[key - 1]
            if ref not in (("N", "S") if key == 2 else ("E", "W")):
                raise ValueError
            if not (0 <= m < 60 and 0 <= s < 60 and 0 <= d + m/60 + s/3600 <= (90 if key == 2 else 180)):
                raise ValueError
            sign = -1 if ref in ("S", "W") else 1
            return round(sign * (d + m / 60 + s / 3600), 6)
        return f"{coordinate(2)}, {coordinate(4)}"
    except (KeyError, TypeError, ValueError, ArithmeticError):
        return "GPS tags present but unreadable"


app.config["MAX_CONTENT_LENGTH"] = 8_100_000
app.config["MAX_FORM_MEMORY_SIZE"] = 8_100_000


@app.errorhandler(413)
def too_large(error):
    return {"error": "File exceeds 8 MB."}, 413


@app.post("/api/inspect")
def inspect():
    upload = request.files.get("photo")
    if upload is None:
        return {"error": "Choose a photo."}, 400
    try:
        with Image.open(upload.stream, formats=["JPEG", "PNG"]) as image:
            if image.width * image.height > 12_000_000 or getattr(image, "is_animated", False):
                return {"error": "Choose a still image up to 12 megapixels."}, 400
            image.load()
            tags = image.getexif()
            fields = {"Format": image.format, "Pixels": f"{image.width} × {image.height}",
                      "Model": str(tags.get(272, "No model tag"))[:100],
                      "Date": str(tags.get_ifd(34665).get(36867) or tags.get(306, "No date tag"))[:64],
                      "Location": location(tags.get_ifd(34853))}
            pixels = ImageOps.exif_transpose(image).convert("RGBA")
            clean = Image.new("RGBA", pixels.size)
            clean.paste(pixels)
            buffer = BytesIO()
            clean.save(buffer, "PNG")
            buffer.seek(0)
            with Image.open(buffer) as exported:
                exported.load()
                fields["EXIF tags before → after"] = f"{len(tags)} → {len(exported.getexif())}"
            return {"fields": fields, "png": b64encode(buffer.getvalue()).decode()}
    except Exception:
        return {"error": "Cannot decode image. Choose a valid JPEG or PNG."}, 400


if __name__ == "__main__":
    app.run(port=4316)

