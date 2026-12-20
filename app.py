"""
Avater Maker - Version 1, Step 1
A tiny web server that:
  1. shows the visitor page at  /s/<link-token>
  2. receives ONE selfie photo at  /upload/<link-token>
  3. saves the photo in the private "uploads" folder

Step 1 uses ONE hard-coded test link so we can test the camera flow.
Step 2 will replace it with real, owner-generated links in a database.
"""
import os
import secrets
from datetime import datetime, timezone

from flask import Flask, abort, jsonify, render_template, request

app = Flask(__name__)

# Reject any upload bigger than 5 MB.
app.config["MAX_CONTENT_LENGTH"] = 5 * 1024 * 1024

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
# This folder is NOT inside "static", so the web can never fetch files from it directly.
UPLOAD_DIR = os.path.join(BASE_DIR, "uploads")
os.makedirs(UPLOAD_DIR, exist_ok=True)

# TEMPORARY for Step 1 only: one test link.  Open  /s/test-link
VALID_TOKENS = {"test-link"}


def is_jpeg(data: bytes) -> bool:
    """A real JPEG file always starts with these 3 bytes."""
    return data[:3] == b"\xff\xd8\xff"


@app.route("/")
def home():
    # Nothing to see without a personal link.
    abort(404)


@app.route("/s/<token>")
def selfie_page(token):
    if token not in VALID_TOKENS:
        abort(404)
    return render_template("selfie.html", token=token)


@app.route("/upload/<token>", methods=["POST"])
def upload(token):
    if token not in VALID_TOKENS:
        abort(404)

    photo = request.files.get("photo")
    if photo is None:
        return jsonify(ok=False, error="No photo received."), 400

    data = photo.read()
    if not data or not is_jpeg(data):
        return jsonify(ok=False, error="That does not look like a photo."), 400

    # Random file name: nobody can guess it, and the visitor's file name is never used.
    stamp = datetime.now(timezone.utc).strftime("%Y%m%d-%H%M%S")
    filename = f"{stamp}-{secrets.token_hex(8)}.jpg"
    with open(os.path.join(UPLOAD_DIR, filename), "wb") as f:
        f.write(data)

    return jsonify(ok=True)


@app.errorhandler(413)
def too_big(_e):
    return jsonify(ok=False, error="Photo is too large."), 413


@app.after_request
def security_headers(resp):
    # Allow the camera only for this site, and keep other basics tight.
    resp.headers["Permissions-Policy"] = "camera=(self), microphone=(), geolocation=()"
    resp.headers["X-Content-Type-Options"] = "nosniff"
    resp.headers["Referrer-Policy"] = "no-referrer"
    return resp


if __name__ == "__main__":
    # debug=True is fine on your own computer, never on a public server.
    app.run(host="127.0.0.1", port=5000, debug=True)
