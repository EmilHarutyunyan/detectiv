import * as THREE from 'three';

const FONT = '"Noto Serif Armenian Variable", serif';

function canvas(w, h, draw) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

// Детерминированный random: сцена одинакова при каждом заходе
export function seeded(seed) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

export const wood = () => canvas(1024, 512, (g, w, h) => {
  const r = seeded(7);
  g.fillStyle = '#5a3020';
  g.fillRect(0, 0, w, h);
  for (let i = 0; i < 420; i++) {
    const y = r() * h;
    g.strokeStyle = r() > 0.5 ? `rgba(30,12,6,${r() * 0.28})` : `rgba(150,88,52,${r() * 0.16})`;
    g.lineWidth = 0.5 + r() * 2.5;
    g.beginPath();
    g.moveTo(0, y);
    g.bezierCurveTo(w * 0.3, y + (r() - 0.5) * 18, w * 0.7, y + (r() - 0.5) * 18, w, y);
    g.stroke();
  }
});

export const map = (label) => canvas(1024, 768, (g, w, h) => {
  g.fillStyle = '#d5d8bd';
  g.fillRect(0, 0, w, h);
  const r = seeded(33);
  g.save();
  g.translate(w / 2, h / 2);
  g.rotate(-0.16);
  for (let x = -760; x < 760; x += 118) {
    for (let y = -620; y < 620; y += 96) {
      g.fillStyle = r() > 0.84 ? '#9fb68f' : `rgba(120,116,88,${0.16 + r() * 0.2})`;
      g.fillRect(x + 9, y + 8, 100 - r() * 26, 80 - r() * 20);
    }
  }
  g.fillStyle = '#ece9cf';
  g.fillRect(-900, -14, 1800, 38);
  g.fillStyle = '#3a4a3f';
  g.font = `600 30px ${FONT}`;
  g.fillText(label, -330, 16);
  g.restore();
  g.strokeStyle = 'rgba(70,70,50,.28)';
  g.lineWidth = 3;
  for (const x of [w / 3, (2 * w) / 3]) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); }
  g.beginPath(); g.moveTo(0, h / 2); g.lineTo(w, h / 2); g.stroke();
  g.strokeStyle = '#a81c2a';
  g.lineWidth = 9;
  g.beginPath(); g.ellipse(650, 330, 84, 70, -0.2, 0, Math.PI * 2.1); g.stroke();
  g.fillStyle = '#a81c2a';
  g.font = `850 66px ${FONT}`;
  g.fillText('33', 612, 354);
});

// Обложка книги: свой рисунок, путеводная звезда над дюнами
export const cover = () => canvas(640, 900, (g, w, h) => {
  g.fillStyle = '#7a1a26';
  g.fillRect(0, 0, w, h);
  g.strokeStyle = g.fillStyle = '#e0b660';
  g.lineWidth = 7;
  g.strokeRect(36, 36, w - 72, h - 72);
  g.lineWidth = 2.5;
  g.strokeRect(52, 52, w - 104, h - 104);
  g.save();
  g.translate(w / 2, 330);
  for (let i = 0; i < 16; i++) {
    g.rotate(Math.PI / 8);
    const long = i % 4 === 3 ? 175 : i % 2 ? 118 : 82;
    g.beginPath(); g.moveTo(-11, -36); g.lineTo(0, -long); g.lineTo(11, -36); g.fill();
  }
  g.beginPath(); g.arc(0, 0, 25, 0, 7); g.fill();
  g.restore();
  g.lineWidth = 6;
  for (let i = 0; i < 4; i++) {
    const y = 610 + i * 52;
    g.beginPath(); g.moveTo(80, y + 24);
    g.bezierCurveTo(220, y - 70 + i * 14, 330, y + 70, w - 80, y - 12); g.stroke();
  }
});

export const invisibleInk = (lines) => canvas(1024, 512, (g, w) => {
  g.fillStyle = g.strokeStyle = '#8dfff0';
  g.shadowColor = '#2fe0d0';
  g.shadowBlur = 26;
  g.textAlign = 'center';
  g.font = `850 118px ${FONT}`;
  g.fillText(lines[0], w / 2, 200);
  g.font = `850 92px ${FONT}`;
  g.fillText(lines[1], w / 2, 345);
  g.lineWidth = 7;
  g.beginPath(); g.moveTo(180, 410); g.quadraticCurveTo(520, 460, 850, 392); g.stroke();
});

// Надпись мелом на столе
export const chalk = (label) => canvas(1024, 512, (g, w, h) => {
  g.fillStyle = '#f3ecd6';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.font = `800 190px ${FONT}`;
  g.fillText(label, w / 2, h / 2, w - 40);
});

export const unknown = () => canvas(800, 600, (g, w, h) => {
  g.fillStyle = '#1b2f29';
  g.fillRect(0, 0, w, h);
  g.fillStyle = '#86a394';
  g.font = `800 330px ${FONT}`;
  g.textAlign = 'center';
  g.fillText('?', w / 2, 415);
});

export const snapshot = (seed) => canvas(256, 256, (g, w, h) => {
  const r = seeded(seed);
  const sky = g.createLinearGradient(0, 0, 0, h);
  sky.addColorStop(0, '#5f756b');
  sky.addColorStop(1, '#c3c9ad');
  g.fillStyle = sky;
  g.fillRect(0, 0, w, h);
  g.fillStyle = '#20302a';
  for (let x = 0; x < w; x += 34) { const b = 50 + r() * 110; g.fillRect(x, h - b, 31, b); }
});

export const beam = () => canvas(8, 256, (g, w, h) => {
  const f = g.createLinearGradient(0, 0, 0, h);
  f.addColorStop(0, '#ffffff');
  f.addColorStop(1, '#000000');
  g.fillStyle = f;
  g.fillRect(0, 0, w, h);
});
