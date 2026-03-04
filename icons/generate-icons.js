/**
 * Generates PNG icons for the extension.
 * Run: node icons/generate-icons.js
 * Requires: npm install canvas
 */

const { createCanvas } = require('canvas');
const fs = require('fs');
const path = require('path');

const sizes = [16, 48, 128];

function drawIcon(size) {
  const canvas = createCanvas(size, size);
  const ctx = canvas.getContext('2d');
  const s = size / 128; // scale factor

  // Background
  const grad = ctx.createLinearGradient(0, 0, size, size);
  grad.addColorStop(0, '#1a1a2e');
  grad.addColorStop(1, '#16213e');

  // Rounded rect
  const r = 24 * s;
  ctx.beginPath();
  ctx.moveTo(r, 0);
  ctx.lineTo(size - r, 0);
  ctx.quadraticCurveTo(size, 0, size, r);
  ctx.lineTo(size, size - r);
  ctx.quadraticCurveTo(size, size, size - r, size);
  ctx.lineTo(r, size);
  ctx.quadraticCurveTo(0, size, 0, size - r);
  ctx.lineTo(0, r);
  ctx.quadraticCurveTo(0, 0, r, 0);
  ctx.closePath();
  ctx.fillStyle = grad;
  ctx.fill();

  // Clock circle
  const cx = 64 * s;
  const cy = 56 * s;
  const cr = 34 * s;
  ctx.beginPath();
  ctx.arc(cx, cy, cr, 0, Math.PI * 2);
  ctx.strokeStyle = '#4caf50';
  ctx.lineWidth = 4 * s;
  ctx.stroke();

  // Hour hand
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.lineTo(cx, cy - 22 * s);
  ctx.strokeStyle = '#4caf50';
  ctx.lineWidth = 4 * s;
  ctx.lineCap = 'round';
  ctx.stroke();

  // Minute hand
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.lineTo(cx + 14 * s, cy + 8 * s);
  ctx.lineWidth = 3 * s;
  ctx.stroke();

  // Center dot
  ctx.beginPath();
  ctx.arc(cx, cy, 3 * s, 0, Math.PI * 2);
  ctx.fillStyle = '#4caf50';
  ctx.fill();

  // "FOCUS" text (only for larger sizes)
  if (size >= 48) {
    ctx.font = `bold ${14 * s}px Arial`;
    ctx.fillStyle = '#e8e8e8';
    ctx.textAlign = 'center';
    ctx.fillText('FOCUS', cx, 108 * s);
  }

  return canvas.toBuffer('image/png');
}

sizes.forEach((size) => {
  const buf = drawIcon(size);
  const outPath = path.join(__dirname, `icon${size}.png`);
  fs.writeFileSync(outPath, buf);
  console.log(`✅ Generated ${outPath}`);
});
