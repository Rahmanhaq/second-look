// SECOND LOOK: The Night Watchman's Album — game logic.
// Twenty-eight plates, 255 differences in seven kinds, a numbered chalk marker
// for every find. Modes: Album (progression, stars, badges, plate seals),
// Time Attack, Sudden Death, Marathon, Boss Plate (plate XXVIII, no hints,
// double score), Duo pass-and-play, Daily Plate, Zen.
'use strict';

const $ = id => document.getElementById(id);
const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII', 'XIII', 'XIV', 'XV', 'XVI', 'XVII', 'XVIII', 'XIX', 'XX', 'XXI', 'XXII', 'XXIII', 'XXIV', 'XXV', 'XXVI', 'XXVII', 'XXVIII'];
const params = new URLSearchParams(location.search);
const SHOT = params.get('shot'); // deterministic staging for screenshots

const state = {
  mode: 'album', plate: 4, scene: null, found: new Set(), foundOrder: [],
  score: 0, streak: 0, bestStreak: 0, wrong: 0, hintsLeft: 3, hintsUsed: 0,
  timeLeft: 180, playing: false, paused: false, over: false,
  hintDiff: null, hintUntil: 0, wrongMark: null, lens: false, lensPos: null,
  attackQueue: [], attackTotal: 0, startedAt: 0, elapsed: 0, bursts: [],
  duoScores: [0, 0], duoTurn: 0, suddenCleared: 0, marathonCleared: 0,
};
let progress = { stars: {}, unlocked: 1, best: {} };
try { progress = Object.assign(progress, JSON.parse(localStorage.getItem('second-look') || '{}')); } catch (e) { /* fresh album */ }
function saveProgress() { try { localStorage.setItem('second-look', JSON.stringify(progress)); } catch (e) { /* private mode */ } }

/* ---------------- sound: tiny WebAudio chimes, no files ---------------- */
let audioCtx = null;
function tone(freq, dur, type, gain, when) {
  try {
    audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
    const t = audioCtx.currentTime + (when || 0);
    const osc = audioCtx.createOscillator(), g = audioCtx.createGain();
    osc.type = type || 'sine'; osc.frequency.value = freq;
    g.gain.setValueAtTime(gain || 0.12, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    osc.connect(g).connect(audioCtx.destination); osc.start(t); osc.stop(t + dur);
  } catch (e) { /* sound is optional */ }
}
const sfx = {
  found() { tone(880, 0.16, 'sine', 0.14); tone(1318, 0.22, 'sine', 0.1, 0.07); },
  wrong() { tone(196, 0.22, 'sawtooth', 0.06); },
  hint() { tone(660, 0.3, 'triangle', 0.1); },
  win() { [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.34, 'triangle', 0.13, i * 0.11)); },
  lose() { [392, 330, 262].forEach((f, i) => tone(f, 0.36, 'triangle', 0.11, i * 0.14)); },
};

/* ---------------- plate rendering (prerendered, then composited) -------- */
const plateCanvas = { left: document.createElement('canvas'), right: document.createElement('canvas') };
plateCanvas.left.width = plateCanvas.right.width = PW;
plateCanvas.left.height = plateCanvas.right.height = PH;

function prerenderPlates() {
  paintPlate(plateCanvas.left.getContext('2d'), state.scene, state.scene.objects);
  paintPlate(plateCanvas.right.getContext('2d'), state.scene, mutatedObjects(state.scene));
}

function drawMarker(g, x, y, r, color, alpha, num) {
  g.save(); g.globalAlpha = alpha === undefined ? 1 : alpha;
  g.strokeStyle = 'rgba(23,16,46,0.85)'; g.lineWidth = 7;
  g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.stroke();
  g.strokeStyle = color; g.lineWidth = 4;
  g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.stroke();
  g.fillStyle = color;
  g.beginPath(); g.arc(x + r * 0.72, y - r * 0.72, 13, 0, Math.PI * 2); g.fill();
  g.strokeStyle = '#17102e'; g.lineWidth = 2.5; g.stroke();
  if (num) { // numbered finds: the watchman counts them off in order
    g.fillStyle = '#17102e'; g.font = '900 15px Georgia, serif';
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(String(num), x + r * 0.72, y - r * 0.72 + 1);
  } else {
    g.strokeStyle = '#17102e'; g.lineWidth = 3; g.lineCap = 'round';
    g.beginPath(); g.moveTo(x + r * 0.72 - 5, y - r * 0.72);
    g.lineTo(x + r * 0.72 - 1.5, y - r * 0.72 + 4);
    g.lineTo(x + r * 0.72 + 5.5, y - r * 0.72 - 4.5); g.stroke();
  }
  g.restore();
}

function drawPanel(side, now) {
  const canvas = $(side === 'left' ? 'panel-left' : 'panel-right');
  const g = canvas.getContext('2d');
  g.clearRect(0, 0, PW, PH);
  g.drawImage(plateCanvas[side], 0, 0);
  // chalk markers on every difference found, in BOTH pictures
  for (const d of state.scene.diffs) {
    if (!state.found.has(d.id)) continue;
    const pts = diffPoints(state.scene, d);
    const p = side === 'right' && pts.length > 1 ? pts[1] : pts[0];
    drawMarker(g, p.x, p.y, diffRadius(state.scene, d) * 0.92, '#7fc98a', 1, state.foundOrder.indexOf(d) + 1);
  }
  // burst ring where the last difference was found
  for (const b of state.bursts) {
    const t = SHOT ? 0.45 : (now - b.start) / 650;
    if (t < 0 || t > 1) continue;
    g.save(); g.globalAlpha = 1 - t;
    g.strokeStyle = '#ffd678'; g.lineWidth = 5 - t * 3;
    g.beginPath(); g.arc(b.x, b.y, 18 + t * 62, 0, Math.PI * 2); g.stroke();
    g.strokeStyle = '#7fc98a'; g.lineWidth = 3;
    g.beginPath(); g.arc(b.x, b.y, 10 + t * 42, 0, Math.PI * 2); g.stroke();
    g.fillStyle = '#fff3d6';
    for (let i = 0; i < 8; i++) {
      const a = i * Math.PI / 4 + t * 0.7, rr2 = 24 + t * 58;
      g.beginPath(); g.arc(b.x + Math.cos(a) * rr2, b.y + Math.sin(a) * rr2, 3.4 - t * 1.6, 0, Math.PI * 2); g.fill();
    }
    // confetti ribbons + the points, floating up from the find
    const cols = ['#ffd678', '#7fc98a', '#e85d75', '#7fc4e8', '#c9a8f0'];
    for (let i = 0; i < 14; i++) {
      const a = i * 2.39996, rr2 = 16 + t * (46 + (i % 5) * 13);
      g.save();
      g.translate(b.x + Math.cos(a) * rr2, b.y + Math.sin(a) * rr2 * 0.8 - t * 26);
      g.rotate(a + t * 5);
      g.fillStyle = cols[i % cols.length];
      g.fillRect(-4.5, -2, 9, 4);
      g.restore();
    }
    if (b.gained) {
      g.font = '900 25px Georgia, serif'; g.textAlign = 'center';
      g.lineWidth = 4; g.strokeStyle = 'rgba(23,16,46,0.9)';
      const ty = b.y - 34 - t * 44;
      g.strokeText('+' + b.gained, b.x, ty);
      g.fillStyle = '#ffd678'; g.fillText('+' + b.gained, b.x, ty);
    }
    g.restore();
  }
  // hint ring pulses around one unfound difference
  if (state.hintDiff && now < state.hintUntil) {
    const pts = diffPoints(state.scene, state.hintDiff);
    const p = side === 'right' && pts.length > 1 ? pts[1] : pts[0];
    const pulse = SHOT ? 0.5 : (Math.sin(now / 160) + 1) / 2;
    drawMarker(g, p.x, p.y, diffRadius(state.scene, state.hintDiff) + 12 + pulse * 10, '#ffd678', 0.55 + pulse * 0.45);
  }
  // wrong-click cross
  if (state.wrongMark && state.wrongMark.side === side && now < state.wrongMark.until) {
    const { x, y } = state.wrongMark;
    g.strokeStyle = 'rgba(23,16,46,0.85)'; g.lineWidth = 9; g.lineCap = 'round';
    g.beginPath(); g.moveTo(x - 17, y - 17); g.lineTo(x + 17, y + 17);
    g.moveTo(x + 17, y - 17); g.lineTo(x - 17, y + 17); g.stroke();
    g.strokeStyle = '#e85d75'; g.lineWidth = 5.5;
    g.beginPath(); g.moveTo(x - 17, y - 17); g.lineTo(x + 17, y + 17);
    g.moveTo(x + 17, y - 17); g.lineTo(x - 17, y + 17); g.stroke();
  }
  // magnifier lens: enlarged crop under the cursor
  if (state.lens && state.lensPos && state.lensPos.side === side) {
    const { x, y } = state.lensPos, R = 92, Z = 2.1;
    g.save();
    g.beginPath(); g.arc(x, y, R, 0, Math.PI * 2); g.clip();
    g.fillStyle = '#17102e'; g.fillRect(x - R, y - R, R * 2, R * 2);
    g.drawImage(plateCanvas[side], x - R / Z, y - R / Z, (R * 2) / Z, (R * 2) / Z, x - R, y - R, R * 2, R * 2);
    g.restore();
    g.strokeStyle = '#17102e'; g.lineWidth = 9;
    g.beginPath(); g.arc(x, y, R, 0, Math.PI * 2); g.stroke();
    g.strokeStyle = '#ffd678'; g.lineWidth = 4.5;
    g.beginPath(); g.arc(x, y, R, 0, Math.PI * 2); g.stroke();
    g.strokeStyle = '#d9c491'; g.lineWidth = 11; g.lineCap = 'round';
    g.beginPath(); g.moveTo(x + R * 0.72, y + R * 0.72); g.lineTo(x + R * 1.12, y + R * 1.12); g.stroke();
  }
}
function drawPanels(now) { drawPanel('left', now); drawPanel('right', now); }

/* ---------------- HUD ---------------- */
function fmtTime(s) { s = Math.max(0, Math.ceil(s)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); }
function refreshHud() {
  const total = state.scene.diffs.length, found = state.found.size;
  $('counter').textContent = `FOUND ${found}/${total} · ${total - found} REMAIN`;
  $('plate-label').textContent = `Plate ${ROMAN[state.plate]} of ${ROMAN[SCENES.length - 1]} · ${state.scene.name}`;
  $('plate-label').title = state.scene.sub;
  $('timer-pill').textContent = state.mode === 'zen' ? '⏱ ∞ zen' : '⏱ ' + fmtTime(state.timeLeft);
  $('timer-pill').classList.toggle('danger', state.mode !== 'zen' && state.timeLeft <= 20 && state.playing);
  if (state.mode === 'duo') {
    $('score-pill').textContent = `P1 ${state.duoScores[0]} · P2 ${state.duoScores[1]}`;
    $('streak-pill').textContent = '▶ PLAYER ' + (state.duoTurn + 1);
  } else if (state.mode === 'sudden') {
    $('score-pill').textContent = 'SCORE ' + state.score;
    $('streak-pill').textContent = `☠ ${state.suddenCleared} cleared`;
  } else if (state.mode === 'boss') {
    $('score-pill').textContent = 'SCORE ' + state.score;
    $('streak-pill').textContent = '👹 BOSS · ×2 score';
  } else if (state.mode === 'marathon') {
    $('score-pill').textContent = 'SCORE ' + state.score;
    $('streak-pill').textContent = `🏃 ${state.marathonCleared} cleared · +4s/find`;
  } else {
    $('score-pill').textContent = 'SCORE ' + state.score;
    $('streak-pill').textContent = (state.streak >= 3 ? '🔥 STREAK ×' : 'STREAK ×') + state.streak;
  }
  $('pips').innerHTML = state.scene.diffs.map(d =>
    `<span class="pip${state.found.has(d.id) ? ' on' : ''}"></span>`).join('');
  $('progress-fill').style.width = (total ? Math.round(100 * found / total) : 0) + '%';
  $('howto-depth').textContent = `${SCENES.length} plates · ${totalDiffs()} differences · 7 modes · ${BADGES.length} badges`;
  $('hint-btn').textContent = `🔦 Hint · ${state.hintsLeft}`;
  $('hint-btn').disabled = state.hintsLeft <= 0 || !state.playing;
  $('lens-btn').classList.toggle('on', state.lens);
  const list = $('found-list');
  if (!state.foundOrder.length) {
    list.innerHTML = '<span class="found-empty">Click a difference in either picture…</span>';
  } else {
    list.innerHTML = state.foundOrder.map(d => `<span class="found-chip">${d.label}</span>`).join('');
  }
}
let toastTimer = 0;
function toast(msg, good) {
  const t = $('toast'); t.textContent = msg;
  t.className = 'show' + (good ? ' good' : '');
  clearTimeout(toastTimer); toastTimer = setTimeout(() => { t.className = ''; }, 1600);
}

/* ---------------- flow ---------------- */
function startPlate(plate, mode) {
  state.mode = mode || state.mode;
  state.plate = plate; state.scene = SCENES[plate];
  state.found = new Set(); state.foundOrder = [];
  state.streak = 0; state.bestStreak = 0; state.wrong = 0;
  state.hintsLeft = state.mode === 'boss' ? 0 : 3; state.hintsUsed = 0;
  state.timeLeft = state.mode === 'attack' ? 75 : state.mode === 'sudden' ? 60
    : state.mode === 'boss' ? 120
    : state.mode === 'marathon' ? Math.max(30, state.timeLeft) : state.scene.time;
  state.bursts = [];
  state.playing = true; state.paused = false; state.over = false;
  state.hintDiff = null; state.wrongMark = null; state.elapsed = 0;
  if (mode && mode !== 'attack' && mode !== 'sudden' && mode !== 'marathon') state.score = 0;
  prerenderPlates(); hideOverlay(); refreshHud(); drawPanels(performance.now());
}

function starsFor() {
  const par = state.scene.time;
  let stars = 1;
  if (state.wrong <= 3 && state.hintsUsed <= 1) stars = 2;
  if (state.wrong === 0 && state.hintsUsed === 0 && state.elapsed < par * 0.65) stars = 3;
  return stars;
}

function plateWon() {
  state.playing = false; state.over = true;
  const timeBonus = state.mode === 'zen' ? 0 : Math.round(state.timeLeft) * 5;
  state.score += timeBonus;
  const stars = starsFor();
  if (state.mode === 'album') {
    progress.stars[state.plate] = Math.max(progress.stars[state.plate] || 0, stars);
    progress.unlocked = Math.max(progress.unlocked, Math.min(SCENES.length, state.plate + 2));
    progress.best[state.plate] = Math.max(progress.best[state.plate] || 0, state.score);
    saveProgress();
  }
  sfx.win(); refreshHud();
  if (state.mode === 'boss') {
    progress.stars[state.plate] = Math.max(progress.stars[state.plate] || 0, stars);
    progress.unlocked = SCENES.length;
    progress.best[state.plate] = Math.max(progress.best[state.plate] || 0, state.score);
    saveProgress();
    const accB = Math.round(100 * state.found.size / Math.max(1, state.found.size + state.wrong));
    showOverlay(`<div class="ov-kicker">👹 BOSS PLATE CONQUERED</div>
      <div class="ov-title">Dawn breaks over the album</div>
      <div class="ov-stars">${'★'.repeat(stars)}<span class="dim">${'★'.repeat(3 - stars)}</span></div>
      <div class="ov-sub">All fifteen lies caught with no lantern to help · ★ ${totalStars()} / ${SCENES.length * 3} · Rank: ${watchmanRank()}</div>
      <div class="ov-stats"><div class="ov-stat"><b>${state.score}</b>double score</div>
      <div class="ov-stat"><b>${fmtTime(state.elapsed)}</b>time</div>
      <div class="ov-stat"><b>${accB}%</b>accuracy</div>
      <div class="ov-stat"><b>×${state.bestStreak}</b>best streak</div></div>
      <ul class="ov-list">${state.scene.diffs.map(d => `<li>${d.label}</li>`).join('')}</ul>
      <div class="ov-btns"><button class="big-btn" onclick="startBoss()">↻ Face the boss again</button>
      <button class="big-btn ghost" onclick="showAlbum()">📖 Album</button></div>`, true);
    return;
  }
  if (state.mode === 'duo') {
    const [a, b] = state.duoScores;
    const verdict = a === b ? 'A dead heat — the watchman declares a draw'
      : `Player ${a > b ? 1 : 2} takes the plate`;
    showOverlay(`<div class="ov-kicker">DUO · PLATE ${ROMAN[state.plate]} COMPLETE</div>
      <div class="ov-title">${verdict}</div>
      <div class="ov-stats"><div class="ov-stat"><b>${a}</b>player 1</div>
      <div class="ov-stat"><b>${b}</b>player 2</div>
      <div class="ov-stat"><b>${fmtTime(state.elapsed)}</b>time</div></div>
      <ul class="ov-list">${state.scene.diffs.map(d => `<li>${d.label}</li>`).join('')}</ul>
      <div class="ov-btns"><button class="big-btn" onclick="startDuo()">↻ Rematch, next plate</button>
      <button class="big-btn ghost" onclick="showAlbum()">📖 Album</button></div>`, true);
    return;
  }
  if (state.mode === 'sudden') {
    state.suddenCleared++;
    if (state.attackQueue.length) {
      const next = state.attackQueue.shift();
      toast(`☠ Survived! ${state.suddenCleared} cleared, ${state.attackQueue.length + 1} to go…`, true);
      setTimeout(() => startPlate(next, 'sudden'), 900);
      return;
    }
    showOverlay(`<div class="ov-kicker">SUDDEN DEATH CONQUERED</div>
      <div class="ov-title">All ${SCENES.length} plates, not one wrong click</div>
      <div class="ov-stats"><div class="ov-stat"><b>${state.score}</b>total score</div>
      <div class="ov-stat"><b>${state.suddenCleared}</b>plates cleared</div></div>
      <div class="ov-btns"><button class="big-btn" onclick="showAlbum()">📖 Back to the album</button></div>`, true);
    return;
  }
  if (state.mode === 'marathon') {
    state.marathonCleared++;
    if (state.attackQueue.length) {
      const next = state.attackQueue.shift();
      state.timeLeft += 20;
      toast(`🏃 Plate cleared! +20s — ${state.marathonCleared} down, ${state.attackQueue.length + 1} to go…`, true);
      setTimeout(() => startPlate(next, 'marathon'), 900);
      return;
    }
    showOverlay(`<div class="ov-kicker">🏃 MARATHON CONQUERED</div>
      <div class="ov-title">The whole album on one lantern</div>
      <div class="ov-stats"><div class="ov-stat"><b>${state.score}</b>total score</div>
      <div class="ov-stat"><b>${state.marathonCleared}</b>plates cleared</div>
      <div class="ov-stat"><b>${fmtTime(state.timeLeft)}</b>lantern to spare</div></div>
      <div class="ov-btns"><button class="big-btn" onclick="showAlbum()">📖 Back to the album</button></div>`, true);
    return;
  }
  if (state.mode === 'attack') {
    state.attackTotal += state.score;
    if (state.attackQueue.length) {
      const next = state.attackQueue.shift();
      toast(`Plate cleared! ${state.attackQueue.length + 1} to go…`, true);
      setTimeout(() => startPlate(next, 'attack'), 900);
      return;
    }
    showOverlay(`<div class="ov-kicker">TIME ATTACK COMPLETE</div>
      <div class="ov-title">The whole album, at a run</div>
      <div class="ov-stats"><div class="ov-stat"><b>${state.attackTotal}</b>total score</div>
      <div class="ov-stat"><b>${SCENES.length}</b>plates cleared</div></div>
      <div class="ov-btns"><button class="big-btn" onclick="showAlbum()">📖 Back to the album</button></div>`, true);
    return;
  }
  const acc = Math.round(100 * state.found.size / Math.max(1, state.found.size + state.wrong));
  const isLast = state.plate >= SCENES.length - 1;
  showOverlay(`
    <div class="ov-kicker">PLATE ${ROMAN[state.plate]} COMPLETE</div>
    <div class="ov-title">${state.scene.name}</div>
    <div class="ov-stars">${'★'.repeat(stars)}<span class="dim">${'★'.repeat(3 - stars)}</span></div>
    <div class="ov-sub">${stars === 3 ? '🏅 Plate seal earned — a flawless second look' : `★ ${totalStars()} / ${SCENES.length * 3} in the album · Rank: ${watchmanRank()}`}</div>
    <div class="ov-stats">
      <div class="ov-stat"><b>${fmtTime(state.elapsed)}</b>time</div>
      <div class="ov-stat"><b>${acc}%</b>accuracy</div>
      <div class="ov-stat"><b>×${state.bestStreak}</b>best streak</div>
      <div class="ov-stat"><b>${state.score}</b>score${timeBonus ? ` (+${timeBonus} time)` : ''}</div>
    </div>
    <ul class="ov-list">${state.scene.diffs.map(d => `<li>${d.label}</li>`).join('')}</ul>
    <div class="ov-btns">
      ${isLast ? '' : `<button class="big-btn" onclick="startPlate(${state.plate + 1},'${state.mode}')">Next plate ▶</button>`}
      <button class="big-btn ghost" onclick="startPlate(${state.plate},'${state.mode}')">↻ Replay</button>
      <button class="big-btn ghost" onclick="showAlbum()">📖 Album</button>
    </div>`, true);
}

function plateLost(reason) {
  state.playing = false; state.over = true; sfx.lose(); refreshHud();
  if (state.mode === 'boss') {
    const missedB = state.scene.diffs.filter(d => !state.found.has(d.id));
    showOverlay(`
      <div class="ov-kicker">👹 THE BOSS PLATE WINS</div>
      <div class="ov-title">${missedB.length} lie${missedB.length === 1 ? '' : 's'} survived the dawn</div>
      <div class="ov-sub">Plate ${ROMAN[state.plate]} · ${state.scene.name} · no hints, double score · ${state.score} points</div>
      <ul class="ov-list">${state.scene.diffs.map(d =>
        `<li class="${state.found.has(d.id) ? '' : 'missed'}">${d.label}</li>`).join('')}</ul>
      <div class="ov-btns">
        <button class="big-btn" onclick="startBoss()">↻ Face the boss again</button>
        <button class="big-btn ghost" onclick="showAlbum()">📖 Album</button>
      </div>`, true);
    return;
  }
  if (state.mode === 'sudden') {
    const missedS = state.scene.diffs.filter(d => !state.found.has(d.id));
    showOverlay(`
      <div class="ov-kicker">☠ SUDDEN DEATH</div>
      <div class="ov-title">${reason === 'wrong' ? 'One wrong click ends the watch' : 'The lantern went out'}</div>
      <div class="ov-sub">Plate ${ROMAN[state.plate]} · ${state.scene.name} · ${missedS.length} escaped · ${state.suddenCleared} plate${state.suddenCleared === 1 ? '' : 's'} cleared · score ${state.score}</div>
      <ul class="ov-list">${state.scene.diffs.map(d =>
        `<li class="${state.found.has(d.id) ? '' : 'missed'}">${d.label}</li>`).join('')}</ul>
      <div class="ov-btns">
        <button class="big-btn" onclick="startSudden()">↻ Run it again</button>
        <button class="big-btn ghost" onclick="showAlbum()">📖 Album</button>
      </div>`, true);
    return;
  }
  if (state.mode === 'marathon') {
    const missedM = state.scene.diffs.filter(d => !state.found.has(d.id));
    showOverlay(`
      <div class="ov-kicker">🏃 MARATHON OVER</div>
      <div class="ov-title">The lantern died on plate ${ROMAN[state.plate]}</div>
      <div class="ov-sub">${state.scene.name} · ${state.marathonCleared} plate${state.marathonCleared === 1 ? '' : 's'} cleared · ${missedM.length} escaped here · score ${state.score}</div>
      <ul class="ov-list">${state.scene.diffs.map(d =>
        `<li class="${state.found.has(d.id) ? '' : 'missed'}">${d.label}</li>`).join('')}</ul>
      <div class="ov-btns">
        <button class="big-btn" onclick="startMarathon()">↻ Run the marathon again</button>
        <button class="big-btn ghost" onclick="showAlbum()">📖 Album</button>
      </div>`, true);
    return;
  }
  const missed = state.scene.diffs.filter(d => !state.found.has(d.id));
  showOverlay(`
    <div class="ov-kicker">THE LANTERN WENT OUT</div>
    <div class="ov-title">${missed.length} difference${missed.length === 1 ? '' : 's'} escaped</div>
    <div class="ov-sub">Plate ${ROMAN[state.plate]} · ${state.scene.name} — the watchman notes them for tomorrow:</div>
    <ul class="ov-list">${state.scene.diffs.map(d =>
      `<li class="${state.found.has(d.id) ? '' : 'missed'}">${d.label}</li>`).join('')}</ul>
    <div class="ov-btns">
      <button class="big-btn" onclick="startPlate(${state.plate},'${state.mode}')">↻ Try again</button>
      <button class="big-btn ghost" onclick="showAlbum()">📖 Album</button>
    </div>`, true);
}

function showOverlay(html, narrow) {
  $('overlay-card').innerHTML = html;
  $('overlay-card').className = narrow ? 'narrow' : '';
  $('overlay').classList.remove('hidden');
}
function hideOverlay() { $('overlay').classList.add('hidden'); }

function totalStars() { return Object.values(progress.stars).reduce((a, b) => a + b, 0); }
function totalDiffs() { return SCENES.reduce((a, sc) => a + sc.diffs.length, 0); }
function watchmanRank() {
  const st = totalStars(), max = SCENES.length * 3;
  if (st >= max) return 'Grand Watchman';
  if (st >= max * 0.75) return 'Master of the Second Look';
  if (st >= max * 0.5) return 'Senior Watchman';
  if (st >= max * 0.3) return 'Watchman';
  if (st >= 6) return 'Lantern Bearer';
  return 'Apprentice';
}
const BADGES = [
  ['🌅', 'First Light', p => Object.keys(p.stars).length >= 1],
  ['⭐', 'Perfect Eye', p => Object.values(p.stars).some(v => v >= 3)],
  ['🏮', 'Lantern Bearer', p => totalStars() >= 6],
  ['📖', 'Half the Album', p => Object.keys(p.stars).length >= 14],
  ['🔭', 'Star Counter', p => totalStars() >= 20],
  ['🦉', 'Owl Friend', p => (p.stars[5] || 0) >= 2],
  ['👑', 'Senior Watchman', p => totalStars() >= 36],
  ['🌕', 'Grand Watchman', p => totalStars() >= SCENES.length * 3],
  ['🎡', 'Carnival Star', p => (p.stars[20] || 0) >= 2],
  ['🗺️', 'Cartographer', p => (p.stars[21] || 0) >= 1],
  ['🎪', 'Parade Marshal', p => (p.stars[23] || 0) >= 1],
  ['💎', 'Diamond Eye', p => totalStars() >= 63],
  ['✨', 'Firefly Keeper', p => (p.stars[24] || 0) >= 1],
  ['⚓', 'Cove Captain', p => (p.stars[25] || 0) >= 1],
  ['🦁', 'Menagerie Friend', p => (p.stars[26] || 0) >= 2],
  ['🌅', 'Dawn Watchman', p => (p.stars[27] || 0) >= 1],
];
function showAlbum() {
  state.playing = false;
  const cards = SCENES.map((sc, i) => {
    const locked = i + 1 > progress.unlocked;
    const st = progress.stars[i] || 0;
    return `<button class="plate-card${locked ? ' locked' : ''}" ${locked ? 'disabled' : ''} onclick="startPlate(${i},'album')">${st === 3 ? '<span class="plate-seal" title="plate seal">🏅</span>' : ''}
      <canvas class="plate-thumb" width="300" height="235" data-plate="${i}"></canvas>
      <div class="plate-num">PLATE ${ROMAN[i]}</div>
      <div class="plate-name">${locked ? '🔒 Sealed plate' : sc.name}</div>
      <div class="plate-meta">${sc.diffs.length} differences · ${fmtTime(sc.time)} · <span class="plate-stars">${'★'.repeat(st)}<span class="dim">${'★'.repeat(3 - st)}</span></span></div>
    </button>`;
  }).join('');
  showOverlay(`
    <div class="ov-kicker">THE NIGHT WATCHMAN'S ALBUM</div>
    <div class="ov-title">SECOND LOOK</div>
    <div class="ov-sub">Twenty-eight plates, each painted twice — one copy lies. ${totalDiffs()} differences to find before the lantern dies.</div>
    <div class="album-stats">
      <span>★ <b>${totalStars()} / ${SCENES.length * 3}</b> stars</span>
      <span>📖 <b>${Object.keys(progress.stars).length} / ${SCENES.length}</b> plates cleared</span>
      <span>🏅 <b>${Object.values(progress.stars).filter(v => v === 3).length}</b> plate seals</span>
      <span>🎖️ <b>${BADGES.filter(([, , t]) => t(progress)).length} / ${BADGES.length}</b> badges</span>
      <span>Rank: <b>${watchmanRank()}</b></span>
    </div>
    <div class="album-progress"><div style="width:${Math.round(100 * totalStars() / (SCENES.length * 3))}%"></div></div>
    <div class="album-route" title="the watchman's route through the album">${SCENES.map((sc, i) =>
      `<span class="route-dot${progress.stars[i] ? ' done' : ''}${i + 1 > progress.unlocked ? ' locked' : ''}${i === SCENES.length - 1 ? ' boss' : ''}" title="Plate ${ROMAN[i]} · ${sc.name}">${i === SCENES.length - 1 ? '👹' : ''}</span>`).join('')}</div>
    <div class="badge-row">${BADGES.map(([icon, name, test]) =>
      `<span class="badge${test(progress) ? ' earned' : ''}" title="${name}">${icon} ${name}</span>`).join('')}</div>
    <div class="album-grid">${cards}</div>
    <div class="mode-row">
      <button class="mode-btn" onclick="startAttack()">⚡ Time Attack<small>all ${SCENES.length} plates · 75s each</small></button>
      <button class="mode-btn" onclick="startSudden()">☠ Sudden Death<small>60s a plate · one wrong click ends it</small></button>
      <button class="mode-btn" onclick="startMarathon()">🏃 Marathon<small>all ${SCENES.length} plates · one shared lantern · +4s a find</small></button>
      <button class="mode-btn boss-btn" onclick="startBoss()">👹 Boss Plate<small>plate XXVIII · 15 lies · no hints · ×2 score</small></button>
      <button class="mode-btn" onclick="startDuo()">👥 Duo<small>two players, pass and play</small></button>
      <button class="mode-btn" onclick="startDaily()">🌙 Daily Plate<small>today's plate, same for everyone</small></button>
      <button class="mode-btn" onclick="startPlate(${Math.min(progress.unlocked - 1, SCENES.length - 1)},'zen')">🍵 Zen<small>no timer, just looking</small></button>
    </div>`);
  // paint a real miniature of every plate into its album card
  document.querySelectorAll('.plate-thumb').forEach(cv => {
    const sc = SCENES[Number(cv.dataset.plate)];
    const g = cv.getContext('2d');
    g.save(); g.scale(cv.width / PW, cv.height / PH);
    paintPlate(g, sc, sc.objects);
    g.restore();
  });
}
function startAttack() {
  const order = SCENES.map((_, i) => i);
  const rnd = seeded(20261215);
  for (let i = order.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
  state.attackQueue = order.slice(1); state.attackTotal = 0; state.score = 0;
  startPlate(order[0], 'attack');
}
function startDaily() {
  const now = new Date();
  const daySeed = now.getFullYear() * 372 + (now.getMonth() + 1) * 31 + now.getDate();
  startPlate(daySeed % SCENES.length, 'daily');
}
function shuffledPlates(seed) {
  const order = SCENES.map((_, i) => i);
  const rnd = seeded(seed);
  for (let i = order.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
  return order;
}
function startSudden() {
  const order = shuffledPlates(20261216);
  state.attackQueue = order.slice(1); state.suddenCleared = 0; state.score = 0;
  startPlate(order[0], 'sudden');
  toast('☠ Sudden Death — one wrong click ends the watch', true);
}
function startMarathon() {
  const order = shuffledPlates(20261217);
  state.attackQueue = order.slice(1); state.marathonCleared = 0; state.score = 0;
  state.timeLeft = 180;
  startPlate(order[0], 'marathon');
  toast('🏃 Marathon — one lantern for the whole album: +4s a find, +20s a plate, −10s a mistake', true);
}
function startBoss() {
  state.score = 0;
  startPlate(SCENES.length - 1, 'boss');
  toast('👹 Boss Plate — fifteen lies, 120 seconds, no hints, double score, −15s a mistake', true);
}
function startDuo() {
  state.duoScores = [0, 0]; state.duoTurn = 0; state.score = 0;
  const next = state.scene ? (state.plate + 1) % SCENES.length : 4;
  startPlate(next, 'duo');
  toast('👥 Duo — Player 1 looks first; turns swap every click', true);
}
function togglePause(force) {
  if (!state.playing && !force) return;
  state.paused = force !== undefined ? force : !state.paused;
  if (state.paused) {
    showOverlay(`<div class="ov-kicker">PAUSED</div><div class="ov-title">The watchman rests</div>
      <div class="ov-sub">Plate ${ROMAN[state.plate]} · ${state.scene.name} · ${state.found.size}/${state.scene.diffs.length} found</div>
      <div class="ov-btns"><button class="big-btn" onclick="togglePause(false)">▶ Keep looking</button>
      <button class="big-btn ghost" onclick="startPlate(${state.plate},'${state.mode}')">↻ Restart plate</button>
      <button class="big-btn ghost" onclick="showAlbum()">📖 Album</button></div>`, true);
  } else hideOverlay();
}

/* ---------------- interaction ---------------- */
function useHint() {
  if (!state.playing || state.paused || state.hintsLeft <= 0) return;
  const left = state.scene.diffs.filter(d => !state.found.has(d.id));
  if (!left.length) return;
  state.hintDiff = left[Math.floor(Math.random() * left.length)];
  state.hintUntil = performance.now() + 2600;
  state.hintsLeft--; state.hintsUsed++;
  state.score = Math.max(0, state.score - 150);
  state.streak = 0; sfx.hint();
  toast('🔦 The lantern glows near one difference… (−150)', true);
  refreshHud();
}

function clickPanel(side, x, y) {
  if (!state.playing || state.paused || state.over) return;
  for (const d of state.scene.diffs) {
    if (state.found.has(d.id)) continue;
    const r = diffRadius(state.scene, d);
    for (const p of diffPoints(state.scene, d)) {
      if (Math.hypot(x - p.x, y - p.y) <= r) {
        state.found.add(d.id); state.foundOrder.push(d);
        state.streak++; state.bestStreak = Math.max(state.bestStreak, state.streak);
        const gained = (200 + state.streak * 25) * (state.mode === 'boss' ? 2 : 1);
        state.score += gained; sfx.found();
        state.bursts.push({ x: p.x, y: p.y, start: performance.now(), gained });
        if (state.mode === 'marathon') state.timeLeft += 4;
        if (state.mode === 'duo') {
          state.duoScores[state.duoTurn] += gained;
          toast(`✓ Player ${state.duoTurn + 1}: ${d.label}  (+${gained})`, true);
          state.duoTurn = 1 - state.duoTurn;
        } else toast(`✓ ${d.label}  (+${gained})`, true);
        if (state.hintDiff === d) state.hintDiff = null;
        refreshHud(); drawPanels(performance.now());
        if (state.found.size >= state.scene.diffs.length) setTimeout(plateWon, 450);
        return;
      }
    }
  }
  // wrong click: time penalty, streak broken, red cross
  state.wrong++; state.streak = 0;
  if (state.mode === 'duo') { state.duoScores[state.duoTurn] = Math.max(0, state.duoScores[state.duoTurn] - 50); state.duoTurn = 1 - state.duoTurn; }
  if (state.mode !== 'zen') state.timeLeft = Math.max(0, state.timeLeft - (state.mode === 'boss' ? 15 : state.mode === 'marathon' ? 10 : 5));
  state.score = Math.max(0, state.score - 50);
  state.wrongMark = { side, x, y, until: performance.now() + 750 };
  const wrap = $(side === 'left' ? 'panel-left' : 'panel-right').parentElement;
  wrap.classList.remove('shake'); void wrap.offsetWidth; wrap.classList.add('shake');
  sfx.wrong();
  toast(state.mode === 'sudden' ? '☠ A wrong click — sudden death!'
    : state.mode === 'boss' ? '✗ The boss shrugs — −15 seconds'
    : state.mode === 'marathon' ? '✗ Nothing differs there — −10 seconds'
    : '✗ Nothing differs there — −5 seconds');
  refreshHud(); drawPanels(performance.now());
  if (state.mode === 'sudden') { setTimeout(() => plateLost('wrong'), 500); return; }
  if (state.mode !== 'zen' && state.timeLeft <= 0) plateLost();
}

function panelPos(canvas, ev) {
  const r = canvas.getBoundingClientRect();
  return { x: (ev.clientX - r.left) * PW / r.width, y: (ev.clientY - r.top) * PH / r.height };
}
for (const side of ['left', 'right']) {
  const canvas = $(side === 'left' ? 'panel-left' : 'panel-right');
  canvas.addEventListener('pointerdown', ev => {
    const p = panelPos(canvas, ev); clickPanel(side, p.x, p.y);
  });
  canvas.addEventListener('pointermove', ev => {
    const p = panelPos(canvas, ev);
    state.lensPos = { side, x: p.x, y: p.y };
  });
  canvas.addEventListener('pointerleave', () => { state.lensPos = null; });
}
$('hint-btn').addEventListener('click', useHint);
$('lens-btn').addEventListener('click', () => { state.lens = !state.lens; refreshHud(); });
$('pause-btn').addEventListener('click', () => togglePause());
$('album-btn').addEventListener('click', showAlbum);
document.addEventListener('keydown', ev => {
  const k = ev.key.toLowerCase();
  if (k === 'h') useHint();
  else if (k === 'm') { state.lens = !state.lens; refreshHud(); }
  else if (k === 'p' || k === 'escape') togglePause();
  else if (k === 'r' && state.scene) startPlate(state.plate, state.mode);
  else if (k === 'enter' && state.over && state.plate < SCENES.length - 1) startPlate(state.plate + 1, state.mode);
});

/* ---------------- main loop ---------------- */
let lastTick = performance.now();
function loop(now) {
  const dt = Math.min(0.1, (now - lastTick) / 1000); lastTick = now;
  if (state.playing && !state.paused && !SHOT) {
    state.elapsed += dt;
    if (state.mode !== 'zen') {
      state.timeLeft -= dt;
      if (state.timeLeft <= 0) { state.timeLeft = 0; refreshHud(); plateLost(); }
    }
    if (Math.floor(now / 250) !== Math.floor((now - dt * 1000) / 250)) refreshHud();
  }
  if (state.scene) drawPanels(now);
  requestAnimationFrame(loop);
}

/* ---------------- deterministic screenshot staging ---------------- */
function stageShot(name) {
  if (name === 'album') {
    progress = { stars: { 0: 3, 1: 3, 2: 2, 3: 3, 4: 2, 5: 2, 6: 1, 7: 2, 8: 1, 9: 2, 10: 1, 11: 2, 12: 1, 13: 2, 14: 1, 15: 2, 16: 2, 17: 1, 18: 2, 19: 2, 20: 2, 21: 1 }, unlocked: 25, best: {} };
    state.plate = 4; state.scene = SCENES[4]; state.found = new Set(); state.foundOrder = [];
    state.score = 1250; state.timeLeft = 107; prerenderPlates(); refreshHud(); showAlbum();
    return;
  }
  if (name === 'win') {
    progress = { stars: { 0: 3, 1: 3, 2: 2, 3: 3, 5: 2, 6: 1, 7: 2, 8: 1, 9: 2, 10: 1, 11: 2, 12: 1, 13: 2, 14: 1, 15: 2, 16: 2, 17: 1, 18: 2, 19: 2, 20: 2, 21: 1 }, unlocked: 25, best: {} };
    startPlate(4, 'album');
    state.found = new Set(state.scene.diffs.map(d => d.id));
    state.foundOrder = state.scene.diffs.slice();
    state.score = 2375; state.wrong = 1; state.bestStreak = 6; state.elapsed = 96; state.timeLeft = 84;
    refreshHud(); drawPanels(performance.now()); plateWon();
    return;
  }
  if (name === 'hint') {
    startPlate(8, 'album');
    const pre = state.scene.diffs.slice(0, 3);
    pre.forEach(d => { state.found.add(d.id); state.foundOrder.push(d); });
    state.score = 840; state.streak = 3; state.bestStreak = 3;
    state.timeLeft = 118; state.hintsLeft = 2; state.hintsUsed = 1;
    state.hintDiff = state.scene.diffs[3]; state.hintUntil = performance.now() + 1e9;
    state.lens = true; state.lensPos = { side: 'right', x: 398, y: 300 };
    state.wrongMark = { side: 'left', x: 470, y: 250, until: performance.now() + 1e9 };
    toast('🔦 The lantern glows near one difference… (−150)', true);
    refreshHud(); drawPanels(performance.now());
    return;
  }
  // cover: Night Market mid-game — markers found, several still unfound, counter
  startPlate(4, 'album');
  const pre = [state.scene.diffs[0], state.scene.diffs[2], state.scene.diffs[3], state.scene.diffs[5]];
  pre.forEach(d => { state.found.add(d.id); state.foundOrder.push(d); });
  state.score = 1250; state.streak = 3; state.bestStreak = 3;
  state.timeLeft = 107; state.hintsLeft = 3;
  const bp = diffPoints(state.scene, pre[pre.length - 1])[0];
  state.bursts = [{ x: bp.x, y: bp.y, start: performance.now(), gained: 275 }];
  refreshHud(); drawPanels(performance.now());
}

if (SHOT) stageShot(SHOT);
else { state.plate = 4; state.scene = SCENES[4]; prerenderPlates(); refreshHud(); showAlbum(); }
requestAnimationFrame(loop);
