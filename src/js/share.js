import { drawLabel } from './label.js';
import { remark } from './foods.js';

/** 1600 × 900: the plate, the label and where to make your own. */
export async function picture(plate, result) {
  await document.fonts.load('900 40px Archivo');
  await document.fonts.load('400 16px Archivo');
  const canvas = Object.assign(document.createElement('canvas'), { width: 1600, height: 900 }),
    c = canvas.getContext('2d');
  c.fillStyle = '#ffc62e';
  c.fillRect(0, 0, 1600, 900);
  c.save();
  c.translate(500, 445);
  plate.draw(c, 385);
  c.restore();
  let w = 470;
  const tall = drawLabel(c, 0, 0, w, result, true);
  if (tall > 800) w *= 800 / tall;
  const h = Math.min(800, tall),
    x = 1010 + (520 - w) / 2,
    y = (870 - h) / 2;
  c.fillStyle = '#fff';
  c.fillRect(x, y, w, h);
  c.lineWidth = 4;
  c.strokeStyle = '#000';
  c.strokeRect(x, y, w, h);
  drawLabel(c, x, y, w, result);
  c.fillStyle = '#000';
  c.textAlign = 'left';
  c.font = '800 24px Archivo, Arial, sans-serif';
  c.fillText(remark(result), 40, 868);
  c.textAlign = 'right';
  c.font = '600 20px Archivo, Arial, sans-serif';
  c.fillText('perrodevs.github.io/bug-plate   Parody label. Data: FDA Food Defect Levels Handbook', 1560, 868);
  return new Promise((done, fail) => canvas.toBlob((b) => (b ? done(b) : fail(new Error('No picture'))), 'image/png'));
}
