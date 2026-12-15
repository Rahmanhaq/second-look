// SECOND LOOK — the twelve plates of the night watchman's album.
// Each plate is one object list; differences are registered mutations of it,
// in seven kinds: missing, added, color, moved, resized, flipped, text.
'use strict';

function O(id, kind, x, y, s, c, c2, extra) {
  return Object.assign({ id, kind, x, y, s, c, c2 }, extra || {});
}
function seeded(seed) { // mulberry32 — same scatter on both panels, always
  let a = seed >>> 0;
  return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
}
function starfield(seed, n, yMax, prefix) {
  const rnd = seeded(seed), out = [];
  for (let i = 0; i < n; i++)
    out.push(O(prefix + i, rnd() > 0.82 ? 'spark' : 'star',
      18 + rnd() * 564, 16 + rnd() * yMax, 4 + rnd() * 6,
      rnd() > 0.5 ? '#ffe9a8' : '#fff6d8'));
  return out;
}
function cobbles(seed, n, y0, y1, prefix) {
  const rnd = seeded(seed), out = [];
  for (let i = 0; i < n; i++)
    out.push(O(prefix + i, 'cobble', 24 + rnd() * 552, y0 + rnd() * (y1 - y0), 16 + rnd() * 22));
  return out;
}
function bookRow(x, y, n, seed, prefix, s) {
  const rnd = seeded(seed), cols = ['#c94f6d', '#4a7ab5', '#4c9459', '#e8b64c', '#7a4a9e', '#3aa6a0', '#d64550', '#e07b2a'];
  const out = [];
  for (let i = 0; i < n; i++)
    out.push(O(prefix + i, 'book', x + i * (s * 0.78), y, s * (0.9 + rnd() * 0.22), cols[Math.floor(rnd() * cols.length)]));
  return out;
}
function grassTufts(seed, n, y, prefix) {
  const rnd = seeded(seed), out = [];
  for (let i = 0; i < n; i++) out.push(O(prefix + i, 'grass', 20 + rnd() * 560, y + rnd() * 26, 15 + rnd() * 10));
  return out;
}

const SCENES = [
  { // 1 — gentle opener
    name: 'Lantern Lane', sub: 'the watch begins at dusk', time: 150,
    sky: ['#2c2a55', '#7a4a6e'], ground: '#3d3157', groundY: 372, hills: 'rgba(30,24,58,0.75)',
    objects: [
      ...starfield(11, 26, 150, 'st'),
      O('moon', 'moon', 508, 74, 34),
      O('cloud1', 'cloud', 150, 70, 42, 'rgba(70,58,105,0.9)'),
      O('cloud2', 'cloud', 368, 52, 30, 'rgba(70,58,105,0.8)'),
      O('house1', 'house', 92, 292, 74, '#8a5a6e', '#5d3550'),
      O('house2', 'house', 268, 306, 62, '#6e5a8a', '#463a63'),
      O('house3', 'house', 492, 288, 80, '#9e6a52', '#6e4232'),
      O('chim1', 'chimney', 128, 218, 26, '#7a4a52'),
      O('chim2', 'chimney', 532, 210, 28, '#8a5a48'),
      O('lamp1', 'lamp', 196, 322, 34),
      O('lamp2', 'lamp', 402, 322, 34),
      O('tree1', 'tree', 34, 330, 46, '#3f6e52'),
      O('tree2', 'tree', 566, 336, 42, '#35604a'),
      O('cat', 'cat', 318, 418, 30, '#2c2138'),
      O('fence', 'fence', 120, 412, 34, '#6e5138'),
      ...cobbles(12, 14, 392, 452, 'cb'),
    ],
    diffs: [
      { id: 'moon', kind: 'resized', f: 0.62, label: 'the moon shrank' },
      { id: 'lamp2', kind: 'color', c: '#9fd8ff', label: 'the right lamp burns blue' },
      { id: 'cat', kind: 'flipped', label: 'the cat turned around' },
      { id: 'tree1', kind: 'missing', label: 'the left tree is gone' },
      { id: 'cloud1', kind: 'moved', dx: 58, dy: 14, label: 'a cloud drifted east' },
    ],
  },
  { // 2
    name: "The Baker's Window", sub: 'still warm at midnight', time: 150,
    sky: ['#5d3a4a', '#8a5a52'], ground: '#4a2f38', groundY: 404, wall: true,
    objects: [
      O('win', 'window', 512, 118, 52, '#2c2a55', '#c94f6d'),
      O('moonlet', 'moon', 512, 104, 15),
      O('sign', 'sign', 150, 84, 44, '#7a3b4f', '#ffe9b8', { text: 'BAKERY' }),
      O('shelf1', 'shelf', 196, 196, 62),
      O('bread1', 'bread', 96, 168, 34), O('bread2', 'bread', 188, 166, 38, '#c9853e'),
      O('cake1', 'cake', 292, 158, 34, '#e8a0b4'),
      O('jar1', 'jar', 372, 152, 28, '#d64550'),
      O('shelf2', 'shelf', 210, 318, 66),
      O('cake2', 'cake', 104, 278, 38, '#a8c8e8', '#fff3e0'),
      O('bread3', 'bread', 216, 290, 32, '#e0aa5e'),
      O('jar2', 'jar', 316, 274, 30, '#e8b64c', '#4a7ab5'),
      O('jar3', 'jar', 402, 276, 27, '#4c9459'),
      O('cup', 'cup', 492, 292, 30, '#3aa6a0'),
      O('candle', 'candle', 66, 386, 26),
      O('cat', 'cat', 520, 404, 34, '#e07b2a'),
      O('apple1', 'apple', 250, 398, 24), O('apple2', 'apple', 302, 402, 22, '#a8c256'),
      O('pear', 'pear', 352, 394, 24),
      O('bunting', 'bunting', 300, 36, 52),
    ],
    diffs: [
      { id: 'sign', kind: 'text', text: 'BAKREY', label: 'the sign is misspelled' },
      { id: 'cake1', kind: 'missing', label: 'the pink cake vanished' },
      { id: 'cat', kind: 'color', c: '#8a8aa8', label: 'the cat turned grey' },
      { id: 'jar2', kind: 'resized', f: 1.45, label: 'a honey jar grew' },
      { id: 'apple2', kind: 'moved', dx: 64, dy: -4, label: 'the green apple rolled away' },
    ],
  },
  { // 3
    name: 'Harbor at First Light', sub: 'the tide keeps its own ledger', time: 160,
    sky: ['#3a4a7a', '#e8a06e'], ground: '#2e4a6e', groundY: 330, hills: 'rgba(46,52,92,0.8)',
    objects: [
      O('sun', 'sun', 96, 96, 36),
      O('cloud1', 'cloud', 300, 66, 40, 'rgba(247,225,205,0.92)'),
      O('cloud2', 'cloud', 486, 104, 30, 'rgba(247,225,205,0.85)'),
      O('light', 'lighthouse', 528, 252, 52, '#c94f6d'),
      O('rock1', 'rock', 512, 368, 44), O('rock2', 'rock', 572, 384, 34),
      O('boat1', 'boat', 150, 322, 56, '#c94f6d'),
      O('boat2', 'boat', 330, 344, 44, '#3aa6a0'),
      O('boat3', 'boat', 452, 312, 34, '#e8b64c'),
      O('flag1', 'flag', 150, 196, 20, '#e85d75'),
      O('flag2', 'flag', 330, 252, 16, '#4a7ab5'),
      O('bird1', 'bird', 238, 128, 22, '#f3e5cf', '#f0a13c'),
      O('bird2', 'bird', 402, 84, 18, '#dfe8f2', '#f0a13c'),
      O('bird3', 'bird', 452, 150, 15, '#f3e5cf', '#f0a13c'),
      O('wave1', 'wave', 96, 414, 34, 'rgba(160,210,235,0.75)'),
      O('wave2', 'wave', 262, 436, 40, 'rgba(160,210,235,0.6)'),
      O('wave3', 'wave', 420, 416, 32, 'rgba(160,210,235,0.7)'),
      O('fish', 'fish', 206, 388, 26, '#f0a13c'),
      O('barrel', 'barrel', 52, 398, 30),
      O('crate', 'crate', 116, 414, 28),
    ],
    diffs: [
      { id: 'flag1', kind: 'color', c: '#4c9459', label: 'the tall flag turned green' },
      { id: 'bird2', kind: 'missing', label: 'a gull flew off' },
      { id: 'boat2', kind: 'flipped', label: 'the teal boat faces the other way' },
      { id: 'fish', kind: 'moved', dx: 96, dy: 18, label: 'the fish leapt downstream' },
      { id: 'sun', kind: 'resized', f: 0.66, label: 'the sun is smaller' },
      { id: 'added-shell', kind: 'added', label: 'a shell washed up',
        obj: O('added-shell', 'shell', 330, 452, 24, '#f0b8c8') },
    ],
  },
  { // 4
    name: "The Clockmaker's Shelf", sub: 'every hour accounted for', time: 160,
    sky: ['#3d3157', '#5d4a72'], ground: '#332847', groundY: 408, wall: true,
    objects: [
      O('bigclock', 'clock', 300, 118, 66, '#c94f6d', '#6b4a2f', { hour: 11, min: 57 }),
      O('clock1', 'clock', 108, 104, 40, '#3aa6a0', '#4a3358', { hour: 4, min: 20 }),
      O('clock2', 'clock', 492, 104, 40, '#e8b64c', '#4a3358', { hour: 7, min: 35 }),
      O('shelf1', 'shelf', 160, 238, 58), O('shelf2', 'shelf', 452, 238, 52),
      O('bell1', 'bell', 84, 196, 28), O('bell2', 'bell', 168, 198, 24, '#c9a0d8'),
      O('key1', 'key', 256, 208, 26),
      O('candle1', 'candle', 392, 192, 26),
      O('bottle1', 'bottle', 470, 190, 27, '#4c9459'),
      O('bottle2', 'bottle', 532, 194, 24, '#c94f6d'),
      ...bookRow(70, 352, 7, 41, 'bk', 40),
      O('owl', 'owl', 420, 340, 40, '#8a6a4f'),
      O('gem', 'gem', 512, 356, 30, '#3aa6a0'),
      O('scroll', 'scroll', 300, 404, 40),
      O('hat', 'hat', 540, 404, 30, '#4a3358'),
      O('spark1', 'spark', 196, 66, 12), O('spark2', 'spark', 408, 52, 10),
    ],
    diffs: [
      { id: 'bigclock', kind: 'text', hour: 11, min: 27, label: 'the great clock lost half an hour' },
      { id: 'bell2', kind: 'missing', label: 'the violet bell is gone' },
      { id: 'key1', kind: 'flipped', label: 'the brass key turned over' },
      { id: 'gem', kind: 'color', c: '#c94f6d', label: 'the gem turned ruby' },
      { id: 'owl', kind: 'resized', f: 0.68, label: 'the owl shrank' },
      { id: 'bottle1', kind: 'moved', dx: -58, dy: 0, label: 'the green bottle slid left' },
    ],
  },
  { // 5 — the cover plate: richest scene, mid-game
    name: 'Night Market', sub: 'nine lies among the lanterns', time: 180,
    sky: ['#241d47', '#6e3a5d'], ground: '#38294f', groundY: 376, hills: 'rgba(24,18,48,0.8)',
    objects: [
      ...starfield(51, 30, 130, 'st'),
      O('moon', 'moon', 64, 66, 28),
      O('bunting', 'bunting', 300, 44, 58),
      O('lan1', 'lantern', 128, 128, 30, '#e85d75'), O('lan2', 'lantern', 228, 108, 26, '#f0a13c'),
      O('lan3', 'lantern', 330, 126, 32, '#3aa6a0'), O('lan4', 'lantern', 436, 104, 26, '#e8b64c'),
      O('lan5', 'lantern', 528, 132, 30, '#c94f6d'),
      O('stall1', 'stall', 118, 296, 66, '#c94f6d', '#f0a13c'),
      O('stall2', 'stall', 318, 306, 60, '#3aa6a0', '#e85d75'),
      O('stall3', 'stall', 500, 296, 64, '#7a4a9e', '#e8b64c'),
      O('sign', 'sign', 318, 196, 40, '#7a3b4f', '#ffe9b8', { text: 'MARKET' }),
      O('rug', 'rug', 318, 448, 40, '#4a2f47'),
      O('crate1', 'crate', 222, 398, 30), O('crate2', 'crate', 258, 404, 24),
      O('barrel1', 'barrel', 424, 396, 30), O('barrel2', 'barrel', 62, 404, 27),
      O('cat', 'cat', 352, 420, 28, '#f3e5cf'),
      O('umbrella', 'umbrella', 168, 388, 32, '#4a7ab5'),
      O('apple', 'apple', 118, 404, 22), O('grapes', 'grapes', 500, 400, 26),
      O('bird', 'bird', 452, 196, 20, '#8a6a9e', '#f0a13c'),
      O('lan6', 'lantern', 72, 196, 20, '#7a4a9e'), O('lan7', 'lantern', 212, 186, 18, '#e85d75'),
      O('lan8', 'lantern', 420, 182, 19, '#f0a13c'), O('lan9', 'lantern', 556, 200, 21, '#3aa6a0'),
      O('jar1', 'jar', 36, 416, 22, '#e8b64c'), O('jar2', 'jar', 566, 420, 20, '#c94f6d'),
      O('flower1', 'flower', 292, 424, 18, '#e85d75'), O('flower2', 'flower', 462, 430, 16, '#a8c8e8'),
      O('pear', 'pear', 84, 430, 20), O('bread', 'bread', 540, 352, 24),
      O('spark1', 'spark', 268, 66, 11), O('spark2', 'spark', 486, 58, 9),
      ...cobbles(52, 16, 392, 456, 'cb'),
    ],
    diffs: [
      { id: 'lan3', kind: 'color', c: '#e85d75', label: 'the teal lantern burns pink' },
      { id: 'sign', kind: 'text', text: 'MARKTE', label: 'the market sign is misspelled' },
      { id: 'cat', kind: 'missing', label: 'the white cat slipped away' },
      { id: 'umbrella', kind: 'color', c: '#e85d75', label: 'the umbrella turned red' },
      { id: 'lan5', kind: 'resized', f: 0.62, label: 'a lantern shrank' },
      { id: 'bird', kind: 'flipped', label: 'the night bird turned around' },
      { id: 'grapes', kind: 'missing', label: 'the grapes were sold' },
      { id: 'crate2', kind: 'moved', dx: 52, dy: -6, label: 'a crate was shifted' },
      { id: 'added-star', kind: 'added', label: 'a new star appeared',
        obj: O('added-star', 'star', 180, 52, 15, '#ffe9a8') },
    ],
  },
  { // 6
    name: 'Owlwood Hollow', sub: 'the trees keep secrets', time: 170,
    sky: ['#1e2e3d', '#3d5a52'], ground: '#27402f', groundY: 384, hills: 'rgba(18,34,30,0.85)',
    objects: [
      ...starfield(61, 22, 120, 'st'),
      O('moon', 'moon', 530, 70, 30),
      O('pine1', 'pine', 70, 286, 74, '#2e5a44'), O('pine2', 'pine', 168, 306, 60, '#35684e'),
      O('pine3', 'pine', 472, 300, 66, '#2e5a44'), O('pine4', 'pine', 556, 322, 52, '#3d7456'),
      O('tree', 'tree', 300, 282, 78, '#3f7a52', '#e8b64c'),
      O('owl1', 'owl', 258, 196, 30, '#8a6a4f'),
      O('owl2', 'owl', 478, 222, 24, '#6e5138'),
      O('nest', 'nest', 352, 216, 30),
      O('egg1', 'egg', 338, 196, 15, '#f3e5cf', '#3aa6a0'),
      O('egg2', 'egg', 366, 198, 14, '#f3e5cf', '#e85d75'),
      O('mush1', 'mushroom', 128, 412, 30, '#d64550'),
      O('mush2', 'mushroom', 196, 428, 22, '#e07b2a'),
      O('mush3', 'mushroom', 452, 420, 26, '#c94f6d'),
      O('flower1', 'flower', 262, 416, 20, '#e85d75'),
      O('flower2', 'flower', 338, 428, 18, '#a8c8e8'),
      O('flower3', 'flower', 530, 424, 19, '#e8b64c'),
      O('butterfly', 'butterfly', 398, 150, 24, '#7a4a9e'),
      O('path', 'path', 300, 392, 30),
      ...grassTufts(62, 12, 404, 'gr'),
    ],
    diffs: [
      { id: 'owl1', kind: 'color', c: '#5d7a9e', label: 'the big owl turned blue-grey' },
      { id: 'egg2', kind: 'missing', label: 'an egg is missing from the nest' },
      { id: 'mush1', kind: 'resized', f: 1.5, label: 'a toadstool grew overnight' },
      { id: 'butterfly', kind: 'moved', dx: -92, dy: 36, label: 'the moth fluttered west' },
      { id: 'flower2', kind: 'color', c: '#e85d75', label: 'the blue flower turned pink' },
      { id: 'pine4', kind: 'missing', label: 'a pine was felled' },
      { id: 'moon', kind: 'moved', dx: -64, dy: 22, label: 'the moon slid down the sky' },
    ],
  },
  { // 7
    name: 'The Station Platform', sub: 'the 11:57 to somewhere', time: 170,
    sky: ['#2c3557', '#7a5a6e'], ground: '#3a3350', groundY: 380, hills: 'rgba(28,26,52,0.8)',
    objects: [
      ...starfield(71, 18, 110, 'st'),
      O('clock', 'clock', 300, 92, 48, '#c94f6d', '#4a3358', { hour: 11, min: 57 }),
      O('sign', 'sign', 110, 96, 42, '#2e4a6e', '#ffe9b8', { text: 'PLATFORM 9' }),
      O('lamp1', 'lamp', 520, 300, 36), O('lamp2', 'lamp', 64, 300, 36),
      O('car1', 'carriage', 178, 282, 66, '#7a3b4f', '#3a2b4d'),
      O('car2', 'carriage', 452, 282, 66, '#2e5a6e', '#3a2b4d'),
      O('case1', 'suitcase', 120, 412, 34, '#8a5a33'),
      O('case2', 'suitcase', 196, 422, 28, '#4a7ab5', '#e85d75'),
      O('case3', 'suitcase', 486, 416, 32, '#4c9459'),
      O('hat', 'hat', 120, 366, 26, '#3a2b4d'),
      O('umbrella', 'umbrella', 330, 398, 32, '#c94f6d'),
      O('cat', 'cat', 392, 424, 27, '#2c2138'),
      O('bird', 'bird', 448, 150, 19, '#dfe8f2'),
      O('crate', 'crate', 262, 420, 26),
      ...cobbles(72, 12, 400, 454, 'cb'),
    ],
    diffs: [
      { id: 'sign', kind: 'text', text: 'PLATFORM 6', label: 'the platform number changed' },
      { id: 'clock', kind: 'text', hour: 11, min: 42, label: 'the station clock runs slow' },
      { id: 'hat', kind: 'missing', label: 'someone took the hat' },
      { id: 'car2', kind: 'color', c: '#7a4a9e', label: 'a carriage was repainted violet' },
      { id: 'cat', kind: 'flipped', label: 'the station cat turned around' },
      { id: 'case2', kind: 'moved', dx: 70, dy: -2, label: 'the blue suitcase moved' },
      { id: 'bird', kind: 'resized', f: 1.55, label: 'the pigeon grew bold and large' },
    ],
  },
  { // 8
    name: 'Tea Room No. 9', sub: 'two sugars, no witnesses', time: 180,
    sky: ['#6e4a52', '#9e6a5d'], ground: '#50363e', groundY: 398, wall: true,
    objects: [
      O('win1', 'window', 96, 122, 50, '#7a9ec8', '#c94f6d'),
      O('win2', 'window', 504, 122, 50, '#7a9ec8', '#3aa6a0'),
      O('clock', 'clock', 300, 96, 42, '#e8b64c', '#6b4a2f', { hour: 4, min: 0 }),
      O('sign', 'sign', 300, 182, 36, '#5d3550', '#ffe9b8', { text: 'TEA · 9' }),
      O('table1', 'table', 140, 330, 62, '#6b4a2f', '#f3e5cf'),
      O('table2', 'table', 452, 330, 62, '#6b4a2f', '#f3e5cf'),
      O('teapot', 'teapot', 140, 272, 36, '#c94f6d'),
      O('cup1', 'cup', 76, 292, 24, '#3aa6a0'),
      O('cup2', 'cup', 208, 292, 24, '#e8b64c'),
      O('cake', 'cake', 452, 272, 36, '#e8a0b4'),
      O('cup3', 'cup', 386, 292, 24, '#7a4a9e'),
      O('cup4', 'cup', 518, 292, 24, '#4a7ab5'),
      O('chair1', 'chair', 52, 386, 34, '#6b4a2f'),
      O('chair2', 'chair', 548, 386, 34, '#6b4a2f'),
      O('plant', 'flower', 300, 360, 30, '#e85d75'),
      O('rug', 'rug', 300, 442, 52, '#7a3b4f'),
      O('cat', 'cat', 300, 424, 26, '#e07b2a'),
      O('bunting', 'bunting', 300, 30, 50),
    ],
    diffs: [
      { id: 'teapot', kind: 'color', c: '#3aa6a0', label: 'the teapot turned teal' },
      { id: 'cup2', kind: 'missing', label: 'a teacup was cleared away' },
      { id: 'clock', kind: 'text', hour: 5, min: 0, label: 'tea time moved an hour' },
      { id: 'chair2', kind: 'flipped', label: 'a chair was turned around' },
      { id: 'cake', kind: 'resized', f: 0.66, label: 'the cake was half eaten' },
      { id: 'plant', kind: 'color', c: '#a8c8e8', label: 'the table flower turned blue' },
      { id: 'cat', kind: 'moved', dx: -96, dy: 6, label: 'the cat claimed another rug' },
      { id: 'win2', kind: 'color', c: '#2c2a55', label: 'night fell outside one window' },
    ],
  },
  { // 9
    name: "The Lighthouse Keeper", sub: 'he counts the waves twice', time: 180,
    sky: ['#1c2447', '#3d4a72'], ground: '#24365e', groundY: 348, hills: 'rgba(20,26,52,0.85)',
    objects: [
      ...starfield(91, 34, 170, 'st'),
      O('moon', 'moon', 84, 78, 32),
      O('light', 'lighthouse', 168, 252, 62, '#d64550'),
      O('rock1', 'rock', 120, 392, 52), O('rock2', 'rock', 216, 406, 40),
      O('rock3', 'rock', 520, 400, 46, '#5d5a78'),
      O('boat', 'boat', 398, 348, 50, '#e8b64c'),
      O('flag', 'flag', 398, 238, 18, '#e85d75'),
      O('bird1', 'bird', 330, 116, 20, '#f3e5cf'),
      O('bird2', 'bird', 452, 82, 16, '#dfe8f2'),
      O('bird3', 'bird', 516, 150, 14, '#f3e5cf'),
      O('wave1', 'wave', 320, 424, 38, 'rgba(160,210,235,0.8)'),
      O('wave2', 'wave', 470, 442, 42, 'rgba(160,210,235,0.6)'),
      O('wave3', 'wave', 140, 446, 34, 'rgba(160,210,235,0.7)'),
      O('fish', 'fish', 292, 394, 24, '#3aa6a0'),
      O('shell', 'shell', 448, 410, 22, '#f0b8c8'),
      O('barrel', 'barrel', 262, 414, 28),
      O('lantern', 'lantern', 262, 330, 24, '#f0a13c'),
    ],
    diffs: [
      { id: 'light', kind: 'color', c: '#3aa6a0', label: 'the lighthouse stripes turned teal' },
      { id: 'bird2', kind: 'missing', label: 'a gull vanished into the dark' },
      { id: 'boat', kind: 'flipped', label: 'the boat sails the other way' },
      { id: 'moon', kind: 'resized', f: 0.6, label: 'the moon waned' },
      { id: 'fish', kind: 'moved', dx: 84, dy: 22, label: 'the fish dove deeper' },
      { id: 'shell', kind: 'color', c: '#a8c8e8', label: 'the shell turned blue' },
      { id: 'lantern', kind: 'missing', label: 'the keeper’s lantern went out' },
      { id: 'flag', kind: 'color', c: '#4c9459', label: 'the boat flag turned green' },
    ],
  },
  { // 10
    name: 'Harvest Fair', sub: 'judged by pumpkin weight', time: 190,
    sky: ['#4a3a6e', '#c96e4a'], ground: '#4d3a3a', groundY: 384, hills: 'rgba(52,36,62,0.8)',
    objects: [
      O('sun', 'sun', 540, 76, 30, '#f0a13c'),
      O('ferris', 'ferris', 150, 196, 104, null, null, { rot: 0.2 }),
      O('bunting', 'bunting', 420, 52, 56),
      O('stall1', 'stall', 398, 300, 62, '#e07b2a', '#e8b64c'),
      O('stall2', 'stall', 548, 312, 52, '#4c9459', '#f0a13c'),
      O('sign', 'sign', 398, 196, 38, '#6e4232', '#ffe9b8', { text: 'FAIR' }),
      O('pump1', 'pumpkin', 92, 416, 40), O('pump2', 'pumpkin', 176, 430, 30, '#c96e2a'),
      O('pump3', 'pumpkin', 300, 424, 34), O('pump4', 'pumpkin', 508, 428, 28, '#d98a3a'),
      O('apple', 'apple', 248, 404, 22), O('pear', 'pear', 428, 410, 24),
      O('balloon1', 'balloon', 292, 130, 30, '#e85d75'),
      O('balloon2', 'balloon', 352, 96, 24, '#3aa6a0'),
      O('kite', 'kite', 478, 140, 34, '#e8b64c', '#c94f6d'),
      O('cat', 'cat', 356, 436, 26, '#2c2138'),
      O('crate', 'crate', 62, 356, 28),
      ...grassTufts(102, 10, 414, 'gr'),
    ],
    diffs: [
      { id: 'ferris', kind: 'text', rot: 0.62, label: 'the great wheel turned' },
      { id: 'balloon1', kind: 'missing', label: 'a balloon escaped' },
      { id: 'pump1', kind: 'resized', f: 0.62, label: 'the prize pumpkin shrank' },
      { id: 'kite', kind: 'color', c: '#3aa6a0', label: 'the kite changed colours' },
      { id: 'sign', kind: 'text', text: 'FARI', label: 'the fair sign is misspelled' },
      { id: 'cat', kind: 'color', c: '#f3e5cf', label: 'the fair cat turned white' },
      { id: 'pear', kind: 'moved', dx: -72, dy: 10, label: 'the pear rolled off' },
      { id: 'stall2', kind: 'color', c: '#c94f6d', label: 'a stall awning turned pink' },
    ],
  },
  { // 11
    name: "The Alchemist's Desk", sub: 'do not drink the evidence', time: 200,
    sky: ['#2e2447', '#4a3560'], ground: '#2a1f3d', groundY: 404, wall: true,
    objects: [
      O('win', 'window', 84, 116, 48, '#1c2447', '#7a4a9e'),
      O('moonlet', 'moon', 84, 100, 14),
      O('shelf1', 'shelf', 330, 150, 66),
      O('potion1', 'potion', 196, 104, 30, '#3aa6a0'),
      O('potion2', 'potion', 272, 108, 26, '#c94f6d'),
      O('bottle1', 'bottle', 344, 100, 28, '#7a4a9e'),
      O('bottle2', 'bottle', 420, 104, 25, '#4c9459'),
      O('gem1', 'gem', 492, 112, 26, '#e8b64c'),
      ...bookRow(150, 300, 6, 111, 'bk', 42),
      O('candle', 'candle', 420, 286, 34),
      O('scroll', 'scroll', 512, 300, 42),
      O('key', 'key', 512, 196, 28),
      O('owl', 'owl', 84, 308, 38, '#6e5138'),
      O('potion3', 'potion', 196, 398, 34, '#e07b2a'),
      O('gem2', 'gem', 300, 404, 30, '#3aa6a0'),
      O('bell', 'bell', 396, 402, 28),
      O('cat', 'cat', 500, 414, 30, '#2c2138'),
      O('spark1', 'spark', 330, 216, 13), O('spark2', 'spark', 452, 240, 10),
      O('hat', 'hat', 84, 408, 30, '#4a3560', '#e8b64c'),
    ],
    diffs: [
      { id: 'potion1', kind: 'color', c: '#e85d75', label: 'a potion turned pink' },
      { id: 'gem1', kind: 'missing', label: 'the topaz is gone' },
      { id: 'key', kind: 'flipped', label: 'the desk key turned over' },
      { id: 'candle', kind: 'resized', f: 0.62, label: 'the candle burned down' },
      { id: 'owl', kind: 'moved', dx: 64, dy: -18, label: 'the owl hopped along the desk' },
      { id: 'bottle2', kind: 'color', c: '#e07b2a', label: 'a bottle turned amber' },
      { id: 'cat', kind: 'color', c: '#8a8aa8', label: 'the desk cat turned grey' },
      { id: 'scroll', kind: 'moved', dx: -58, dy: 26, label: 'the scroll unrolled elsewhere' },
      { id: 'added-spark', kind: 'added', label: 'a new spark of magic appeared',
        obj: O('added-spark', 'spark', 250, 196, 16, '#ffe9a8') },
    ],
  },
  { // 12 — final plate
    name: "The Watchman's Tower", sub: 'the whole city, twice', time: 220,
    sky: ['#171233', '#43306b'], ground: '#241a42', groundY: 392, hills: 'rgba(16,12,38,0.9)',
    objects: [
      ...starfield(121, 40, 190, 'st'),
      O('moon', 'moon', 300, 84, 40),
      O('cloud1', 'cloud', 140, 80, 36, 'rgba(52,42,92,0.92)'),
      O('cloud2', 'cloud', 470, 64, 30, 'rgba(52,42,92,0.85)'),
      O('tower1', 'tower', 84, 300, 62, '#4a3a6e'),
      O('tower2', 'tower', 516, 292, 68, '#54427a'),
      O('house1', 'house', 196, 330, 56, '#6e4a63', '#46304d'),
      O('house2', 'house', 404, 330, 56, '#5d5a8a', '#3a3860'),
      O('chim1', 'chimney', 224, 262, 24, '#7a4a52'),
      O('chim2', 'chimney', 432, 262, 24, '#6e4a63'),
      O('clock', 'clock', 300, 250, 52, '#e8b64c', '#3a2b4d', { hour: 12, min: 0 }),
      O('lan1', 'lantern', 140, 210, 24, '#e85d75'),
      O('lan2', 'lantern', 462, 206, 24, '#3aa6a0'),
      O('lamp', 'lamp', 300, 396, 32),
      O('cat1', 'cat', 196, 428, 28, '#2c2138'),
      O('cat2', 'cat', 420, 428, 26, '#e07b2a'),
      O('owl', 'owl', 84, 196, 26, '#8a6a4f'),
      O('bird', 'bird', 516, 176, 20, '#dfe8f2'),
      O('flag', 'flag', 516, 150, 22, '#e85d75'),
      O('sign', 'sign', 300, 356, 34, '#3a2b4d', '#ffe9b8', { text: 'MIDNIGHT' }),
      ...cobbles(122, 12, 410, 456, 'cb'),
    ],
    diffs: [
      { id: 'clock', kind: 'text', hour: 12, min: 5, label: 'midnight came five minutes late' },
      { id: 'sign', kind: 'text', text: 'MIDNIGTH', label: 'the tower sign is misspelled' },
      { id: 'lan1', kind: 'color', c: '#3aa6a0', label: 'the pink lantern burns teal' },
      { id: 'owl', kind: 'missing', label: 'the tower owl flew off' },
      { id: 'cat2', kind: 'flipped', label: 'the ginger cat turned around' },
      { id: 'moon', kind: 'moved', dx: 72, dy: 16, label: 'the moon drifted east' },
      { id: 'flag', kind: 'color', c: '#e8b64c', label: 'the tower flag turned gold' },
      { id: 'lan2', kind: 'resized', f: 1.5, label: 'a lantern swelled with light' },
      { id: 'bird', kind: 'missing', label: 'a night bird vanished' },
      { id: 'added-star', kind: 'added', label: 'one star too many',
        obj: O('added-star', 'star', 210, 44, 16, '#ffe9a8') },
    ],
  },
];

const DIFF_KINDS = ['missing', 'added', 'color', 'moved', 'resized', 'flipped', 'text'];

// Build the right-hand picture: clone the plate, apply each registered mutation.
function mutatedObjects(scene) {
  const objs = scene.objects.map(o => Object.assign({}, o));
  const byId = new Map(objs.map(o => [o.id, o]));
  for (const d of scene.diffs) {
    if (d.kind === 'added') { objs.push(Object.assign({}, d.obj)); continue; }
    const o = byId.get(d.id);
    if (!o) continue;
    if (d.kind === 'missing') o._gone = true;
    else if (d.kind === 'color') o.c = d.c;
    else if (d.kind === 'moved') { o.x += d.dx || 0; o.y += d.dy || 0; }
    else if (d.kind === 'resized') o.s = Math.round(o.s * d.f);
    else if (d.kind === 'flipped') o.flip = !o.flip;
    else if (d.kind === 'text') {
      if (d.text !== undefined) o.text = d.text;
      if (d.hour !== undefined) { o.hour = d.hour; o.min = d.min; }
      if (d.rot !== undefined) o.rot = d.rot;
    }
  }
  return objs.filter(o => !o._gone);
}

// Where a difference can be clicked (either panel, panel-local coordinates).
function diffPoints(scene, d) {
  if (d.kind === 'added') return [{ x: d.obj.x, y: d.obj.y }];
  const o = scene.objects.find(q => q.id === d.id);
  if (!o) return [];
  const pts = [{ x: o.x, y: o.y }];
  if (d.kind === 'moved') pts.push({ x: o.x + (d.dx || 0), y: o.y + (d.dy || 0) });
  return pts;
}
function diffRadius(scene, d) {
  const o = d.kind === 'added' ? d.obj : scene.objects.find(q => q.id === d.id);
  return Math.max(30, Math.min(64, (o ? o.s : 30) * 1.25));
}
