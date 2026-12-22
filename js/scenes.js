// Scenes: a painted backdrop plus "detail cards" at real viewing distances.
//
// Why cards are enlarged: a Quest 3 shows about 25 pixels per degree, which is roughly
// 20/48 vision. Fine print at its true size would be unreadable for every lens. Each card
// therefore shows a small patch of the real object, enlarged, with blur worked out at the
// object's TRUE size and distance. `patch` is the true width of that patch in arcminutes.

const FONT = '"Helvetica Neue", Helvetica, Arial, sans-serif';

// mm of letter x-height at a distance (m) -> arcminutes
const am = (mm, distM) => (mm / (distM * 1000)) * 3437.75;

function text(ctx, s, x, y, xhPx, o = {}) {
  ctx.font = `${o.weight || 500} ${xhPx / 0.52}px ${o.font || FONT}`;
  ctx.fillStyle = o.color || '#111';
  ctx.textAlign = o.align || 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(s, x, y);
}
function rr(ctx, x, y, w, h, r, fill) {
  ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.fillStyle = fill; ctx.fill();
}

// ---------- card painters: (ctx, W, H, ppa) where ppa = pixels per arcminute ----------

function streetSign(ctx, W, H, ppa) {
  const d = 25;
  const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#9cc6ea'); g.addColorStop(1, '#d5e6f2');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#6d7479'; ctx.fillRect(W * 0.48, H * 0.2, W * 0.04, H);
  rr(ctx, W * 0.08, H * 0.12, W * 0.84, H * 0.3, 18, '#f4f6f4');
  rr(ctx, W * 0.09, H * 0.135, W * 0.82, H * 0.27, 12, '#1d6b3c');
  text(ctx, 'Maple Ave', W / 2, H * 0.335, am(120, d) * ppa, { color: '#fff', align: 'center', weight: 700 });
  rr(ctx, W * 0.24, H * 0.5, W * 0.52, H * 0.42, 10, '#fbfbf8');
  ctx.strokeStyle = '#b3261e'; ctx.lineWidth = 6; ctx.strokeRect(W * 0.255, H * 0.515, W * 0.49, H * 0.39);
  text(ctx, 'NO PARKING', W / 2, H * 0.63, am(70, d) * ppa, { color: '#b3261e', align: 'center', weight: 700 });
  text(ctx, '8 AM \u2013 6 PM', W / 2, H * 0.74, am(50, d) * ppa, { color: '#b3261e', align: 'center', weight: 600 });
  text(ctx, 'MON \u2013 FRI  \u00b7  TOW ZONE', W / 2, H * 0.84, am(32, d) * ppa, { color: '#333', align: 'center', weight: 600 });
}

function dashboard(night) {
  return (ctx, W, H, ppa) => {
    const d = 0.7;
    ctx.fillStyle = night ? '#05070a' : '#15181c'; ctx.fillRect(0, 0, W, H);
    const lit = night ? '#cfe6ff' : '#f2f5f7', dimc = night ? '#7fa2c4' : '#aab3ba';
    ctx.strokeStyle = night ? '#2c7be0' : '#5b6670'; ctx.lineWidth = 14;
    ctx.beginPath(); ctx.arc(W * 0.3, H * 0.52, H * 0.36, Math.PI * 0.75, Math.PI * 2.25); ctx.stroke();
    text(ctx, '47', W * 0.3, H * 0.6, am(8, d) * ppa, { color: lit, align: 'center', weight: 700 });
    text(ctx, 'mph', W * 0.3, H * 0.72, am(2.2, d) * ppa, { color: dimc, align: 'center' });
    text(ctx, 'Range  212 mi', W * 0.58, H * 0.3, am(2.6, d) * ppa, { color: lit });
    text(ctx, 'Outside  38\u00b0F', W * 0.58, H * 0.43, am(2.6, d) * ppa, { color: lit });
    text(ctx, 'Trip A  18.4 mi', W * 0.58, H * 0.56, am(2.0, d) * ppa, { color: dimc });
    text(ctx, 'Tire pressure low \u2013 rear left', W * 0.58, H * 0.68, am(1.5, d) * ppa, { color: '#f2b233' });
    text(ctx, '6:42', W * 0.58, H * 0.86, am(4, d) * ppa, { color: lit, weight: 700 });
  };
}

function phone(night, d = 0.5) {
  return (ctx, W, H, ppa) => {
    ctx.fillStyle = night ? '#0d0f12' : '#f3f4f6'; ctx.fillRect(0, 0, W, H);
    const ink = night ? '#e9edf1' : '#14171a', sub = night ? '#9aa4ad' : '#5d6670';
    text(ctx, 'Anna', 60, 110, am(1.5, d) * ppa, { color: ink, weight: 700 });
    text(ctx, 'today 6:40 PM', W - 60, 110, am(0.9, d) * ppa, { color: sub, align: 'right' });
    rr(ctx, 50, 160, W * 0.78, 230, 40, night ? '#23282e' : '#e2e5e9');
    text(ctx, 'Dinner at 7?', 90, 250, am(1.4, d) * ppa, { color: ink });
    text(ctx, 'Table for four.', 90, 345, am(1.4, d) * ppa, { color: ink });
    rr(ctx, W * 0.2, 430, W * 0.75, 140, 40, '#1f6feb');
    text(ctx, 'Running late', W * 0.2 + 40, 525, am(1.4, d) * ppa, { color: '#fff' });
    text(ctx, 'Turn left on Maple Ave in 400 ft', 60, 660, am(1.0, d) * ppa, { color: sub });
    text(ctx, 'Battery 23% \u00b7 Wi-Fi off', 60, 725, am(0.8, d) * ppa, { color: sub });
  };
}

function ingredients(ctx, W, H, ppa) {
  const d = 0.4;
  ctx.fillStyle = '#c9d8c0'; ctx.fillRect(0, 0, W, H);
  rr(ctx, 40, 40, W - 80, H - 80, 10, '#fbfbf7');
  text(ctx, 'Nutrition Facts', 76, 150, am(1.6, d) * ppa, { color: '#111', weight: 800 });
  ctx.fillStyle = '#111'; ctx.fillRect(76, 178, W - 152, 10);
  text(ctx, 'Serving size 2/3 cup (55 g)', 76, 262, am(1.1, d) * ppa, { color: '#111' });
  text(ctx, 'Sodium 160 mg \u00b7 Sugars 12 g', 76, 340, am(1.1, d) * ppa, { color: '#111' });
  ctx.fillRect(76, 372, W - 152, 4);
  text(ctx, 'INGREDIENTS: Whole grain oats, sugar,', 76, 440, am(0.8, d) * ppa, { color: '#222' });
  text(ctx, 'almonds, canola oil, rice flour, honey,', 76, 496, am(0.8, d) * ppa, { color: '#222' });
  text(ctx, 'salt, natural flavor, vitamin E.', 76, 552, am(0.8, d) * ppa, { color: '#222' });
  text(ctx, 'CONTAINS ALMONDS. Lot 24B-0917 \u00b7 Best by 03 2028', 76, 640, am(0.65, d) * ppa, { color: '#444' });
}

function tv(ctx, W, H, ppa) {
  const d = 3;
  const g = ctx.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#16324f'); g.addColorStop(1, '#2d5d7b');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#e8c9a6'; ctx.beginPath(); ctx.ellipse(W * 0.3, H * 0.36, 90, 115, 0, 0, 7); ctx.fill();
  ctx.fillStyle = '#263645'; ctx.beginPath(); ctx.ellipse(W * 0.3, H * 0.72, 190, 150, 0, Math.PI, 0); ctx.fill();
  text(ctx, 'WEATHER', W * 0.56, H * 0.2, am(22, d) * ppa, { color: '#fff', weight: 700 });
  text(ctx, 'Tonight  34\u00b0', W * 0.56, H * 0.33, am(20, d) * ppa, { color: '#fff' });
  text(ctx, 'Sat  41\u00b0   Sun  45\u00b0', W * 0.56, H * 0.44, am(13, d) * ppa, { color: '#cfe1ee' });
  ctx.fillStyle = 'rgba(0,0,0,.72)'; ctx.fillRect(0, H * 0.68, W, H * 0.17);
  text(ctx, 'Light snow expected after midnight', W / 2, H * 0.79, am(16, d) * ppa, { color: '#fff', align: 'center' });
  ctx.fillStyle = '#b3261e'; ctx.fillRect(0, H * 0.87, W, H * 0.13);
  text(ctx, 'Roads may be slick before 8 AM \u00b7 School delays possible', W / 2, H * 0.95, am(9, d) * ppa, { color: '#fff', align: 'center' });
}

function computer(ctx, W, H, ppa) {
  const d = 0.66;
  ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#eef1f4'; ctx.fillRect(0, 0, W, 110);
  text(ctx, 'Inbox', 40, 75, am(2.6, d) * ppa, { color: '#1f2937', weight: 700 });
  text(ctx, 'Your appointment is confirmed', 40, 200, am(2.4, d) * ppa, { color: '#111', weight: 700 });
  const body = ['Thank you for scheduling with us.', 'Please arrive 15 minutes early', 'and bring your insurance card.', 'Parking is free in Lot B.'];
  body.forEach((l, i) => text(ctx, l, 40, 290 + i * 78, am(2.0, d) * ppa, { color: '#222' }));
  // a detailed spreadsheet, for the "every pixel matters" kind of computer work
  ctx.fillStyle = '#f3f6f9'; ctx.fillRect(40, 590, W - 80, 150); ctx.strokeStyle = '#c3cad2'; ctx.lineWidth = 2;
  for (let r = 0; r <= 3; r++) { ctx.beginPath(); ctx.moveTo(40, 590 + r * 50); ctx.lineTo(W - 40, 590 + r * 50); ctx.stroke(); }
  for (let k = 0; k <= 6; k++) { ctx.beginPath(); ctx.moveTo(40 + k * (W - 80) / 6, 590); ctx.lineTo(40 + k * (W - 80) / 6, 740); ctx.stroke(); }
  [['Q3-0417', '1,284.50', '38.6%', '0.0812', '6,903', 'B-118'], ['Q3-0418', '1,248.05', '36.8%', '0.0821', '6,930', 'B-181'], ['Q3-0419', '1,284.05', '38.3%', '0.0182', '9,603', 'R-118']]
    .forEach((row, r) => row.forEach((v, k) => text(ctx, v, 50 + k * (W - 80) / 6, 626 + r * 50, am(1.0, d) * ppa, { color: '#222' })));
}

function pills(ctx, W, H, ppa) {
  const d = 0.4;
  ctx.fillStyle = '#e88a2a'; ctx.fillRect(0, 0, W, H);
  rr(ctx, 40, 50, W - 80, H - 100, 14, '#fdfdfb');
  text(ctx, 'TAKE 1 TABLET', 80, 170, am(1.5, d) * ppa, { color: '#111', weight: 700 });
  text(ctx, 'BY MOUTH DAILY', 80, 275, am(1.5, d) * ppa, { color: '#111', weight: 700 });
  text(ctx, 'Lisinopril 10 mg', 80, 385, am(1.2, d) * ppa, { color: '#222' });
  text(ctx, 'Qty 30 \u00b7 Refills 2 before 06/14', 80, 470, am(1.0, d) * ppa, { color: '#333' });
  text(ctx, 'May cause dizziness. Do not take', 80, 560, am(0.8, d) * ppa, { color: '#444' });
  text(ctx, 'with potassium supplements.', 80, 615, am(0.8, d) * ppa, { color: '#444' });
  text(ctx, 'Rx 4471902', 80, 680, am(0.8, d) * ppa, { color: '#666' });
}

function specials(ctx, W, H, ppa) {
  const d = 4;
  ctx.fillStyle = '#1b1f1c'; ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = '#6b4a2b'; ctx.lineWidth = 30; ctx.strokeRect(15, 15, W - 30, H - 30);
  const chalk = '#d9d6c8', f = 'Georgia, "Times New Roman", serif';
  text(ctx, 'Tonight', W / 2, 190, am(34, d) * ppa, { color: chalk, align: 'center', font: f, weight: 700 });
  text(ctx, 'Roast chicken  24', W / 2, 340, am(24, d) * ppa, { color: chalk, align: 'center', font: f });
  text(ctx, 'Mushroom risotto  21', W / 2, 460, am(24, d) * ppa, { color: chalk, align: 'center', font: f });
  text(ctx, 'served with seasonal greens', W / 2, 560, am(14, d) * ppa, { color: '#a9a798', align: 'center', font: f });
  text(ctx, 'ask about our gluten-free options', W / 2, 650, am(10, d) * ppa, { color: '#a9a798', align: 'center', font: f });
}

function wineList(ctx, W, H, ppa) {
  const d = 0.66, f = 'Georgia, "Times New Roman", serif';
  ctx.fillStyle = '#b9ab8f'; ctx.fillRect(0, 0, W, H);
  text(ctx, 'By the glass', 60, 130, am(2.6, d) * ppa, { color: '#2a2118', font: f, weight: 700 });
  [['Pinot Noir, Oregon', '14'], ['Chardonnay, Sonoma', '12'], ['Malbec, Mendoza', '13']].forEach(([a, b], i) => {
    text(ctx, a, 60, 250 + i * 110, am(2.0, d) * ppa, { color: '#2a2118', font: f });
    text(ctx, b, W - 60, 250 + i * 110, am(2.0, d) * ppa, { color: '#2a2118', font: f, align: 'right' });
  });
  text(ctx, 'Corkage 20 per bottle \u00b7 limit two bottles per table', 60, 610, am(1.3, d) * ppa, { color: '#4a3d2e', font: f });
  text(ctx, 'Vintages subject to change', 60, 680, am(1.0, d) * ppa, { color: '#5a4c3a', font: f });
}

function menu(ctx, W, H, ppa) {
  const d = 0.4, f = 'Georgia, "Times New Roman", serif';
  ctx.fillStyle = '#a2947a'; ctx.fillRect(0, 0, W, H);
  text(ctx, 'Seared salmon', 60, 140, am(1.5, d) * ppa, { color: '#241c14', font: f, weight: 700 });
  text(ctx, 'lemon butter, capers,', 60, 235, am(1.1, d) * ppa, { color: '#33291e', font: f });
  text(ctx, 'roasted potatoes', 60, 310, am(1.1, d) * ppa, { color: '#33291e', font: f });
  text(ctx, 'Braised short rib', 60, 450, am(1.5, d) * ppa, { color: '#241c14', font: f, weight: 700 });
  text(ctx, 'red wine, root vegetables', 60, 545, am(1.1, d) * ppa, { color: '#33291e', font: f });
  text(ctx, 'Contains dairy \u00b7 20% gratuity for six or more', 60, 690, am(0.8, d) * ppa, { color: '#4a3d2e', font: f });
}

function highwaySign(ctx, W, H, ppa) {
  const d = 60;
  ctx.fillStyle = '#05070b'; ctx.fillRect(0, 0, W, H);
  rr(ctx, 50, 110, W - 100, H - 260, 22, '#d9e2dc');
  rr(ctx, 62, 122, W - 124, H - 284, 14, '#0f5a33');
  text(ctx, 'EXIT 14', W / 2, 250, am(300, d) * ppa, { color: '#f5f7f2', align: 'center', weight: 700 });
  text(ctx, 'Riverside Dr', W / 2, 390, am(300, d) * ppa, { color: '#f5f7f2', align: 'center', weight: 700 });
  text(ctx, 'Hospital \u00b7 Airport  1 MILE', W / 2, 500, am(150, d) * ppa, { color: '#f5f7f2', align: 'center', weight: 600 });
  ctx.fillStyle = '#3a3f44'; ctx.fillRect(W * 0.2, H - 150, 24, 150); ctx.fillRect(W * 0.8 - 24, H - 150, 24, 150);
}

// ---------- backdrops: equirectangular, centre of the image is straight ahead ----------

const X = (W, az) => W / 2 + (az / 360) * W;
const Y = (H, el) => H / 2 - (el / 180) * H;

function bdDay(ctx, W, H) {
  let g = ctx.createLinearGradient(0, 0, 0, H / 2); g.addColorStop(0, '#4f93d1'); g.addColorStop(1, '#cfe4f3');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H / 2);
  g = ctx.createLinearGradient(0, H / 2, 0, H); g.addColorStop(0, '#8d949a'); g.addColorStop(1, '#4c5257');
  ctx.fillStyle = g; ctx.fillRect(0, H / 2, W, H / 2);
  ctx.fillStyle = 'rgba(255,255,255,.75)';
  for (let i = 0; i < 14; i++) { const x = (i * 577) % W, y = H * (0.12 + ((i * 37) % 20) / 100); ctx.beginPath(); ctx.ellipse(x, y, 90 + (i % 4) * 30, 18 + (i % 3) * 6, 0, 0, 7); ctx.fill(); }
  const cols = ['#b9a48c', '#9c8f86', '#c7b9a3', '#8497a6', '#a8a29a', '#b5876e'];
  for (let i = 0; i < 44; i++) {
    const az = -180 + i * 8.2; if (Math.abs(az) < 9) continue;
    const w = W * 0.019, h = H * (0.05 + ((i * 53) % 9) / 100); const x = X(W, az);
    ctx.fillStyle = cols[i % cols.length]; ctx.fillRect(x, H / 2 - h, w, h + 2);
    ctx.fillStyle = 'rgba(30,40,55,.45)';
    for (let r = 0; r < Math.floor(h / 14); r++) for (let c = 0; c < 3; c++) ctx.fillRect(x + 5 + c * (w / 3), H / 2 - h + 6 + r * 14, w / 5, 7);
  }
  for (let i = 0; i < 20; i++) { const az = -170 + i * 17.3; if (Math.abs(az) < 12) continue; const x = X(W, az);
    ctx.fillStyle = '#5a4630'; ctx.fillRect(x - 2, H / 2 - 26, 5, 30); ctx.fillStyle = '#3d7a45'; ctx.beginPath(); ctx.arc(x, H / 2 - 34, 17, 0, 7); ctx.fill(); }
  // road ahead and lane marks
  ctx.fillStyle = '#3c4146'; ctx.beginPath(); ctx.moveTo(X(W, -3), H / 2); ctx.lineTo(X(W, 3), H / 2); ctx.lineTo(X(W, 60), H); ctx.lineTo(X(W, -60), H); ctx.fill();
  ctx.fillStyle = '#e9e3b4'; for (let k = 0; k < 7; k++) { const y0 = H / 2 + 10 * Math.pow(1.75, k); ctx.fillRect(W / 2 - 2 - k, y0, 4 + 2 * k, 5 * Math.pow(1.6, k)); }
}

function bdHome(ctx, W, H) {
  ctx.fillStyle = '#e6dccb'; ctx.fillRect(0, 0, W, H);
  let g = ctx.createLinearGradient(0, 0, 0, H * 0.3); g.addColorStop(0, '#f5f1ea'); g.addColorStop(1, '#e6dccb');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H * 0.3);
  g = ctx.createLinearGradient(0, H * 0.6, 0, H); g.addColorStop(0, '#9b7650'); g.addColorStop(1, '#5e4329');
  ctx.fillStyle = g; ctx.fillRect(0, H * 0.6, W, H * 0.4);
  ctx.fillStyle = '#f7f3ec'; ctx.fillRect(0, H * 0.59, W, 10);
  // windows left and right, shelf behind, tv console ahead
  [-95, 95].forEach((az) => { const x = X(W, az); ctx.fillStyle = '#fff'; ctx.fillRect(x - 110, H * 0.27, 220, 250); ctx.fillStyle = '#bfe0f5'; ctx.fillRect(x - 98, H * 0.285, 93, 220); ctx.fillRect(x + 5, H * 0.285, 93, 220); });
  ctx.fillStyle = '#6b4a2b'; ctx.fillRect(X(W, -26), H * 0.56, X(W, 26) - X(W, -26), 46);
  ctx.fillStyle = '#16181b'; ctx.fillRect(X(W, -17), H * 0.37, X(W, 17) - X(W, -17), 190);
  ctx.fillStyle = '#27506b'; ctx.fillRect(X(W, -16), H * 0.38, X(W, 16) - X(W, -16), 172);
  ctx.fillStyle = '#7a5a3a'; for (let s = 0; s < 3; s++) ctx.fillRect(X(W, 150), H * (0.33 + s * 0.08), 260, 10);
  const bc = ['#b3261e', '#1f6feb', '#2d7a46', '#d9a520', '#6b4a8a'];
  for (let s = 0; s < 3; s++) for (let b = 0; b < 16; b++) { ctx.fillStyle = bc[(b + s) % 5]; ctx.fillRect(X(W, 150) + 8 + b * 15, H * (0.33 + s * 0.08) - 52, 12, 52); }
  ctx.fillStyle = '#7d8f6a'; ctx.beginPath(); ctx.ellipse(X(W, -50), H * 0.52, 50, 90, 0, 0, 7); ctx.fill();
  ctx.fillStyle = '#8a5a3c'; ctx.fillRect(X(W, -50) - 24, H * 0.59, 48, 44);
}

function bdRestaurant(ctx, W, H) {
  ctx.fillStyle = '#1c130d'; ctx.fillRect(0, 0, W, H);
  let g = ctx.createLinearGradient(0, H * 0.58, 0, H); g.addColorStop(0, '#2a1c12'); g.addColorStop(1, '#0d0806');
  ctx.fillStyle = g; ctx.fillRect(0, H * 0.58, W, H * 0.42);
  for (let i = 0; i < 12; i++) {
    const x = X(W, -165 + i * 30), y = H * 0.3;
    const r = ctx.createRadialGradient(x, y, 2, x, y, 190); r.addColorStop(0, 'rgba(255,196,120,.85)'); r.addColorStop(0.08, 'rgba(255,170,90,.35)'); r.addColorStop(1, 'rgba(255,150,60,0)');
    ctx.fillStyle = r; ctx.fillRect(x - 190, y - 190, 380, 380);
    ctx.fillStyle = '#0b0705'; ctx.fillRect(x - 1, 0, 2, y - 8);
    ctx.fillStyle = '#3a2718'; ctx.beginPath(); ctx.ellipse(x + 40, H * 0.62, 110, 16, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#ffd9a0'; ctx.beginPath(); ctx.ellipse(x + 40, H * 0.605, 3, 6, 0, 0, 7); ctx.fill();
  }
  ctx.fillStyle = '#3a2718'; ctx.fillRect(0, H * 0.72, W, 6);
}

function bdNight(ctx, W, H) {
  let g = ctx.createLinearGradient(0, 0, 0, H / 2); g.addColorStop(0, '#02040a'); g.addColorStop(1, '#0c1322');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H / 2);
  ctx.fillStyle = '#07080a'; ctx.fillRect(0, H / 2, W, H / 2);
  for (let i = 0; i < 40; i++) { const az = -180 + i * 9.1; if (Math.abs(az) < 10) continue; const x = X(W, az), h = H * (0.03 + ((i * 53) % 8) / 100);
    ctx.fillStyle = '#080b12'; ctx.fillRect(x, H / 2 - h, W * 0.02, h);
    ctx.fillStyle = 'rgba(255,214,150,.5)'; for (let r = 0; r < 3; r++) if ((i + r) % 3) ctx.fillRect(x + 6 + r * 10, H / 2 - h + 8 + ((i * r) % 3) * 9, 4, 4); }
  ctx.fillStyle = '#101216'; ctx.beginPath(); ctx.moveTo(X(W, -2.5), H / 2); ctx.lineTo(X(W, 2.5), H / 2); ctx.lineTo(X(W, 70), H); ctx.lineTo(X(W, -70), H); ctx.fill();
  ctx.fillStyle = 'rgba(230,224,170,.8)'; for (let k = 0; k < 7; k++) { const y0 = H / 2 + 10 * Math.pow(1.75, k); ctx.fillRect(W / 2 - 2 - k, y0, 4 + 2 * k, 5 * Math.pow(1.6, k)); }
  // wet-road reflections under the oncoming lights
  const r = ctx.createLinearGradient(0, H / 2, 0, H * 0.62); r.addColorStop(0, 'rgba(255,250,230,.28)'); r.addColorStop(1, 'rgba(255,250,230,0)');
  ctx.fillStyle = r; ctx.fillRect(X(W, -7), H / 2, X(W, -3) - X(W, -7), H * 0.12);
  // dashboard silhouette
  ctx.fillStyle = '#020203'; ctx.beginPath(); ctx.moveTo(0, H); ctx.lineTo(0, H * 0.74); ctx.quadraticCurveTo(W / 2, H * 0.66, W, H * 0.74); ctx.lineTo(W, H); ctx.fill();
}

// Lights for the night scene: az/el in degrees, size multiplier, colour.
const NIGHT_LIGHTS = [
  { az: -6.2, el: -1.2, s: 1.0, c: '#fff6e0' }, { az: -4.6, el: -1.2, s: 1.0, c: '#fff6e0' },   // oncoming car
  { az: -11.5, el: -0.6, s: 0.55, c: '#fff6e0' }, { az: -10.7, el: -0.6, s: 0.55, c: '#fff6e0' }, // farther car
  { az: 2.2, el: -1.0, s: 0.5, c: '#ff3b30' }, { az: 3.4, el: -1.0, s: 0.5, c: '#ff3b30' },       // tail lights ahead
  { az: 9, el: 7, s: 0.7, c: '#35d07f' },                                                          // traffic signal
  { az: -20, el: 11, s: 0.85, c: '#ffd9a0' }, { az: 22, el: 12, s: 0.85, c: '#ffd9a0' }, { az: 14, el: 6.5, s: 0.45, c: '#ffd9a0' }, { az: -14, el: 6, s: 0.45, c: '#ffd9a0' }, // street lights
];

export const SCENES = {
  day: {
    name: 'Out and about', sub: 'Daylight', backdrop: bdDay,
    cards: [
      { id: 'sign', label: 'Street sign', zone: 'Distance', where: 'across the intersection', dist: 25, patch: 250, paint: streetSign },
      { id: 'phone', label: 'Phone', zone: 'Intermediate', where: '20 in', dist: 0.5, patch: 300, paint: phone(false) },
      { id: 'label', label: 'Ingredients label', zone: 'Near', where: '16 in', dist: 0.4, patch: 300, paint: ingredients },
    ],
  },
  home: {
    name: 'At home', sub: 'Room light', backdrop: bdHome,
    cards: [
      { id: 'tv', label: 'Television', zone: 'Distance', where: '10 ft across the room', dist: 3, patch: 400, paint: tv },
      { id: 'pc', label: 'Computer', zone: 'Intermediate', where: 'email and a spreadsheet, 26 in', dist: 0.66, patch: 400, paint: computer },
      { id: 'pills', label: 'Pill bottle', zone: 'Near', where: '16 in', dist: 0.4, patch: 300, paint: pills },
    ],
  },
  dinner: {
    name: 'Restaurant', sub: 'Dim light', dim: true, backdrop: bdRestaurant,
    cards: [
      { id: 'board', label: 'Specials board', zone: 'Distance', where: '13 ft', dist: 4, patch: 300, paint: specials },
      { id: 'wine', label: 'Wine list on the table', zone: 'Intermediate', where: '26 in', dist: 0.66, patch: 400, paint: wineList },
      { id: 'menu', label: 'Menu', zone: 'Near', where: '16 in', dist: 0.4, patch: 300, paint: menu },
    ],
  },
  night: {
    name: 'Night driving', sub: 'Dark, oncoming lights', dim: true, night: true, backdrop: bdNight, lights: NIGHT_LIGHTS,
    cards: [
      { id: 'hwy', label: 'Highway sign', zone: 'Distance', where: '200 ft', dist: 60, patch: 250, paint: highwaySign },
      null, // centre left open for the road and oncoming lights
      { id: 'dashn', label: 'Dashboard', zone: 'Intermediate', where: '28 in', dist: 0.7, patch: 400, paint: dashboard(true) },
    ],
  },
};
export const SCENE_ORDER = ['day', 'home', 'dinner', 'night'];

// A single light source with the lens's halo pattern. All shapes and sizes are AUTHORED
// illustrations: real halos are smaller and vary from person to person.
export function paintLight(ctx, S, color, halo, k) {
  ctx.clearRect(0, 0, S, S);
  const c = S / 2;
  ctx.globalCompositeOperation = 'lighter';
  let g = ctx.createRadialGradient(c, c, 0, c, c, S * 0.47);
  g.addColorStop(0, hexA(color, 0.2 * halo.glow * k)); g.addColorStop(0.35, hexA(color, 0.07 * halo.glow * k)); g.addColorStop(1, hexA(color, 0));
  ctx.fillStyle = g; ctx.fillRect(0, 0, S, S);
  if (halo.star > 0) {
    const n = 16;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + (i % 2) * 0.11, len = S * 0.42 * Math.min(1, halo.star * k * (0.55 + ((i * 7) % 5) / 10));
      const lg = ctx.createLinearGradient(c, c, c + Math.cos(a) * len, c + Math.sin(a) * len);
      lg.addColorStop(0, hexA(color, 0.55)); lg.addColorStop(1, hexA(color, 0));
      ctx.strokeStyle = lg; ctx.lineWidth = 1.6 + halo.star; ctx.beginPath(); ctx.moveTo(c, c); ctx.lineTo(c + Math.cos(a) * len, c + Math.sin(a) * len); ctx.stroke();
    }
  }
  if (halo.rings > 0) {
    [[0.2, 0.42, 5], [0.31, 0.24, 4], [0.41, 0.12, 4]].forEach(([r, a, w]) => {
      ctx.strokeStyle = hexA(color, Math.min(0.9, a * k)); ctx.lineWidth = w; ctx.beginPath(); ctx.arc(c, c, S * r, 0, 7); ctx.stroke();
    });
  }
  g = ctx.createRadialGradient(c, c, 0, c, c, S * 0.07);
  g.addColorStop(0, '#ffffff'); g.addColorStop(0.45, hexA(color, 0.95)); g.addColorStop(1, hexA(color, 0));
  ctx.fillStyle = g; ctx.fillRect(0, 0, S, S);
  ctx.globalCompositeOperation = 'source-over';
}
function hexA(hex, a) {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${Math.max(0, Math.min(1, a))})`;
}
