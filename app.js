// Avater maker - visitor page logic (Step 1)
// Flow: ALLOW -> ask camera permission -> preview -> "Take my selfie" -> auto-upload -> thank you

const token = document.querySelector(".card").dataset.token;
const screens = ["start", "camera", "sending", "done", "error"];
const video = document.getElementById("video");
const canvas = document.getElementById("canvas");
let stream = null;

function show(name) {
  screens.forEach((s) => {
    document.getElementById("screen-" + s).hidden = s !== name;
  });
}

function showError(message) {
  document.getElementById("error-text").textContent = message;
  show("error");
}

function stopCamera() {
  if (stream) {
    stream.getTracks().forEach((t) => t.stop()); // turns the camera light off
    stream = null;
  }
  video.srcObject = null;
}

// 1) ALLOW button: ask the browser for camera permission (the browser shows its own popup)
document.getElementById("btn-allow").addEventListener("click", startCamera);
document.getElementById("btn-retry").addEventListener("click", () => {
  stopCamera();
  show("start");
});

async function startCamera() {
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    return showError("This browser or connection can't use the camera. Please open the link in a current browser (the link must start with https).");
  }
  try {
    stream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: "user", width: { ideal: 1080 }, height: { ideal: 1440 } },
      audio: false,
    });
    video.srcObject = stream;
    await video.play();
    show("camera");
  } catch (err) {
    stopCamera();
    if (err.name === "NotAllowedError" || err.name === "SecurityError") {
      showError("Camera permission was not given, so no photo was taken. You can try again whenever you like.");
    } else if (err.name === "NotFoundError" || err.name === "OverconstrainedError") {
      showError("We couldn't find a camera on this device.");
    } else {
      showError("The camera could not be started. Is another app using it?");
    }
  }
}

// 2) "Take my selfie" button: the visitor's confirmation. Captures ONE photo and uploads it.
document.getElementById("btn-capture").addEventListener("click", async () => {
  const btn = document.getElementById("btn-capture");
  btn.disabled = true; // prevents double-taps / double uploads

  canvas.width = video.videoWidth;
  canvas.height = video.videoHeight;
  const ctx = canvas.getContext("2d");
  // Flip horizontally so the saved photo matches the mirrored preview
  ctx.translate(canvas.width, 0);
  ctx.scale(-1, 1);
  ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

  stopCamera(); // camera off right after the photo
  show("sending");

  canvas.toBlob(async (blob) => {
    try {
      if (!blob) throw new Error("no image");
      const form = new FormData();
      form.append("photo", blob, "selfie.jpg");
      const res = await fetch("/upload/" + encodeURIComponent(token), { method: "POST", body: form });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.ok) throw new Error(data.error || "upload failed");
      show("done");
    } catch (e) {
      showError("We couldn't send your selfie. Please check your connection and try again.");
    } finally {
      btn.disabled = false;
    }
  }, "image/jpeg", 0.9);
});

// Safety: if the visitor leaves the page, switch the camera off.
window.addEventListener("pagehide", stopCamera);
