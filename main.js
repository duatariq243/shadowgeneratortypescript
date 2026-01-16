
var fgInput = document.getElementById("fgInput");
var bgInput = document.getElementById("bgInput");
var generateBtn = document.getElementById("generateBtn");
var canvas = document.getElementById("canvas");
var ctx = canvas.getContext("2d");
var fgImg = new Image();
var bgImg = new Image();
var fgReady = false;
var bgReady = false;
// ---- LOAD FOREGROUND ----
fgInput.addEventListener("change", function () {
    var _a;
    var file = (_a = fgInput.files) === null || _a === void 0 ? void 0 : _a[0];
    if (!file)
        return;
    fgImg.src = URL.createObjectURL(file);
    fgImg.onload = function () { fgReady = true; };
});
// ---- LOAD BACKGROUND ----
bgInput.addEventListener("change", function () {
    var _a;
    var file = (_a = bgInput.files) === null || _a === void 0 ? void 0 : _a[0];
    if (!file)
        return;
    bgImg.src = URL.createObjectURL(file);
    bgImg.onload = function () { bgReady = true; };
});
// ---- BUTTON CLICK ----
generateBtn.addEventListener("click", function () {
    if (!fgReady || !bgReady) {
        alert("Images not loaded yet");
        return;
    }
    var angle = Number(document.getElementById("angle").value);
    var elevation = Number(document.getElementById("elevation").value);
    drawScene(angle, elevation);
});
// ---- SCALE CALCULATION ----
function getScaledSize(img, maxW, maxH, scaleFactor) {
    if (scaleFactor === void 0) { scaleFactor = 0.5; }
    var scale = Math.min(maxW / img.width, maxH / img.height) * scaleFactor;
    return { width: img.width * scale, height: img.height * scale };
}
// ---- DRAW SCENE ----
function drawScene(angle, elevation) {
    canvas.width = bgImg.width;
    canvas.height = bgImg.height;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    // Draw background
    ctx.drawImage(bgImg, 0, 0, canvas.width, canvas.height);
    var _a = getScaledSize(fgImg, canvas.width, canvas.height), fgW = _a.width, fgH = _a.height;
    var fgX = (canvas.width - fgW) / 2;
    var fgY = canvas.height - fgH - 10;
    drawShadow(fgImg, fgX, fgY, fgW, fgH, angle, elevation, true);
    // Draw foreground on top
    ctx.globalCompositeOperation = "source-over";
    ctx.filter = "none";
    ctx.globalAlpha = 1;
    ctx.drawImage(fgImg, fgX, fgY, fgW, fgH);
}
// ---- DRAW SHADOW + MASK ----
function drawShadow(img, x, y, w, h, angle, elevation, saveDebug) {
    var _a;
    if (saveDebug === void 0) { saveDebug = false; }
    var rad = (angle * Math.PI) / 180;
    var distance = 200 * (1 - elevation / 90);
    var dx = Math.cos(rad) * distance;
    var dy = Math.sin(rad) * distance;
    // Offscreen canvas
    var shadowCanvas = document.createElement("canvas");
    shadowCanvas.width = w;
    shadowCanvas.height = h;
    var shadowCtx = shadowCanvas.getContext("2d");
    // Draw only alpha as grayscale
    shadowCtx.drawImage(img, 0, 0, w, h);
    var shadowData = shadowCtx.getImageData(0, 0, w, h);
    for (var i = 0; i < shadowData.data.length; i += 4) {
        var alpha = (_a = shadowData.data[i + 3]) !== null && _a !== void 0 ? _a : 0;
        var gray = Math.min(Math.max(Math.round(alpha), 0), 255); // clamp 0-255
        shadowData.data[i] = gray;
        shadowData.data[i + 1] = gray;
        shadowData.data[i + 2] = gray;
        shadowData.data[i + 3] = 255;
    }
    shadowCtx.putImageData(shadowData, 0, 0);
    // Save mask debug
    if (saveDebug) {
        var maskLink = document.createElement("a");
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
        var shadowLink = document.createElement("a");
        shadowLink.href = shadowCanvas.toDataURL("image/png");
        shadowLink.download = "shadow_only.png";
        shadowLink.click();
    }
}
