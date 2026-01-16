
const fgInput = document.getElementById("fgInput") as HTMLInputElement;
const bgInput = document.getElementById("bgInput") as HTMLInputElement;
const generateBtn = document.getElementById("generateBtn") as HTMLButtonElement;
const canvas = document.getElementById("canvas") as HTMLCanvasElement;
const ctx = canvas.getContext("2d")!;

const fgImg = new Image();
const bgImg = new Image();

let fgReady = false;
let bgReady = false;

// ---- LOAD FOREGROUND ----
fgInput.addEventListener("change", () => {
  const file = fgInput.files?.[0];
  if (!file) return;

  fgImg.src = URL.createObjectURL(file);
  fgImg.onload = () => { fgReady = true; };
});

// ---- LOAD BACKGROUND ----
bgInput.addEventListener("change", () => {
  const file = bgInput.files?.[0];
  if (!file) return;

  bgImg.src = URL.createObjectURL(file);
  bgImg.onload = () => { bgReady = true; };
});

// ---- BUTTON CLICK ----
generateBtn.addEventListener("click", () => {
  if (!fgReady || !bgReady) { alert("Images not loaded yet"); return; }
  const angle = Number((document.getElementById("angle") as HTMLInputElement).value);
  const elevation = Number((document.getElementById("elevation") as HTMLInputElement).value);
  drawScene(angle, elevation);
});

// ---- SCALE CALCULATION ----
function getScaledSize(img: HTMLImageElement, maxW: number, maxH: number, scaleFactor = 0.5) {
  const scale = Math.min(maxW / img.width, maxH / img.height) * scaleFactor;
  return { width: img.width * scale, height: img.height * scale };
}

// ---- DRAW SCENE ----
function drawScene(angle: number, elevation: number) {
  canvas.width = bgImg.width;
  canvas.height = bgImg.height;

  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // Draw background
  ctx.drawImage(bgImg, 0, 0, canvas.width, canvas.height);

  const { width: fgW, height: fgH } = getScaledSize(fgImg, canvas.width, canvas.height);
  const fgX = (canvas.width - fgW) / 2;
  const fgY = canvas.height - fgH - 10;

  drawShadow(fgImg, fgX, fgY, fgW, fgH, angle, elevation, true);

  // Draw foreground on top
  ctx.globalCompositeOperation = "source-over";
  ctx.filter = "none";
  ctx.globalAlpha = 1;
  ctx.drawImage(fgImg, fgX, fgY, fgW, fgH);
}

// ---- DRAW SHADOW + MASK ----
function drawShadow(
  img: HTMLImageElement,
  x: number,
  y: number,
  w: number,
  h: number,
  angle: number,
  elevation: number,
  saveDebug = false
) {
  const rad = (angle * Math.PI) / 180;
  const distance = 200 * (1 - elevation / 90);
  const dx = Math.cos(rad) * distance;
  const dy = Math.sin(rad) * distance;

  // Offscreen canvas
  const shadowCanvas = document.createElement("canvas");
  shadowCanvas.width = w;
  shadowCanvas.height = h;
  const shadowCtx = shadowCanvas.getContext("2d")!;

  // Draw only alpha as grayscale
  shadowCtx.drawImage(img, 0, 0, w, h);
  const shadowData = shadowCtx.getImageData(0, 0, w, h);
  for (let i = 0; i < shadowData.data.length; i += 4) {
    const alpha = shadowData.data[i + 3] ?? 0;
const gray = Math.min(Math.max(Math.round(alpha), 0), 255); // clamp 0-255

shadowData.data[i] = gray;
shadowData.data[i + 1] = gray;
shadowData.data[i + 2] = gray;
shadowData.data[i + 3] = 255;

  }
  shadowCtx.putImageData(shadowData, 0, 0);

  // Save mask debug
  if (saveDebug) {
    const maskLink = document.createElement("a");
    maskLink.href = shadowCanvas.toDataURL("image/png");
    maskLink.download = "mask_debug.png";
    maskLink.click();
  }

  // Fill shadow with black
  shadowCtx.globalCompositeOperation = "source-in";
  shadowCtx.fillStyle = "black";
  shadowCtx.fillRect(0, 0, w, h);

  // Draw blurred shadow on main canvas
  ctx.save();
  ctx.globalAlpha = 0.7;
  ctx.filter = "blur(12px)";
  ctx.drawImage(shadowCanvas, x + dx, y + dy);
  ctx.restore();

  // Save shadow PNG
  if (saveDebug) {
    const shadowLink = document.createElement("a");
    shadowLink.href = shadowCanvas.toDataURL("image/png");
    shadowLink.download = "shadow_only.png";
    shadowLink.click();
  }
}
