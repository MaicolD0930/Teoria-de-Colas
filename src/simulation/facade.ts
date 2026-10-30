/** Fachada de ladrillo a la izquierda de las porterías. */

const GY = 340;

function rr(g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number | number[]) {
  g.beginPath();
  g.roundRect(x, y, w, h, r);
}

function fitText(g: CanvasRenderingContext2D, text: string, max: number, size: number, family: string) {
  let fs = size;
  do {
    g.font = `bold ${fs}px ${family}`;
    fs -= 0.5;
  } while (g.measureText(text).width > max && fs > 6);
}

export function drawFacade(g: CanvasRenderingContext2D) {
  const wall = 175;
  const stone = '#e8dfcc';
  const edge = '#b9ab8f';
  g.fillStyle = '#9c5a3c';
  g.fillRect(0, 0, wall, GY);
  g.fillStyle = 'rgba(0,0,0,.14)';
  for (let y = 0, row = 0; y < GY; y += 10, row++) {
    g.fillRect(0, y, wall, 1.5);
    for (let x = (row % 2) * 11; x < wall; x += 22) g.fillRect(x, y, 1.5, 10);
  }
  g.fillStyle = '#d9cdb8';
  g.fillRect(0, 0, wall, 14);
  g.fillStyle = edge;
  g.fillRect(0, 14, wall, 4);
  rr(g, 10, 26, 155, 36, 4);
  g.fillStyle = stone;
  g.fill();
  g.strokeStyle = edge;
  g.lineWidth = 2;
  g.stroke();
  g.textAlign = 'center';
  g.fillStyle = '#7a2e1e';
  fitText(g, 'POLITÉCNICO COLOMBIANO', 146, 13, 'Georgia, "Times New Roman", serif');
  g.fillText('POLITÉCNICO COLOMBIANO', 87, 43);
  g.fillStyle = '#6b5a3d';
  fitText(g, 'JAIME ISAZA CADAVID', 146, 10, 'system-ui, sans-serif');
  g.fillText('JAIME ISAZA CADAVID', 87, 56);
  for (const x of [12, 68, 124]) {
    rr(g, x - 4, 70, 48, 56, [22, 22, 0, 0]);
    g.fillStyle = stone;
    g.fill();
    const gl = g.createLinearGradient(0, 74, 0, 124);
    gl.addColorStop(0, '#bfe0f2');
    gl.addColorStop(1, '#7fa8c4');
    rr(g, x, 74, 40, 50, [18, 18, 0, 0]);
    g.fillStyle = gl;
    g.fill();
    g.fillStyle = stone;
    g.fillRect(x + 19, 74, 2, 50);
    g.fillRect(x, 98, 40, 2);
  }
  g.fillStyle = '#d9cdb8';
  g.fillRect(0, 134, wall, 6);
  g.fillStyle = edge;
  g.fillRect(0, 140, wall, 2);
  rr(g, 6, 212, 56, 84, [26, 26, 0, 0]);
  g.fillStyle = stone;
  g.fill();
  const gl2 = g.createLinearGradient(0, 216, 0, 292);
  gl2.addColorStop(0, '#bfe0f2');
  gl2.addColorStop(1, '#7fa8c4');
  rr(g, 11, 217, 46, 75, [22, 22, 0, 0]);
  g.fillStyle = gl2;
  g.fill();
  g.fillStyle = stone;
  g.fillRect(33, 217, 2, 75);
  g.fillRect(11, 250, 46, 2);
  rr(g, 72, 208, 103, 132, [34, 0, 0, 0]);
  g.fillStyle = stone;
  g.fill();
  const door = g.createLinearGradient(0, 214, 0, GY);
  door.addColorStop(0, '#fff3cf');
  door.addColorStop(1, '#d6b878');
  rr(g, 78, 214, 97, 126, [30, 0, 0, 0]);
  g.fillStyle = door;
  g.fill();
  g.fillStyle = 'rgba(120,90,40,.35)';
  g.fillRect(112, 214, 2, 126);
  g.fillRect(146, 214, 2, 126);
  g.fillStyle = 'rgba(255,255,255,.55)';
  g.beginPath();
  g.arc(100, 236, 5, 0, 7);
  g.fill();
  g.fillStyle = '#8f8372';
  g.fillRect(0, GY - 12, 72, 12);
  g.fillStyle = '#a79b88';
  g.fillRect(0, GY - 12, 72, 3);
}
