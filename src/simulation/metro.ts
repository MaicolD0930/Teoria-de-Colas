/** Viaducto y tren compartidos por las escenas de una y dos porterías. */

const SCENE_W = 900;
const GY = 340;

const MV = {
  body: '#eef2f5',
  roof: '#c3ccd3',
  skirt: '#4a5560',
  stripe: '#0b8f4d',
  stripe2: '#f2b705',
  glass: '#1d3b52',
  glass2: '#4d86a8',
  door: '#d5dde3',
};
const METRO_SCALE = 0.4;
const METRO_W = 3 * 280 + 350 + 3 * 18;

function metroSVG() {
  const carW = 280;
  const gap = 18;
  const nose = 350;
  const car = (x: number, w: number, front: boolean) => {
    let s = `<g transform='translate(${x},0)'>`;
    const body = front
      ? `M0 22 Q0 16 6 16 H${w - 110} C${w - 60} 16 ${w - 22} 40 ${w - 8} 92 L${w - 4} 118 H0 Z`
      : `M0 22 Q0 16 6 16 H${w - 6} Q${w} 16 ${w} 22 V118 H0 Z`;
    s += `<path d='${body}' fill='${MV.body}' stroke='#9aa6b0' stroke-width='1.5'/>`;
    s += `<rect x='2' y='16' width='${front ? w - 112 : w - 4}' height='9' rx='3' fill='${MV.roof}'/>`;
    s += `<rect x='0' y='92' width='${front ? w - 6 : w}' height='9' fill='${MV.stripe}'/><rect x='0' y='101' width='${front ? w - 5 : w}' height='3' fill='${MV.stripe2}'/>`;
    s += `<rect x='0' y='104' width='${front ? w - 4 : w}' height='14' fill='${MV.skirt}'/>`;
    const doorX = front ? [92] : [78, 176];
    const winX = front ? [12, 50, 128, 166] : [10, 44, 112, 146, 214, 248];
    const winW = front ? 34 : 28;
    for (const wx of winX) {
      if (front && wx > w - 150) continue;
      s += `<rect x='${wx}' y='34' width='${winW}' height='36' rx='3' fill='${MV.glass}'/><path d='M${wx + 4} 38l10 0-8 14h-4z' fill='${MV.glass2}' opacity='.6'/>`;
    }
    for (const dx of doorX) {
      s += `<rect x='${dx}' y='30' width='26' height='72' rx='2' fill='${MV.door}' stroke='#9aa6b0'/><rect x='${dx + 2}' y='34' width='9' height='40' rx='2' fill='${MV.glass}'/><rect x='${dx + 15}' y='34' width='9' height='40' rx='2' fill='${MV.glass}'/><line x1='${dx + 13}' y1='30' x2='${dx + 13}' y2='102' stroke='#9aa6b0'/>`;
    }
    if (front) {
      s += `<path d='M${w - 108} 24 C${w - 64} 24 ${w - 34} 42 ${w - 20} 78 H${w - 108}Z' fill='${MV.glass}'/><path d='M${w - 100} 28 C${w - 80} 28 ${w - 62} 34 ${w - 52} 44 L${w - 100} 60Z' fill='${MV.glass2}' opacity='.55'/>`;
      s += `<rect x='${w - 18}' y='88' width='12' height='6' rx='2' fill='#fff6c9'/>`;
    }
    const fw = front ? w - 4 : w;
    s += `<rect x='6' y='118' width='${fw - 12}' height='5' rx='2' fill='#2a3238'/><rect x='22' y='104' width='64' height='24' rx='4' fill='#39434c'/><rect x='${front ? w - 130 : w - 86}' y='104' width='64' height='24' rx='4' fill='#39434c'/>`;
    return `${s}</g>`;
  };
  let svg = `<svg xmlns='http://www.w3.org/2000/svg' width='${METRO_W}' height='140' viewBox='0 -12 ${METRO_W} 140'><g>`;
  for (let i = 0; i < 3; i++) {
    svg += car(i * (carW + gap), carW, false);
    svg += `<rect x='${i * (carW + gap) + carW}' y='40' width='${gap}' height='74' fill='#3a444d'/><path d='M${i * (carW + gap) + carW} 40v74M${i * (carW + gap) + carW + 6} 40v74M${i * (carW + gap) + carW + 12} 40v74' stroke='#222a30' stroke-width='1.5'/>`;
  }
  svg += car(3 * (carW + gap), nose, true);
  const px = carW + gap + 140;
  svg += `<g stroke='#2a3238' stroke-width='2.5' fill='none' stroke-linecap='round'><rect x='${px - 22}' y='12' width='44' height='4' fill='#2a3238'/><path d='M${px - 18} 12 L${px} -6 L${px + 18} 12'/><path d='M${px - 12} 12 L${px} 0 L${px + 12} 12'/><path d='M${px - 14} -9 H${px + 14}' stroke-width='4'/></g></g></svg>`;
  return svg;
}

let metroImg: HTMLImageElement | null = null;

function metroImage() {
  if (!metroImg) {
    metroImg = new Image();
    metroImg.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(metroSVG())}`;
  }
  return metroImg;
}

/** Vía, catenaria, pilares y el tren que cruza 3.5 s de cada 10.5. */
export function drawMetro(g: CanvasRenderingContext2D, time: number) {
  const track = 128;
  const ih = 140 * METRO_SCALE;
  const iy = track - ih;
  const wire = iy + 3 * METRO_SCALE;
  for (const x of [340, 560, 780]) {
    const pg = g.createLinearGradient(x - 9, 0, x + 9, 0);
    pg.addColorStop(0, '#8a95a0');
    pg.addColorStop(1, '#66717c');
    g.fillStyle = pg;
    g.fillRect(x - 9, track + 10, 18, GY - track - 10);
    g.fillStyle = '#7b8693';
    g.fillRect(x - 16, track + 8, 32, 8);
  }
  g.fillStyle = '#8d98a1';
  g.fillRect(0, track, SCENE_W, 9);
  g.fillStyle = '#b4bec6';
  g.fillRect(0, track, SCENE_W, 2);
  g.fillStyle = '#6f7a85';
  g.fillRect(0, track + 9, SCENE_W, 3);
  g.strokeStyle = '#5b6670';
  g.lineWidth = 2;
  for (let x = 60; x < SCENE_W; x += 200) {
    g.beginPath();
    g.moveTo(x, track);
    g.lineTo(x, wire - 4);
    g.lineTo(x + 14, wire - 4);
    g.stroke();
  }
  g.strokeStyle = '#2a3238';
  g.lineWidth = 1.2;
  g.beginPath();
  g.moveTo(0, wire);
  g.lineTo(SCENE_W, wire);
  g.stroke();
  const img = metroImage();
  const width = METRO_W * METRO_SCALE;
  const cyc = time % 10.5;
  if (cyc < 3.5 && img.complete && img.naturalWidth) {
    const x = -width - 30 + (cyc / 3.5) * (SCENE_W + width + 60);
    const bob = -(Math.sin(time * 25) * 0.5 + 0.5) * 0.9;
    g.drawImage(img, x, iy + bob, width, ih);
  }
}
