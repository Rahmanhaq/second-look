// SECOND LOOK — scene painters. Every object in a plate is drawn from data
// ({kind,x,y,s,c,c2,text,flip}) so the left and right pictures come from one
// list; the right picture only differs where a registered difference mutates it.
'use strict';
const PW = 600, PH = 470; // logical panel size

function rr(g, x, y, w, h, r) {
  g.beginPath();
  g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath();
}
function circ(g, x, y, r) { g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); }
function tri(g, x1, y1, x2, y2, x3, y3) { g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.lineTo(x3, y3); g.closePath(); }
function ink(g, w) { g.strokeStyle = 'rgba(24,16,38,0.55)'; g.lineWidth = w || 2; g.stroke(); }

const PAINTERS = {
  lantern(g, o) {
    const s = o.s;
    g.strokeStyle = 'rgba(24,16,38,0.7)'; g.lineWidth = 2;
    g.beginPath(); g.moveTo(0, -s * 1.5); g.lineTo(0, -s * 0.72); g.stroke();
    const glow = g.createRadialGradient(0, 0, 2, 0, 0, s * 1.15);
    glow.addColorStop(0, 'rgba(255,214,120,0.55)'); glow.addColorStop(1, 'rgba(255,214,120,0)');
    g.fillStyle = glow; circ(g, 0, 0, s * 1.15); g.fill();
    g.fillStyle = o.c; rr(g, -s * 0.52, -s * 0.72, s * 1.04, s * 1.44, s * 0.42); g.fill(); ink(g);
    g.strokeStyle = 'rgba(24,16,38,0.35)'; g.lineWidth = 1.6;
    for (const dx of [-0.3, 0, 0.3]) { g.beginPath(); g.moveTo(dx * s, -s * 0.7); g.quadraticCurveTo(dx * s * 1.5, 0, dx * s, s * 0.7); g.stroke(); }
    g.fillStyle = '#ffd678'; circ(g, 0, 0, s * 0.2); g.fill();
    g.fillStyle = '#3a2b4d'; rr(g, -s * 0.3, -s * 0.88, s * 0.6, s * 0.18, 3); g.fill();
    rr(g, -s * 0.3, s * 0.7, s * 0.6, s * 0.18, 3); g.fill();
    g.strokeStyle = o.c2 || '#e8b64c'; g.lineWidth = 2.4;
    g.beginPath(); g.moveTo(0, s * 0.88); g.lineTo(0, s * 1.25); g.stroke();
  },
  moon(g, o) {
    g.fillStyle = o.c || '#f6e7b8'; circ(g, 0, 0, o.s); g.fill(); ink(g, 1.6);
    g.fillStyle = 'rgba(210,180,110,0.55)';
    circ(g, -o.s * 0.35, -o.s * 0.2, o.s * 0.18); g.fill();
    circ(g, o.s * 0.3, o.s * 0.35, o.s * 0.13); g.fill();
    circ(g, o.s * 0.45, -o.s * 0.4, o.s * 0.1); g.fill();
  },
  star(g, o) {
    g.fillStyle = o.c || '#ffe9a8'; g.beginPath();
    for (let i = 0; i < 10; i++) {
      const r = i % 2 ? o.s * 0.45 : o.s, a = -Math.PI / 2 + i * Math.PI / 5;
      const x = Math.cos(a) * r, y = Math.sin(a) * r;
      i ? g.lineTo(x, y) : g.moveTo(x, y);
    }
    g.closePath(); g.fill();
  },
  spark(g, o) { // four-point glint
    g.fillStyle = o.c || '#fff3c4'; g.beginPath();
    g.moveTo(0, -o.s); g.quadraticCurveTo(o.s * 0.16, -o.s * 0.16, o.s, 0);
    g.quadraticCurveTo(o.s * 0.16, o.s * 0.16, 0, o.s);
    g.quadraticCurveTo(-o.s * 0.16, o.s * 0.16, -o.s, 0);
    g.quadraticCurveTo(-o.s * 0.16, -o.s * 0.16, 0, -o.s); g.fill();
  },
  cloud(g, o) {
    g.fillStyle = o.c; const s = o.s;
    circ(g, -s * 0.55, s * 0.12, s * 0.42); g.fill();
    circ(g, 0, -s * 0.16, s * 0.55); g.fill();
    circ(g, s * 0.58, s * 0.12, s * 0.4); g.fill();
    rr(g, -s * 0.95, s * 0.05, s * 1.9, s * 0.42, s * 0.2); g.fill();
  },
  house(g, o) {
    const s = o.s;
    g.fillStyle = o.c; rr(g, -s * 0.62, -s * 0.1, s * 1.24, s * 1.15, 3); g.fill(); ink(g);
    g.fillStyle = o.c2 || '#7a3b4f'; tri(g, -s * 0.78, -s * 0.08, s * 0.78, -s * 0.08, 0, -s * 0.85); g.fill(); ink(g);
    g.fillStyle = '#ffe2a0'; rr(g, -s * 0.42, s * 0.12, s * 0.3, s * 0.36, 2); g.fill(); ink(g, 1.6);
    rr(g, s * 0.14, s * 0.12, s * 0.3, s * 0.36, 2); g.fill(); ink(g, 1.6);
    g.fillStyle = '#4a3358'; rr(g, -s * 0.14, s * 0.52, s * 0.28, s * 0.53, 4); g.fill();
    g.fillStyle = '#ffd678'; circ(g, s * 0.07, s * 0.8, 2.6); g.fill();
  },
  chimney(g, o) {
    const s = o.s;
    g.fillStyle = o.c; rr(g, -s * 0.3, -s * 0.7, s * 0.6, s * 1.4, 2); g.fill(); ink(g);
    g.fillStyle = 'rgba(24,16,38,0.35)'; rr(g, -s * 0.38, -s * 0.85, s * 0.76, s * 0.22, 2); g.fill();
    g.fillStyle = 'rgba(240,240,250,0.75)';
    circ(g, s * 0.1, -s * 1.15, s * 0.24); g.fill();
    circ(g, s * 0.42, -s * 1.45, s * 0.32); g.fill();
    circ(g, s * 0.85, -s * 1.7, s * 0.4); g.fill();
  },
  window(g, o) {
    const s = o.s;
    g.fillStyle = '#3a2b4d'; rr(g, -s * 0.55, -s * 0.7, s * 1.1, s * 1.4, 4); g.fill();
    g.fillStyle = o.c; rr(g, -s * 0.44, -s * 0.59, s * 0.88, s * 1.18, 3); g.fill();
    g.strokeStyle = '#3a2b4d'; g.lineWidth = 3;
    g.beginPath(); g.moveTo(0, -s * 0.59); g.lineTo(0, s * 0.59);
    g.moveTo(-s * 0.44, 0); g.lineTo(s * 0.44, 0); g.stroke();
    if (o.c2) { g.fillStyle = o.c2; tri(g, -s * 0.44, -s * 0.59, -s * 0.1, -s * 0.59, -s * 0.44, s * 0.1); g.fill();
      tri(g, s * 0.44, -s * 0.59, s * 0.1, -s * 0.59, s * 0.44, s * 0.1); g.fill(); }
  },
  tree(g, o) {
    const s = o.s;
    g.fillStyle = '#5a3d2b'; rr(g, -s * 0.09, s * 0.25, s * 0.18, s * 0.85, 3); g.fill();
    g.fillStyle = o.c;
    circ(g, -s * 0.42, s * 0.05, s * 0.46); g.fill(); ink(g, 1.6);
    circ(g, s * 0.42, s * 0.05, s * 0.46); g.fill(); ink(g, 1.6);
    circ(g, 0, -s * 0.42, s * 0.58); g.fill(); ink(g, 1.6);
    g.fillStyle = o.c2 || '#e85d75';
    for (const [dx, dy] of [[-0.3, -0.5], [0.25, -0.65], [0.05, -0.15], [-0.5, 0.05], [0.48, 0.12], [-0.12, -0.85]]) {
      circ(g, dx * s, dy * s, s * 0.07); g.fill();
    }
  },
  pine(g, o) {
    const s = o.s;
    g.fillStyle = '#5a3d2b'; rr(g, -s * 0.08, s * 0.7, s * 0.16, s * 0.45, 2); g.fill();
    g.fillStyle = o.c;
    tri(g, -s * 0.62, s * 0.78, s * 0.62, s * 0.78, 0, -s * 0.1); g.fill(); ink(g, 1.6);
    tri(g, -s * 0.5, s * 0.28, s * 0.5, s * 0.28, 0, -s * 0.62); g.fill(); ink(g, 1.6);
    tri(g, -s * 0.36, -s * 0.22, s * 0.36, -s * 0.22, 0, -s * 1.05); g.fill(); ink(g, 1.6);
  },
  lamp(g, o) {
    const s = o.s;
    g.strokeStyle = '#2c2138'; g.lineWidth = 5;
    g.beginPath(); g.moveTo(0, s * 1.5); g.lineTo(0, -s * 0.7); g.stroke();
    g.lineWidth = 3; g.beginPath(); g.moveTo(-s * 0.35, s * 1.5); g.lineTo(s * 0.35, s * 1.5); g.stroke();
    const glow = g.createRadialGradient(0, -s, 2, 0, -s, s * 1.2);
    glow.addColorStop(0, 'rgba(255,220,140,0.6)'); glow.addColorStop(1, 'rgba(255,220,140,0)');
    g.fillStyle = glow; circ(g, 0, -s, s * 1.2); g.fill();
    g.fillStyle = o.c || '#ffd678'; circ(g, 0, -s, s * 0.34); g.fill(); ink(g);
    g.fillStyle = '#2c2138'; tri(g, -s * 0.5, -s * 1.28, s * 0.5, -s * 1.28, 0, -s * 1.68); g.fill();
  },
  stall(g, o) {
    const s = o.s;
    g.fillStyle = '#6b4a2f'; rr(g, -s * 0.85, s * 0.25, s * 1.7, s * 0.95, 3); g.fill(); ink(g);
    g.strokeStyle = 'rgba(24,16,38,0.4)'; g.lineWidth = 2;
    for (const dx of [-0.45, 0, 0.45]) { g.beginPath(); g.moveTo(dx * s, s * 0.3); g.lineTo(dx * s, s * 1.15); g.stroke(); }
    g.fillStyle = '#4a3358';
    rr(g, -s * 0.92, -s * 0.55, s * 0.1, s * 0.85, 2); g.fill();
    rr(g, s * 0.82, -s * 0.55, s * 0.1, s * 0.85, 2); g.fill();
    for (let i = 0; i < 6; i++) {
      g.fillStyle = i % 2 ? '#f3e5cf' : o.c;
      const x = -s * 1.02 + i * s * 0.34;
      g.beginPath(); g.moveTo(x, -s * 0.95); g.lineTo(x + s * 0.34, -s * 0.95);
      g.lineTo(x + s * 0.4, -s * 0.42); g.arc(x + s * 0.2, -s * 0.42, s * 0.2, 0, Math.PI); g.lineTo(x - s * 0.06, -s * 0.42);
      g.closePath(); g.fill(); ink(g, 1.4);
    }
    g.fillStyle = o.c2 || '#e8b64c';
    for (const dx of [-0.58, -0.3, 0, 0.3, 0.58]) { circ(g, dx * s, s * 0.08, s * 0.16); g.fill(); ink(g, 1.4); }
    g.fillStyle = '#f3e5cf';
    for (const dx of [-0.44, -0.15, 0.15, 0.44]) { circ(g, dx * s, -s * 0.14, s * 0.11); g.fill(); ink(g, 1.2); }
    g.fillStyle = o.c;
    for (const dx of [-0.58, 0, 0.58]) { rr(g, dx * s - s * 0.09, s * 0.52, s * 0.18, s * 0.34, 3); g.fill(); ink(g, 1.2); }
  },
  crate(g, o) {
    const s = o.s;
    g.fillStyle = o.c || '#a9743f'; rr(g, -s * 0.6, -s * 0.6, s * 1.2, s * 1.2, 3); g.fill(); ink(g);
    g.strokeStyle = 'rgba(24,16,38,0.45)'; g.lineWidth = 3;
    g.strokeRect(-s * 0.6, -s * 0.6, s * 1.2, s * 1.2);
    g.beginPath(); g.moveTo(-s * 0.6, -s * 0.6); g.lineTo(s * 0.6, s * 0.6);
    g.moveTo(s * 0.6, -s * 0.6); g.lineTo(-s * 0.6, s * 0.6); g.stroke();
  },
  barrel(g, o) {
    const s = o.s;
    g.fillStyle = o.c || '#8a5a33';
    g.beginPath(); g.moveTo(-s * 0.42, -s * 0.75); g.quadraticCurveTo(-s * 0.68, 0, -s * 0.42, s * 0.75);
    g.lineTo(s * 0.42, s * 0.75); g.quadraticCurveTo(s * 0.68, 0, s * 0.42, -s * 0.75); g.closePath(); g.fill(); ink(g);
    g.strokeStyle = '#3a2b4d'; g.lineWidth = 4;
    for (const dy of [-0.45, 0, 0.45]) { g.beginPath(); g.moveTo(-s * 0.55, dy * s); g.quadraticCurveTo(0, dy * s + s * 0.08, s * 0.55, dy * s); g.stroke(); }
    g.fillStyle = 'rgba(255,235,200,0.5)'; g.beginPath(); g.ellipse(0, -s * 0.75, s * 0.42, s * 0.12, 0, 0, Math.PI * 2); g.fill();
  },
  boat(g, o) {
    const s = o.s;
    g.strokeStyle = '#4a3358'; g.lineWidth = 4;
    g.beginPath(); g.moveTo(0, s * 0.15); g.lineTo(0, -s * 1.45); g.stroke();
    g.fillStyle = o.c2 || '#f3e5cf';
    tri(g, s * 0.06, -s * 1.4, s * 0.06, -s * 0.05, s * 0.78, -s * 0.05); g.fill(); ink(g, 1.6);
    tri(g, -s * 0.06, -s * 1.25, -s * 0.06, -s * 0.05, -s * 0.6, -s * 0.05); g.fill(); ink(g, 1.6);
    g.fillStyle = o.c;
    g.beginPath(); g.moveTo(-s * 1.05, s * 0.12); g.lineTo(s * 1.05, s * 0.12);
    g.lineTo(s * 0.72, s * 0.72); g.lineTo(-s * 0.72, s * 0.72); g.closePath(); g.fill(); ink(g);
    g.strokeStyle = 'rgba(255,240,210,0.8)'; g.lineWidth = 3;
    g.beginPath(); g.moveTo(-s * 0.95, s * 0.32); g.lineTo(s * 0.95, s * 0.32); g.stroke();
  },
  flag(g, o) {
    const s = o.s;
    g.strokeStyle = '#3a2b4d'; g.lineWidth = 3.4;
    g.beginPath(); g.moveTo(0, s * 1.1); g.lineTo(0, -s * 1.1); g.stroke();
    g.fillStyle = o.c;
    g.beginPath(); g.moveTo(0, -s * 1.1);
    g.quadraticCurveTo(s * 0.55, -s * 1.28, s * 1.15, -s * 0.92);
    g.quadraticCurveTo(s * 0.55, -s * 0.72, 0, -s * 0.55); g.closePath(); g.fill(); ink(g, 1.6);
    g.fillStyle = '#3a2b4d'; circ(g, 0, -s * 1.18, s * 0.09); g.fill();
  },
  lighthouse(g, o) {
    const s = o.s;
    const beam = g.createLinearGradient(0, -s * 1.5, s * 3.4, -s * 1.1);
    beam.addColorStop(0, 'rgba(255,230,150,0.5)'); beam.addColorStop(1, 'rgba(255,230,150,0)');
    g.fillStyle = beam; tri(g, s * 0.2, -s * 1.62, s * 3.4, -s * 2.0, s * 3.4, -s * 0.7); g.fill();
    for (let i = 0; i < 4; i++) {
      g.fillStyle = i % 2 ? '#f3e5cf' : o.c;
      const w0 = s * (0.52 - i * 0.05), w1 = s * (0.47 - i * 0.05), y0 = s * 1.1 - i * s * 0.58;
      g.beginPath(); g.moveTo(-w0, y0); g.lineTo(w0, y0); g.lineTo(w1, y0 - s * 0.58); g.lineTo(-w1, y0 - s * 0.58);
      g.closePath(); g.fill(); ink(g, 1.6);
    }
    g.fillStyle = '#ffd678'; rr(g, -s * 0.3, -s * 1.78, s * 0.6, s * 0.5, 3); g.fill(); ink(g);
    g.fillStyle = '#3a2b4d'; tri(g, -s * 0.45, -s * 1.78, s * 0.45, -s * 1.78, 0, -s * 2.25); g.fill();
    g.fillStyle = '#3a2b4d'; rr(g, -s * 0.14, s * 0.55, s * 0.28, s * 0.55, 5); g.fill();
  },
  book(g, o) {
    const s = o.s;
    g.fillStyle = o.c; rr(g, -s * 0.34, -s * 0.85, s * 0.68, s * 1.7, 3); g.fill(); ink(g, 1.6);
    g.fillStyle = 'rgba(255,240,210,0.85)';
    rr(g, -s * 0.34, -s * 0.62, s * 0.68, s * 0.13, 1); g.fill();
    rr(g, -s * 0.34, s * 0.5, s * 0.68, s * 0.13, 1); g.fill();
    g.fillStyle = o.c2 || '#ffd678'; circ(g, 0, -s * 0.05, s * 0.13); g.fill();
  },
  candle(g, o) {
    const s = o.s;
    const glow = g.createRadialGradient(0, -s * 0.85, 2, 0, -s * 0.85, s * 1.1);
    glow.addColorStop(0, 'rgba(255,205,110,0.55)'); glow.addColorStop(1, 'rgba(255,205,110,0)');
    g.fillStyle = glow; circ(g, 0, -s * 0.85, s * 1.1); g.fill();
    g.fillStyle = o.c || '#f3e5cf'; rr(g, -s * 0.3, -s * 0.45, s * 0.6, s * 1.35, 4); g.fill(); ink(g, 1.6);
    g.fillStyle = '#ffb347';
    g.beginPath(); g.moveTo(0, -s * 1.25); g.quadraticCurveTo(s * 0.3, -s * 0.8, 0, -s * 0.55);
    g.quadraticCurveTo(-s * 0.3, -s * 0.8, 0, -s * 1.25); g.fill();
    g.fillStyle = '#fff0b8'; circ(g, 0, -s * 0.78, s * 0.1); g.fill();
    g.fillStyle = '#8a6a3f'; g.beginPath(); g.ellipse(0, s * 0.95, s * 0.55, s * 0.13, 0, 0, Math.PI * 2); g.fill();
  },
  cup(g, o) {
    const s = o.s;
    g.strokeStyle = 'rgba(240,240,250,0.8)'; g.lineWidth = 2.6;
    for (const dx of [-0.2, 0.18]) {
      g.beginPath(); g.moveTo(dx * s, -s * 0.75);
      g.quadraticCurveTo(dx * s + s * 0.22, -s * 1.05, dx * s, -s * 1.35); g.stroke();
    }
    g.fillStyle = o.c;
    g.beginPath(); g.moveTo(-s * 0.62, -s * 0.5); g.lineTo(s * 0.62, -s * 0.5);
    g.quadraticCurveTo(s * 0.55, s * 0.45, 0, s * 0.5);
    g.quadraticCurveTo(-s * 0.55, s * 0.45, -s * 0.62, -s * 0.5); g.fill(); ink(g, 1.6);
    g.strokeStyle = o.c; g.lineWidth = s * 0.16;
    g.beginPath(); g.arc(s * 0.78, -s * 0.05, s * 0.32, -1.2, 1.2); g.stroke();
    g.fillStyle = o.c2 || '#f3e5cf'; g.beginPath(); g.ellipse(0, s * 0.68, s * 0.85, s * 0.16, 0, 0, Math.PI * 2); g.fill(); ink(g, 1.4);
    g.fillStyle = 'rgba(255,240,210,0.9)'; circ(g, 0, -s * 0.02, s * 0.14); g.fill();
  },
  teapot(g, o) {
    const s = o.s;
    g.fillStyle = o.c;
    g.beginPath(); g.ellipse(0, s * 0.15, s * 0.78, s * 0.62, 0, 0, Math.PI * 2); g.fill(); ink(g);
    g.beginPath(); g.moveTo(s * 0.62, -s * 0.1); g.quadraticCurveTo(s * 1.25, -s * 0.55, s * 1.3, -s * 0.85);
    g.lineTo(s * 1.02, -s * 0.5); g.quadraticCurveTo(s * 0.85, -s * 0.25, s * 0.7, s * 0.15); g.closePath(); g.fill(); ink(g, 1.6);
    g.strokeStyle = o.c; g.lineWidth = s * 0.17;
    g.beginPath(); g.arc(-s * 0.85, s * 0.05, s * 0.4, 1.9, 4.4); g.stroke();
    g.fillStyle = o.c2 || '#ffd678'; circ(g, 0, -s * 0.55, s * 0.16); g.fill(); ink(g, 1.4);
    g.fillStyle = 'rgba(255,240,210,0.85)';
    for (const dx of [-0.38, 0, 0.38]) { circ(g, dx * s, s * 0.22, s * 0.1); g.fill(); }
  },
  clock(g, o) {
    const s = o.s;
    g.fillStyle = o.c2 || '#6b4a2f'; circ(g, 0, 0, s); g.fill(); ink(g);
    g.fillStyle = '#f7ecd2'; circ(g, 0, 0, s * 0.82); g.fill();
    g.fillStyle = '#3a2b4d';
    for (let i = 0; i < 12; i++) {
      const a = i * Math.PI / 6;
      circ(g, Math.cos(a) * s * 0.68, Math.sin(a) * s * 0.68, i % 3 ? 2 : 3.4); g.fill();
    }
    const hr = (o.hour ?? 10), mn = (o.min ?? 8);
    g.strokeStyle = '#3a2b4d'; g.lineCap = 'round';
    g.lineWidth = s * 0.11; g.beginPath(); g.moveTo(0, 0);
    g.lineTo(Math.cos((hr / 12) * Math.PI * 2 - Math.PI / 2) * s * 0.42,
             Math.sin((hr / 12) * Math.PI * 2 - Math.PI / 2) * s * 0.42); g.stroke();
    g.lineWidth = s * 0.07; g.beginPath(); g.moveTo(0, 0);
    g.lineTo(Math.cos((mn / 60) * Math.PI * 2 - Math.PI / 2) * s * 0.62,
             Math.sin((mn / 60) * Math.PI * 2 - Math.PI / 2) * s * 0.62); g.stroke();
    g.fillStyle = o.c || '#c94f6d'; circ(g, 0, 0, s * 0.09); g.fill();
  },
  sign(g, o) {
    const s = o.s;
    g.fillStyle = '#4a3358'; rr(g, -s * 0.07, s * 0.35, s * 0.14, s * 1.15, 2); g.fill();
    g.fillStyle = o.c; rr(g, -s * 1.05, -s * 0.62, s * 2.1, s * 1.05, 6); g.fill(); ink(g);
    g.strokeStyle = 'rgba(255,240,210,0.75)'; g.lineWidth = 2.4;
    rr(g, -s * 0.94, -s * 0.51, s * 1.88, s * 0.83, 4); g.stroke();
    g.fillStyle = o.c2 || '#fff3d6';
    g.font = `900 ${Math.round(s * 0.62)}px Georgia, serif`;
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(o.text || '?', 0, -s * 0.07);
  },
  cat(g, o) {
    const s = o.s;
    g.strokeStyle = o.c; g.lineWidth = s * 0.24; g.lineCap = 'round';
    g.beginPath(); g.moveTo(s * 0.55, s * 0.55);
    g.quadraticCurveTo(s * 1.15, s * 0.3, s * 1.05, -s * 0.45); g.stroke();
    g.fillStyle = o.c;
    g.beginPath(); g.ellipse(0, s * 0.35, s * 0.62, s * 0.52, 0, 0, Math.PI * 2); g.fill(); ink(g, 1.6);
    circ(g, -s * 0.18, -s * 0.42, s * 0.42); g.fill(); ink(g, 1.6);
    tri(g, -s * 0.55, -s * 0.68, -s * 0.42, -s * 1.12, -s * 0.14, -s * 0.78); g.fill(); ink(g, 1.4);
    tri(g, s * 0.02, -s * 0.78, s * 0.2, -s * 1.1, s * 0.26, -s * 0.62); g.fill(); ink(g, 1.4);
    g.fillStyle = '#ffd678';
    circ(g, -s * 0.34, -s * 0.45, s * 0.07); g.fill();
    circ(g, -s * 0.02, -s * 0.45, s * 0.07); g.fill();
    g.fillStyle = '#e88aa0'; tri(g, -s * 0.24, -s * 0.3, -s * 0.12, -s * 0.3, -s * 0.18, -s * 0.2); g.fill();
  },
  bird(g, o) {
    const s = o.s;
    g.fillStyle = o.c;
    g.beginPath(); g.ellipse(0, 0, s * 0.72, s * 0.5, -0.25, 0, Math.PI * 2); g.fill(); ink(g, 1.6);
    circ(g, s * 0.55, -s * 0.42, s * 0.34); g.fill(); ink(g, 1.6);
    g.fillStyle = o.c2 || '#f0a13c'; tri(g, s * 0.85, -s * 0.5, s * 1.3, -s * 0.36, s * 0.85, -s * 0.24); g.fill();
    g.fillStyle = 'rgba(24,16,38,0.28)';
    g.beginPath(); g.ellipse(-s * 0.1, s * 0.02, s * 0.44, s * 0.26, -0.4, 0, Math.PI * 2); g.fill();
    tri(g, -s * 0.62, s * 0.12, -s * 1.25, s * 0.5, -s * 0.5, s * 0.42); g.fillStyle = o.c; g.fill();
    g.fillStyle = '#241832'; circ(g, s * 0.63, -s * 0.5, s * 0.07); g.fill();
    g.strokeStyle = '#4a3358'; g.lineWidth = 2.4;
    g.beginPath(); g.moveTo(-s * 0.1, s * 0.48); g.lineTo(-s * 0.1, s * 0.78);
    g.moveTo(s * 0.22, s * 0.46); g.lineTo(s * 0.22, s * 0.78); g.stroke();
  },
  owl(g, o) {
    const s = o.s;
    g.fillStyle = o.c;
    g.beginPath(); g.ellipse(0, 0, s * 0.62, s * 0.82, 0, 0, Math.PI * 2); g.fill(); ink(g, 1.6);
    tri(g, -s * 0.55, -s * 0.62, -s * 0.3, -s * 1.05, -s * 0.08, -s * 0.7); g.fill();
    tri(g, s * 0.55, -s * 0.62, s * 0.3, -s * 1.05, s * 0.08, -s * 0.7); g.fill();
    g.fillStyle = '#f3e5cf'; g.beginPath(); g.ellipse(0, s * 0.35, s * 0.4, s * 0.45, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#fff8e6';
    circ(g, -s * 0.27, -s * 0.38, s * 0.24); g.fill();
    circ(g, s * 0.27, -s * 0.38, s * 0.24); g.fill();
    g.fillStyle = '#241832';
    circ(g, -s * 0.27, -s * 0.38, s * 0.11); g.fill();
    circ(g, s * 0.27, -s * 0.38, s * 0.11); g.fill();
    g.fillStyle = '#f0a13c'; tri(g, -s * 0.1, -s * 0.14, s * 0.1, -s * 0.14, 0, s * 0.02); g.fill();
  },
  flower(g, o) {
    const s = o.s;
    g.strokeStyle = '#3f7a4a'; g.lineWidth = 3.4;
    g.beginPath(); g.moveTo(0, s * 1.1); g.quadraticCurveTo(s * 0.12, s * 0.4, 0, -s * 0.1); g.stroke();
    g.fillStyle = '#4c9459';
    g.beginPath(); g.ellipse(-s * 0.3, s * 0.55, s * 0.32, s * 0.14, -0.6, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.ellipse(s * 0.3, s * 0.75, s * 0.32, s * 0.14, 0.6, 0, Math.PI * 2); g.fill();
    g.fillStyle = o.c;
    for (let i = 0; i < 6; i++) {
      const a = i * Math.PI / 3;
      g.beginPath(); g.ellipse(Math.cos(a) * s * 0.42, -s * 0.35 + Math.sin(a) * s * 0.42, s * 0.34, s * 0.22, a, 0, Math.PI * 2);
      g.fill(); ink(g, 1.2);
    }
    g.fillStyle = o.c2 || '#ffd678'; circ(g, 0, -s * 0.35, s * 0.24); g.fill(); ink(g, 1.4);
  },
  mushroom(g, o) {
    const s = o.s;
    g.fillStyle = '#f3e5cf'; rr(g, -s * 0.26, -s * 0.05, s * 0.52, s * 0.85, 6); g.fill(); ink(g, 1.6);
    g.fillStyle = o.c;
    g.beginPath(); g.arc(0, -s * 0.02, s * 0.85, Math.PI, 0); g.closePath(); g.fill(); ink(g);
    g.fillStyle = 'rgba(255,248,230,0.92)';
    for (const [dx, dy, r] of [[-0.42, -0.42, 0.14], [0.1, -0.62, 0.17], [0.48, -0.3, 0.12], [-0.05, -0.25, 0.1]]) {
      circ(g, dx * s, dy * s, r * s); g.fill();
    }
  },
  bottle(g, o) {
    const s = o.s;
    g.fillStyle = o.c;
    g.beginPath();
    g.moveTo(-s * 0.42, s * 0.95); g.lineTo(-s * 0.42, -s * 0.1);
    g.quadraticCurveTo(-s * 0.42, -s * 0.45, -s * 0.16, -s * 0.62);
    g.lineTo(-s * 0.16, -s * 1.0); g.lineTo(s * 0.16, -s * 1.0); g.lineTo(s * 0.16, -s * 0.62);
    g.quadraticCurveTo(s * 0.42, -s * 0.45, s * 0.42, -s * 0.1);
    g.lineTo(s * 0.42, s * 0.95); g.closePath(); g.fill(); ink(g, 1.6);
    g.fillStyle = 'rgba(255,255,255,0.35)'; rr(g, -s * 0.3, -s * 0.05, s * 0.16, s * 0.85, 4); g.fill();
    g.fillStyle = o.c2 || '#e8d9b0'; rr(g, -s * 0.28, s * 0.18, s * 0.56, s * 0.48, 3); g.fill(); ink(g, 1.2);
    g.fillStyle = '#8a6a3f'; rr(g, -s * 0.15, -s * 1.22, s * 0.3, s * 0.26, 3); g.fill();
  },
  potion(g, o) {
    const s = o.s;
    g.fillStyle = o.c; circ(g, 0, s * 0.35, s * 0.68); g.fill(); ink(g, 1.6);
    g.fillRect(-s * 0.17, -s * 0.85, s * 0.34, s * 0.6); ink(g, 1.4);
    g.fillStyle = 'rgba(255,255,255,0.5)';
    circ(g, -s * 0.28, s * 0.18, s * 0.13); g.fill();
    circ(g, s * 0.18, s * 0.55, s * 0.09); g.fill();
    circ(g, s * 0.34, s * 0.12, s * 0.07); g.fill();
    g.fillStyle = '#8a6a3f'; rr(g, -s * 0.2, -s * 1.08, s * 0.4, s * 0.28, 3); g.fill();
  },
  hat(g, o) {
    const s = o.s;
    g.fillStyle = o.c;
    g.beginPath(); g.ellipse(0, s * 0.42, s * 1.05, s * 0.26, 0, 0, Math.PI * 2); g.fill(); ink(g, 1.6);
    rr(g, -s * 0.52, -s * 0.78, s * 1.04, s * 1.2, 6); g.fill(); ink(g, 1.6);
    g.fillStyle = o.c2 || '#ffd678'; rr(g, -s * 0.52, s * 0.08, s * 1.04, s * 0.3, 2); g.fill();
    circ(g, s * 0.3, s * 0.23, s * 0.11); g.fillStyle = '#fff3d6'; g.fill();
  },
  umbrella(g, o) {
    const s = o.s;
    g.strokeStyle = '#4a3358'; g.lineWidth = 4; g.lineCap = 'round';
    g.beginPath(); g.moveTo(0, -s * 0.2); g.lineTo(0, s * 1.15);
    g.arc(s * 0.22, s * 1.15, s * 0.22, Math.PI, 0, true); g.stroke();
    for (let i = 0; i < 6; i++) {
      g.fillStyle = i % 2 ? '#f3e5cf' : o.c;
      const a0 = Math.PI + i * Math.PI / 6, a1 = Math.PI + (i + 1) * Math.PI / 6;
      const x0 = Math.cos(a0) * s * 1.25, y0 = -s * 0.25 + Math.sin(a0) * s * 0.95;
      const x1 = Math.cos(a1) * s * 1.25, y1 = -s * 0.25 + Math.sin(a1) * s * 0.95;
      g.beginPath(); g.moveTo(0, -s * 0.25); g.lineTo(x0, y0);
      g.quadraticCurveTo((x0 + x1) / 2, Math.max(y0, y1) + s * 0.22, x1, y1);
      g.closePath(); g.fill(); ink(g, 1.3);
    }
    g.fillStyle = '#4a3358'; circ(g, 0, -s * 1.28, s * 0.09); g.fill();
  },
  bell(g, o) {
    const s = o.s;
    g.fillStyle = o.c || '#e8b64c';
    g.beginPath(); g.moveTo(-s * 0.62, s * 0.55);
    g.quadraticCurveTo(-s * 0.55, -s * 0.55, 0, -s * 0.72);
    g.quadraticCurveTo(s * 0.55, -s * 0.55, s * 0.62, s * 0.55);
    g.closePath(); g.fill(); ink(g, 1.6);
    rr(g, -s * 0.72, s * 0.5, s * 1.44, s * 0.24, 5); g.fill(); ink(g, 1.6);
    g.fillStyle = '#8a6a3f'; circ(g, 0, s * 0.92, s * 0.17); g.fill();
    circ(g, 0, -s * 0.85, s * 0.15); g.fill();
    g.strokeStyle = 'rgba(255,248,220,0.8)'; g.lineWidth = 3;
    g.beginPath(); g.moveTo(-s * 0.35, -s * 0.35); g.quadraticCurveTo(-s * 0.45, s * 0.1, -s * 0.42, s * 0.42); g.stroke();
  },
  key(g, o) {
    const s = o.s;
    g.strokeStyle = o.c || '#e8b64c'; g.lineWidth = s * 0.22; g.lineCap = 'round';
    circ(g, -s * 0.55, 0, s * 0.42); g.stroke();
    g.beginPath(); g.moveTo(-s * 0.15, 0); g.lineTo(s * 1.05, 0); g.stroke();
    g.lineWidth = s * 0.18;
    g.beginPath(); g.moveTo(s * 0.72, 0); g.lineTo(s * 0.72, s * 0.45);
    g.moveTo(s * 1.02, 0); g.lineTo(s * 1.02, s * 0.6); g.stroke();
  },
  fish(g, o) {
    const s = o.s;
    g.fillStyle = o.c;
    g.beginPath(); g.ellipse(0, 0, s * 0.85, s * 0.45, 0, 0, Math.PI * 2); g.fill(); ink(g, 1.6);
    tri(g, -s * 0.72, 0, -s * 1.3, -s * 0.5, -s * 1.3, s * 0.5); g.fill(); ink(g, 1.6);
    g.fillStyle = o.c2 || 'rgba(255,240,210,0.85)';
    g.beginPath(); g.ellipse(s * 0.05, s * 0.14, s * 0.5, s * 0.24, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#241832'; circ(g, s * 0.55, -s * 0.14, s * 0.09); g.fill();
    g.strokeStyle = 'rgba(24,16,38,0.4)'; g.lineWidth = 2.2;
    g.beginPath(); g.arc(s * 0.3, 0, s * 0.32, -1.1, 1.1); g.stroke();
  },
  shell(g, o) {
    const s = o.s;
    g.fillStyle = o.c;
    g.beginPath(); g.moveTo(0, s * 0.65);
    g.quadraticCurveTo(-s * 0.95, s * 0.2, -s * 0.7, -s * 0.55);
    g.quadraticCurveTo(0, -s * 1.0, s * 0.7, -s * 0.55);
    g.quadraticCurveTo(s * 0.95, s * 0.2, 0, s * 0.65); g.fill(); ink(g, 1.6);
    g.strokeStyle = 'rgba(24,16,38,0.35)'; g.lineWidth = 2.2;
    for (const a of [-0.9, -0.45, 0, 0.45, 0.9]) {
      g.beginPath(); g.moveTo(0, s * 0.6);
      g.lineTo(Math.sin(a) * s * 0.78, s * 0.6 - Math.cos(a) * s * 1.25); g.stroke();
    }
  },
  tower(g, o) {
    const s = o.s;
    g.fillStyle = o.c; rr(g, -s * 0.55, -s * 0.55, s * 1.1, s * 1.75, 3); g.fill(); ink(g);
    g.fillStyle = o.c2 || '#7a3b4f';
    for (const dx of [-0.55, -0.19, 0.17]) { rr(g, dx * s, -s * 0.88, s * 0.34, s * 0.38, 2); g.fill(); }
    g.fillStyle = '#ffe2a0'; rr(g, -s * 0.18, -s * 0.28, s * 0.36, s * 0.5, 8); g.fill(); ink(g, 1.6);
    g.fillStyle = '#4a3358'; rr(g, -s * 0.2, s * 0.6, s * 0.4, s * 0.6, 8); g.fill();
  },
  sun(g, o) {
    const s = o.s;
    g.strokeStyle = o.c || '#f5b942'; g.lineWidth = s * 0.16; g.lineCap = 'round';
    for (let i = 0; i < 8; i++) {
      const a = i * Math.PI / 4;
      g.beginPath();
      g.moveTo(Math.cos(a) * s * 0.78, Math.sin(a) * s * 0.78);
      g.lineTo(Math.cos(a) * s * 1.18, Math.sin(a) * s * 1.18); g.stroke();
    }
    g.fillStyle = o.c || '#f5b942'; circ(g, 0, 0, s * 0.68); g.fill(); ink(g, 1.6);
    g.fillStyle = '#7a4a12';
    circ(g, -s * 0.22, -s * 0.1, s * 0.07); g.fill();
    circ(g, s * 0.22, -s * 0.1, s * 0.07); g.fill();
    g.strokeStyle = '#7a4a12'; g.lineWidth = 3;
    g.beginPath(); g.arc(0, s * 0.08, s * 0.3, 0.25, Math.PI - 0.25); g.stroke();
  },
  mountain(g, o) {
    const s = o.s;
    g.fillStyle = o.c; tri(g, -s * 1.3, s * 0.85, s * 1.3, s * 0.85, 0, -s * 1.05); g.fill(); ink(g, 1.6);
    g.fillStyle = '#f7f3ea';
    g.beginPath(); g.moveTo(-s * 0.34, -s * 0.55); g.lineTo(0, -s * 1.05); g.lineTo(s * 0.34, -s * 0.55);
    g.lineTo(s * 0.14, -s * 0.68); g.lineTo(-s * 0.05, -s * 0.5); g.lineTo(-s * 0.18, -s * 0.7);
    g.closePath(); g.fill();
  },
  wave(g, o) {
    const s = o.s;
    g.strokeStyle = o.c; g.lineWidth = s * 0.22; g.lineCap = 'round';
    g.beginPath(); g.arc(-s * 0.5, 0, s * 0.5, Math.PI * 0.95, Math.PI * 2.05); g.stroke();
    g.beginPath(); g.arc(s * 0.5, 0, s * 0.5, Math.PI * 0.95, Math.PI * 2.05); g.stroke();
  },
  fence(g, o) {
    const s = o.s;
    g.fillStyle = o.c || '#8a6a4f';
    for (let i = 0; i < 5; i++) {
      const x = -s * 1.1 + i * s * 0.55;
      g.beginPath(); g.moveTo(x, s * 0.8); g.lineTo(x, -s * 0.55); g.lineTo(x + s * 0.19, -s * 0.85);
      g.lineTo(x + s * 0.38, -s * 0.55); g.lineTo(x + s * 0.38, s * 0.8); g.closePath(); g.fill(); ink(g, 1.3);
    }
    rr(g, -s * 1.18, -s * 0.28, s * 2.55, s * 0.2, 2); g.fill();
    rr(g, -s * 1.18, s * 0.32, s * 2.55, s * 0.2, 2); g.fill();
  },
  chair(g, o) {
    const s = o.s;
    g.fillStyle = o.c;
    rr(g, -s * 0.55, -s * 1.15, s * 0.16, s * 1.5, 3); g.fill();
    rr(g, s * 0.39, -s * 1.15, s * 0.16, s * 1.5, 3); g.fill();
    rr(g, -s * 0.55, -s * 1.15, s * 1.1, s * 0.24, 3); g.fill();
    rr(g, -s * 0.55, -s * 0.62, s * 1.1, s * 0.2, 3); g.fill();
    g.fillStyle = o.c2 || '#c94f6d'; rr(g, -s * 0.68, s * 0.28, s * 1.36, s * 0.24, 4); g.fill(); ink(g, 1.5);
    g.fillStyle = o.c;
    rr(g, -s * 0.6, s * 0.52, s * 0.15, s * 0.85, 2); g.fill();
    rr(g, s * 0.45, s * 0.52, s * 0.15, s * 0.85, 2); g.fill();
  },
  table(g, o) {
    const s = o.s;
    g.fillStyle = o.c2 || '#f3e5cf';
    g.beginPath(); g.moveTo(-s * 1.15, -s * 0.25); g.lineTo(s * 1.15, -s * 0.25);
    g.lineTo(s * 0.95, s * 0.55); g.quadraticCurveTo(0, s * 0.85, -s * 0.95, s * 0.55);
    g.closePath(); g.fill(); ink(g, 1.6);
    g.fillStyle = o.c || '#6b4a2f';
    rr(g, -s * 0.85, s * 0.4, s * 0.14, s * 0.95, 2); g.fill();
    rr(g, s * 0.71, s * 0.4, s * 0.14, s * 0.95, 2); g.fill();
    g.fillStyle = 'rgba(201,79,109,0.5)';
    for (const dx of [-0.6, 0, 0.6]) { circ(g, dx * s, s * 0.18, s * 0.09); g.fill(); }
  },
  pumpkin(g, o) {
    const s = o.s;
    g.fillStyle = o.c || '#e07b2a';
    g.beginPath(); g.ellipse(0, s * 0.15, s * 0.85, s * 0.68, 0, 0, Math.PI * 2); g.fill(); ink(g, 1.6);
    g.strokeStyle = 'rgba(120,55,10,0.55)'; g.lineWidth = 2.6;
    for (const f of [-0.55, -0.28, 0.28, 0.55]) {
      g.beginPath(); g.ellipse(f * s * 0.7, s * 0.15, s * 0.34, s * 0.64, 0, 0, Math.PI * 2); g.stroke();
    }
    g.fillStyle = '#3f7a4a'; rr(g, -s * 0.1, -s * 0.85, s * 0.2, s * 0.42, 4); g.fill();
  },
  kite(g, o) {
    const s = o.s;
    g.fillStyle = o.c;
    g.beginPath(); g.moveTo(0, -s * 1.1); g.lineTo(s * 0.72, -s * 0.15); g.lineTo(0, s * 0.95);
    g.lineTo(-s * 0.72, -s * 0.15); g.closePath(); g.fill(); ink(g, 1.6);
    g.fillStyle = o.c2 || '#f3e5cf';
    tri(g, 0, -s * 1.1, s * 0.72, -s * 0.15, 0, -s * 0.15); g.fill();
    tri(g, 0, s * 0.95, -s * 0.72, -s * 0.15, 0, -s * 0.15); g.fill();
    g.strokeStyle = 'rgba(36,24,50,0.65)'; g.lineWidth = 2.2;
    g.beginPath(); g.moveTo(0, s * 0.95); g.quadraticCurveTo(s * 0.5, s * 1.5, s * 0.15, s * 2.0); g.stroke();
    g.fillStyle = o.c;
    for (const [dx, dy] of [[0.32, 1.35], [0.34, 1.68]]) {
      tri(g, dx * s - s * 0.16, dy * s, dx * s + s * 0.16, dy * s, dx * s, dy * s + s * 0.2); g.fill();
    }
  },
  balloon(g, o) {
    const s = o.s;
    g.strokeStyle = 'rgba(36,24,50,0.6)'; g.lineWidth = 2.2;
    g.beginPath(); g.moveTo(0, s * 0.95); g.quadraticCurveTo(s * 0.3, s * 1.5, 0, s * 2.05); g.stroke();
    g.fillStyle = o.c;
    g.beginPath(); g.ellipse(0, 0, s * 0.72, s * 0.88, 0, 0, Math.PI * 2); g.fill(); ink(g, 1.6);
    tri(g, -s * 0.14, s * 0.82, s * 0.14, s * 0.82, 0, s * 1.02); g.fill();
    g.fillStyle = 'rgba(255,255,255,0.45)';
    g.beginPath(); g.ellipse(-s * 0.3, -s * 0.35, s * 0.17, s * 0.3, 0.5, 0, Math.PI * 2); g.fill();
  },
  butterfly(g, o) {
    const s = o.s;
    g.fillStyle = o.c;
    for (const m of [-1, 1]) {
      g.beginPath(); g.ellipse(m * s * 0.5, -s * 0.3, s * 0.52, s * 0.34, m * -0.6, 0, Math.PI * 2); g.fill(); ink(g, 1.4);
      g.beginPath(); g.ellipse(m * s * 0.42, s * 0.32, s * 0.42, s * 0.28, m * 0.6, 0, Math.PI * 2); g.fill(); ink(g, 1.4);
      g.fillStyle = o.c2 || '#fff3d6'; circ(g, m * s * 0.55, -s * 0.35, s * 0.11); g.fill(); g.fillStyle = o.c;
    }
    g.fillStyle = '#3a2b4d'; g.beginPath(); g.ellipse(0, 0, s * 0.13, s * 0.55, 0, 0, Math.PI * 2); g.fill();
    g.strokeStyle = '#3a2b4d'; g.lineWidth = 2.2;
    g.beginPath(); g.moveTo(0, -s * 0.5); g.quadraticCurveTo(-s * 0.4, -s * 0.95, -s * 0.6, -s * 0.9);
    g.moveTo(0, -s * 0.5); g.quadraticCurveTo(s * 0.4, -s * 0.95, s * 0.6, -s * 0.9); g.stroke();
  },
  windmill(g, o) {
    const s = o.s;
    g.fillStyle = o.c;
    g.beginPath(); g.moveTo(-s * 0.62, s * 1.45); g.lineTo(-s * 0.34, -s * 0.5);
    g.lineTo(s * 0.34, -s * 0.5); g.lineTo(s * 0.62, s * 1.45); g.closePath(); g.fill(); ink(g, 1.6);
    g.fillStyle = o.c2 || '#7a3b4f'; tri(g, -s * 0.48, -s * 0.48, s * 0.48, -s * 0.48, 0, -s * 1.05); g.fill(); ink(g, 1.4);
    g.fillStyle = '#ffe2a0'; rr(g, -s * 0.16, s * 0.15, s * 0.32, s * 0.42, 4); g.fill(); ink(g, 1.4);
    g.fillStyle = '#4a3358'; rr(g, -s * 0.17, s * 0.95, s * 0.34, s * 0.5, 6); g.fill();
    g.save(); g.translate(0, -s * 0.72); g.rotate(o.rot || 0.4);
    g.fillStyle = '#f3e5cf';
    for (let i = 0; i < 4; i++) {
      g.save(); g.rotate(i * Math.PI / 2);
      rr(g, s * 0.08, -s * 0.16, s * 1.15, s * 0.34, 4); g.fill(); ink(g, 1.4);
      g.restore();
    }
    g.restore();
    g.fillStyle = '#3a2b4d'; circ(g, 0, -s * 0.72, s * 0.13); g.fill();
  },
  carriage(g, o) {
    const s = o.s;
    g.fillStyle = o.c; rr(g, -s * 1.25, -s * 0.85, s * 2.5, s * 1.35, 8); g.fill(); ink(g);
    g.fillStyle = o.c2 || '#3a2b4d'; rr(g, -s * 1.32, -s * 1.05, s * 2.64, s * 0.3, 6); g.fill();
    g.fillStyle = '#ffe9b8';
    for (const dx of [-0.88, -0.3, 0.3, 0.88]) { rr(g, dx * s - s * 0.21, -s * 0.62, s * 0.42, s * 0.55, 4); g.fill(); ink(g, 1.4); }
    g.fillStyle = 'rgba(255,240,210,0.9)'; rr(g, -s * 1.25, s * 0.18, s * 2.5, s * 0.16, 2); g.fill();
    g.fillStyle = '#2c2138';
    for (const dx of [-0.85, 0.85]) { circ(g, dx * s, s * 0.72, s * 0.3); g.fill();
      g.fillStyle = '#c9b8a3'; circ(g, dx * s, s * 0.72, s * 0.12); g.fill(); g.fillStyle = '#2c2138'; }
  },
  suitcase(g, o) {
    const s = o.s;
    g.fillStyle = o.c; rr(g, -s * 0.85, -s * 0.5, s * 1.7, s * 1.15, 8); g.fill(); ink(g);
    g.strokeStyle = 'rgba(24,16,38,0.5)'; g.lineWidth = s * 0.14;
    g.beginPath(); g.moveTo(-s * 0.45, -s * 0.5); g.lineTo(-s * 0.45, s * 0.65);
    g.moveTo(s * 0.45, -s * 0.5); g.lineTo(s * 0.45, s * 0.65); g.stroke();
    g.strokeStyle = '#3a2b4d'; g.lineWidth = s * 0.13;
    g.beginPath(); g.arc(0, -s * 0.5, s * 0.34, Math.PI, 0); g.stroke();
    g.fillStyle = o.c2 || '#ffd678'; circ(g, -s * 0.68, -s * 0.22, s * 0.13); g.fill(); ink(g, 1.2);
    rr(g, s * 0.52, s * 0.18, s * 0.3, s * 0.22, 2); g.fill();
  },
  bread(g, o) {
    const s = o.s;
    g.fillStyle = o.c || '#d99a4e';
    g.beginPath(); g.ellipse(0, s * 0.1, s * 0.95, s * 0.58, 0, 0, Math.PI * 2); g.fill(); ink(g, 1.6);
    g.strokeStyle = 'rgba(255,240,210,0.9)'; g.lineWidth = s * 0.13; g.lineCap = 'round';
    for (const dx of [-0.45, 0, 0.45]) {
      g.beginPath(); g.moveTo(dx * s - s * 0.14, -s * 0.28); g.lineTo(dx * s + s * 0.14, -s * 0.02); g.stroke();
    }
  },
  cake(g, o) {
    const s = o.s;
    g.fillStyle = o.c; rr(g, -s * 0.8, s * 0.05, s * 1.6, s * 0.72, 4); g.fill(); ink(g, 1.6);
    rr(g, -s * 0.58, -s * 0.55, s * 1.16, s * 0.62, 4); g.fill(); ink(g, 1.6);
    g.fillStyle = o.c2 || '#fff3e0';
    rr(g, -s * 0.8, s * 0.05, s * 1.6, s * 0.24, 4); g.fill();
    rr(g, -s * 0.58, -s * 0.55, s * 1.16, s * 0.22, 4); g.fill();
    g.fillStyle = '#c94f6d';
    for (const dx of [-0.38, 0, 0.38]) { circ(g, dx * s, -s * 0.68, s * 0.14); g.fill(); ink(g, 1.2); }
    g.fillStyle = '#d9c8a9'; g.beginPath(); g.ellipse(0, s * 0.88, s * 1.0, s * 0.14, 0, 0, Math.PI * 2); g.fill();
  },
  jar(g, o) {
    const s = o.s;
    g.fillStyle = 'rgba(230,242,248,0.55)'; rr(g, -s * 0.5, -s * 0.72, s * 1.0, s * 1.55, 8); g.fill(); ink(g, 1.6);
    g.fillStyle = o.c; rr(g, -s * 0.42, -s * 0.25, s * 0.84, s * 1.0, 6); g.fill();
    g.fillStyle = 'rgba(255,255,255,0.4)';
    for (const [dx, dy] of [[-0.2, 0.1], [0.16, 0.42], [-0.05, 0.62]]) { circ(g, dx * s, dy * s, s * 0.11); g.fill(); }
    g.fillStyle = o.c2 || '#c94f6d'; rr(g, -s * 0.56, -s * 0.98, s * 1.12, s * 0.3, 4); g.fill(); ink(g, 1.4);
  },
  gem(g, o) {
    const s = o.s;
    g.fillStyle = o.c;
    g.beginPath(); g.moveTo(-s * 0.75, -s * 0.35); g.lineTo(-s * 0.4, -s * 0.8); g.lineTo(s * 0.4, -s * 0.8);
    g.lineTo(s * 0.75, -s * 0.35); g.lineTo(0, s * 0.95); g.closePath(); g.fill(); ink(g, 1.6);
    g.strokeStyle = 'rgba(255,255,255,0.65)'; g.lineWidth = 2.2;
    g.beginPath(); g.moveTo(-s * 0.75, -s * 0.35); g.lineTo(s * 0.75, -s * 0.35);
    g.moveTo(-s * 0.4, -s * 0.8); g.lineTo(0, s * 0.95); g.lineTo(s * 0.4, -s * 0.8); g.stroke();
  },
  scroll(g, o) {
    const s = o.s;
    g.fillStyle = o.c || '#efe0bc'; rr(g, -s * 0.95, -s * 0.62, s * 1.9, s * 1.24, 5); g.fill(); ink(g, 1.6);
    g.fillStyle = '#d9c491';
    g.beginPath(); g.ellipse(-s * 0.95, 0, s * 0.17, s * 0.62, 0, 0, Math.PI * 2); g.fill(); ink(g, 1.4);
    g.beginPath(); g.ellipse(s * 0.95, 0, s * 0.17, s * 0.62, 0, 0, Math.PI * 2); g.fill(); ink(g, 1.4);
    g.strokeStyle = 'rgba(90,65,35,0.75)'; g.lineWidth = 2.6; g.lineCap = 'round';
    for (const dy of [-0.32, 0, 0.32]) {
      g.beginPath(); g.moveTo(-s * 0.62, dy * s); g.lineTo(s * (dy === 0 ? 0.35 : 0.62), dy * s); g.stroke();
    }
    g.fillStyle = '#c94f6d'; circ(g, s * 0.52, s * 0.36, s * 0.15); g.fill();
  },
  apple(g, o) {
    const s = o.s;
    g.fillStyle = o.c || '#d64550';
    circ(g, -s * 0.3, s * 0.12, s * 0.52); g.fill();
    circ(g, s * 0.3, s * 0.12, s * 0.52); g.fill(); ink(g, 1.4);
    g.strokeStyle = '#5a3d2b'; g.lineWidth = 4; g.lineCap = 'round';
    g.beginPath(); g.moveTo(0, -s * 0.3); g.quadraticCurveTo(s * 0.1, -s * 0.62, s * 0.3, -s * 0.78); g.stroke();
    g.fillStyle = '#4c9459';
    g.beginPath(); g.ellipse(s * 0.42, -s * 0.62, s * 0.34, s * 0.16, 0.6, 0, Math.PI * 2); g.fill();
    g.fillStyle = 'rgba(255,255,255,0.45)';
    g.beginPath(); g.ellipse(-s * 0.38, -s * 0.12, s * 0.13, s * 0.24, 0.5, 0, Math.PI * 2); g.fill();
  },
  pear(g, o) {
    const s = o.s;
    g.fillStyle = o.c || '#a8c256';
    g.beginPath(); g.ellipse(0, s * 0.32, s * 0.62, s * 0.58, 0, 0, Math.PI * 2); g.fill(); ink(g, 1.5);
    g.beginPath(); g.ellipse(0, -s * 0.32, s * 0.36, s * 0.44, 0, 0, Math.PI * 2); g.fill();
    g.strokeStyle = '#5a3d2b'; g.lineWidth = 4; g.lineCap = 'round';
    g.beginPath(); g.moveTo(0, -s * 0.68); g.quadraticCurveTo(s * 0.08, -s * 0.95, s * 0.28, -s * 1.05); g.stroke();
    g.fillStyle = '#4c9459';
    g.beginPath(); g.ellipse(s * 0.4, -s * 0.85, s * 0.3, s * 0.14, 0.6, 0, Math.PI * 2); g.fill();
  },
  grapes(g, o) {
    const s = o.s;
    g.fillStyle = '#4c9459';
    g.beginPath(); g.ellipse(s * 0.3, -s * 0.85, s * 0.42, s * 0.2, 0.5, 0, Math.PI * 2); g.fill();
    g.strokeStyle = '#5a3d2b'; g.lineWidth = 4;
    g.beginPath(); g.moveTo(0, -s * 0.55); g.lineTo(s * 0.12, -s * 0.95); g.stroke();
    g.fillStyle = o.c || '#7a4a9e';
    const rows = [[-0.42, -0.35], [0, -0.42], [0.42, -0.35], [-0.3, 0.05], [0.12, 0], [0.5, 0.08],
                  [-0.18, 0.45], [0.28, 0.42], [0.02, 0.82]];
    for (const [dx, dy] of rows) { circ(g, dx * s, dy * s, s * 0.3); g.fill(); ink(g, 1.2); }
    g.fillStyle = 'rgba(255,255,255,0.4)';
    for (const [dx, dy] of rows.slice(0, 4)) { circ(g, dx * s - s * 0.1, dy * s - s * 0.1, s * 0.08); g.fill(); }
  },
  egg(g, o) {
    const s = o.s;
    g.fillStyle = o.c || '#f3e5cf';
    g.beginPath(); g.ellipse(0, s * 0.08, s * 0.58, s * 0.78, 0, 0, Math.PI * 2); g.fill(); ink(g, 1.6);
    g.fillStyle = o.c2 || '#c94f6d';
    for (const [dx, dy] of [[-0.25, -0.3], [0.22, -0.05], [-0.12, 0.38], [0.3, 0.45]]) {
      circ(g, dx * s, dy * s, s * 0.1); g.fill();
    }
  },
  nest(g, o) {
    const s = o.s;
    g.fillStyle = '#8a6a3f';
    g.beginPath(); g.ellipse(0, s * 0.25, s * 0.95, s * 0.45, 0, 0, Math.PI); g.fill(); ink(g, 1.5);
    g.strokeStyle = 'rgba(60,40,18,0.7)'; g.lineWidth = 2.6;
    for (const dy of [0.32, 0.52]) {
      g.beginPath(); g.ellipse(0, dy * s, s * 0.88, s * 0.34, 0, 0.15, Math.PI - 0.15); g.stroke();
    }
  },
  rock(g, o) {
    const s = o.s;
    g.fillStyle = o.c || '#6e6a85';
    g.beginPath(); g.moveTo(-s * 0.95, s * 0.7); g.lineTo(-s * 0.6, -s * 0.25); g.lineTo(-s * 0.05, -s * 0.68);
    g.lineTo(s * 0.55, -s * 0.3); g.lineTo(s * 0.95, s * 0.7); g.closePath(); g.fill(); ink(g, 1.6);
    g.fillStyle = 'rgba(255,255,255,0.22)';
    g.beginPath(); g.moveTo(-s * 0.05, -s * 0.68); g.lineTo(s * 0.55, -s * 0.3); g.lineTo(s * 0.1, s * 0.7);
    g.lineTo(-s * 0.35, s * 0.7); g.closePath(); g.fill();
  },
  bunting(g, o) {
    const s = o.s, cols = o.cols || ['#e85d75', '#f0a13c', '#4c9459', '#4a7ab5', '#7a4a9e'];
    g.strokeStyle = 'rgba(36,24,50,0.65)'; g.lineWidth = 2.4;
    g.beginPath(); g.moveTo(-s * 2.2, -s * 0.5); g.quadraticCurveTo(0, s * 0.45, s * 2.2, -s * 0.5); g.stroke();
    for (let i = 0; i < 9; i++) {
      const t = (i + 0.5) / 9;
      const x = -s * 2.2 + t * s * 4.4;
      const y = -s * 0.5 + (1 - Math.pow(2 * t - 1, 2)) * s * 0.72;
      g.fillStyle = cols[i % cols.length];
      tri(g, x - s * 0.2, y, x + s * 0.2, y, x, y + s * 0.52); g.fill(); ink(g, 1.2);
    }
  },
  ferris(g, o) {
    const s = o.s;
    g.strokeStyle = '#3a2b4d'; g.lineWidth = 5;
    g.beginPath(); g.moveTo(0, 0); g.lineTo(-s * 0.75, s * 1.7);
    g.moveTo(0, 0); g.lineTo(s * 0.75, s * 1.7); g.stroke();
    g.lineWidth = 4; circ(g, 0, 0, s); g.stroke();
    circ(g, 0, 0, s * 0.68); g.lineWidth = 2.4; g.stroke();
    const cols = ['#e85d75', '#f0a13c', '#4c9459', '#4a7ab5', '#7a4a9e', '#e8b64c', '#3aa6a0', '#d64550'];
    for (let i = 0; i < 8; i++) {
      const a = i * Math.PI / 4 + (o.rot || 0.2);
      const x = Math.cos(a) * s, y = Math.sin(a) * s;
      g.strokeStyle = 'rgba(58,43,77,0.6)'; g.lineWidth = 2.4;
      g.beginPath(); g.moveTo(0, 0); g.lineTo(x, y); g.stroke();
      g.fillStyle = cols[i]; rr(g, x - s * 0.17, y - s * 0.02, s * 0.34, s * 0.3, 5); g.fill(); ink(g, 1.4);
      g.fillStyle = '#ffe9b8'; circ(g, x, y - s * 0.1, s * 0.06); g.fill();
    }
    g.fillStyle = '#ffd678'; circ(g, 0, 0, s * 0.13); g.fill(); ink(g, 1.6);
  },
  shelf(g, o) {
    const s = o.s;
    g.fillStyle = o.c || '#6b4a2f'; rr(g, -s * 2.3, -s * 0.14, s * 4.6, s * 0.28, 3); g.fill(); ink(g, 1.5);
    g.fillStyle = 'rgba(24,16,38,0.4)';
    tri(g, -s * 2.0, s * 0.14, -s * 1.72, s * 0.14, -s * 2.0, s * 0.52); g.fill();
    tri(g, s * 2.0, s * 0.14, s * 1.72, s * 0.14, s * 2.0, s * 0.52); g.fill();
  },
  rug(g, o) {
    const s = o.s;
    g.fillStyle = o.c;
    g.beginPath(); g.ellipse(0, 0, s * 2.1, s * 0.55, 0, 0, Math.PI * 2); g.fill(); ink(g, 1.6);
    g.strokeStyle = o.c2 || 'rgba(243,229,207,0.45)'; g.lineWidth = 3;
    g.beginPath(); g.ellipse(0, 0, s * 1.75, s * 0.4, 0, 0, Math.PI * 2); g.stroke();
    g.beginPath(); g.ellipse(0, 0, s * 1.1, s * 0.24, 0, 0, Math.PI * 2); g.stroke();
  },
  path(g, o) {
    const s = o.s;
    g.fillStyle = o.c || 'rgba(240,225,195,0.5)';
    for (let i = 0; i < 5; i++) {
      g.beginPath();
      g.ellipse((i % 2 ? s * 0.32 : -s * 0.32), i * s * 0.52, s * 0.42, s * 0.2, 0, 0, Math.PI * 2);
      g.fill();
    }
  },
  grass(g, o) {
    const s = o.s;
    g.strokeStyle = o.c || '#3f7a4a'; g.lineWidth = 3; g.lineCap = 'round';
    for (const dx of [-0.5, -0.25, 0, 0.25, 0.5]) {
      g.beginPath(); g.moveTo(dx * s, s * 0.6);
      g.quadraticCurveTo(dx * s * 1.3, 0, dx * s * 1.7, -s * (0.55 + Math.abs(dx) * 0.4)); g.stroke();
    }
  },
  cobble(g, o) {
    const s = o.s;
    g.fillStyle = o.c || 'rgba(255,240,210,0.16)';
    g.beginPath(); g.ellipse(0, 0, s, s * 0.42, 0, 0, Math.PI * 2); g.fill();
    g.strokeStyle = 'rgba(24,16,38,0.25)'; g.lineWidth = 1.6; g.stroke();
  },
  telescope(g, o) {
    const s = o.s;
    g.strokeStyle = '#3a2b4d'; g.lineWidth = s * 0.09; g.lineCap = 'round';
    g.beginPath(); g.moveTo(0, s * 0.35); g.lineTo(-s * 0.55, s * 1.35);
    g.moveTo(0, s * 0.35); g.lineTo(s * 0.55, s * 1.35);
    g.moveTo(0, s * 0.35); g.lineTo(0, s * 1.4); g.stroke();
    g.save(); g.rotate(-0.62);
    g.fillStyle = o.c; rr(g, -s * 0.24, -s * 1.5, s * 0.48, s * 1.9, s * 0.16); g.fill(); ink(g);
    g.fillStyle = o.c2 || '#e8b64c';
    rr(g, -s * 0.3, -s * 1.62, s * 0.6, s * 0.3, 4); g.fill(); ink(g, 1.4);
    rr(g, -s * 0.3, -s * 0.55, s * 0.6, s * 0.22, 4); g.fill();
    rr(g, -s * 0.17, s * 0.4, s * 0.34, s * 0.34, 4); g.fill(); ink(g, 1.4);
    g.fillStyle = '#bfe8ff'; circ(g, 0, -s * 1.47, s * 0.15); g.fill();
    g.restore();
    g.fillStyle = '#ffd678'; circ(g, 0, s * 0.35, s * 0.16); g.fill(); ink(g, 1.4);
  },
  comet(g, o) {
    const s = o.s;
    for (let i = 0; i < 5; i++) {
      g.strokeStyle = `rgba(191,232,255,${0.75 - i * 0.14})`;
      g.lineWidth = 5 - i * 0.8; g.lineCap = 'round';
      g.beginPath(); g.moveTo(s * 0.1, i * 4 - 8);
      g.quadraticCurveTo(s * 0.9, -s * 0.35 + i * 5, s * 1.7, -s * 0.62 + i * 6); g.stroke();
    }
    const glow = g.createRadialGradient(0, 0, 2, 0, 0, s * 0.55);
    glow.addColorStop(0, 'rgba(255,243,214,0.95)'); glow.addColorStop(1, 'rgba(191,232,255,0)');
    g.fillStyle = glow; circ(g, 0, 0, s * 0.55); g.fill();
    g.fillStyle = '#fff6d8'; circ(g, 0, 0, s * 0.2); g.fill(); ink(g, 1.2);
  },
};

function drawObject(g, o) {
  const p = PAINTERS[o.kind];
  if (!p) return;
  g.save();
  g.translate(o.x, o.y);
  if (o.flip) g.scale(-1, 1);
  if (o.rot && o.kind !== 'ferris' && o.kind !== 'windmill') g.rotate(o.rot);
  p(g, o);
  g.restore();
}

// Deterministic local rng for backdrop decor: the same on both panels, so
// decor deepens the plate without ever becoming an unregistered difference.
function decorRng(seed) {
  let a = seed >>> 0;
  return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
}

// Paint one plate: sky gradient, layered backdrop (city silhouette with lit
// windows outdoors, wallpaper + picture frames indoors), hills, ground band
// with a lantern sheen, then objects in painter order, fireflies, vignette.
// `objects` is the (possibly mutated) list for this side.
function paintPlate(g, scene, objects) {
  const grad = g.createLinearGradient(0, 0, 0, PH);
  grad.addColorStop(0, scene.sky[0]); grad.addColorStop(0.72, scene.sky[1]); grad.addColorStop(1, scene.sky[1]);
  g.fillStyle = grad; g.fillRect(0, 0, PW, PH);
  const seed = [...scene.name].reduce((a, c) => a + c.charCodeAt(0) * 31, 7);
  const rnd = decorRng(seed);
  if (scene.wall) { // interior: damask wallpaper dots + gilt picture frames
    g.fillStyle = 'rgba(255,240,210,0.07)';
    for (let y = 26; y < scene.groundY - 14; y += 34)
      for (let x = 18 + ((y / 34) % 2) * 17; x < PW - 8; x += 34) { circ(g, x, y, 3.2); g.fill(); }
    for (const [fx, fy, fw, fh] of [[26, 40, 74, 96], [500, 196, 76, 92], [36, 196, 62, 78]]) {
      g.fillStyle = 'rgba(20,14,38,0.35)'; rr(g, fx, fy, fw, fh, 6); g.fill();
      g.strokeStyle = 'rgba(217,196,145,0.5)'; g.lineWidth = 3; rr(g, fx, fy, fw, fh, 6); g.stroke();
      g.strokeStyle = 'rgba(217,196,145,0.28)'; g.lineWidth = 1.6;
      rr(g, fx + 7, fy + 7, fw - 14, fh - 14, 4); g.stroke();
    }
  } else { // exterior: distant rooftops, chimneys and lit windows behind the hills
    let bx = -12;
    while (bx < PW + 10) {
      const bw = 44 + rnd() * 56, bh = 52 + rnd() * 96, by = scene.groundY - bh;
      g.fillStyle = 'rgba(16,12,36,0.42)';
      g.fillRect(bx, by, bw, bh);
      tri(g, bx - 3, by, bx + bw + 3, by, bx + bw / 2, by - 16 - rnd() * 20); g.fill();
      if (rnd() > 0.45) g.fillRect(bx + bw * 0.68, by - 26, 9, 26);
      for (let wy = by + 14; wy < scene.groundY - 16; wy += 21)
        for (let wx = bx + 8; wx < bx + bw - 10; wx += 17)
          if (rnd() > 0.52) {
            g.fillStyle = rnd() > 0.3 ? 'rgba(255,214,140,0.75)' : 'rgba(168,200,232,0.65)';
            g.fillRect(wx, wy, 6.5, 8.5);
          }
      bx += bw + 4 + rnd() * 14;
    }
  }
  if (scene.hills) {
    g.fillStyle = scene.hills;
    g.beginPath(); g.moveTo(0, scene.groundY);
    g.quadraticCurveTo(PW * 0.22, scene.groundY - 95, PW * 0.45, scene.groundY - 38);
    g.quadraticCurveTo(PW * 0.68, scene.groundY - 110, PW * 0.86, scene.groundY - 45);
    g.quadraticCurveTo(PW * 0.95, scene.groundY - 70, PW, scene.groundY - 40);
    g.lineTo(PW, scene.groundY); g.closePath(); g.fill();
  }
  g.fillStyle = scene.ground; g.fillRect(0, scene.groundY, PW, PH - scene.groundY);
  g.fillStyle = 'rgba(255,240,210,0.14)'; g.fillRect(0, scene.groundY, PW, 4);
  if (scene.wall) { // interior plates: wainscot line + picture rail
    g.fillStyle = 'rgba(24,16,38,0.22)'; g.fillRect(0, scene.groundY - 6, PW, 6);
    g.fillStyle = 'rgba(255,240,210,0.10)'; g.fillRect(0, 44, PW, 3);
  }
  // lantern sheen pooling on the ground band
  for (let i = 0; i < 7; i++) {
    const sx = rnd() * PW, sy = scene.groundY + 12 + rnd() * (PH - scene.groundY - 26);
    const sheen = g.createRadialGradient(sx, sy, 2, sx, sy, 44 + rnd() * 40);
    sheen.addColorStop(0, 'rgba(255,214,140,0.16)'); sheen.addColorStop(1, 'rgba(255,214,140,0)');
    g.fillStyle = sheen;
    g.beginPath(); g.ellipse(sx, sy, 70, 15, 0, 0, Math.PI * 2); g.fill();
  }
  for (const o of objects) drawObject(g, o);
  // fireflies drifting over the plate — identical on both sides
  for (let i = 0; i < 26; i++) {
    const fx = 14 + rnd() * (PW - 28), fy = 60 + rnd() * (PH - 120), fr = 1.4 + rnd() * 2.2;
    const glow = g.createRadialGradient(fx, fy, 0.5, fx, fy, fr * 4.5);
    glow.addColorStop(0, 'rgba(255,240,190,0.85)'); glow.addColorStop(1, 'rgba(255,240,190,0)');
    g.fillStyle = glow; circ(g, fx, fy, fr * 4.5); g.fill();
  }
  // soft vignette so plates read as album photographs
  const v = g.createRadialGradient(PW / 2, PH / 2, PH * 0.42, PW / 2, PH / 2, PH * 0.95);
  v.addColorStop(0, 'rgba(10,6,20,0)'); v.addColorStop(1, 'rgba(10,6,20,0.30)');
  g.fillStyle = v; g.fillRect(0, 0, PW, PH);
}
