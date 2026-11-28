/* =============================================================================
   BAB 1 — APA ITU ALGORITMA HYBRID?
   Animasi & interaksi khusus Bab 1 (dipisah dari script.js agar mudah dirawat).
     1. Helper kanvas & deteksi visibilitas
     2. Analogi Tim SAR (drone = eksplorasi, anjing pelacak = eksploitasi)
     3. Peta Lembah (local vs global optimum)
     4. Kartu pasangan + tombol "Gabungkan"
     5. Flowchart animasi pola Estafet & pola Sisip
     6. Kalkulator ledakan kombinasi (NP-Hard)
     7. Catatan penjelas (tombol N), layar penuh, tombol lanjut ke Bab 2
     8. Loop animasi
   ============================================================================= */
(() => {
  'use strict';

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const easeInOut = t => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);

  function seededRandom(seed) {
    let s = seed >>> 0;
    return () => {
      s = (s + 0x6d2b79f5) >>> 0;
      let t = s;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /* =========================================================================
     1. HELPER KANVAS & VISIBILITAS
     ========================================================================= */
  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function drawStageGrid(ctx, W, H) {
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.10)';
    ctx.lineWidth = 1;
    for (let x = 0; x < W; x += 48) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
    for (let y = 0; y < H; y += 48) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
  }

  function drawTitleBar(ctx, W, left, right) {
    roundRect(ctx, 18, 14, W - 36, 44, 12);
    ctx.fillStyle = '#1e293b';
    ctx.fill();
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.font = '700 19px "Fredoka", sans-serif';
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'left';
    ctx.fillStyle = '#ffffff';
    ctx.fillText(left, 34, 37);
    if (right) {
      ctx.textAlign = 'right';
      ctx.fillStyle = '#fde68a';
      ctx.fillText(right, W - 34, 37);
    }
  }

  const BANNER_TONES = {
    info: ['#fefce8', '#eab308'],
    good: ['#dcfce7', '#16a34a'],
    bad: ['#fee2e2', '#dc2626']
  };

  function drawBanner(ctx, W, H, text, tone) {
    const [bg, border] = BANNER_TONES[tone] || BANNER_TONES.info;
    const h = 54;
    const y = H - h - 12;
    roundRect(ctx, 18, y, W - 36, h, 12);
    ctx.fillStyle = bg;
    ctx.fill();
    ctx.strokeStyle = border;
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.fillStyle = '#0f172a';
    ctx.font = '800 21px "Nunito", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, W / 2, y + h / 2 + 1, W - 70);
  }

  function drawPill(ctx, text, x, y, bg, fg, font) {
    ctx.font = font || '700 15px "Fredoka", sans-serif';
    const w = ctx.measureText(text).width + 22;
    const h = 26;
    roundRect(ctx, x - w / 2, y - h / 2, w, h, 9);
    ctx.fillStyle = bg;
    ctx.fill();
    ctx.fillStyle = fg;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, x, y + 1);
  }

  // Animasi hanya digambar saat elemennya terlihat (hemat CPU laptop presentasi)
  const onScreen = new WeakMap();
  const visObserver = new IntersectionObserver(entries => {
    entries.forEach(e => onScreen.set(e.target, e.isIntersecting));
  }, { threshold: 0.02 });

  function watch(el) {
    if (el) visObserver.observe(el);
  }

  function isLive(el) {
    if (!el) return false;
    const fs = document.fullscreenElement;
    if (fs && fs.contains(el)) return true;
    return onScreen.get(el) === true && el.getClientRects().length > 0;
  }

  function setModeButtons(attr, mode) {
    $$(`[${attr}]`).forEach(b => b.classList.toggle('active-op', b.getAttribute(attr) === mode));
  }

  function setScore(attr, key, text, state) {
    const chip = document.querySelector(`[${attr}="${key}"]`);
    if (!chip) return;
    chip.querySelector('b').textContent = text;
    chip.classList.toggle('is-good', state === 'good');
    chip.classList.toggle('is-bad', state === 'bad');
    chip.classList.toggle('is-running', state === 'running');
  }

  /* =========================================================================
     2. ANALOGI TIM SAR — DRONE + ANJING PELACAK
     ========================================================================= */
  const SAR = (() => {
    const canvas = document.getElementById('canvas-sar');
    if (!canvas) return null;
    const ctx = canvas.getContext('2d');
    const W = canvas.width;
    const H = canvas.height;

    const MAP = { x: 24, y: 70, w: W - 48, h: 564 };
    const BASE = { x: 116, y: 586 };
    const DECOY = { x: 318, y: 468 };   // bekas api unggun = "jebakan" bau terdekat
    const TARGET = { x: 968, y: 352 };  // pendaki hilang
    const ZONE = { x: 940, y: 372, r: 104 };
    const DROP = { x: 878, y: 402 };    // titik anjing diturunkan di mode hybrid
    const DOG_START = { x: 160, y: 572 };
    const DOG_RING = 46;
    const MIN_PER_SEC = 5;              // 1 detik animasi = 5 menit pencarian
    const DRONE_SPEED = 860;            // px per detik

    // Jalur sapuan drone (pola bolak-balik)
    const LANES = 5;
    const laneTop = MAP.y + 12;
    const laneH = (MAP.h - 24) / LANES;
    const X0 = 80;
    const X1 = W - 80;
    const pts = [];
    for (let i = 0; i < LANES; i++) {
      const y = laneTop + laneH * (i + 0.5);
      if (i % 2 === 0) pts.push({ x: X0, y }, { x: X1, y });
      else pts.push({ x: X1, y }, { x: X0, y });
    }
    const cum = [0];
    for (let i = 1; i < pts.length; i++) {
      cum.push(cum[i - 1] + Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y));
    }

    function pointAt(d) {
      const dist = clamp(d, 0, cum[cum.length - 1]);
      for (let i = 1; i < pts.length; i++) {
        if (dist <= cum[i]) {
          const t = (dist - cum[i - 1]) / (cum[i] - cum[i - 1] || 1);
          return { x: lerp(pts[i - 1].x, pts[i].x, t), y: lerp(pts[i - 1].y, pts[i].y, t) };
        }
      }
      return pts[pts.length - 1];
    }

    const targetLane = Math.floor((TARGET.y - laneTop) / laneH);
    const laneStart = pts[targetLane * 2];
    const detectX = targetLane % 2 === 0 ? TARGET.x - 70 : TARGET.x + 70;
    const T_DETECT = (cum[targetLane * 2] + Math.abs(detectX - laneStart.x)) / DRONE_SPEED;
    const DETECT_PT = pointAt(T_DETECT * DRONE_SPEED);

    const TL = {
      droneFly: 0.7,     // drone menuju zona (relatif T_DETECT)
      droneDone: 1.7,
      dogWalk: 2.8,      // mode anjing saja
      dogDone: 4.8,
      lowerStart: 0.7,   // mode hybrid (relatif T_DETECT)
      lowerEnd: 1.5,
      sniffEnd: 3.7
    };
    const DONE_AT = {
      drone: T_DETECT + TL.droneDone,
      dog: TL.dogDone,
      hybrid: T_DETECT + TL.sniffEnd + 0.4
    };

    // ---------- Peta hutan (digambar sekali ke kanvas offscreen) ----------
    const riverPts = [];
    [
      [{ x: MAP.x, y: 214 }, { x: 300, y: 150 }, { x: 520, y: 300 }, { x: 700, y: 232 }],
      [{ x: 700, y: 232 }, { x: 880, y: 164 }, { x: 1050, y: 252 }, { x: MAP.x + MAP.w, y: 196 }]
    ].forEach(([p0, p1, p2, p3]) => {
      for (let i = 0; i <= 40; i++) {
        const t = i / 40;
        const u = 1 - t;
        riverPts.push({
          x: u * u * u * p0.x + 3 * u * u * t * p1.x + 3 * u * t * t * p2.x + t * t * t * p3.x,
          y: u * u * u * p0.y + 3 * u * u * t * p1.y + 3 * u * t * t * p2.y + t * t * t * p3.y
        });
      }
    });

    const forest = document.createElement('canvas');
    forest.width = W;
    forest.height = H;
    (function paintForest() {
      const g = forest.getContext('2d');
      g.save();
      roundRect(g, MAP.x, MAP.y, MAP.w, MAP.h, 18);
      g.clip();
      const grad = g.createLinearGradient(0, MAP.y, 0, MAP.y + MAP.h);
      grad.addColorStop(0, '#166534');
      grad.addColorStop(1, '#14532d');
      g.fillStyle = grad;
      g.fillRect(MAP.x, MAP.y, MAP.w, MAP.h);

      // jalan setapak
      g.strokeStyle = 'rgba(253, 230, 138, 0.22)';
      g.lineWidth = 10;
      g.lineCap = 'round';
      g.beginPath();
      g.moveTo(BASE.x, BASE.y);
      g.bezierCurveTo(250, 520, 420, 610, 620, 540);
      g.bezierCurveTo(800, 480, 1000, 600, 1240, 520);
      g.stroke();

      // sungai
      g.strokeStyle = 'rgba(56, 189, 248, 0.6)';
      g.lineWidth = 16;
      g.beginPath();
      riverPts.forEach((p, i) => (i ? g.lineTo(p.x, p.y) : g.moveTo(p.x, p.y)));
      g.stroke();

      // pepohonan
      const rnd = seededRandom(7);
      const trees = [];
      for (let i = 0; i < 260; i++) {
        trees.push({
          x: MAP.x + 10 + rnd() * (MAP.w - 20),
          y: MAP.y + 10 + rnd() * (MAP.h - 20),
          r: 12 + rnd() * 12,
          s: rnd()
        });
      }
      trees.sort((a, b) => a.y - b.y);
      const keepClear = [
        { p: BASE, d: 64 }, { p: DECOY, d: 50 }, { p: TARGET, d: 40 }, { p: DROP, d: 30 }
      ];
      trees.forEach(t => {
        if (keepClear.some(k => Math.hypot(t.x - k.p.x, t.y - k.p.y) < k.d)) return;
        if (riverPts.some(p => Math.hypot(t.x - p.x, t.y - p.y) < 20)) return;
        g.fillStyle = 'rgba(0, 0, 0, 0.25)';
        g.beginPath();
        g.arc(t.x + 4, t.y + 5, t.r, 0, Math.PI * 2);
        g.fill();
        g.fillStyle = t.s < 0.33 ? '#15803d' : t.s < 0.66 ? '#16a34a' : '#166534';
        g.beginPath();
        g.arc(t.x, t.y, t.r, 0, Math.PI * 2);
        g.fill();
        g.fillStyle = 'rgba(187, 247, 208, 0.22)';
        g.beginPath();
        g.arc(t.x - t.r * 0.3, t.y - t.r * 0.3, t.r * 0.45, 0, Math.PI * 2);
        g.fill();
      });
      g.restore();
      g.strokeStyle = '#334155';
      g.lineWidth = 3;
      roundRect(g, MAP.x, MAP.y, MAP.w, MAP.h, 18);
      g.stroke();
    })();

    // ---------- Karakter ----------
    function drawDrone(x, y, time) {
      ctx.save();
      ctx.translate(x, y);
      ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
      ctx.beginPath();
      ctx.ellipse(12, 20, 32, 12, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#e2e8f0';
      ctx.lineWidth = 5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-22, -22); ctx.lineTo(22, 22);
      ctx.moveTo(22, -22); ctx.lineTo(-22, 22);
      ctx.stroke();
      [[-22, -22], [22, -22], [-22, 22], [22, 22]].forEach(([rx, ry], i) => {
        ctx.fillStyle = 'rgba(226, 232, 240, 0.22)';
        ctx.beginPath();
        ctx.arc(rx, ry, 14, 0, Math.PI * 2);
        ctx.fill();
        const a = time * 38 + i;
        ctx.strokeStyle = '#f8fafc';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(rx + Math.cos(a) * 13, ry + Math.sin(a) * 13);
        ctx.lineTo(rx - Math.cos(a) * 13, ry - Math.sin(a) * 13);
        ctx.stroke();
      });
      roundRect(ctx, -13, -11, 26, 22, 7);
      ctx.fillStyle = '#0ea5e9';
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = Math.sin(time * 10) > 0 ? '#f87171' : '#4ade80';
      ctx.beginPath();
      ctx.arc(0, 0, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    function drawDog(x, y, dir, time, scale, moving) {
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(dir * scale * 1.35, scale * 1.35);
      const step = moving ? Math.sin(time * 16) * 4 : 0;
      ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
      ctx.beginPath();
      ctx.ellipse(0, 15, 24, 6, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#78350f';
      ctx.lineWidth = 4;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-12, 4); ctx.lineTo(-12 + step, 14);
      ctx.moveTo(-6, 4); ctx.lineTo(-6 - step, 14);
      ctx.moveTo(8, 4); ctx.lineTo(8 - step, 14);
      ctx.moveTo(14, 4); ctx.lineTo(14 + step, 14);
      ctx.stroke();
      const wag = Math.sin(time * 14);
      ctx.beginPath();
      ctx.moveTo(-18, -2);
      ctx.quadraticCurveTo(-28, -10 + wag * 6, -26, -18 + wag * 5);
      ctx.stroke();
      ctx.fillStyle = '#b45309';
      ctx.beginPath();
      ctx.ellipse(0, 0, 20, 10, 0, 0, Math.PI * 2);
      ctx.fill();
      const sniff = moving ? Math.sin(time * 9) * 2 + 4 : 0;
      ctx.beginPath();
      ctx.arc(20, -6 + sniff, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(28, -4 + sniff, 6, 4.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#78350f';
      ctx.beginPath();
      ctx.ellipse(16, -12 + sniff, 4, 7, -0.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.arc(33, -4 + sniff, 2.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(22, -9 + sniff, 1.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#f97316';
      roundRect(ctx, -8, -9, 14, 12, 3);
      ctx.fill();
      ctx.restore();
    }

    function drawPerson(x, y, time) {
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(1.35, 1.35);
      ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
      ctx.beginPath();
      ctx.ellipse(0, 24, 15, 5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#fde68a';
      ctx.lineWidth = 4;
      ctx.lineCap = 'round';
      const wave = Math.sin(time * 8);
      ctx.beginPath();
      ctx.moveTo(0, -2); ctx.lineTo(-12, 9);
      ctx.moveTo(0, -2); ctx.lineTo(13 + wave * 2, -17 + wave * 5);
      ctx.moveTo(-4, 11); ctx.lineTo(-7, 23);
      ctx.moveTo(4, 11); ctx.lineTo(7, 23);
      ctx.stroke();
      ctx.fillStyle = '#ef4444';
      roundRect(ctx, -8, -6, 16, 18, 5);
      ctx.fill();
      ctx.fillStyle = '#fde68a';
      ctx.beginPath();
      ctx.arc(0, -13, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    function drawTent() {
      const { x, y } = BASE;
      ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
      ctx.beginPath();
      ctx.ellipse(x + 4, y + 20, 34, 9, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#f97316';
      ctx.beginPath();
      ctx.moveTo(x - 30, y + 18); ctx.lineTo(x, y - 22); ctx.lineTo(x + 30, y + 18);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#7c2d12';
      ctx.beginPath();
      ctx.moveTo(x - 8, y + 18); ctx.lineTo(x, y - 2); ctx.lineTo(x + 8, y + 18);
      ctx.closePath();
      ctx.fill();
      drawPill(ctx, 'Base Camp', x, y + 36, '#0f172a', '#ffffff', '700 13px "Fredoka", sans-serif');
    }

    function drawCampfire(time) {
      const { x, y } = DECOY;
      ctx.strokeStyle = '#78350f';
      ctx.lineWidth = 6;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(x - 16, y + 10); ctx.lineTo(x + 16, y - 2);
      ctx.moveTo(x + 16, y + 10); ctx.lineTo(x - 16, y - 2);
      ctx.stroke();
      ctx.fillStyle = '#ea580c';
      ctx.beginPath();
      ctx.arc(x, y + 3, 6 + Math.sin(time * 12) * 1.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fde047';
      ctx.beginPath();
      ctx.arc(x, y + 3, 2.5, 0, Math.PI * 2);
      ctx.fill();
      for (let i = 0; i < 4; i++) {
        const p = (time * 0.45 + i / 4) % 1;
        ctx.fillStyle = `rgba(203, 213, 225, ${0.45 * (1 - p)})`;
        ctx.beginPath();
        ctx.arc(x + Math.sin(p * 6 + i) * 10, y - 6 - p * 46, 5 + p * 9, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    function drawScan(dist) {
      ctx.save();
      roundRect(ctx, MAP.x, MAP.y, MAP.w, MAP.h, 18);
      ctx.clip();
      for (let i = 0; i < LANES; i++) {
        const s = cum[i * 2];
        const e = cum[i * 2 + 1];
        if (dist <= s) break;
        const len = (X1 - X0) * clamp((dist - s) / (e - s), 0, 1);
        const y = laneTop + laneH * i;
        const xa = i % 2 === 0 ? X0 - 35 : X1 - len - 35;
        const xb = i % 2 === 0 ? X0 + len + 35 : X1 + 35;
        ctx.fillStyle = 'rgba(125, 211, 252, 0.16)';
        ctx.fillRect(xa, y, xb - xa, laneH);
        ctx.strokeStyle = 'rgba(125, 211, 252, 0.35)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(xa, y); ctx.lineTo(xb, y);
        ctx.moveTo(xa, y + laneH); ctx.lineTo(xb, y + laneH);
        ctx.stroke();
      }
      ctx.restore();
    }

    function drawBeam(x, y, time) {
      ctx.fillStyle = `rgba(125, 211, 252, ${0.2 + Math.sin(time * 8) * 0.06})`;
      ctx.fillRect(x - 35, y - laneH / 2, 70, laneH);
    }

    function drawZone(grow, time, question) {
      const r = ZONE.r * (0.3 + 0.7 * grow);
      const g = ctx.createRadialGradient(ZONE.x, ZONE.y, 0, ZONE.x, ZONE.y, r);
      g.addColorStop(0, 'rgba(251, 146, 60, 0.55)');
      g.addColorStop(0.6, 'rgba(249, 115, 22, 0.28)');
      g.addColorStop(1, 'rgba(249, 115, 22, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(ZONE.x, ZONE.y, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.save();
      ctx.setLineDash([10, 8]);
      ctx.lineDashOffset = -time * 30;
      ctx.strokeStyle = 'rgba(253, 186, 116, 0.95)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(ZONE.x, ZONE.y, r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
      if (grow >= 1) {
        drawPill(ctx, '🔥 Sinyal panas: area kemungkinan', ZONE.x, ZONE.y - ZONE.r - 18, '#9a3412', '#ffedd5');
      }
      if (question) {
        ctx.font = '800 58px "Fredoka", sans-serif';
        ctx.fillStyle = `rgba(255, 255, 255, ${0.6 + 0.4 * Math.sin(time * 4)})`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('?', ZONE.x, ZONE.y + 8);
      }
    }

    function drawFound(time) {
      for (let i = 0; i < 3; i++) {
        const p = (time * 0.8 + i / 3) % 1;
        ctx.strokeStyle = `rgba(74, 222, 128, ${1 - p})`;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(TARGET.x, TARGET.y + 4, 16 + p * 60, 0, Math.PI * 2);
        ctx.stroke();
      }
      drawPerson(TARGET.x, TARGET.y, time);
      drawPill(ctx, '✅ DITEMUKAN!', TARGET.x, TARGET.y - 50, '#15803d', '#ffffff', '800 17px "Fredoka", sans-serif');
    }

    function drawSniffCircle(p) {
      ctx.save();
      ctx.setLineDash([5, 6]);
      ctx.strokeStyle = 'rgba(254, 243, 199, 0.55)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(p.x + p.dir * 30, p.y, 42, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    function drawPawTrail(posFn, t0, t1) {
      ctx.fillStyle = 'rgba(254, 243, 199, 0.5)';
      for (let s = t0; s < t1; s += 0.07) {
        const p = posFn(s);
        ctx.beginPath();
        ctx.arc(p.x, p.y + 12, 2.6, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // ---------- Lintasan anjing ----------
    function dogOnlyPos(t) {
      if (t < TL.dogWalk) {
        const u = t / TL.dogWalk;
        const e = easeInOut(u);
        const ex = DECOY.x - DOG_RING;
        const ey = DECOY.y;
        const dx = ex - DOG_START.x;
        const dy = ey - DOG_START.y;
        const len = Math.hypot(dx, dy);
        const wig = Math.sin(u * Math.PI * 7) * 14 * (1 - u);
        return { x: lerp(DOG_START.x, ex, e) - (dy / len) * wig, y: lerp(DOG_START.y, ey, e) + (dx / len) * wig, dir: 1 };
      }
      const a = Math.PI + (t - TL.dogWalk) * 1.7;
      return { x: DECOY.x + Math.cos(a) * DOG_RING, y: DECOY.y + Math.sin(a) * DOG_RING * 0.6, dir: -Math.sin(a) >= 0 ? 1 : -1 };
    }

    function dogSniffPos(u) {
      const e = easeInOut(clamp(u, 0, 1));
      const ex = TARGET.x - 28;
      const ey = TARGET.y + 8;
      const dx = ex - DROP.x;
      const dy = ey - DROP.y;
      const len = Math.hypot(dx, dy);
      const wig = Math.sin(u * Math.PI * 5) * 20 * (1 - u);
      return { x: lerp(DROP.x, ex, e) - (dy / len) * wig, y: lerp(DROP.y, ey, e) + (dx / len) * wig, dir: 1 };
    }

    // ---------- State ----------
    let mode = null;
    let startTs = 0;
    let finished = false;

    function start(m) {
      mode = m;
      startTs = performance.now();
      finished = false;
      setModeButtons('data-sar-mode', m);
      setScore('data-sar-score', m, 'sedang berjalan…', 'running');
    }

    function elapsed(ts) {
      return mode ? Math.max(0, (ts - startTs) / 1000) : 0;
    }

    function tick(ts) {
      if (!mode || finished) return;
      if (elapsed(ts) < DONE_AT[mode]) return;
      finished = true;
      if (mode === 'drone') setScore('data-sar-score', 'drone', `${Math.round(T_DETECT * MIN_PER_SEC)} mnt · hanya tahu area ❌`, 'bad');
      if (mode === 'dog') setScore('data-sar-score', 'dog', 'terjebak di jejak palsu ❌', 'bad');
      if (mode === 'hybrid') setScore('data-sar-score', 'hybrid', `${Math.round((T_DETECT + TL.sniffEnd) * MIN_PER_SEC)} mnt · ditemukan ✅`, 'good');
    }

    function clockText(t) {
      if (!mode) return '';
      if (mode === 'dog') {
        const m = Math.round(t * MIN_PER_SEC);
        return m >= 60 ? '⏱️ 60+ menit' : `⏱️ ${m} menit`;
      }
      const stopAt = mode === 'drone' ? T_DETECT : T_DETECT + TL.sniffEnd;
      return `⏱️ ${Math.round(Math.min(t, stopAt) * MIN_PER_SEC)} menit`;
    }

    function render(ts) {
      const t = elapsed(ts);
      const time = ts / 1000;
      drawStageGrid(ctx, W, H);
      ctx.drawImage(forest, 0, 0);

      const usesDrone = mode === 'drone' || mode === 'hybrid';
      if (usesDrone) drawScan(Math.min(t, T_DETECT) * DRONE_SPEED);
      if (usesDrone && t >= T_DETECT) {
        drawZone(clamp((t - T_DETECT) / 0.5, 0, 1), time, mode === 'drone' && t >= T_DETECT + TL.droneFly);
      }
      drawTent();
      drawCampfire(time);

      let banner = ['Pilih strategi di bawah: 🚁 Drone Saja  ·  🐕 Anjing Saja  ·  🤝 Tim Hybrid', 'info'];

      if (!mode) {
        drawPill(ctx, '❓ Seorang pendaki hilang di suatu tempat di hutan ini…', W / 2, MAP.y + 34, 'rgba(15, 23, 42, 0.85)', '#ffffff', '700 17px "Fredoka", sans-serif');
      }

      if (mode === 'dog') {
        const p = dogOnlyPos(t);
        drawPawTrail(dogOnlyPos, 0, t);
        drawSniffCircle(p);
        drawDog(p.x, p.y, p.dir, time, 1, true);
        if (t >= TL.dogWalk) {
          drawPill(ctx, 'bekas api unggun', DECOY.x, DECOY.y + 44, '#7c2d12', '#ffedd5', '700 13px "Fredoka", sans-serif');
          drawPill(ctx, '❌ bukan pendaki!', p.x, p.y - 46, '#b91c1c', '#ffffff');
        }
        if (t < TL.dogWalk) banner = ['🐕 Anjing pelacak mengendus dari base camp — teliti, langkah demi langkah', 'info'];
        else if (t < TL.dogDone) banner = ['👃 Bau terkuat di sekitar sini… ternyata cuma bekas api unggun!', 'info'];
        else banner = ['Anjing saja: TELITI ✅ — tapi hanya ikut bau terdekat & terjebak ❌ (≈ local optimum)', 'bad'];
      }

      if (usesDrone) {
        let d;
        if (t < T_DETECT) {
          d = pointAt(t * DRONE_SPEED);
          drawBeam(d.x, d.y, time);
        } else if (mode === 'drone') {
          const u = easeInOut(clamp((t - T_DETECT) / TL.droneFly, 0, 1));
          d = { x: lerp(DETECT_PT.x, ZONE.x, u), y: lerp(DETECT_PT.y, ZONE.y - 64, u) + Math.sin(time * 3) * 3 * u };
        } else {
          const u = easeInOut(clamp((t - T_DETECT) / TL.lowerStart, 0, 1));
          d = { x: lerp(DETECT_PT.x, DROP.x, u), y: lerp(DETECT_PT.y, DROP.y - 62, u) + Math.sin(time * 3) * 2 * u };
          // setelah anjing turun, drone menyingkir agar adegan "ditemukan" terlihat jelas
          const away = easeInOut(clamp((t - T_DETECT - TL.lowerEnd) / 0.8, 0, 1));
          if (away > 0) d = { x: lerp(d.x, DROP.x - 170, away), y: lerp(d.y, DROP.y - 150, away) };
        }

        if (mode === 'hybrid' && t >= T_DETECT + TL.lowerStart) {
          const lt = t - T_DETECT;
          if (lt < TL.lowerEnd) {
            const u = clamp((lt - TL.lowerStart) / (TL.lowerEnd - TL.lowerStart), 0, 1);
            ctx.save();
            ctx.setLineDash([4, 4]);
            ctx.strokeStyle = '#e2e8f0';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(d.x, d.y + 10);
            ctx.lineTo(DROP.x, DROP.y - 8);
            ctx.stroke();
            ctx.restore();
            drawDog(DROP.x, DROP.y, 1, time, 0.35 + 0.65 * u, false);
          } else {
            const u = (lt - TL.lowerEnd) / (TL.sniffEnd - TL.lowerEnd);
            const sniffFn = s => dogSniffPos((s - T_DETECT - TL.lowerEnd) / (TL.sniffEnd - TL.lowerEnd));
            drawPawTrail(sniffFn, T_DETECT + TL.lowerEnd, Math.min(t, T_DETECT + TL.sniffEnd));
            const p = dogSniffPos(u);
            if (u < 1) drawSniffCircle(p);
            drawDog(p.x, p.y, p.dir, time, 1, u < 1);
            if (u >= 1) drawFound(time);
          }
        }

        drawDrone(d.x, d.y, time);

        if (mode === 'drone') {
          if (t < T_DETECT) banner = ['🚁 Drone menyisir hutan dari udara — cepat & jangkauannya luas', 'info'];
          else if (t < DONE_AT.drone) banner = ['🔥 Ada sinyal panas! Tapi drone hanya tahu AREA-nya, bukan titik pastinya', 'info'];
          else banner = ['Drone saja: CEPAT & LUAS ✅ — tapi kasar, titik pasti tidak ketemu ❌', 'bad'];
        } else {
          const lt = t - T_DETECT;
          if (t < T_DETECT) banner = ['Langkah 1 · 🚁 Drone menyisir area luas = EKSPLORASI', 'info'];
          else if (lt < TL.lowerEnd) banner = ['🔥 Area ditemukan! Drone menurunkan anjing tepat di area itu', 'info'];
          else if (lt < TL.sniffEnd) banner = ['Langkah 2 · 🐕 Anjing mengendus dengan teliti = EKSPLOITASI', 'info'];
          else banner = ['✅ DITEMUKAN! Drone mencari AREA + anjing mencari TITIK = HYBRID', 'good'];
        }
      }

      drawTitleBar(ctx, W, 'ANALOGI TIM SAR — mencari pendaki yang hilang', clockText(t));
      drawBanner(ctx, W, H, banner[0], banner[1]);
    }

    return { canvas, start, tick, render };
  })();

  /* =========================================================================
     3. PETA LEMBAH — EKSPLORASI vs EKSPLOITASI
     ========================================================================= */
  const LAND = (() => {
    const canvas = document.getElementById('canvas-land');
    if (!canvas) return null;
    const ctx = canvas.getContext('2d');
    const W = canvas.width;
    const H = canvas.height;

    // Fungsi biaya ilustrasi: 4 lembah, lembah ke-3 (x ≈ 0.63) paling dalam = global optimum
    const WELLS = [[0.14, 0.36, 0.06], [0.37, 0.26, 0.05], [0.63, 0.66, 0.032], [0.86, 0.44, 0.06]];
    const f = x => 0.9 - WELLS.reduce((s, [c, d, w]) => s + d * Math.exp(-((x - c) ** 2) / (2 * w * w)), 0);
    const scoreOf = x => Math.round(f(x) * 100);

    const minima = [];
    for (let i = 1; i < 4000; i++) {
      const a = f((i - 1) / 4000);
      const b = f(i / 4000);
      const c = f((i + 1) / 4000);
      if (b < a && b < c) minima.push(i / 4000);
    }
    const GX = minima.reduce((m, x) => (f(x) < f(m) ? x : m), minima[0]);
    const GLOBAL = scoreOf(GX);

    const PX0 = 110;
    const PX1 = W - 60;
    const PYTOP = 112;
    const PYBOT = 590;
    const TER_BOT = H - 78;
    const F_HI = 0.92;
    const F_LO = 0.2;
    const sx = x => PX0 + x * (PX1 - PX0);
    const sy = v => PYTOP + ((F_HI - v) / (F_HI - F_LO)) * (PYBOT - PYTOP);

    const curve = [];
    for (let i = 0; i <= 360; i++) {
      const x = i / 360;
      curve.push([sx(x), sy(f(x))]);
    }

    // Agen penjelajah (posisi akhir sengaja tidak tepat di dasar: ilustrasi "kurang teliti")
    const N = 14;
    const OFFS = [0.024, 0.031, 0.038, 0.045, 0.052, 0.027, 0.034, 0.041, 0.048, 0.055, 0.029, 0.036, 0.043, 0.05];
    const MIN_GAP = 0.016;
    const rnd = seededRandom(11);
    const agents = Array.from({ length: N }, (_, i) => {
      const x0 = clamp((i + 0.5) / N + (rnd() - 0.5) * 0.03, 0.02, 0.98);
      const side = x0 < GX ? -1 : 1;
      return { x0, side, tx: GX + side * OFFS[i], ph: rnd() * Math.PI * 2, wob: 0.018 + rnd() * 0.014 };
    });

    function explorerX(a, t, k) {
      const T1 = 1.1 / k;
      const T2 = 2.4 / k;
      let x;
      if (t < T1) {
        x = a.x0 + a.wob * Math.sin(t * 5 + a.ph);
      } else if (t < T1 + T2) {
        const p = easeInOut((t - T1) / T2);
        const from = a.x0 + a.wob * Math.sin(T1 * 5 + a.ph);
        x = lerp(from, a.tx, p) + (1 - p) * 0.012 * Math.sin(t * 6 + a.ph);
      } else {
        x = a.tx + 0.008 * Math.sin(t * 3 + a.ph);
      }
      x = a.side < 0 ? Math.min(x, GX - MIN_GAP) : Math.max(x, GX + MIN_GAP);
      return clamp(x, 0.005, 0.995);
    }

    const STEP_RATE = 12; // langkah pemoles per detik
    function polish(startX, maxSteps) {
      let x = startX;
      let step = 0.004;
      const trail = [x];
      let k = 0;
      while (k < maxSteps && step >= 0.0002) {
        if (f(x - step) < f(x)) x -= step;
        else if (f(x + step) < f(x)) x += step;
        else step /= 2;
        trail.push(x);
        k++;
      }
      return { x, trail, steps: k, done: step < 0.0002 };
    }

    const POLISH_START = 0.44;
    const POLISH_DELAY = 0.3;
    const polishOnlyTotal = polish(POLISH_START, 1e4).steps;
    const EXPLORE_DONE = 4.6;
    const HYBRID_K = 1.3;
    const HANDOFF = 3.0;

    let mode = null;
    let startTs = 0;
    let finished = false;
    let best = null;          // { x, v }
    let handoffX = null;
    let handoffTotal = 0;
    let polVis = null;

    function start(m) {
      mode = m;
      startTs = performance.now();
      finished = false;
      best = null;
      handoffX = null;
      polVis = m === 'polish' ? POLISH_START : null;
      setModeButtons('data-land-mode', m);
      setScore('data-land-score', m, 'sedang berjalan…', 'running');
    }

    function elapsed(ts) {
      return mode ? Math.max(0, (ts - startTs) / 1000) : 0;
    }

    function consider(x) {
      const v = f(x);
      if (!best || v < best.v) best = { x, v };
    }

    function doneAt() {
      if (mode === 'explore') return EXPLORE_DONE;
      if (mode === 'polish') return POLISH_DELAY + polishOnlyTotal / STEP_RATE + 0.5;
      if (mode === 'hybrid') return handoffX === null ? Infinity : HANDOFF + POLISH_DELAY + handoffTotal / STEP_RATE + 0.6;
      return Infinity;
    }

    // Logika (tetap berjalan walau kanvas tidak terlihat)
    function step(ts) {
      if (!mode) return null;
      const t = elapsed(ts);
      const state = { t, explorers: null, polisher: null, faded: false };

      if (mode === 'explore' || mode === 'hybrid') {
        const k = mode === 'hybrid' ? HYBRID_K : 1;
        state.explorers = agents.map(a => explorerX(a, t, k));
        if (mode === 'explore' || t < HANDOFF) state.explorers.forEach(consider);
      }

      if (mode === 'hybrid' && t >= HANDOFF) {
        if (handoffX === null) {
          handoffX = best ? best.x : GX + MIN_GAP;
          handoffTotal = polish(handoffX, 1e4).steps;
          polVis = handoffX;
        }
        state.faded = true;
        const n = Math.max(0, Math.floor((t - HANDOFF - POLISH_DELAY) * STEP_RATE));
        state.polisher = polish(handoffX, n);
        consider(state.polisher.x);
      }

      if (mode === 'polish') {
        const n = Math.max(0, Math.floor((t - POLISH_DELAY) * STEP_RATE));
        state.polisher = polish(POLISH_START, n);
        consider(state.polisher.x);
      }

      if (!finished && t >= doneAt()) {
        finished = true;
        const s = scoreOf(best.x);
        if (mode === 'explore') setScore('data-land-score', 'explore', `skor ${s} · wilayah benar, belum ke dasar ❌`, 'bad');
        if (mode === 'polish') setScore('data-land-score', 'polish', `skor ${s} · terjebak lembah lokal ❌`, 'bad');
        if (mode === 'hybrid') setScore('data-land-score', 'hybrid', `skor ${s} · global optimum ✅`, s === GLOBAL ? 'good' : 'bad');
      }
      state.finished = finished;
      return state;
    }

    let lastState = null;
    function tick(ts) {
      lastState = step(ts);
    }

    function drawStar(x, y, r) {
      ctx.beginPath();
      for (let i = 0; i < 10; i++) {
        const a = -Math.PI / 2 + (i * Math.PI) / 5;
        const rr = i % 2 === 0 ? r : r * 0.45;
        ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
      }
      ctx.closePath();
      ctx.fillStyle = '#facc15';
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      ctx.stroke();
    }

    function render(ts) {
      const time = ts / 1000;
      const st = lastState;
      drawStageGrid(ctx, W, H);

      // sumbu
      ctx.strokeStyle = 'rgba(226, 232, 240, 0.7)';
      ctx.fillStyle = 'rgba(226, 232, 240, 0.7)';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(62, PYBOT + 10);
      ctx.lineTo(62, PYTOP + 6);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(62, PYTOP - 6); ctx.lineTo(54, PYTOP + 8); ctx.lineTo(70, PYTOP + 8);
      ctx.closePath();
      ctx.fill();
      ctx.font = '700 15px "Fredoka", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#fca5a5';
      ctx.fillText('buruk', 62, PYTOP - 22);
      ctx.fillStyle = '#86efac';
      ctx.fillText('baik', 62, PYBOT + 28);

      // medan
      ctx.beginPath();
      ctx.moveTo(curve[0][0], TER_BOT);
      curve.forEach(([x, y]) => ctx.lineTo(x, y));
      ctx.lineTo(curve[curve.length - 1][0], TER_BOT);
      ctx.closePath();
      const grad = ctx.createLinearGradient(0, PYTOP, 0, TER_BOT);
      grad.addColorStop(0, '#16a34a');
      grad.addColorStop(1, '#052e16');
      ctx.fillStyle = grad;
      ctx.fill();
      ctx.beginPath();
      curve.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
      ctx.strokeStyle = '#86efac';
      ctx.lineWidth = 4;
      ctx.stroke();

      // label lembah
      minima.forEach(m => {
        const isGlobal = Math.abs(m - GX) < 1e-9;
        drawPill(
          ctx,
          isGlobal ? `🏆 GLOBAL (${scoreOf(m)})` : `lokal (${scoreOf(m)})`,
          sx(m), sy(f(m)) + 40,
          isGlobal ? '#facc15' : 'rgba(15, 23, 42, 0.8)',
          isGlobal ? '#0f172a' : '#e2e8f0',
          '700 14px "Fredoka", sans-serif'
        );
      });
      ctx.font = '700 14px "Nunito", sans-serif';
      ctx.textAlign = 'right';
      ctx.fillStyle = 'rgba(226, 232, 240, 0.75)';
      ctx.fillText('semua kemungkinan jawaban →', PX1, TER_BOT - 14);

      let banner = ['Pilih mode di bawah: 🔬 Pemoles Saja  ·  🔭 Penjelajah Saja  ·  🤝 Hybrid', 'info'];

      if (st) {
        const t = st.t;
        if (st.explorers) {
          ctx.globalAlpha = st.faded ? 0.25 : 1;
          st.explorers.forEach(x => {
            const px = sx(x);
            const py = sy(f(x)) - 13;
            ctx.fillStyle = '#38bdf8';
            ctx.beginPath();
            ctx.arc(px, py, 10, 0, Math.PI * 2);
            ctx.fill();
            ctx.strokeStyle = '#ffffff';
            ctx.lineWidth = 2;
            ctx.stroke();
          });
          ctx.globalAlpha = 1;
        }

        if (best && (mode === 'explore' || (mode === 'hybrid' && !st.polisher))) {
          const bx = sx(best.x);
          const by = sy(best.v);
          drawStar(bx, by - 42, 12);
          drawPill(ctx, `terbaik: ${scoreOf(best.x)}`, bx, by - 70, '#0f172a', '#fde68a', '700 14px "Fredoka", sans-serif');
        }

        if (st.polisher) {
          const pol = st.polisher;
          ctx.fillStyle = 'rgba(251, 146, 60, 0.75)';
          pol.trail.forEach(x => {
            ctx.beginPath();
            ctx.arc(sx(x), sy(f(x)) - 4, 3, 0, Math.PI * 2);
            ctx.fill();
          });
          polVis = polVis === null ? pol.x : lerp(polVis, pol.x, 0.25);
          const px = sx(polVis);
          const py = sy(f(polVis)) - 15;
          ctx.fillStyle = '#f97316';
          ctx.beginPath();
          ctx.arc(px, py, 13, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 3;
          ctx.stroke();
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.arc(px - 2, py - 2, 5, 0, Math.PI * 2);
          ctx.moveTo(px + 2, py + 2);
          ctx.lineTo(px + 7, py + 7);
          ctx.stroke();
          if (st.finished) {
            drawPill(ctx, `skor ${scoreOf(pol.x)}`, px, py - 34, mode === 'hybrid' ? '#15803d' : '#b91c1c', '#ffffff', '700 15px "Fredoka", sans-serif');
          }
        }

        if (mode === 'explore') {
          if (t < 1.1) banner = ['🔭 Banyak agen menyebar ke seluruh peta (eksplorasi)', 'info'];
          else if (!st.finished) banner = ['🔭 Agen berbagi info & berkumpul di wilayah lembah terdalam…', 'info'];
          else banner = ['Penjelajah saja: wilayahnya BENAR ✅ — tapi tidak turun sampai dasar ❌', 'bad'];
        } else if (mode === 'polish') {
          if (!st.finished) banner = ['🔬 Satu agen turun selangkah demi selangkah dengan teliti (eksploitasi)', 'info'];
          else banner = ['Pemoles saja: TELITI ✅ — tapi TERJEBAK di lembah terdekat ❌ (local optimum)', 'bad'];
        } else if (mode === 'hybrid') {
          if (t < HANDOFF) banner = ['Langkah 1 · 🔭 Penjelajah menemukan WILAYAH lembah terdalam', 'info'];
          else if (!st.finished) banner = ['Langkah 2 · 🔬 Pemoles mengambil alih & turun sampai DASAR', 'info'];
          else banner = ['✅ Hybrid: wilayah benar + sampai dasar = GLOBAL OPTIMUM 🏆', 'good'];
        }
      }

      const right = `Skor terbaik: ${best ? scoreOf(best.x) : '—'}   ·   Target global: ${GLOBAL}`;
      drawTitleBar(ctx, W, 'PETA LEMBAH — tiap titik = satu kemungkinan jawaban', right);
      drawBanner(ctx, W, H, banner[0], banner[1]);
    }

    return { canvas, start, tick, render };
  })();

  $$('[data-sar-mode]').forEach(btn => {
    btn.addEventListener('click', () => SAR && SAR.start(btn.getAttribute('data-sar-mode')));
  });
  $$('[data-land-mode]').forEach(btn => {
    btn.addEventListener('click', () => LAND && LAND.start(btn.getAttribute('data-land-mode')));
  });

  /* =========================================================================
     4. KARTU PASANGAN + TOMBOL "GABUNGKAN"
     ========================================================================= */
  $$('[data-merge]').forEach(btn => {
    btn.addEventListener('click', e => {
      e.stopPropagation();
      const pair = document.querySelector(`.b1-pair[data-pair="${btn.getAttribute('data-merge')}"]`);
      if (!pair) return;
      const merged = pair.classList.toggle('merged');
      btn.textContent = merged ? '🔄 Pisahkan' : '⚡ Gabungkan!';
    });
  });

  /* =========================================================================
     5. FLOWCHART ANIMASI (POLA ESTAFET & POLA SISIP)
     ========================================================================= */
  function makeFlow(svgId, steps) {
    const svg = document.getElementById(svgId);
    if (!svg) return null;
    const token = svg.querySelector('.b1-token');
    const counter = svg.querySelector('.b1-iter');
    const byId = id => svg.querySelector(`#${id}`);
    let idx = 0;
    let stepStart = null;
    let active = [];

    function enter(step) {
      active.forEach(el => el.classList.remove('is-active'));
      active = [step.path, step.node].filter(Boolean).map(byId).filter(Boolean);
      active.forEach(el => el.classList.add('is-active'));
      if (counter && step.label) counter.textContent = step.label;
    }

    function frame(ts) {
      if (stepStart === null || ts - stepStart > 8000) {
        stepStart = ts;
        idx = 0;
        enter(steps[0]);
      }
      let step = steps[idx];
      while (ts - stepStart >= step.dur) {
        stepStart += step.dur;
        idx = (idx + 1) % steps.length;
        step = steps[idx];
        enter(step);
      }
      const el = ts - stepStart;
      const p = el / step.dur;
      const guide = step.path || step.orbit;
      if (guide) {
        const g = byId(guide);
        const L = g.getTotalLength();
        const q = step.orbit ? (p * (step.reps || 1)) % 1 : easeInOut(p);
        const pt = g.getPointAtLength(q * L);
        const s = Math.min(1, 0.4 + el / 250);
        token.setAttribute('transform', `translate(${pt.x.toFixed(1)} ${pt.y.toFixed(1)}) scale(${s.toFixed(2)})`);
        token.style.opacity = '1';
      } else {
        token.style.opacity = '0';
      }
    }

    return { svg, frame };
  }

  const relayFlow = makeFlow('flow-relay', [
    { node: 'rl-start', dur: 600, label: 'Mulai' },
    { path: 'rl-e1', dur: 550, label: 'Fase 1: GA' },
    { node: 'rl-ga', orbit: 'rl-ga-orbit', reps: 3, dur: 2400, label: 'Fase 1: GA berevolusi…' },
    { path: 'rl-e2', dur: 900, label: '🏅 Serah terima ke SA' },
    { node: 'rl-sa', orbit: 'rl-sa-orbit', reps: 3, dur: 2400, label: 'Fase 2: SA memoles…' },
    { path: 'rl-e3', dur: 550, label: 'Fase 2: SA' },
    { node: 'rl-end', dur: 1500, label: '✅ Selesai' }
  ]);

  const embedSteps = [
    { node: 'em-start', dur: 600, label: 'Mulai' },
    { path: 'em-e1', dur: 450, label: 'Iterasi ke-1' }
  ];
  for (let k = 1; k <= 3; k++) {
    const label = `Iterasi ke-${k}`;
    embedSteps.push(
      { node: 'em-pso', dur: 850, label: `${label}: PSO` },
      { path: 'em-e2', dur: 450, label },
      { node: 'em-eo', dur: 850, label: `${label}: EO` },
      { path: 'em-e3', dur: 400, label },
      { node: 'em-dec', dur: 450, label }
    );
    if (k < 3) {
      embedSteps.push({ path: 'em-no', dur: 1000, label: `${label}: belum selesai` });
    } else {
      embedSteps.push(
        { path: 'em-yes', dur: 500, label: 'Kriteria berhenti terpenuhi' },
        { node: 'em-end', dur: 1500, label: '✅ Selesai' }
      );
    }
  }
  const embedFlow = makeFlow('flow-embed', embedSteps);

  /* =========================================================================
     6. KALKULATOR LEDAKAN KOMBINASI (NP-HARD)
     ========================================================================= */
  (function npLab() {
    const nIn = $('#np-n');
    const mIn = $('#np-m');
    if (!nIn || !mIn) return;
    const out = {
      n: $('#np-n-val'),
      m: $('#np-m-val'),
      formula: $('#np-formula'),
      combos: $('#np-combos'),
      time: $('#np-time'),
      compare: $('#np-compare'),
      marker: $('#np-marker')
    };
    const YEAR = 31557600;
    const LOG_UNIVERSE_YEARS = Math.log10(13.8e9);
    const BAR_LO = -2;   // 0,01 detik
    const BAR_HI = 22;   // 10^22 detik
    const fmt = (v, d) => v.toLocaleString('id-ID', { maximumFractionDigits: d });

    function sci(logV) {
      let e = Math.floor(logV);
      let m = Math.pow(10, logV - e);
      if (m >= 9.95) { m = 1; e += 1; }
      return `${fmt(m, 1)} × 10<sup>${e}</sup>`;
    }

    function duration(logSec) {
      if (logSec < -3) return 'kurang dari 0,001 detik (instan)';
      const sec = Math.pow(10, logSec);
      if (sec < 60) return `${fmt(sec, sec < 1 ? 4 : 1)} detik`;
      if (sec < 3600) return `${fmt(sec / 60, 1)} menit`;
      if (sec < 86400) return `${fmt(sec / 3600, 1)} jam`;
      if (sec < YEAR) return `${fmt(sec / 86400, 1)} hari`;
      const logYears = logSec - Math.log10(YEAR);
      if (logYears < 6) return `${fmt(Math.pow(10, logYears), 0)} tahun`;
      return `${sci(logYears)} tahun`;
    }

    function update() {
      const N = Number(nIn.value);
      const M = Number(mIn.value);
      out.n.textContent = N;
      out.m.textContent = M;
      out.formula.innerHTML = `${M}<sup>${N}</sup>`;
      const logC = N * Math.log10(M);
      if (logC < 15) {
        out.combos.innerHTML = `= ${(BigInt(M) ** BigInt(N)).toLocaleString('id-ID')}`;
      } else if (M === 10) {
        out.combos.innerHTML = `= 1 diikuti ${Math.round(logC)} angka nol`;
      } else {
        out.combos.innerHTML = `≈ ${sci(logC)} <small>(${Math.floor(logC) + 1} digit)</small>`;
      }
      const logSec = logC - 9;
      out.time.innerHTML = duration(logSec);
      const logYears = logSec - Math.log10(YEAR);
      let text;
      let level;
      if (logYears > LOG_UNIVERSE_YEARS) {
        text = `🌌 Itu ≈ ${sci(logYears - LOG_UNIVERSE_YEARS)} kali umur alam semesta!`;
        level = 'boom';
      } else if (logYears > 2) {
        text = '👴 Lebih lama dari umur manusia.';
        level = 'bad';
      } else if (logSec > Math.log10(3600)) {
        text = '⏳ Mulai terasa lama…';
        level = 'warn';
      } else {
        text = '✅ Masih bisa dicek semuanya (brute force).';
        level = 'ok';
      }
      out.compare.innerHTML = text;
      out.compare.setAttribute('data-level', level);
      out.marker.style.left = `${clamp(((logSec - BAR_LO) / (BAR_HI - BAR_LO)) * 100, 0, 100)}%`;
    }

    nIn.addEventListener('input', update);
    mIn.addEventListener('input', update);
    update();
  })();

  /* =========================================================================
     7. CATATAN PENJELAS, LAYAR PENUH, LANJUT KE BAB 2
     ========================================================================= */
  document.addEventListener('keydown', e => {
    if (e.key !== 'n' && e.key !== 'N') return;
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const t = e.target;
    if (t && t.isContentEditable) return;
    if (t && t.tagName === 'TEXTAREA') return;
    if (t && t.tagName === 'INPUT' && !['range', 'checkbox', 'radio', 'button'].includes(t.type)) return;
    const notes = $$('#bab-1 .speaker-notes');
    if (!notes.length) return;
    const shouldOpen = notes.some(n => !n.open);
    notes.forEach(n => { n.open = shouldOpen; });
  });

  $$('.b1-fs-btn').forEach(btn => {
    btn.addEventListener('click', e => {
      e.stopPropagation();
      const stage = btn.closest('.b1-stage');
      if (document.fullscreenElement) {
        document.exitFullscreen();
      } else if (stage && stage.requestFullscreen) {
        stage.requestFullscreen().catch(() => {});
      }
    });
  });

  document.addEventListener('fullscreenchange', () => {
    $$('.b1-fs-btn').forEach(b => {
      const inside = document.fullscreenElement && document.fullscreenElement.contains(b);
      b.textContent = inside ? '✖ Keluar Layar Penuh' : '⛶ Layar Penuh';
    });
  });

  const nextBtn = $('#b1-next-chapter');
  if (nextBtn) {
    nextBtn.addEventListener('click', () => {
      const link = document.querySelector('.nav-link[href="#bab-2"]');
      if (link) link.click();
    });
  }

  /* =========================================================================
     8. LOOP ANIMASI
     ========================================================================= */
  const flows = [relayFlow, embedFlow].filter(Boolean);
  if (SAR) watch(SAR.canvas);
  if (LAND) watch(LAND.canvas);
  flows.forEach(fl => watch(fl.svg));

  function loop(ts) {
    if (SAR) {
      SAR.tick(ts);
      if (isLive(SAR.canvas)) SAR.render(ts);
    }
    if (LAND) {
      LAND.tick(ts);
      if (isLive(LAND.canvas)) LAND.render(ts);
    }
    flows.forEach(fl => {
      if (isLive(fl.svg)) fl.frame(ts);
    });
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
})();
