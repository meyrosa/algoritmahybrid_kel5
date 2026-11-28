/* =========================================================================
   BAB 2 — MINI-LAB INTERAKTIF (PSO, EO, INV)
   Berdiri sendiri (tidak mengubah script.js): hanya memakai elemen berawalan
   "lab-" di index.html.
   ========================================================================= */
(function () {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const pct = (v) => Math.round(v * 100);

  /* -----------------------------------------------------------------------
     MINI-LAB 2.4 — FASE PSO: dari tarikan ke bit 0/1
     ----------------------------------------------------------------------- */
  (function psoLab() {
    const svg = $('lab-pso-svg');
    if (!svg) return;
    const st = { x: 0, p: 1, g: 1, w: 0.5, v: 0, r1: 0.62, r2: 0.31 };
    const calc = $('lab-pso-calc');
    const result = $('lab-pso-result');

    function vNew() { return st.w * st.v + 2 * st.r1 * (st.p - st.x) + 2 * st.r2 * (st.g - st.x); }
    function pFlip(v) { return Math.abs(Math.tanh(v)); }

    function drawChart(v, pf) {
      const L = 36, R = 304, T = 14, B = 134, VMAX = 4;
      const X = (val) => L + ((Math.max(-VMAX, Math.min(VMAX, val)) + VMAX) / (2 * VMAX)) * (R - L);
      const Y = (val) => B - val * (B - T);
      let d = '';
      for (let i = 0; i <= 80; i++) {
        const vv = -VMAX + (i / 80) * 2 * VMAX;
        d += (i ? 'L' : 'M') + X(vv).toFixed(1) + ' ' + Y(pFlip(vv)).toFixed(1) + ' ';
      }
      const axis = 'stroke:var(--text-muted);stroke-width:1.5';
      const txt = 'fill:var(--text-muted);font:700 10px sans-serif';
      svg.innerHTML =
        `<line x1="${L}" y1="${B}" x2="${R}" y2="${B}" style="${axis}"/>` +
        `<line x1="${X(0)}" y1="${T}" x2="${X(0)}" y2="${B}" style="${axis};stroke-dasharray:3 4"/>` +
        `<text x="${L - 6}" y="${B + 4}" text-anchor="end" style="${txt}">0%</text>` +
        `<text x="${L - 6}" y="${T + 6}" text-anchor="end" style="${txt}">100%</text>` +
        `<text x="${X(-4)}" y="${B + 16}" text-anchor="middle" style="${txt}">−4</text>` +
        `<text x="${X(0)}" y="${B + 16}" text-anchor="middle" style="${txt}">0</text>` +
        `<text x="${X(4)}" y="${B + 16}" text-anchor="middle" style="${txt}">+4</text>` +
        `<text x="${(L + R) / 2}" y="${B + 30}" text-anchor="middle" style="${txt}">kecepatan v → peluang bit dibalik</text>` +
        `<path d="${d}" fill="none" style="stroke:#059669;stroke-width:3.5"/>` +
        `<line x1="${X(v)}" y1="${B}" x2="${X(v)}" y2="${Y(pf)}" style="stroke:#f59e0b;stroke-width:2;stroke-dasharray:4 3"/>` +
        `<circle cx="${X(v)}" cy="${Y(pf)}" r="7" style="fill:#f59e0b;stroke:#fff;stroke-width:2"/>`;
    }

    function update() {
      const v = vNew();
      const pf = pFlip(v);
      $('lab-pso-w-val').textContent = st.w.toFixed(2);
      $('lab-pso-v-val').textContent = st.v.toFixed(1);
      let hint;
      const dp = st.p !== st.x, dg = st.g !== st.x;
      if (!dp && !dg) hint = 'pBest dan gBest sepakat dengan posisi sekarang → tarikan nol, bit hampir tidak berubah. Inilah keadaan kawanan yang konvergen.';
      else if (dp && dg) hint = 'pBest dan gBest sama-sama mengajak berubah → peluang bit dibalik besar.';
      else hint = 'Hanya salah satu (pBest atau gBest) yang mengajak berubah → tarikan sedang.';
      calc.innerHTML =
        `<div>v<sub>baru</sub> = ${st.w.toFixed(2)}×${st.v.toFixed(1)} + 2×${st.r1.toFixed(2)}×(${st.p}−${st.x}) + 2×${st.r2.toFixed(2)}×(${st.g}−${st.x}) = <b>${v.toFixed(2)}</b></div>` +
        `<div>Peluang bit dibalik = |tanh(${v.toFixed(2)})| = <b>${pct(pf)}%</b></div>` +
        `<div class="lab-hint">${hint}</div>`;
      drawChart(v, pf);
    }

    function setSeg(name, val) {
      st[name] = val;
      const seg = document.querySelector(`.lab-seg[data-seg="${name}"]`);
      seg.querySelectorAll('button').forEach((b) => b.classList.toggle('on', Number(b.dataset.v) === val));
    }
    document.querySelectorAll('.lab-seg').forEach((seg) => {
      seg.querySelectorAll('button').forEach((b) => {
        b.addEventListener('click', () => { setSeg(seg.dataset.seg, Number(b.dataset.v)); update(); });
      });
    });
    $('lab-pso-w').addEventListener('input', (e) => { st.w = Number(e.target.value); update(); });
    $('lab-pso-v').addEventListener('input', (e) => { st.v = Number(e.target.value); update(); });
    $('lab-pso-rand').addEventListener('click', () => {
      st.r1 = Math.round(Math.random() * 100) / 100;
      st.r2 = Math.round(Math.random() * 100) / 100;
      update();
    });
    $('lab-pso-conv').addEventListener('click', () => {
      setSeg('x', 1); setSeg('p', 1); setSeg('g', 1);
      st.v = 0.2; st.w = 0.5;
      $('lab-pso-w').value = st.w; $('lab-pso-v').value = st.v;
      update();
      result.textContent = 'Semua sepakat (x = pBest = gBest = 1): v hampir 0, jadi peluang bit berubah sangat kecil. Kawanan "macet", dan di sinilah EO dibutuhkan.';
    });
    $('lab-pso-roll').addEventListener('click', () => {
      const pf = pFlip(vNew());
      const u = Math.random();
      if (u < pf) result.textContent = `Dadu u = ${u.toFixed(2)} < ${pct(pf)}% → bit DIBALIK: ${st.x} → ${1 - st.x}`;
      else result.textContent = `Dadu u = ${u.toFixed(2)} ≥ ${pct(pf)}% → bit TETAP ${st.x}`;
    });
    $('lab-pso-roll100').addEventListener('click', () => {
      const pf = pFlip(vNew());
      let n = 0;
      for (let i = 0; i < 100; i++) if (Math.random() < pf) n++;
      result.textContent = `Dari 100 lemparan, bit dibalik ${n} kali (harapan ≈ ${pct(pf)}).`;
    });
    update();
  })();

  /* -----------------------------------------------------------------------
     MINI-LAB 2.5 — FASE EO: komponen terburuk lewat uji coba pindah
     ----------------------------------------------------------------------- */
  (function eoLab() {
    const body = $('lab-eo-body');
    if (!body) return;
    const W = [4, 6, 8, 4, 6, 8];
    const SP = [2, 1, 0.5];
    const START = [0, 0, 0, 1, 1, 0];
    const DEFAULT_TRIAL = [2, 2, 1, 2, 2, 1];
    let sched = START.slice();
    let trial = DEFAULT_TRIAL.slice();
    let picked = null;

    const loads = (s) => { const L = [0, 0, 0]; s.forEach((vm, i) => { L[vm] += W[i] / SP[vm]; }); return L; };
    const mk = (s) => Math.max(...loads(s));
    const resultOf = (i) => { const s = sched.slice(); s[i] = trial[i]; return mk(s); };
    const msg = (t) => { $('lab-eo-msg').textContent = t; };

    function fixTrials() { trial = trial.map((v, i) => (v === sched[i] ? (sched[i] + 1) % 3 : v)); }

    function render() {
      const L = loads(sched);
      const m = Math.max(...L);
      $('lab-eo-vms').innerHTML = L.map((l, j) =>
        `<div class="lab-vm"><div class="lab-vm-name">VM-${j + 1} (${SP[j]}x)</div>` +
        `<div class="lab-vm-track"><div class="lab-vm-fill ${l === m ? 'max' : ''}" style="width:${Math.min(100, (l / 20) * 100)}%"></div></div>` +
        `<div class="lab-vm-val">${l.toFixed(1)}s${l === m ? ' (makespan)' : ''}</div></div>`
      ).join('');

      const cur = mk(sched);
      body.innerHTML = W.map((w, i) => {
        const r = resultOf(i);
        const diff = r - cur;
        const opts = [0, 1, 2].filter((j) => j !== sched[i])
          .map((j) => `<option value="${j}" ${trial[i] === j ? 'selected' : ''}>VM-${j + 1}</option>`).join('');
        const cls = diff < 0 ? 'lab-good' : diff > 0 ? 'lab-bad' : '';
        return `<tr class="${picked === i ? 'lab-pick' : ''}">` +
          `<td><strong>T${i + 1}</strong></td><td>${w} MI</td><td>VM-${sched[i] + 1}</td>` +
          `<td><select data-i="${i}" aria-label="VM tujuan uji coba T${i + 1}">${opts}</select></td>` +
          `<td>${r.toFixed(1)}s</td><td class="${cls}">${diff > 0 ? '+' : ''}${diff.toFixed(1)}s${picked === i ? ' ★' : ''}</td></tr>`;
      }).join('');
      body.querySelectorAll('select').forEach((sel) => {
        sel.addEventListener('change', () => { trial[Number(sel.dataset.i)] = Number(sel.value); picked = null; render(); });
      });
    }

    $('lab-eo-shuffle').addEventListener('click', () => {
      trial = sched.map((vm) => { const o = [0, 1, 2].filter((j) => j !== vm); return o[Math.floor(Math.random() * 2)]; });
      picked = null; render();
      msg('Uji coba diacak. Tekan "Tandai komponen terburuk".');
    });
    $('lab-eo-pick').addEventListener('click', () => {
      let best = 0;
      W.forEach((_, i) => { if (resultOf(i) < resultOf(best)) best = i; });
      picked = best; render();
      const cur = mk(sched), r = resultOf(best);
      if (r < cur) msg(`Komponen terburuk: T${best + 1} (jika dipindah, makespan ${cur.toFixed(1)}s → ${r.toFixed(1)}s). Tekan "Terapkan mutasi".`);
      else msg(`Komponen terburuk: T${best + 1}, tetapi hasilnya ${r.toFixed(1)}s (tidak lebih baik dari ${cur.toFixed(1)}s). Coba "Terapkan mutasi" untuk melihat aturan terima.`);
    });
    $('lab-eo-apply').addEventListener('click', () => {
      if (picked === null) { msg('Tandai dulu komponen terburuknya.'); return; }
      const cur = mk(sched), r = resultOf(picked);
      if (r < cur) {
        sched[picked] = trial[picked];
        const done = mk(sched);
        msg(`DITERIMA ✓ T${picked + 1} dipindah. Makespan ${cur.toFixed(1)}s → ${done.toFixed(1)}s.` + (done === 11 ? ' Ini sudah yang terkecil untuk contoh ini (11.0s).' : ''));
        picked = null; fixTrials();
      } else {
        msg(`DITOLAK ✗ hasil ${r.toFixed(1)}s tidak lebih baik dari ${cur.toFixed(1)}s, jadi jadwal dibiarkan seperti semula.`);
      }
      render();
    });
    $('lab-eo-reset').addEventListener('click', () => {
      sched = START.slice(); trial = DEFAULT_TRIAL.slice(); picked = null; render();
      msg('Jadwal awal sedang macet di 13.0s. Tekan "Tandai komponen terburuk".');
    });
    render();
  })();

  /* -----------------------------------------------------------------------
     MINI-LAB 2.6 — PARAMETER INV
     ----------------------------------------------------------------------- */
  (function invLab() {
    const track = $('lab-inv-track');
    if (!track) return;
    const TOTAL = 24;
    const slider = $('lab-inv-range');
    const playBtn = $('lab-inv-play');
    let timer = null;

    function build() {
      const inv = Number(slider.value);
      $('lab-inv-val').textContent = inv;
      const eo = [];
      let html = '';
      for (let i = 1; i <= TOTAL; i++) {
        const isEO = i % inv === 0;
        if (isEO) eo.push(i);
        html += `<span class="lab-it ${isEO ? 'eo' : ''}" data-i="${i}"><span>${isEO ? '🦅' : '🐦'}</span><small>${i}</small></span>`;
      }
      track.innerHTML = html;
      $('lab-inv-count').textContent = `Dalam ${TOTAL} iterasi, EO dipanggil ${eo.length}× (iterasi ${eo.join(', ') || '-'}).`;
    }
    function stop() { if (timer) { clearInterval(timer); timer = null; } playBtn.textContent = '▶️ Putar'; }
    slider.addEventListener('input', () => { stop(); build(); });
    playBtn.addEventListener('click', () => {
      if (timer) { stop(); return; }
      build();
      let i = 0;
      playBtn.textContent = '⏸️ Jeda';
      timer = setInterval(() => {
        const cells = track.querySelectorAll('.lab-it');
        cells.forEach((c) => c.classList.remove('now'));
        if (i >= cells.length) { stop(); return; }
        cells[i].classList.add('now');
        i++;
      }, 240);
    });
    build();
  })();
})();
