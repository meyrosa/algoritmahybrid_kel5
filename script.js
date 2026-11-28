(() => {
  'use strict';

  /* =========================================================================
     1. THEME MANAGEMENT & DUAL-WORLD CONTINUOUS 60FPS BACKGROUND
     ========================================================================= */
  const htmlEl = document.documentElement;
  const themeToggleBtn = document.getElementById('theme-toggle');
  const themeIcon = document.getElementById('theme-icon');
  const themeLabel = document.getElementById('theme-label');

  let currentTheme = 'light';

  function applyTheme(theme) {
    currentTheme = theme;
    htmlEl.setAttribute('data-theme', theme);
    if (theme === 'light') {
      themeIcon.textContent = '☀️';
      themeLabel.textContent = 'Dunia GA-SA';
    } else {
      themeIcon.textContent = '🌙';
      themeLabel.textContent = 'Dunia PSO-EO';
    }
  }

  themeToggleBtn.addEventListener('click', () => {
    applyTheme(currentTheme === 'light' ? 'dark' : 'light');
  });

  const bgCanvas = document.getElementById('bg-world-canvas');
  const bgCtx = bgCanvas.getContext('2d');
  let bgW = window.innerWidth;
  let bgH = window.innerHeight;

  function resizeBgCanvas() {
    bgW = bgCanvas.width = window.innerWidth;
    bgH = bgCanvas.height = window.innerHeight;
  }
  window.addEventListener('resize', resizeBgCanvas);
  resizeBgCanvas();

  const clouds = Array.from({ length: 6 }, (_, i) => ({
    x: (i / 6) * bgW,
    y: 45 + (i % 3) * 58,
    scale: 0.75 + (i % 3) * 0.28,
    speed: 0.28 + (i % 4) * 0.09
  }));

  const petals = Array.from({ length: 26 }, () => ({
    x: Math.random() * bgW,
    y: Math.random() * bgH,
    size: 4.5 + Math.random() * 4,
    vy: 0.55 + Math.random() * 0.7,
    vx: 0.3 + Math.random() * 0.4,
    phase: Math.random() * Math.PI * 2,
    color: ['#fb7185', '#facc15', '#34d399', '#f472b6'][Math.floor(Math.random() * 4)]
  }));

  const meadowFlowers = Array.from({ length: 36 }, (_, i) => ({
    xRatio: (i + 0.5) / 36,
    height: 30 + (i % 5) * 12,
    phase: i * 0.55,
    color: ['#ef4444', '#facc15', '#f97316', '#a855f7', '#06b6d4'][i % 5]
  }));

  const bgButterflies = Array.from({ length: 10 }, (_, i) => ({
    x: Math.random() * bgW,
    y: bgH * (0.25 + Math.random() * 0.6),
    vx: (Math.random() > 0.5 ? 1 : -1) * (0.95 + Math.random() * 0.75),
    phase: i * 1.1,
    wingSpeed: 0.17 + Math.random() * 0.06,
    colorA: i % 2 === 0 ? '#ea580c' : '#0284c7',
    colorB: i % 2 === 0 ? '#facc15' : '#10b981'
  }));

  const fairyLights = Array.from({ length: 30 }, () => ({
    x: Math.random() * bgW,
    y: Math.random() * bgH,
    r: 2.8 + Math.random() * 3,
    phase: Math.random() * Math.PI * 2,
    speedY: 0.28 + Math.random() * 0.35
  }));

  const stars = Array.from({ length: 160 }, () => ({
    x: Math.random() * 1920,
    y: Math.random() * 1080,
    r: 0.8 + Math.random() * 1.8,
    phase: Math.random() * Math.PI * 2,
    speed: 0.025 + Math.random() * 0.04
  }));

  const windStreaks = Array.from({ length: 9 }, (_, i) => ({
    x: Math.random() * bgW,
    y: 90 + i * 95,
    len: 160 + (i % 4) * 70,
    speed: 1.4 + (i % 3) * 0.55,
    phase: i * 0.9
  }));

  const nightFireflies = Array.from({ length: 42 }, (_, i) => ({
    x: Math.random() * bgW,
    y: Math.random() * bgH,
    vx: (Math.random() - 0.5) * 1.1,
    vy: (Math.random() - 0.5) * 0.8,
    phase: i * 0.7,
    r: 2.4 + (i % 3) * 1.1
  }));

  function drawSwingingTree(ctx, baseX, baseY, scale, time, isDark) {
    ctx.save();
    ctx.translate(baseX, baseY);
    ctx.scale(scale, scale);
    const sway = Math.sin(time * 1.35 + baseX * 0.01) * 0.065;
    ctx.rotate(sway);

    ctx.fillStyle = isDark ? '#091122' : '#78350f';
    ctx.beginPath();
    ctx.moveTo(-16, 0);
    ctx.lineTo(-9, -150);
    ctx.lineTo(9, -150);
    ctx.lineTo(16, 0);
    ctx.closePath();
    ctx.fill();

    const foliageColors = isDark
      ? ['#0d1930', '#122240', '#0a1426']
      : ['#16a34a', '#22c55e', '#15803d'];
    const blobs = [
      { x: 0, y: -185, r: 64, c: foliageColors[0] },
      { x: -46, y: -155, r: 48, c: foliageColors[1] },
      { x: 46, y: -155, r: 48, c: foliageColors[1] },
      { x: 0, y: -225, r: 46, c: foliageColors[2] }
    ];
    blobs.forEach((b, idx) => {
      const leafOsc = Math.sin(time * 2.1 + idx) * 3;
      ctx.fillStyle = b.c;
      ctx.beginPath();
      ctx.arc(b.x + leafOsc, b.y, b.r, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.restore();
  }

  function renderBackgroundWorld(ts) {
    const t = ts * 0.001;
    bgCtx.clearRect(0, 0, bgW, bgH);

    if (currentTheme === 'light') {
      const skyGrad = bgCtx.createLinearGradient(0, 0, 0, bgH);
      skyGrad.addColorStop(0, '#38bdf8');
      skyGrad.addColorStop(0.52, '#bae6fd');
      skyGrad.addColorStop(1, '#86efac');
      bgCtx.fillStyle = skyGrad;
      bgCtx.fillRect(0, 0, bgW, bgH);

      const pulse = 0.22 + Math.sin(t * 1.6) * 0.07;
      bgCtx.save();
      bgCtx.translate(70, 65);
      for (let i = 0; i < 7; i++) {
        bgCtx.save();
        bgCtx.rotate(0.18 + i * 0.21 + Math.sin(t * 0.4 + i) * 0.03);
        const beamGrad = bgCtx.createLinearGradient(0, 0, bgW * 0.85, 0);
        beamGrad.addColorStop(0, `rgba(253, 224, 71, ${pulse + 0.18})`);
        beamGrad.addColorStop(1, 'rgba(253, 224, 71, 0)');
        bgCtx.fillStyle = beamGrad;
        bgCtx.beginPath();
        bgCtx.moveTo(0, -16);
        bgCtx.lineTo(bgW * 0.85, -80);
        bgCtx.lineTo(bgW * 0.85, 80);
        bgCtx.lineTo(0, 16);
        bgCtx.closePath();
        bgCtx.fill();
        bgCtx.restore();
      }
      bgCtx.fillStyle = '#facc15';
      bgCtx.beginPath();
      bgCtx.arc(0, 0, 46 + Math.sin(t * 2) * 3, 0, Math.PI * 2);
      bgCtx.fill();
      bgCtx.restore();

      clouds.forEach(c => {
        c.x += c.speed;
        if (c.x - 130 > bgW) c.x = -130;
        bgCtx.save();
        bgCtx.translate(c.x, c.y);
        bgCtx.scale(c.scale, c.scale);
        bgCtx.fillStyle = 'rgba(255, 255, 255, 0.94)';
        bgCtx.beginPath();
        bgCtx.arc(0, 0, 34, 0, Math.PI * 2);
        bgCtx.arc(32, -8, 40, 0, Math.PI * 2);
        bgCtx.arc(68, 0, 32, 0, Math.PI * 2);
        bgCtx.arc(34, 12, 34, 0, Math.PI * 2);
        bgCtx.fill();
        bgCtx.restore();
      });

      drawSwingingTree(bgCtx, 55, bgH - 22, 1.05, t, false);
      drawSwingingTree(bgCtx, bgW - 60, bgH - 22, 1.15, t + 1.2, false);

      bgCtx.fillStyle = '#22c55e';
      bgCtx.fillRect(0, bgH - 36, bgW, 36);

      meadowFlowers.forEach(f => {
        const fx = f.xRatio * bgW;
        const fy = bgH - 28;
        const swayX = Math.sin(t * 2.2 + f.phase) * 9;
        bgCtx.strokeStyle = '#15803d';
        bgCtx.lineWidth = 2.8;
        bgCtx.beginPath();
        bgCtx.moveTo(fx, fy);
        bgCtx.quadraticCurveTo(fx + swayX * 0.5, fy - f.height * 0.5, fx + swayX, fy - f.height);
        bgCtx.stroke();

        bgCtx.fillStyle = f.color;
        bgCtx.beginPath();
        bgCtx.arc(fx + swayX, fy - f.height, 6, 0, Math.PI * 2);
        bgCtx.fill();
        bgCtx.fillStyle = '#ffffff';
        bgCtx.beginPath();
        bgCtx.arc(fx + swayX, fy - f.height, 2.4, 0, Math.PI * 2);
        bgCtx.fill();
      });

      petals.forEach(p => {
        p.y += p.vy;
        p.x += p.vx + Math.sin(t * 2 + p.phase) * 0.65;
        if (p.y > bgH) {
          p.y = -10;
          p.x = Math.random() * bgW;
        }
        if (p.x > bgW) p.x = 0;
        bgCtx.save();
        bgCtx.translate(p.x, p.y);
        bgCtx.rotate(t * 1.8 + p.phase);
        bgCtx.fillStyle = p.color;
        bgCtx.beginPath();
        bgCtx.ellipse(0, 0, p.size, p.size * 0.55, 0, 0, Math.PI * 2);
        bgCtx.fill();
        bgCtx.restore();
      });

      bgButterflies.forEach(b => {
        b.x += b.vx;
        b.y += Math.sin(t * 2.4 + b.phase) * 0.9;
        if (b.x > bgW + 30) b.x = -30;
        if (b.x < -30) b.x = bgW + 30;
        const flap = Math.abs(Math.sin(ts * b.wingSpeed * 0.06 + b.phase));
        bgCtx.save();
        bgCtx.translate(b.x, b.y);
        bgCtx.scale(b.vx >= 0 ? 1 : -1, 1);
        bgCtx.fillStyle = b.colorA;
        bgCtx.beginPath();
        bgCtx.ellipse(-3, -4, 11, 6.5 * (0.25 + flap * 0.75), -0.3, 0, Math.PI * 2);
        bgCtx.fill();
        bgCtx.fillStyle = b.colorB;
        bgCtx.beginPath();
        bgCtx.ellipse(-5, 3, 7.5, 5 * (0.25 + flap * 0.75), 0.3, 0, Math.PI * 2);
        bgCtx.fill();
        bgCtx.restore();
      });

      fairyLights.forEach(fl => {
        fl.y -= fl.speedY;
        fl.x += Math.sin(t * 1.5 + fl.phase) * 0.4;
        if (fl.y < -15) fl.y = bgH + 15;
        const alpha = 0.45 + Math.sin(t * 3 + fl.phase) * 0.25;
        bgCtx.fillStyle = `rgba(250, 204, 21, ${alpha})`;
        bgCtx.beginPath();
        bgCtx.arc(fl.x, fl.y, fl.r + 3.5, 0, Math.PI * 2);
        bgCtx.fill();
        bgCtx.fillStyle = '#ffffff';
        bgCtx.beginPath();
        bgCtx.arc(fl.x, fl.y, fl.r * 0.6, 0, Math.PI * 2);
        bgCtx.fill();
      });

    } else {
      const nightGrad = bgCtx.createLinearGradient(0, 0, 0, bgH);
      nightGrad.addColorStop(0, '#070d1f');
      nightGrad.addColorStop(0.55, '#111936');
      nightGrad.addColorStop(1, '#1d183d');
      bgCtx.fillStyle = nightGrad;
      bgCtx.fillRect(0, 0, bgW, bgH);

      stars.forEach(s => {
        const sx = s.x % bgW;
        const sy = s.y % (bgH * 0.85);
        const alpha = 0.25 + Math.abs(Math.sin(ts * s.speed * 0.04 + s.phase)) * 0.75;
        bgCtx.fillStyle = `rgba(248, 250, 252, ${alpha})`;
        bgCtx.beginPath();
        bgCtx.arc(sx, sy, s.r, 0, Math.PI * 2);
        bgCtx.fill();
      });

      windStreaks.forEach(ws => {
        ws.x += ws.speed;
        if (ws.x - ws.len > bgW) ws.x = -ws.len;
        const grad = bgCtx.createLinearGradient(ws.x - ws.len, ws.y, ws.x, ws.y);
        grad.addColorStop(0, 'rgba(56, 189, 248, 0)');
        grad.addColorStop(0.5, 'rgba(56, 189, 248, 0.22)');
        grad.addColorStop(1, 'rgba(192, 132, 252, 0)');
        bgCtx.strokeStyle = grad;
        bgCtx.lineWidth = 2.2;
        bgCtx.beginPath();
        for (let dx = 0; dx <= ws.len; dx += 16) {
          const px = ws.x - ws.len + dx;
          const py = ws.y + Math.sin((px * 0.015) + t * 2.2 + ws.phase) * 10;
          if (dx === 0) bgCtx.moveTo(px, py);
          else bgCtx.lineTo(px, py);
        }
        bgCtx.stroke();
      });

      drawSwingingTree(bgCtx, 55, bgH - 20, 1.05, t, true);
      drawSwingingTree(bgCtx, bgW - 60, bgH - 20, 1.15, t + 1.1, true);

      bgCtx.fillStyle = '#070d1c';
      bgCtx.fillRect(0, bgH - 28, bgW, 28);
      meadowFlowers.forEach(f => {
        const fx = f.xRatio * bgW;
        const fy = bgH - 22;
        const swayX = Math.sin(t * 2.4 + f.phase) * 8;
        bgCtx.strokeStyle = '#0e1b33';
        bgCtx.lineWidth = 2.2;
        bgCtx.beginPath();
        bgCtx.moveTo(fx, fy);
        bgCtx.lineTo(fx + swayX, fy - f.height * 0.75);
        bgCtx.stroke();
      });

      nightFireflies.forEach(ff => {
        ff.x += ff.vx + Math.sin(t * 1.4 + ff.phase) * 0.45;
        ff.y += ff.vy + Math.cos(t * 1.2 + ff.phase) * 0.35;
        if (ff.x < 0) ff.x = bgW;
        if (ff.x > bgW) ff.x = 0;
        if (ff.y < 0) ff.y = bgH;
        if (ff.y > bgH) ff.y = 0;

        const glow = 0.35 + Math.abs(Math.sin(t * 2.8 + ff.phase)) * 0.65;
        const halo = bgCtx.createRadialGradient(ff.x, ff.y, 0, ff.x, ff.y, ff.r * 5.5);
        halo.addColorStop(0, `rgba(250, 204, 21, ${glow * 0.85})`);
        halo.addColorStop(0.5, `rgba(163, 230, 53, ${glow * 0.35})`);
        halo.addColorStop(1, 'rgba(250, 204, 21, 0)');
        bgCtx.fillStyle = halo;
        bgCtx.beginPath();
        bgCtx.arc(ff.x, ff.y, ff.r * 5.5, 0, Math.PI * 2);
        bgCtx.fill();

        bgCtx.fillStyle = '#fef08a';
        bgCtx.beginPath();
        bgCtx.arc(ff.x, ff.y, ff.r * 0.7, 0, Math.PI * 2);
        bgCtx.fill();
      });
    }

    requestAnimationFrame(renderBackgroundWorld);
  }
  requestAnimationFrame(renderBackgroundWorld);

  /* =========================================================================
     2. START BUTTON, CHAPTER DECK CARD INTERACTION & INTERSECTION OBSERVER
     ========================================================================= */
  const startJourneyBtn = document.getElementById('start-journey-btn');
  const chaptersJourney = document.getElementById('chapters-journey');
  const deckCards = document.querySelectorAll('.chapter-deck-card');

  const deckObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('in-view');
      }
    });
  }, { threshold: 0.16 });

  deckCards.forEach(deck => {
    deckObserver.observe(deck);

    function openDeck() {
      const deckId = deck.getAttribute('data-deck');
      const tray = document.getElementById(`tray-${deckId}`);
      if (!tray) return;

      const isAlreadyOpen = deck.classList.contains('is-opened');
      if (!isAlreadyOpen) {
        deck.classList.add('is-opened');
        deck.setAttribute('aria-expanded', 'true');
        const pill = deck.querySelector('.deck-cta-pill');
        if (pill) pill.textContent = '📖 Bab Terbuka — Jelajahi Kartu Materi di Bawah';
        tray.classList.add('revealed');

        const cards = tray.querySelectorAll('.game-card, .sim-stage-card');
        cards.forEach((c, idx) => {
          setTimeout(() => {
            c.classList.add('dealt');
          }, idx * 140);
        });
      }
    }

    deck.addEventListener('click', openDeck);
    deck.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openDeck();
      }
    });
  });

  function unlockChaptersAndScroll(targetId) {
    chaptersJourney.classList.add('unlocked');
    deckCards.forEach(d => deckObserver.observe(d));
    const dest = document.getElementById(targetId || 'bab-1');
    if (dest) {
      setTimeout(() => {
        dest.scrollIntoView({ behavior: 'smooth', block: 'start' });
        const deck = dest.querySelector('.chapter-deck-card');
        if (deck) {
          setTimeout(() => deck.classList.add('in-view'), 120);
        }
      }, 60);
    }
  }

  startJourneyBtn.addEventListener('click', () => {
    unlockChaptersAndScroll('bab-1');
  });

  const closeAndHomeBtn = document.getElementById('close-and-home-btn');
  if (closeAndHomeBtn) {
    closeAndHomeBtn.addEventListener('click', () => {
      chaptersJourney.classList.remove('unlocked');

      deckCards.forEach(deck => {
        deck.classList.remove('is-opened');
        deck.setAttribute('aria-expanded', 'false');
        const pill = deck.querySelector('.deck-cta-pill');
        if (pill) pill.textContent = '✨ Ketuk Kartu untuk Membuka Materi';
      });

      document.querySelectorAll('.chapter-content-tray').forEach(tray => {
        tray.classList.remove('revealed');
        tray.querySelectorAll('.game-card, .sim-stage-card').forEach(c => {
          c.classList.remove('dealt');
        });
      });

      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  document.querySelectorAll('.nav-link').forEach(link => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      const targetId = link.getAttribute('href').replace('#', '');
      unlockChaptersAndScroll(targetId);
      const sec = document.getElementById(targetId);
      if (sec) {
        const deck = sec.querySelector('.chapter-deck-card');
        if (deck) setTimeout(() => deck.click(), 220);
      }
    });
  });

  /* =========================================================================
     3. TABLE ROW & COLUMN HOVER HIGHLIGHT CONTROLLER
     ========================================================================= */
  function bindTableHoverHighlights(table) {
    if (!table || table.dataset.hoverBound) return;
    table.dataset.hoverBound = 'true';

    function clearColHover() {
      table.querySelectorAll('td.col-hovered').forEach(cell => {
        cell.classList.remove('col-hovered');
      });
    }

    table.addEventListener('mouseover', (e) => {
      const cell = e.target.closest('td, th');
      if (!cell || !table.contains(cell)) return;
      const colIdx = cell.cellIndex;
      clearColHover();
      table.querySelectorAll('tbody tr').forEach(tr => {
        if (tr.cells[colIdx]) {
          tr.cells[colIdx].classList.add('col-hovered');
        }
      });
    });

    table.addEventListener('mouseleave', clearColHover);
  }

  document.querySelectorAll('.hover-matrix-table').forEach(bindTableHoverHighlights);

  /* =========================================================================
     4. INTERACTIVE GLOSSARY POP-UP
     ========================================================================= */
  const glossaryData = {
    makespan: {
      title: '⏱️ Makespan',
      def: 'Total waktu penyelesaian seluruh batch pekerjaan, dihitung dari saat tugas pertama mulai dijalankan hingga mesin virtual (VM) paling lambat menyelesaikan tugas terakhirnya.',
      analogy: '🛒 Analogi: Jika 3 kasir supermarket mulai bekerja pukul 09.00, lalu Kasir 1 selesai 09.05, Kasir 2 selesai 09.07, dan Kasir 3 selesai 09.14, maka Makespan seluruh toko adalah 14 menit.'
    },
    loadbalancing: {
      title: '⚖️ Load Balancing (Pemerataan Beban)',
      def: 'Teknik mendistribusikan beban kerja komputasi secara merata ke seluruh server atau VM agar tidak ada node yang mengalami kelebihan beban (overload) sementara node lain menganggur.',
      analogy: '🎒 Analogi: Membagi 30 kg buku pelajaran ke 3 ransel teman secara merata (masing-masing 10 kg) agar semua bisa berjalan cepat bersama.'
    },
    optima: {
      title: '⛰️ Local Optimum vs Global Optimum',
      def: 'Local Optimum adalah solusi yang tampak terbaik hanya di lingkungan tetangga terdekatnya, sedangkan Global Optimum adalah solusi terbaik sejati di seluruh ruang pencarian.',
      analogy: '🥾 Analogi: Mendaki puncak bukit kecil di tengah kabut dan mengira sudah berada di puncak tertinggi, padahal Gunung Everest menjulang tinggi di seberang lembah.'
    },
    binarymatrix: {
      title: '🔢 Matriks Biner (Task × VM)',
      def: 'Representasi jadwal dalam bentuk tabel N baris (Tugas) × M kolom (VM) berisi angka 0 dan 1. Angka 1 pada baris i dan kolom j berarti Tugas i dikerjakan oleh VM j. Setiap baris hanya punya tepat satu angka 1 (satu tugas dikerjakan satu VM), sedangkan satu kolom boleh punya banyak angka 1 (satu VM boleh mengerjakan banyak tugas). Contoh: baris T3 = [1, 0, 0] artinya T3 dikerjakan VM-1.',
      analogy: '📦 Analogi: Daftar pembagian paket ke kurir. Setiap paket (baris) wajib dicentang pada tepat satu kurir (kolom), tapi satu kurir boleh membawa banyak paket. Kurir motor (VM cepat) bisa mengantar lebih banyak paket daripada kurir sepeda (VM lambat), jadi cara membagi paket sangat menentukan kapan semua paket sampai.'
    },
    transfer: {
      title: '🎲 Fungsi Transfer',
      def: 'Pada PSO biner, kecepatan v berupa bilangan riil, sedangkan posisi harus 0 atau 1. Fungsi transfer mengubah v menjadi peluang. Pada tipe V-shaped, peluang membalik bit = |tanh(v)|: makin besar |v|, makin besar peluang bit berubah; kalau v ≈ 0, bit hampir tidak berubah.',
      analogy: '🎲 Analogi: Dadu bermuatan. Makin kuat tarikan pBest dan gBest, makin besar peluang dadu menyuruh sebuah bit berubah.'
    },
    eokomponen: {
      title: '🧩 Komponen & Fitness Lokal (EO)',
      def: 'EO memandang sebuah solusi sebagai kumpulan komponen (pada penjadwalan: tugas-tugas). Fitness sebuah komponen dinilai dari seberapa besar nilai objektif berubah jika komponen itu dimutasi. Komponen terburuk dimutasi, dan hasilnya diterima jika solusi menjadi lebih baik.',
      analogy: '🔨 Analogi: Memeriksa tim kerja satu per satu dan bertanya, "Kalau orang ini ditukar posisinya, hasil tim membaik berapa?" Orang yang paling bikin tim membaik saat dipindah adalah yang paling salah tempat.'
    },
    inv: {
      title: '⏲️ INV (Interval Pemanggilan EO)',
      def: 'INV adalah jumlah iterasi PSO di antara dua pemanggilan EO. EO dijalankan setiap INV iterasi, bukan di setiap iterasi, supaya PSO tetap cepat sementara EO sesekali mengguncang kawanan.',
      analogy: '🧹 Analogi: Pemeriksaan kebersihan kelas yang dilakukan tiap beberapa hari, bukan setiap menit.'
    },
    slidingwindow: {
      title: '🪟 Variable-Length Sliding Window',
      def: 'Mekanisme antrean dinamis pada Tanha et al. (2021) yang menampung sejumlah tugas masuk secara adaptif sebelum dijadwalkan sekaligus dalam satu gelombang optimasi.',
      analogy: '🎢 Analogi: Petugas wahana yang mengumpulkan sekelompok penumpang di ruang tunggu sebelum membuka gerbang kereta sekali jalan.'
    },
    greedy: {
      title: '⚡ Greedy Algorithm (Algoritma Rakus)',
      def: 'Strategi pengambilan keputusan cepat yang langsung memilih opsi terbaik sesaat (misalnya menempatkan tugas ke VM tercepat yang sedang kosong) tanpa meninjau kombinasi jangka panjang.',
      analogy: '🍕 Analogi: Langsung mengambil potongan pizza terbesar di depan mata tanpa memikirkan sisa potongan untuk ronde berikutnya.'
    },
    crossover: {
      title: '🧬 Crossover & Mutation (GA)',
      def: 'Crossover menggabungkan potongan jadwal dari dua induk terbaik untuk menghasilkan anak baru, sedangkan Mutation menukar secara acak posisi dua tugas demi menjaga keragaman genetik.',
      analogy: '🎨 Analogi: Memadukan warna atap dari rumah desain A dengan taman dari rumah desain B, lalu mengganti warna pintu agar lebih segar.'
    },
    cooling: {
      title: '🌡️ Cooling Schedule & Kriteria Metropolis (SA)',
      def: 'Jadwal penurunan suhu bertahap pada Simulated Annealing. Saat suhu T tinggi, probabilitas exp(−Δf / T) mengizinkan langkah yang sedikit memperburuk skor untuk keluar dari jebakan lokal.',
      analogy: '⚔️ Analogi: Pandai besi memanaskan pedang hingga membara agar mudah ditempa ulang bentuknya, lalu mendinginkannya perlahan agar bilah baja mengunci kuat.'
    },
    eksplorasi: {
      title: '🔭 Eksplorasi (Exploration)',
      def: 'Kemampuan algoritma menjelajahi wilayah ruang solusi yang luas dan belum dikunjungi, agar tidak melewatkan wilayah yang berpotensi berisi solusi terbaik.',
      analogy: '🗺️ Analogi: Turis berkeliling ke banyak kota untuk mencari kota dengan kuliner paling enak.'
    },
    eksploitasi: {
      title: '🔬 Eksploitasi (Exploitation)',
      def: 'Kemampuan algoritma menggali lebih dalam di sekitar solusi bagus yang sudah ditemukan, untuk menyempurnakannya sedikit demi sedikit.',
      analogy: '🍜 Analogi: Setelah menemukan kota terenak, turis itu mencoba warung-warung di kota tersebut untuk menemukan satu warung yang paling enak.'
    },
    nphard: {
      title: '🤯 NP-Hard',
      def: 'Kelompok masalah yang sampai sekarang belum diketahui punya algoritma cepat (waktu polinomial) untuk menjamin solusi optimal. Waktu untuk mencari solusi pasti meledak seiring bertambahnya ukuran masalah.',
      analogy: '🔐 Analogi: Menebak kode gembok. Setiap tambah satu digit, jumlah kemungkinannya jadi 10 kali lipat.'
    }
  };

  const glossaryModal = document.getElementById('glossary-modal');
  const glossaryTitle = document.getElementById('glossary-title');
  const glossaryDef = document.getElementById('glossary-def');
  const glossaryAnalogy = document.getElementById('glossary-analogy');
  const glossaryClose = document.getElementById('glossary-close');

  document.querySelectorAll('.glossary-term').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const key = btn.getAttribute('data-term');
      const item = glossaryData[key];
      if (!item) return;
      glossaryTitle.textContent = item.title;
      glossaryDef.textContent = item.def;
      glossaryAnalogy.textContent = item.analogy;
      glossaryModal.classList.add('open');
    });
  });

  glossaryClose.addEventListener('click', () => glossaryModal.classList.remove('open'));
  glossaryModal.addEventListener('click', (e) => {
    if (e.target === glossaryModal) glossaryModal.classList.remove('open');
  });

  /* =========================================================================
     5. BAB 1 MINI INTERACTIVE SANDBOX
     ========================================================================= */
  const miniTasks = [
    { id: 'T1', weight: 4, vm: 2 },
    { id: 'T2', weight: 6, vm: 2 },
    { id: 'T3', weight: 4, vm: 1 },
    { id: 'T4', weight: 3, vm: 2 },
    { id: 'T5', weight: 4, vm: 0 },
    { id: 'T6', weight: 2, vm: 1 }
  ];
  const miniVmSpeeds = [2.0, 1.0, 0.5];
  const miniVmNames = ['VM-1 (Cepat 2x)', 'VM-2 (Normal 1x)', 'VM-3 (Hemat 0.5x)'];

  function renderMiniSandbox() {
    const container = document.getElementById('mini-sandbox-container');
    const scoreBox = document.getElementById('mini-sandbox-score');
    if (!container || !scoreBox) return;

    container.innerHTML = '';
    const loads = [0, 0, 0];

    miniTasks.forEach(task => {
      loads[task.vm] += task.weight / miniVmSpeeds[task.vm];
    });

    miniVmNames.forEach((name, vmIdx) => {
      const box = document.createElement('div');
      box.className = 'mini-vm-box';
      const vmTasks = miniTasks.filter(t => t.vm === vmIdx);
      box.innerHTML = `<div class="wf-title">${name} — ${loads[vmIdx].toFixed(1)}s</div>`;

      if (vmTasks.length === 0) {
        box.innerHTML += `<div class="wf-desc">Kosong (Klik tugas di VM lain untuk memindahkan ke sini)</div>`;
      } else {
        vmTasks.forEach(t => {
          const chip = document.createElement('button');
          chip.type = 'button';
          chip.className = 'mini-task-chip';
          chip.textContent = `${t.id} (${t.weight}u) ➔ Pindah VM`;
          chip.addEventListener('click', () => {
            t.vm = (t.vm + 1) % 3;
            renderMiniSandbox();
          });
          box.appendChild(chip);
        });
      }
      container.appendChild(box);
    });

    const makespan = Math.max(...loads);
    const statusMsg = makespan <= 8.5
      ? '🎉 Luar Biasa! Kamu berhasil menyeimbangkan beban mendekati Global Optimum!'
      : '💡 Tips: Tugas di VM-3 berjalan 2x lebih lambat. Pindahkan beban berat ke VM-1!';
    scoreBox.innerHTML = `⏱️ <strong>Makespan Saat Ini: ${makespan.toFixed(1)} detik</strong> — ${statusMsg}`;
  }
  renderMiniSandbox();

  /* =========================================================================
     6. SHARED 2D GAME CANVAS DRAWING HELPERS
     ========================================================================= */
  const TASK_COLORS = {
    T1: '#2563eb',
    T2: '#d97706',
    T3: '#dc2626',
    T4: '#059669',
    T5: '#7c3aed',
    T6: '#0891b2',
    T7: '#db2777',
    T8: '#4f46e5'
  };

  function drawRoundedRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }

  function drawStageBackground(ctx, W, H, titleText) {
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, W, H);

    ctx.strokeStyle = 'rgba(148, 163, 184, 0.12)';
    ctx.lineWidth = 1;
    for (let x = 0; x < W; x += 48) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, H);
      ctx.stroke();
    }
    for (let y = 0; y < H; y += 48) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(W, y);
      ctx.stroke();
    }

    drawRoundedRect(ctx, 18, 14, W - 36, 40, 12);
    ctx.fillStyle = '#1e293b';
    ctx.fill();
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = '#ffffff';
    ctx.font = '700 16px "Fredoka", sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(titleText, 32, 34);
  }

  function drawLiveNarratorBanner(ctx, W, H, text) {
    const boxH = 48;
    const boxY = H - boxH - 12;
    drawRoundedRect(ctx, 18, boxY, W - 36, boxH, 12);
    ctx.fillStyle = '#fefce8';
    ctx.fill();
    ctx.strokeStyle = '#eab308';
    ctx.lineWidth = 2.5;
    ctx.stroke();

    ctx.fillStyle = '#0f172a';
    ctx.font = '700 14.5px "Nunito", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, W / 2, boxY + boxH / 2);
  }

  function drawVMServersAndStacks(ctx, opts) {
    const {
      vmCentersX,
      baseY,
      vmWidth,
      stacks,
      speeds,
      pxPerSec,
      makespanSec,
      deltaText,
      highlightTask,
      hiddenTask,
      timeSec
    } = opts;

    const loads = stacks.map((arr, idx) =>
      arr.reduce((sum, item) => sum + item.w / speeds[idx], 0)
    );
    const maxLoad = Math.max(...loads, makespanSec || 1);

    vmCentersX.forEach((cx, idx) => {
      const load = loads[idx];
      const x = cx - vmWidth / 2;

      drawRoundedRect(ctx, x, baseY, vmWidth, 58, 12);
      ctx.fillStyle = '#1e293b';
      ctx.fill();
      ctx.strokeStyle = '#64748b';
      ctx.lineWidth = 2.5;
      ctx.stroke();

      const isOverload = load > 13;
      ctx.fillStyle = isOverload ? '#f87171' : '#34d399';
      ctx.beginPath();
      ctx.arc(cx - 24, baseY + 18, 5, 0, Math.PI * 2);
      ctx.arc(cx + 24, baseY + 18, 5, 0, Math.PI * 2);
      ctx.fill();

      const barW = vmWidth - 24;
      const barH = 10;
      const barX = x + 12;
      const barY = baseY + 28;
      drawRoundedRect(ctx, barX, barY, barW, barH, 5);
      ctx.fillStyle = '#0f172a';
      ctx.fill();

      const fillRatio = Math.min(1, load / 18);
      const barColor = load > 13 ? '#ef4444' : load > 10.5 ? '#f59e0b' : '#22c55e';
      if (fillRatio > 0) {
        drawRoundedRect(ctx, barX, barY, barW * fillRatio, barH, 5);
        ctx.fillStyle = barColor;
        ctx.fill();
      }

      ctx.fillStyle = '#ffffff';
      ctx.font = '700 13px "Fredoka", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(`VM-${idx + 1} (${speeds[idx]}x): ${load.toFixed(1)}s`, cx, baseY + 48);

      let curY = baseY - 4;
      stacks[idx].forEach((task, tIdx) => {
        if (hiddenTask && task.id === hiddenTask) return;
        const duration = task.w / speeds[idx];
        const blockH = Math.max(24, duration * pxPerSec);
        const bounce = Math.abs(Math.sin(timeSec * 3.5 + tIdx * 0.8 + idx)) * 1.8;
        const by = curY - blockH - bounce;

        drawRoundedRect(ctx, x + 10, by, vmWidth - 20, blockH - 2, 8);
        ctx.fillStyle = TASK_COLORS[task.id] || '#3b82f6';
        ctx.fill();

        ctx.strokeStyle = highlightTask === task.id ? '#facc15' : '#ffffff';
        ctx.lineWidth = highlightTask === task.id ? 3.5 : 1.8;
        ctx.stroke();

        ctx.fillStyle = '#ffffff';
        ctx.font = '700 13px "Fredoka", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(`${task.id} (${duration.toFixed(1)}s)`, cx, by + (blockH - 2) / 2);

        curY -= blockH;
      });
    });

    const laserY = baseY - 4 - maxLoad * pxPerSec;
    const leftX = vmCentersX[0] - vmWidth / 2 - 14;
    const rightX = vmCentersX[vmCentersX.length - 1] + vmWidth / 2 + 14;

    ctx.save();
    ctx.strokeStyle = '#ef4444';
    ctx.lineWidth = 3;
    ctx.setLineDash([10, 6]);
    ctx.beginPath();
    ctx.moveTo(leftX, laserY);
    ctx.lineTo(rightX, laserY);
    ctx.stroke();
    ctx.restore();

    const tagW = 215;
    const tagH = 26;
    const tagX = rightX - tagW;
    const tagY = laserY - tagH - 4;
    drawRoundedRect(ctx, tagX, tagY, tagW, tagH, 8);
    ctx.fillStyle = '#dc2626';
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.fillStyle = '#ffffff';
    ctx.font = '700 12.5px "Fredoka", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(`TARGET MAKESPAN: ${maxLoad.toFixed(1)}s`, tagX + tagW / 2, tagY + tagH / 2);

    if (deltaText) {
      const floatY = tagY - 26 + Math.sin(timeSec * 4) * 3;
      drawRoundedRect(ctx, tagX + 35, floatY, 145, 24, 8);
      ctx.fillStyle = '#16a34a';
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.font = '700 13px "Fredoka", sans-serif';
      ctx.fillText(deltaText, tagX + 35 + 72.5, floatY + 12);
    }
  }

  function drawBirdCharacter(ctx, x, y, color, label, timeSec, isInspector) {
    ctx.save();
    ctx.translate(x, y);
    const wingY = Math.sin(timeSec * 12) * 8;

    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.ellipse(0, 0, 20, 14, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = isInspector ? '#fef08a' : '#bae6fd';
    ctx.beginPath();
    ctx.ellipse(-4, wingY - 2, 12, 6, -0.3, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#f59e0b';
    ctx.beginPath();
    ctx.moveTo(18, -3);
    ctx.lineTo(28, 1);
    ctx.lineTo(18, 5);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.arc(10, -4, 3, 0, Math.PI * 2);
    ctx.fill();

    if (isInspector) {
      ctx.fillStyle = '#facc15';
      ctx.beginPath();
      ctx.moveTo(-8, -13);
      ctx.lineTo(-4, -22);
      ctx.lineTo(0, -15);
      ctx.lineTo(4, -22);
      ctx.lineTo(8, -13);
      ctx.closePath();
      ctx.fill();
    }

    if (label) {
      drawRoundedRect(ctx, -46, -38, 92, 18, 6);
      ctx.fillStyle = '#0f172a';
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.font = '700 11px "Fredoka", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(label, 0, -29);
    }
    ctx.restore();
  }

  function drawButterflyCharacter(ctx, x, y, wingColorA, wingColorB, label, timeSec, flip) {
    ctx.save();
    ctx.translate(x, y);
    if (flip) ctx.scale(-1, 1);
    const flap = 0.35 + Math.abs(Math.sin(timeSec * 11)) * 0.65;

    ctx.fillStyle = wingColorA;
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.ellipse(-6, -8, 18, 12 * flap, -0.35, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = wingColorB;
    ctx.beginPath();
    ctx.ellipse(-8, 6, 13, 9 * flap, 0.35, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#1e293b';
    ctx.beginPath();
    ctx.ellipse(2, 0, 12, 3.5, 0, 0, Math.PI * 2);
    ctx.fill();

    if (flip) ctx.scale(-1, 1);
    if (label) {
      drawRoundedRect(ctx, -46, -36, 92, 18, 6);
      ctx.fillStyle = '#0f172a';
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.font = '700 11px "Fredoka", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(label, 0, -27);
    }
    ctx.restore();
  }

  /* =========================================================================
     7. SIMULATION 1: HYBRID PSO-EO
        Satu burung = satu partikel = satu jadwal lengkap (Matriks Biner N x M).
        Tumpukan VM di sisi kanan = tampilan jadwal gBest (jadwal terbaik kawanan).
     ========================================================================= */
  const psoSpeeds = [2.0, 1.0, 0.5];
  const psoTasks = [
    { id: 'T1', w: 4 }, { id: 'T2', w: 6 }, { id: 'T3', w: 8 },
    { id: 'T4', w: 4 }, { id: 'T5', w: 6 }, { id: 'T6', w: 8 }
  ];

  function psoLoads(sched) {
    const L = [0, 0, 0];
    sched.forEach((vm, i) => { L[vm] += psoTasks[i].w / psoSpeeds[vm]; });
    return L;
  }
  function psoMakespan(sched) { return Math.max(...psoLoads(sched)); }
  function psoStacksOf(sched) {
    const st = [[], [], []];
    sched.forEach((vm, i) => st[vm].push(psoTasks[i]));
    return st;
  }

  // Jadwal = array indeks VM (0..2) untuk T1..T6
  const PSO_EO_BASE = [0, 0, 0, 1, 1, 0];   // jadwal 13.0s (konvergen)
  const PSO_EO_NEW  = [2, 0, 0, 1, 1, 0];   // T1 dipindah ke VM-3 -> 11.0s
  const PSO_EO_TRIAL_VM = [2, 2, 1, 2, 2, 1]; // VM tujuan uji coba tiap tugas (contoh)
  const PSO_LAND_T = 2.0;                   // detik: T1 mendarat di langkah 5

  const psoSteps = [
    {
      title: 'Langkah 1: Inisialisasi — 3 Partikel, 3 Jadwal Acak',
      desc: 'Setiap burung (partikel) membawa satu jadwal lengkap berbentuk Matriks Biner 6 tugas × 3 VM. Makespan tiap jadwal adalah nilai fitness-nya: P1 = 16.0s, P2 = 22.0s, P3 = 18.0s. Yang terkecil (P1) menjadi gBest dan ditampilkan sebagai tumpukan VM di sisi kanan.',
      narrator: '🐦 Tiga burung = tiga jadwal acak. Makespan terkecil (P1, 16.0s) menjadi gBest ★',
      particles: [[0, 0, 0, 1, 1, 2], [0, 2, 1, 0, 1, 1], [1, 1, 0, 2, 0, 1]],
      gIdx: 0, panel: 'init', delta: null, inspector: null
    },
    {
      title: 'Langkah 2: Fase PSO — Partikel Terbang Mengikuti pBest & gBest',
      desc: 'Tiap partikel memperbarui kecepatan dari kecepatan sebelumnya (inertia), pBest, dan gBest, lalu fungsi transfer mengubahnya menjadi bit 0/1 yang baru. Sel yang berubah menyala kuning. P3 kebetulan menemukan jadwal 13.0s sehingga menjadi gBest baru (T6 pindah dari VM-3 ke VM-1). Tumpukan di kanan hanya menampilkan jadwal gBest, bukan burung yang memindahkan tugas.',
      narrator: '⚡ Fase PSO: matriks tiap partikel berubah. P3 menemukan jadwal 13.0s → gBest baru ★ (-3.0s)',
      particles: [[0, 0, 0, 1, 1, 2], [0, 0, 0, 0, 1, 0], [0, 0, 0, 1, 1, 0]],
      gIdx: 0, gAfter: 2, gSwitchT: 1.8, panel: 'pull', delta: '-3.0s! (13.0s)', inspector: null
    },
    {
      title: 'Langkah 3: Kawanan Berkumpul — Iterasi ke-INV, EO Dipanggil',
      desc: 'Setelah beberapa putaran semua partikel menyerupai gBest (konvergensi dini): selisih terhadap pBest dan gBest ≈ 0, sehingga kecepatan memudar dan PSO macet di 13.0s. VM-1 menumpuk 4 tugas sementara VM-3 kosong. Karena iterasi sudah kelipatan INV, prosedur EO dijalankan.',
      narrator: '⚠️ Semua jadwal sudah sama → PSO macet di 13.0s. Iterasi ke-INV tiba: Inspektur EO dipanggil!',
      particles: [PSO_EO_BASE, PSO_EO_BASE, PSO_EO_BASE],
      gIdx: 2, panel: 'converge', delta: null, inspector: 'arrive'
    },
    {
      title: 'Langkah 4: Fase EO — Uji "Bagaimana Kalau Tugas Ini Dipindah?"',
      desc: 'EO memperlakukan tiap tugas sebagai satu komponen. Tiap komponen dicoba dimutasi sendirian (dipindah ke VM lain), lalu makespan barunya dihitung. Komponen terburuk adalah yang paling "salah tempat", yaitu yang jika dipindah paling menurunkan makespan: T1 (13.0s menjadi 11.0s). Catatan: VM tujuan uji coba di sini dipilih agar mudah dilihat; pada algoritma aslinya mutasi bersifat acak.',
      narrator: '🔎 Inspektur EO mencoba memindahkan tiap tugas satu per satu. T1 paling "salah tempat": kalau pindah, makespan jadi 11.0s!',
      particles: [PSO_EO_BASE, PSO_EO_BASE, PSO_EO_BASE],
      gIdx: 2, panel: 'whatif', delta: null, inspector: 'scan', highlight: 'T1'
    },
    {
      title: 'Langkah 5: Mutasi T1 & Terima Jika Lebih Baik',
      desc: 'T1 dipindahkan dari VM-1 ke VM-3. Makespan baru (11.0s) lebih kecil dari sebelumnya (13.0s), maka perubahan diterima dan menjadi gBest baru. Jika tidak membaik, jadwal dibiarkan seperti semula. Untuk contoh kecil ini, 11.0s memang yang terkecil dari seluruh 729 kemungkinan jadwal.',
      narrator: '🏆 T1 pindah ke VM-3 → makespan turun 13.0s → 11.0s (-2.0s). Perubahan diterima, gBest baru!',
      particles: [PSO_EO_BASE, PSO_EO_BASE, PSO_EO_BASE],
      gIdx: 2, eoFrom: PSO_EO_BASE, eoTo: PSO_EO_NEW, panel: 'accept',
      delta: '-2.0s! (11.0s)', inspector: 'carry', highlight: 'T1'
    },
    {
      title: 'Langkah 6: PSO Lanjut — Siklus Diulang Sampai Selesai',
      desc: 'Partikel lain kini ditarik ke gBest yang baru (11.0s), jadi PSO kembali bekerja cepat. Tiap INV iterasi EO menyela lagi. Setelah iterasi maksimum tercapai, gBest dikeluarkan sebagai jadwal akhir.',
      narrator: '🔁 PSO dan EO bergantian sampai iterasi maksimum. Keluaran akhir: gBest = 11.0s',
      particles: [PSO_EO_NEW, [2, 0, 0, 1, 0, 0], PSO_EO_NEW],
      gIdx: 2, panel: 'resume', delta: null, inspector: null
    }
  ];

  let psoStepIdx = 0;
  let psoShownIdx = 0;
  let psoPrevIdx = 0;
  let psoStepStart = (typeof performance !== 'undefined' ? performance.now() : 0);
  let psoAutoTimer = null;

  // Jadwal akhir (setelah animasi selesai) milik partikel p pada langkah s
  function psoFinalSched(stepIdx, p) {
    const st = psoSteps[stepIdx];
    if (st.eoTo && p === st.gIdx) return st.eoTo;
    return st.particles[p];
  }
  function psoFinalG(stepIdx) {
    const st = psoSteps[stepIdx];
    return st.gAfter !== undefined ? st.gAfter : st.gIdx;
  }

  function updatePsoMatrixTable() {
    const tbody = document.getElementById('pso-matrix-body');
    const table = document.getElementById('pso-matrix-table');
    if (!tbody) return;
    const cur = psoFinalSched(psoStepIdx, psoFinalG(psoStepIdx));
    const prev = psoShownIdx === psoPrevIdx ? null : psoFinalSched(psoPrevIdx, psoFinalG(psoPrevIdx));
    tbody.innerHTML = psoTasks.map((task, i) => {
      const vm = cur[i];
      const cols = [0, 1, 2].map(v =>
        v === vm
          ? `<td><span class="bit-one">1</span></td>`
          : `<td><span class="bit-zero">0</span></td>`
      ).join('');
      const moved = prev && prev[i] !== vm;
      const label = moved
        ? `VM-${vm + 1} (pindah dari VM-${prev[i] + 1})`
        : `VM-${vm + 1}`;
      return `<tr>
        <td><strong>${task.id}</strong></td>
        <td>${task.w} MI</td>
        ${cols}
        <td><strong>${label}</strong></td>
      </tr>`;
    }).join('');
    if (table) bindTableHoverHighlights(table);
  }

  function updatePsoUI() {
    psoPrevIdx = psoShownIdx;
    psoShownIdx = psoStepIdx;
    psoStepStart = performance.now();
    const step = psoSteps[psoStepIdx];
    document.getElementById('pso-step-badge').textContent = `Langkah ${psoStepIdx + 1} / ${psoSteps.length}`;
    document.getElementById('pso-detail-title').textContent = step.title;
    document.getElementById('pso-detail-desc').textContent = step.desc;
    updatePsoMatrixTable();
  }

  function wrapLines(ctx, text, maxW) {
    const words = text.split(' ');
    const lines = [];
    let cur = '';
    words.forEach(w => {
      const test = cur ? cur + ' ' + w : w;
      if (ctx.measureText(test).width > maxW && cur) { lines.push(cur); cur = w; }
      else cur = test;
    });
    if (cur) lines.push(cur);
    return lines;
  }

  function drawWrappedBanner(ctx, W, H, text) {
    const boxH = 54;
    const boxY = H - boxH - 10;
    drawRoundedRect(ctx, 18, boxY, W - 36, boxH, 12);
    ctx.fillStyle = '#fefce8';
    ctx.fill();
    ctx.strokeStyle = '#eab308';
    ctx.lineWidth = 2.5;
    ctx.stroke();
    ctx.fillStyle = '#0f172a';
    ctx.font = '700 14px "Nunito", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const lines = wrapLines(ctx, text, W - 80).slice(0, 2);
    const lh = 19;
    const startY = boxY + boxH / 2 - ((lines.length - 1) * lh) / 2;
    lines.forEach((ln, i) => ctx.fillText(ln, W / 2, startY + i * lh));
  }

  // Kartu mini Matriks Biner milik satu partikel
  function drawParticleCard(ctx, cx, top, sched, flashAges, title, isG, t) {
    const w = 132, h = 152;
    const x = cx - w / 2;
    drawRoundedRect(ctx, x, top, w, h, 12);
    ctx.fillStyle = '#16233d';
    ctx.fill();
    ctx.strokeStyle = isG ? '#facc15' : '#475569';
    ctx.lineWidth = isG ? 3.5 : 2;
    ctx.stroke();

    ctx.font = '700 10px "Fredoka", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#94a3b8';
    for (let j = 0; j < 3; j++) {
      ctx.fillText(`VM${j + 1}`, x + 30 + j * 33 + 16.5, top + 11);
    }
    for (let i = 0; i < 6; i++) {
      const ry = top + 22 + i * 21;
      ctx.fillStyle = '#cbd5e1';
      ctx.font = '700 11px "Fredoka", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(psoTasks[i].id, x + 15, ry + 9);
      for (let j = 0; j < 3; j++) {
        const bx = x + 30 + j * 33 + 2;
        const on = sched[i] === j;
        drawRoundedRect(ctx, bx, ry, 29, 18, 5);
        ctx.fillStyle = on ? TASK_COLORS[psoTasks[i].id] : '#0f172a';
        ctx.fill();
        const age = flashAges ? flashAges[i] : -1;
        if (on && age >= 0 && age < 1.6) {
          const pulse = 0.5 + 0.5 * Math.sin(age * 10);
          ctx.strokeStyle = `rgba(250, 204, 21, ${0.55 + 0.45 * pulse})`;
          ctx.lineWidth = 3;
          ctx.stroke();
        } else {
          ctx.strokeStyle = on ? '#ffffff' : '#334155';
          ctx.lineWidth = on ? 1.5 : 1;
          ctx.stroke();
        }
        ctx.fillStyle = on ? '#ffffff' : '#475569';
        ctx.font = '700 11px "Fredoka", sans-serif';
        ctx.fillText(on ? '1' : '0', bx + 14.5, ry + 9.5);
      }
    }
    const ms = psoMakespan(sched);
    ctx.fillStyle = isG ? '#facc15' : '#e2e8f0';
    ctx.font = '700 13px "Fredoka", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`${title} · ${ms.toFixed(1)}s${isG ? ' ★' : ''}`, cx, top + h + 16);
  }

  function drawPullArrow(ctx, x1, y1, x2, y2, t) {
    ctx.save();
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 3;
    ctx.setLineDash([8, 6]);
    ctx.lineDashOffset = -t * 40;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.quadraticCurveTo((x1 + x2) / 2, Math.min(y1, y2) - 34, x2, y2);
    ctx.stroke();
    ctx.setLineDash([]);
    const ang = Math.atan2(y2 - (Math.min(y1, y2) - 34), x2 - (x1 + x2) / 2);
    ctx.fillStyle = '#38bdf8';
    ctx.beginPath();
    ctx.moveTo(x2, y2);
    ctx.lineTo(x2 - 12 * Math.cos(ang - 0.45), y2 - 12 * Math.sin(ang - 0.45));
    ctx.lineTo(x2 - 12 * Math.cos(ang + 0.45), y2 - 12 * Math.sin(ang + 0.45));
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function drawInfoPanel(ctx, step, tStep) {
    const px = 20, py = 330, pw = 500, ph = 138;
    drawRoundedRect(ctx, px, py, pw, ph, 12);
    ctx.fillStyle = '#111c33';
    ctx.fill();
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    const heading = (txt, color) => {
      ctx.fillStyle = color || '#facc15';
      ctx.font = '700 13px "Fredoka", sans-serif';
      ctx.fillText(txt, px + 14, py + 18);
    };
    const para = (lines, startY, color) => {
      ctx.fillStyle = color || '#e2e8f0';
      ctx.font = '600 12.5px "Nunito", sans-serif';
      let yy = startY;
      lines.forEach(ln => {
        wrapLines(ctx, ln, pw - 28).forEach(w => { ctx.fillText(w, px + 14, yy); yy += 18; });
      });
    };

    if (step.panel === 'init') {
      heading('📋 Cara membaca kartu');
      para([
        'Baris = tugas, kolom = VM. Angka 1 berarti tugas itu dikerjakan VM tersebut (tiap baris tepat satu angka 1).',
        'Makespan = waktu VM paling lama selesai = nilai fitness partikel. Makin kecil makin baik.'
      ], py + 42);
    } else if (step.panel === 'pull') {
      heading('⚡ Rumus gerak partikel (PSO)');
      ctx.fillStyle = '#7dd3fc';
      ctx.font = '700 13px "Nunito", sans-serif';
      ctx.fillText('v ← w·v + c1·r1·(pBest − x) + c2·r2·(gBest − x)', px + 14, py + 46);
      para([
        'Kecepatan v menentukan peluang tiap bit dibalik lewat fungsi transfer (lihat Mini-Lab PSO di bawah). Hasilnya: sebagian bit berubah, jadwal berubah.'
      ], py + 70);
    } else if (step.panel === 'converge') {
      heading('⚠️ Konvergensi dini', '#fca5a5');
      ctx.fillStyle = '#fecaca';
      ctx.font = '700 13px "Nunito", sans-serif';
      ctx.fillText('pBest − x = 0 dan gBest − x = 0  →  v ≈ 0, bit tak berubah', px + 14, py + 46);
      para([
        'Ketiga jadwal identik, jadi tak ada lagi tarikan yang menggerakkan partikel. PSO tidak bisa keluar sendiri dari jadwal 13.0s ini.'
      ], py + 70);
    } else if (step.panel === 'whatif') {
      heading('🔎 Uji coba tiap komponen: pindah → makespan baru');
      const base = psoMakespan(PSO_EO_BASE);
      const results = psoTasks.map((tk, i) => {
        const s = PSO_EO_BASE.slice();
        s[i] = PSO_EO_TRIAL_VM[i];
        return psoMakespan(s);
      });
      const minRes = Math.min(...results);
      results.forEach((ms, i) => {
        const rowY = py + 38 + i * 15;
        const reveal = Math.max(0, Math.min(1, (tStep - 0.15 - i * 0.28) / 0.45));
        ctx.fillStyle = '#cbd5e1';
        ctx.font = '700 11px "Fredoka", sans-serif';
        ctx.textAlign = 'left';
        ctx.fillText(`${psoTasks[i].id} → VM-${PSO_EO_TRIAL_VM[i] + 1}`, px + 14, rowY);
        const barX = px + 92, barMax = 190;
        const wBar = (ms / 20) * barMax * reveal;
        const isBest = ms === minRes && i === results.indexOf(minRes);
        drawRoundedRect(ctx, barX, rowY - 5, Math.max(2, wBar), 10, 4);
        ctx.fillStyle = ms < base ? '#22c55e' : (ms === base ? '#64748b' : '#ef4444');
        ctx.fill();
        if (isBest && reveal >= 1) {
          ctx.strokeStyle = '#facc15';
          ctx.lineWidth = 2;
          ctx.stroke();
        }
        if (reveal > 0.6) {
          const diff = ms - base;
          ctx.fillStyle = isBest && reveal >= 1 ? '#facc15' : '#e2e8f0';
          ctx.font = '700 11px "Fredoka", sans-serif';
          ctx.fillText(`${ms.toFixed(1)}s (${diff > 0 ? '+' : ''}${diff.toFixed(1)})${isBest && reveal >= 1 ? '  ★ terburuk' : ''}`, barX + barMax + 8, rowY);
        }
      });
      // garis acuan makespan awal
      const refX = px + 92 + (base / 20) * 190;
      ctx.save();
      ctx.strokeStyle = '#f8fafc';
      ctx.lineWidth = 1.5;
      ctx.setLineDash([3, 3]);
      ctx.beginPath();
      ctx.moveTo(refX, py + 30);
      ctx.lineTo(refX, py + 124);
      ctx.stroke();
      ctx.restore();
      ctx.fillStyle = '#f8fafc';
      ctx.font = '700 10px "Fredoka", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('awal 13.0s', refX, py + 130);
      ctx.textAlign = 'left';
    } else if (step.panel === 'accept') {
      heading('✅ Aturan terima');
      const landed = tStep >= PSO_LAND_T;
      ctx.fillStyle = landed ? '#86efac' : '#e2e8f0';
      ctx.font = '700 14px "Nunito", sans-serif';
      ctx.fillText(`Makespan baru 11.0s  <  makespan lama 13.0s  ${landed ? '→ DITERIMA ✓' : '…'}`, px + 14, py + 46);
      para([
        'Jika hasil mutasi tidak lebih baik, jadwal dibiarkan seperti semula. Dengan begitu EO tidak pernah memperburuk jadwal.'
      ], py + 72);
    } else if (step.panel === 'resume') {
      heading('🔁 Siklus berlanjut');
      para([
        'P1 dan P2 ditarik ke gBest baru (11.0s). Setiap INV iterasi, EO menyela lagi. Setelah iterasi maksimum: keluarkan gBest sebagai jadwal akhir.'
      ], py + 42);
      ctx.fillStyle = '#86efac';
      ctx.font = '700 14px "Fredoka", sans-serif';
      ctx.fillText('Output: gBest = 11.0 s', px + 14, py + 112);
    }
  }

  function renderPsoCanvas(ctx, W, H, ts) {
    const t = ts * 0.001;
    const VW = 960, VH = 540;
    const step = psoSteps[psoStepIdx];
    const tStep = Math.max(0, (ts - psoStepStart) / 1000);

    ctx.save();
    ctx.scale(W / VW, H / VH);
    drawStageBackground(ctx, VW, VH, `SIMULASI HYBRID PSO-EO — Langkah ${psoStepIdx + 1}/${psoSteps.length}`);

    // jadwal yang sedang tampil untuk tiap partikel (dan gBest)
    const landed = step.eoTo && tStep >= PSO_LAND_T;
    const schedOf = (p) => (landed && p === step.gIdx) ? step.eoTo : step.particles[p];
    const gNow = (step.gAfter !== undefined && tStep >= step.gSwitchT) ? step.gAfter : step.gIdx;

    // --- kawanan (kiri) ---
    const cardCX = [105, 270, 435];
    const cardTop = 138;
    ctx.fillStyle = '#94a3b8';
    ctx.font = '700 12px "Fredoka", sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText('KAWANAN: 1 burung = 1 jadwal (Matriks Biner)', 24, 68);

    const prevSched = (p) => psoFinalSched(psoPrevIdx, p);
    const birdCols = ['#f59e0b', '#38bdf8', '#34d399'];
    for (let p = 0; p < 3; p++) {
      const cur = schedOf(p);
      const flashAges = [];
      for (let i = 0; i < 6; i++) {
        let age = -1;
        if (psoPrevIdx !== psoShownIdx && step.particles[p][i] !== prevSched(p)[i]) age = tStep;
        if (landed && p === step.gIdx && step.eoTo[i] !== step.eoFrom[i]) age = tStep - PSO_LAND_T;
        flashAges.push(age);
      }
      drawParticleCard(ctx, cardCX[p], cardTop, cur, flashAges, `P${p + 1}`, p === gNow, t);
    }

    // burung di atas kartu
    const inEO = step.inspector === 'scan' || step.inspector === 'carry' || step.inspector === 'arrive';
    for (let p = 0; p < 3; p++) {
      if (inEO && p === step.gIdx && step.inspector !== 'arrive') continue;
      const bx = cardCX[p] + Math.sin(t * 1.7 + p) * 10;
      const by = 118 + Math.cos(t * 2.1 + p * 1.3) * 5;
      ctx.save();
      if (inEO) ctx.globalAlpha = 0.4;
      drawBirdCharacter(ctx, bx, by, birdCols[p], p === gNow ? `P${p + 1} ★ gBest` : `P${p + 1}`, t + p * 0.7, false);
      ctx.restore();
    }

    if (step.panel === 'pull') {
      // tarikan menuju gBest lama (P1) selama partikel bergerak
      const by = (p) => 118 + Math.cos(t * 2.1 + p * 1.3) * 5;
      if (tStep < step.gSwitchT) {
        drawPullArrow(ctx, cardCX[1] - 24, by(1) + 4, cardCX[0] + 22, by(0) + 4, t);
        drawPullArrow(ctx, cardCX[2] - 24, by(2) + 22, cardCX[0] + 26, by(0) + 22, t);
      }
    }

    // --- panel penjelasan (kiri-bawah) ---
    drawInfoPanel(ctx, step, tStep);

    // --- jadwal gBest sebagai tumpukan VM (kanan) ---
    const vmCentersX = [598, 740, 882];
    const baseY = 408;
    const vmWidth = 124;
    const gSched = (step.eoTo && !landed) ? step.eoFrom : schedOf(gNow);
    let gStacks = psoStacksOf(gSched);
    let hidden = null;
    let flight = null;
    if (step.inspector === 'carry') {
      if (tStep >= 0.8 && tStep < PSO_LAND_T) { hidden = 'T1'; flight = (tStep - 0.8) / (PSO_LAND_T - 0.8); }
    }
    ctx.fillStyle = '#94a3b8';
    ctx.font = '700 12px "Fredoka", sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(`JADWAL gBest (P${gNow + 1}) — tampilan tumpukan VM`, 546, 68);

    const showDelta = step.delta && (step.gAfter === undefined ? (step.eoTo ? tStep >= PSO_LAND_T : true) : tStep >= step.gSwitchT) ? step.delta : null;
    drawVMServersAndStacks(ctx, {
      vmCentersX, baseY, vmWidth,
      stacks: gStacks,
      speeds: psoSpeeds,
      pxPerSec: 12.5,
      deltaText: showDelta,
      highlightTask: step.highlight || null,
      hiddenTask: hidden,
      timeSec: t
    });

    // --- Inspektur EO ---
    const gCx = cardCX[step.gIdx];
    if (step.inspector === 'arrive' || step.inspector === 'scan') {
      let ix = gCx + Math.sin(t * 2.4) * 12;
      let iy = 116 + Math.cos(t * 3) * 5;
      if (step.inspector === 'arrive') {
        const k = Math.min(1, tStep / 1.2);
        iy = -10 + (116 + 10) * (1 - Math.pow(1 - k, 3));
      }
      drawBirdCharacter(ctx, ix, iy, '#ef4444', 'Inspektur EO', t, true);
    } else if (step.inspector === 'carry') {
      const taskX = (j) => vmCentersX[j];
      const topY = 190;
      let ix, iy;
      if (tStep < 0.8) {
        const k = tStep / 0.8;
        const e = 1 - Math.pow(1 - k, 3);
        ix = gCx + (taskX(0) - gCx) * e;
        iy = 116 + (topY - 116) * e;
      } else if (tStep < PSO_LAND_T) {
        const k = flight;
        ix = taskX(0) + (taskX(2) - taskX(0)) * k;
        iy = topY - Math.sin(k * Math.PI) * 55;
        const bx = ix, by = iy + 24;
        drawRoundedRect(ctx, bx - 44, by - 4, 88, 28, 7);
        ctx.fillStyle = TASK_COLORS.T1;
        ctx.fill();
        ctx.strokeStyle = '#facc15';
        ctx.lineWidth = 2.5;
        ctx.stroke();
        ctx.fillStyle = '#ffffff';
        ctx.font = '700 12px "Fredoka", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('T1 ➔ VM-3', bx, by + 10);
      } else {
        ix = taskX(2);
        iy = topY + Math.sin(t * 2.5) * 5;
      }
      drawBirdCharacter(ctx, ix, iy, '#ef4444', 'Inspektur EO', t, true);
    }

    drawWrappedBanner(ctx, VW, VH, step.narrator);
    ctx.restore();
  }

  document.getElementById('pso-prev').addEventListener('click', () => {
    psoStepIdx = (psoStepIdx - 1 + psoSteps.length) % psoSteps.length;
    updatePsoUI();
  });
  document.getElementById('pso-next').addEventListener('click', () => {
    psoStepIdx = (psoStepIdx + 1) % psoSteps.length;
    updatePsoUI();
  });
  document.getElementById('pso-reset').addEventListener('click', () => {
    psoStepIdx = 0;
    if (psoAutoTimer) { clearInterval(psoAutoTimer); psoAutoTimer = null; }
    document.getElementById('pso-auto').textContent = '▶️ Auto Play';
    updatePsoUI();
  });
  document.getElementById('pso-auto').addEventListener('click', (e) => {
    if (psoAutoTimer) {
      clearInterval(psoAutoTimer);
      psoAutoTimer = null;
      e.target.textContent = '▶️ Auto Play';
    } else {
      e.target.textContent = '⏸️ Jeda';
      psoAutoTimer = setInterval(() => {
        psoStepIdx = (psoStepIdx + 1) % psoSteps.length;
        updatePsoUI();
      }, 4800);
    }
  });
  updatePsoUI();

  /* =========================================================================
     8. SIMULATION 2: HYBRID GA-SA (WITH 3 NEIGHBORHOOD OPERATORS)
     ========================================================================= */
  const gasaSpeeds = [2.0, 1.0, 0.5];
  let currentSaOp = 'swap';

  const gasaSteps = [
    {
      title: 'Langkah 1: Sliding Window & Seleksi Kupu-Kupu Induk GA',
      desc: 'Jendela antrean Variable-Length Sliding Window menampung 6 tugas sekaligus (melebihi 3 VM sehingga jalur Hybrid GA-SA aktif). Induk A (Merah-Oranye) dan Induk B (Cyan-Hijau) dipilih untuk bersiap melakukan persilangan.',
      narrator: '🦋 Fase 1 GA: Induk A (Oranye) & Induk B (Cyan) bersiap bertemu di tengah untuk Ordered Crossover!',
      stacks: [
        [{ id: 'T1', w: 4 }, { id: 'T4', w: 4 }],
        [{ id: 'T2', w: 6 }, { id: 'T5', w: 6 }],
        [{ id: 'T3', w: 4 }, { id: 'T6', w: 4 }]
      ],
      delta: null,
      phase: 'ga-approach',
      temp: 950
    },
    {
      title: 'Langkah 2: Ordered Crossover & Penurunan Blok ke Tungku SA',
      desc: 'Kedua kupu-kupu bertemu di tengah layar, bertukar corak sayap (Ordered Crossover), dan menurunkan potongan kromosom terbaik ke dalam Tungku Pandai Besi Simulated Annealing (SA) bersuhu 820°C.',
      narrator: '🧬 Kupu-kupu bertukar sayap (Crossover) & menurunkan blok jadwal ke Tungku Pandai Besi SA (820°C)!',
      stacks: [
        [{ id: 'T1', w: 4 }, { id: 'T3', w: 4 }, { id: 'T4', w: 4 }],
        [{ id: 'T2', w: 6 }, { id: 'T5', w: 6 }],
        [{ id: 'T6', w: 4 }]
      ],
      delta: '-4.0s! (12.0s)',
      phase: 'ga-crossover',
      temp: 820
    },
    {
      title: 'Langkah 3: Fase 2 SA — Tembakan Bola Api Operator Tetangga',
      desc: 'Tungku Pandai Besi SA menembakkan bola api ketetanggaan ke tumpukan VM! Saat suhu masih panas, kriteria Metropolis exp(−Δf / T) mengizinkan pertukaran berani untuk lolos dari local optima.',
      narrator: '🔥 Bola api SA menyambar 2 balok tugas di VM agar melayang bertukar posisi! Suhu mulai turun...',
      stacks: [
        [{ id: 'T1', w: 4 }, { id: 'T3', w: 4 }, { id: 'T4', w: 4 }],
        [{ id: 'T2', w: 6 }, { id: 'T5', w: 6 }],
        [{ id: 'T6', w: 4 }]
      ],
      delta: null,
      phase: 'sa-fireball',
      temp: 480
    },
    {
      title: 'Langkah 4: Cooling Schedule Selesai — Kristal Jadwal Optimal (9.0s)',
      desc: 'Suhu tungku mendingin hingga titik kristal biru (120°C). Hasil tempaan operator tetangga memindahkan tugas T5 (6u) ke VM-1 cepat sehingga beban ketiga VM menjadi [9.0s, 6.0s, 8.0s] — Makespan turun menjadi 9.0 detik!',
      narrator: '❄️ Pendinginan selesai (120°C)! Beban merata sempurna & Target Makespan turun menjadi 9.0s!',
      stacks: [
        [{ id: 'T1', w: 4 }, { id: 'T3', w: 4 }, { id: 'T4', w: 4 }, { id: 'T5', w: 6 }],
        [{ id: 'T2', w: 6 }],
        [{ id: 'T6', w: 4 }]
      ],
      delta: '-3.0s! (9.0s)',
      phase: 'sa-cooled',
      temp: 120
    }
  ];

  let gasaStepIdx = 0;
  let gasaAutoTimer = null;

 function pauseGasaAutoPlay() {
    if (gasaAutoTimer) {
      clearInterval(gasaAutoTimer);
      gasaAutoTimer = null;
      const autoBtn = document.getElementById('gasa-auto');
      if (autoBtn) autoBtn.textContent = '▶️ Auto Play';
    }
  }

  function setSaOperator(op) {
    currentSaOp = op;
    document.querySelectorAll('[data-sa-op]').forEach(btn => {
      btn.classList.toggle('active-op', btn.getAttribute('data-sa-op') === op);
    });
    document.querySelectorAll('[data-theater-sa]').forEach(btn => {
      btn.classList.toggle('active-op', btn.getAttribute('data-theater-sa') === op);
    });
  }

  document.querySelectorAll('[data-sa-op]').forEach(btn => {
    btn.addEventListener('click', () => {
      pauseGasaAutoPlay();
      setSaOperator(btn.getAttribute('data-sa-op'));
      gasaStepIdx = 2;
      updateGasaUI();
    });
  });

  document.querySelectorAll('[data-theater-sa]').forEach(btn => {
    btn.addEventListener('click', () => {
      pauseGasaAutoPlay();
      setSaOperator(btn.getAttribute('data-theater-sa'));
      gasaStepIdx = 2;
      updateGasaUI();
      syncTheaterNarrator();
    });
  });

  const saOpDetails = {
    swap: {
      label: 'Swap (Tukar Posisi 2 Tugas)',
      trialMakespan: '10.0s',
      narrator: '🔥 SWAP: T5 & T3 bertukar tempat ➔ Beban VM [7.0s, 10.0s, 8.0s] (Makespan uji: 10.0s)!',
      desc: 'Operator SWAP menukar T5 (VM-2) dan T3 (VM-1) secara langsung. Beban VM-2 turun dari 12.0s ke 10.0s sehingga Makespan sementara menjadi 10.0s.'
    },
    insertion: {
      label: 'Insertion (Cabut & Sisipkan Tugas)',
      trialMakespan: '9.0s',
      narrator: '🔥 INSERTION: T5 disisipkan ke VM-1 ➔ Beban VM [9.0s, 6.0s, 8.0s] (Makespan uji: 9.0s)!',
      desc: 'Operator INSERTION mencabut T5 (6u) dari VM-2 dan menyisipkannya ke VM-1 (2.0x), membuat beban VM-1 menjadi 9.0s dan VM-2 turun ke 6.0s.'
    },
    inversion: {
      label: 'Inversion (Balik Urutan Blok Tugas)',
      trialMakespan: '12.5s (Metropolis)',
      narrator: '🔥 INVERSION: Blok tugas dibalik (Makespan uji: 12.5s) — Diterima exp(-Δf/T) saat suhu panas!',
      desc: 'Operator INVERSION membalik urutan blok tugas sehingga Makespan sementara menjadi 12.5s lalu diterima kriteria Metropolis exp(-Δf/T) saat suhu masih panas.'
    }
  };

  function updateGasaUI() {
    const step = gasaSteps[gasaStepIdx];
    const opInfo = saOpDetails[currentSaOp];

    document.getElementById('gasa-detail-title').textContent =
      gasaStepIdx === 2
        ? `${step.title} • ${opInfo.label} • Makespan Uji: ${opInfo.trialMakespan}`
        : `${step.title} • Operator SA: ${opInfo.label}`;

    document.getElementById('gasa-detail-desc').textContent =
      gasaStepIdx === 2 ? opInfo.desc : step.desc;
  }

  function renderGasaCanvas(ctx, W, H, ts) {
    const t = ts * 0.001;
    const step = gasaSteps[gasaStepIdx];
    drawStageBackground(ctx, W, H, `SIMULASI HYBRID GA-SA — Langkah ${gasaStepIdx + 1}/${gasaSteps.length} (Operator: ${currentSaOp.toUpperCase()})`);

    const gaCenterX = W * 0.22;
    const furnaceX = W * 0.44;
    const furnaceY = H * 0.48;
    const vmCentersX = [W * 0.64, W * 0.77, W * 0.90];
    const baseY = H - 132;
    const vmWidth = Math.min(108, W * 0.115);

    ctx.save();
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 3;
    ctx.setLineDash([10, 7]);
    ctx.lineDashOffset = -t * 36;
    ctx.beginPath();
    ctx.moveTo(gaCenterX + 40, furnaceY);
    ctx.lineTo(furnaceX - 55, furnaceY);
    ctx.moveTo(furnaceX + 55, furnaceY);
    ctx.lineTo(vmCentersX[0] - vmWidth / 2 - 12, furnaceY);
    ctx.stroke();
    ctx.restore();

    if (step.phase === 'ga-approach') {
      const b1x = gaCenterX - 48 + Math.sin(t * 2.5) * 14;
      const b2x = gaCenterX + 48 - Math.sin(t * 2.5) * 14;
      drawButterflyCharacter(ctx, b1x, furnaceY - 25, '#f97316', '#facc15', 'Induk A', t, false);
      drawButterflyCharacter(ctx, b2x, furnaceY + 25, '#06b6d4', '#34d399', 'Induk B', t + 0.6, true);
    } else if (step.phase === 'ga-crossover') {
      const b1x = gaCenterX - 18 + Math.sin(t * 3) * 6;
      const b2x = gaCenterX + 18 - Math.sin(t * 3) * 6;
      drawButterflyCharacter(ctx, b1x, furnaceY - 12, '#f97316', '#34d399', 'Crossover A', t, false);
      drawButterflyCharacter(ctx, b2x, furnaceY + 12, '#06b6d4', '#facc15', 'Crossover B', t + 0.5, true);

      const dropX = gaCenterX + ((furnaceX - gaCenterX) * ((t * 0.8) % 1));
      drawRoundedRect(ctx, dropX - 24, furnaceY - 12, 48, 22, 6);
      ctx.fillStyle = '#f59e0b';
      ctx.fill();
      ctx.fillStyle = '#0f172a';
      ctx.font = '700 11px "Fredoka", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('Gen Anak', dropX, furnaceY - 1);
    } else {
      drawButterflyCharacter(ctx, gaCenterX - 35, furnaceY - 35, '#f97316', '#34d399', 'Elit GA', t, false);
      drawButterflyCharacter(ctx, gaCenterX + 25, furnaceY + 35, '#06b6d4', '#facc15', 'Anak GA', t + 0.8, true);
    }

    const isHot = step.temp > 300;
    drawRoundedRect(ctx, furnaceX - 52, furnaceY - 46, 104, 92, 16);
    ctx.fillStyle = isHot ? '#7c2d12' : '#1e3a8a';
    ctx.fill();
    ctx.strokeStyle = isHot ? '#f97316' : '#38bdf8';
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.fillStyle = isHot ? '#fb923c' : '#7dd3fc';
    ctx.beginPath();
    ctx.arc(furnaceX, furnaceY + 6, 22 + Math.sin(t * 6) * 3, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#ffffff';
    ctx.font = '700 12px "Fredoka", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('TUNGKU SA', furnaceX, furnaceY - 28);
    ctx.fillText(`${step.temp}°C`, furnaceX, furnaceY + 6);

    const thermoX = furnaceX - 70;
    const thermoY = furnaceY - 46;
    const thermoH = 92;
    drawRoundedRect(ctx, thermoX, thermoY, 12, thermoH, 6);
    ctx.fillStyle = '#1e293b';
    ctx.fill();
    const fillH = (step.temp / 1000) * thermoH;
    drawRoundedRect(ctx, thermoX, thermoY + (thermoH - fillH), 12, fillH, 6);
    ctx.fillStyle = step.temp > 600 ? '#ef4444' : step.temp > 300 ? '#f59e0b' : '#38bdf8';
    ctx.fill();

    const saTrialMakespanMap = {
      swap: 10.0,
      insertion: 9.0,
      inversion: 12.5
    };

    drawVMServersAndStacks(ctx, {
      vmCentersX,
      baseY,
      vmWidth,
      stacks: step.stacks,
      speeds: gasaSpeeds,
      pxPerSec: 15,
      makespanSec: step.phase === 'sa-fireball' ? saTrialMakespanMap[currentSaOp] : null,
      deltaText: step.delta,
      highlightTask: step.phase === 'sa-cooled' ? 'T5' : null,
      timeSec: t
    });

    if (step.phase === 'sa-fireball') {
      const prog = (t * 0.9) % 1;
      const fireX = furnaceX + 52 + (vmCentersX[1] - furnaceX - 52) * prog;
      const fireY = furnaceY + Math.sin(prog * Math.PI) * -35;

      ctx.fillStyle = '#f97316';
      ctx.beginPath();
      ctx.arc(fireX, fireY, 12, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fef08a';
      ctx.beginPath();
      ctx.arc(fireX, fireY, 6, 0, Math.PI * 2);
      ctx.fill();

      const midX = (vmCentersX[0] + vmCentersX[1]) / 2;
      const animY = 122;

      function drawOperatorBlock(bx, by, bgColor, textLabel) {
        drawRoundedRect(ctx, bx - 38, by - 14, 76, 28, 7);
        ctx.fillStyle = bgColor;
        ctx.fill();
        ctx.strokeStyle = '#facc15';
        ctx.lineWidth = 2.2;
        ctx.stroke();

        ctx.fillStyle = '#ffffff';
        ctx.font = '700 12px "Fredoka", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(textLabel, bx, by);
      }

      if (currentSaOp === 'swap') {
        const angle = t * 3.0;
        const bAx = midX + Math.cos(angle) * 52;
        const bAy = animY + Math.sin(angle) * 14;
        const bBx = midX + Math.cos(angle + Math.PI) * 52;
        const bBy = animY + Math.sin(angle + Math.PI) * 14;

        drawOperatorBlock(bAx, bAy, TASK_COLORS.T5, 'T5 ⇄');
        drawOperatorBlock(bBx, bBy, TASK_COLORS.T3, '⇄ T3');
      } else if (currentSaOp === 'insertion') {
        const slide = Math.sin(t * 2.8);
        const bTargetX = midX + 55;
        const bInsertX = midX - 55 + (slide * 0.5 + 0.5) * 78;
        const bInsertY = animY - Math.abs(slide) * 14;

        drawOperatorBlock(bTargetX, animY, TASK_COLORS.T3, 'Antrean VM-1');
        drawOperatorBlock(bInsertX, bInsertY, TASK_COLORS.T5, 'T5 ➔ Masuk');
      } else {
        const rot = t * 2.4;
        const blocks = [
          { id: 'T2', color: TASK_COLORS.T2, offset: -64 },
          { id: 'T3', color: TASK_COLORS.T3, offset: 0 },
          { id: 'T5', color: TASK_COLORS.T5, offset: 64 }
        ];
        blocks.forEach((blk, i) => {
          const factor = Math.cos(rot + i * 0.7);
          const bx = midX + blk.offset * factor;
          const by = animY + Math.sin(rot + i * 0.7) * 16;
          drawOperatorBlock(bx, by, blk.color, `${blk.id} ↻`);
        });
      }
    }

    const activeNarrator = step.phase === 'sa-fireball'
      ? saOpDetails[currentSaOp].narrator
      : step.narrator;
    drawLiveNarratorBanner(ctx, W, H, activeNarrator);
  }
  document.getElementById('gasa-prev').addEventListener('click', () => {
    gasaStepIdx = (gasaStepIdx - 1 + gasaSteps.length) % gasaSteps.length;
    updateGasaUI();
  });
  document.getElementById('gasa-next').addEventListener('click', () => {
    gasaStepIdx = (gasaStepIdx + 1) % gasaSteps.length;
    updateGasaUI();
  });
  document.getElementById('gasa-reset').addEventListener('click', () => {
    gasaStepIdx = 0;
    if (gasaAutoTimer) { clearInterval(gasaAutoTimer); gasaAutoTimer = null; }
    document.getElementById('gasa-auto').textContent = '▶️ Auto Play';
    updateGasaUI();
  });
  document.getElementById('gasa-auto').addEventListener('click', (e) => {
    if (gasaAutoTimer) {
      clearInterval(gasaAutoTimer);
      gasaAutoTimer = null;
      e.target.textContent = '▶️ Auto Play';
    } else {
      e.target.textContent = '⏸️ Jeda';
      gasaAutoTimer = setInterval(() => {
        gasaStepIdx = (gasaStepIdx + 1) % gasaSteps.length;
        updateGasaUI();
      }, 2800);
    }
  });
  updateGasaUI();

  const toStep4Btn = document.getElementById('gasa-to-step4');
  if (toStep4Btn) {
    toStep4Btn.addEventListener('click', () => {
      pauseGasaAutoPlay();
      gasaStepIdx = 3;
      updateGasaUI();
      if (typeof syncTheaterNarrator === 'function') {
        syncTheaterNarrator();
      }
    });
  }

  /* =========================================================================
     9. SIMULATION 3: BAB 4 SIDE-BY-SIDE ARENA (8 TASKS FLASH SALE)
     ========================================================================= */
  const arenaSpeeds = [2.0, 1.0, 0.5];
  const arenaSteps = [
    {
      title: 'Ronde 1: Kondisi Awal Flash Sale (8 Tugas Heterogen)',
      desc: 'Kedua algoritma menerima 8 tugas Flash Sale (total beban 35 satuan) pada 3 VM. Distribusi awal menghasilkan Makespan tinggi 18.0 detik di kedua sisi.',
      narrator: '⚔️ Ronde 1: 8 Tugas Flash Sale masuk bersamaan! Keduanya memulai di Makespan 18.0s.',
      psoStacks: [
        [{ id: 'T1', w: 4 }, { id: 'T2', w: 6 }],
        [{ id: 'T3', w: 8 }, { id: 'T4', w: 4 }, { id: 'T5', w: 6 }],
        [{ id: 'T6', w: 4 }, { id: 'T7', w: 2 }, { id: 'T8', w: 1 }]
      ],
      gasaStacks: [
        [{ id: 'T1', w: 4 }, { id: 'T2', w: 6 }],
        [{ id: 'T3', w: 8 }, { id: 'T4', w: 4 }, { id: 'T5', w: 6 }],
        [{ id: 'T6', w: 4 }, { id: 'T7', w: 2 }, { id: 'T8', w: 1 }]
      ],
      psoMakespan: 18.0,
      gasaMakespan: 18.0,
      finished: false
    },
    {
      title: 'Ronde 2: Eksplorasi Global (PSO Swarm vs GA Crossover)',
      desc: 'Kawanan burung PSO menarik T3 ke VM-1 (Makespan turun ke 13.0s). Di sisi kanan, kupu-kupu GA melakukan Ordered Crossover dan menurunkan beban ke 12.0s.',
      narrator: '🚀 Ronde 2: PSO-EO memotong beban menjadi 13.0s, sementara GA-SA melesat ke 12.0s!',
      psoStacks: [
        [{ id: 'T1', w: 4 }, { id: 'T2', w: 6 }, { id: 'T3', w: 8 }],
        [{ id: 'T4', w: 4 }, { id: 'T5', w: 6 }],
        [{ id: 'T6', w: 4 }, { id: 'T7', w: 2 }, { id: 'T8', w: 1 }]
      ],
      gasaStacks: [
        [{ id: 'T1', w: 4 }, { id: 'T2', w: 6 }, { id: 'T3', w: 8 }, { id: 'T8', w: 1 }],
        [{ id: 'T4', w: 4 }, { id: 'T5', w: 6 }],
        [{ id: 'T6', w: 4 }, { id: 'T7', w: 2 }]
      ],
      psoMakespan: 13.0,
      gasaMakespan: 12.0,
      finished: false
    },
    {
      title: 'Ronde 3: Perbaikan Lokal (Inspektur EO vs Tungku SA)',
      desc: 'Inspektur EO menyambar tugas dari VM terpadat dan memindahkannya ke VM-1, sedangkan Tungku SA menembakkan bola api Swap & Insertion untuk meratakan puncak VM-3.',
      narrator: '🔥 Ronde 3: Inspektur EO & Tungku SA menyempurnakan susunan balok hingga detik terakhir!',
      psoStacks: [
        [{ id: 'T1', w: 4 }, { id: 'T2', w: 6 }, { id: 'T3', w: 8 }],
        [{ id: 'T4', w: 4 }, { id: 'T5', w: 6 }],
        [{ id: 'T6', w: 4 }, { id: 'T7', w: 2 }, { id: 'T8', w: 1 }]
      ],
      gasaStacks: [
        [{ id: 'T1', w: 4 }, { id: 'T2', w: 6 }, { id: 'T3', w: 8 }, { id: 'T8', w: 1 }],
        [{ id: 'T4', w: 4 }, { id: 'T5', w: 6 }],
        [{ id: 'T6', w: 4 }, { id: 'T7', w: 2 }]
      ],
      psoMakespan: 13.0,
      gasaMakespan: 12.0,
      finished: false
    },
    {
      title: 'Ronde 4: Hasil Akhir — GA-SA Unggul Tipis (10.0s vs 11.0s)',
      desc: 'GA-SA berhasil mencapai kesetimbangan sempurna [10.0s, 10.0s, 10.0s] (Degree of Imbalance = 0), sementara PSO-EO berhenti di [11.0s, 9.0s, 8.0s]. Selisih 1 detik karena EO tidak memiliki operator Inversion.',
      narrator: '🏆 Ronde 4: GA-SA menang tipis! 10.0s vs 11.0s. Cek panel "Pemenang" di bawah untuk analisis lengkap.',
      psoStacks: [
        [{ id: 'T2', w: 6 }, { id: 'T3', w: 8 }],
        [{ id: 'T1', w: 4 }, { id: 'T4', w: 4 }, { id: 'T8', w: 1 }],
        [{ id: 'T5', w: 6 }, { id: 'T6', w: 4 }, { id: 'T7', w: 2 }]
      ],
      gasaStacks: [
        [{ id: 'T1', w: 4 }, { id: 'T2', w: 6 }, { id: 'T3', w: 8 }, { id: 'T8', w: 1 }],
        [{ id: 'T4', w: 4 }, { id: 'T5', w: 6 }],
        [{ id: 'T6', w: 4 }, { id: 'T7', w: 2 }, { id: 'T8', w: 0 }]
      ],
      psoMakespan: 11.0,
      gasaMakespan: 10.0,
      finished: true
    }
  ];

  let arenaStepIdx = 0;
  let arenaAutoTimer = null;

  function updateArenaUI() {
    const step = arenaSteps[arenaStepIdx];
    document.getElementById('arena-step-badge').textContent = `Ronde ${arenaStepIdx + 1} / ${arenaSteps.length}`;
    document.getElementById('arena-detail-title').textContent = step.title;
    document.getElementById('arena-detail-desc').textContent = step.desc;
    const winnerBox = document.getElementById('arena-winner-box');
    if (step.finished) {
      winnerBox.style.display = 'block';
    } else {
      winnerBox.style.display = 'none';
    }
  }

  function renderArenaCanvas(ctx, W, H, ts) {
    const t = ts * 0.001;
    const step = arenaSteps[arenaStepIdx];
    drawStageBackground(ctx, W, H, `ARENA ADU HASIL — Ronde ${arenaStepIdx + 1}/${arenaSteps.length}: PSO-EO vs GA-SA`);

    const halfW = W / 2;
    const leftCx = halfW * 0.5;
    const rightCx = halfW + halfW * 0.5;

    ctx.save();
    ctx.strokeStyle = '#facc15';
    ctx.lineWidth = 3;
    ctx.setLineDash([8, 8]);
    ctx.beginPath();
    ctx.moveTo(halfW, 70);
    ctx.lineTo(halfW, H - 80);
    ctx.stroke();
    ctx.restore();

    ctx.fillStyle = '#38bdf8';
    ctx.font = '700 15px "Fredoka", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('🐦 HYBRID PSO-EO', halfW * 0.5, 82);
    ctx.fillStyle = '#34d399';
    ctx.fillText('🦋 HYBRID GA-SA', halfW + halfW * 0.5, 82);

    ctx.fillStyle = '#0f172a';
    ctx.font = '700 14px "Fredoka", sans-serif';
    ctx.fillText(`Makespan: ${step.psoMakespan.toFixed(1)}s`, halfW * 0.5, 102);
    ctx.fillText(`Makespan: ${step.gasaMakespan.toFixed(1)}s`, halfW + halfW * 0.5, 102);

    const baseY = H - 130;
    const vmWidth = Math.min(140, halfW * 0.24);

    const leftVMx = [halfW * 0.16, halfW * 0.50, halfW * 0.84];
    drawVMServersAndStacks(ctx, {
      vmCentersX: leftVMx,
      baseY,
      vmWidth,
      stacks: step.psoStacks,
      speeds: arenaSpeeds,
      pxPerSec: 11,
      timeSec: t
    });

    const rightVMx = [halfW + halfW * 0.16, halfW + halfW * 0.50, halfW + halfW * 0.84];
    drawVMServersAndStacks(ctx, {
      vmCentersX: rightVMx,
      baseY,
      vmWidth,
      stacks: step.gasaStacks,
      speeds: arenaSpeeds,
      pxPerSec: 11,
      timeSec: t
    });

    drawLiveNarratorBanner(ctx, W, H, step.narrator);
  }

  document.getElementById('arena-prev').addEventListener('click', () => {
    arenaStepIdx = (arenaStepIdx - 1 + arenaSteps.length) % arenaSteps.length;
    updateArenaUI();
  });
  document.getElementById('arena-next').addEventListener('click', () => {
    arenaStepIdx = (arenaStepIdx + 1) % arenaSteps.length;
    updateArenaUI();
  });
  document.getElementById('arena-reset').addEventListener('click', () => {
    arenaStepIdx = 0;
    if (arenaAutoTimer) { clearInterval(arenaAutoTimer); arenaAutoTimer = null; }
    document.getElementById('arena-auto').textContent = '▶️ Auto Play';
    updateArenaUI();
  });
  document.getElementById('arena-auto').addEventListener('click', (e) => {
    if (arenaAutoTimer) {
      clearInterval(arenaAutoTimer);
      arenaAutoTimer = null;
      e.target.textContent = '▶️ Auto Play';
    } else {
      e.target.textContent = '⏸️ Jeda';
      arenaAutoTimer = setInterval(() => {
        arenaStepIdx = (arenaStepIdx + 1) % arenaSteps.length;
        updateArenaUI();
      }, 3200);
    }
  });
  updateArenaUI();

  /* =========================================================================
     10. UNIFIED RENDER LOOP FOR ALL CANVASES
     ========================================================================= */
  const canvasPso = document.getElementById('canvas-pso');
  const canvasGasa = document.getElementById('canvas-gasa');
  const canvasArena = document.getElementById('canvas-arena');
  const ctxPso = canvasPso.getContext('2d');
  const ctxGasa = canvasGasa.getContext('2d');
  const ctxArena = canvasArena.getContext('2d');

  function renderMainLoop(ts) {
    renderPsoCanvas(ctxPso, canvasPso.width, canvasPso.height, ts);
    renderGasaCanvas(ctxGasa, canvasGasa.width, canvasGasa.height, ts);
    renderArenaCanvas(ctxArena, canvasArena.width, canvasArena.height, ts);
    requestAnimationFrame(renderMainLoop);
  }
  requestAnimationFrame(renderMainLoop);

  /* =========================================================================
     11. THEATER MODAL CONTROLLER
     ========================================================================= */
  const theaterModal = document.getElementById('theater-modal');
  const theaterCanvas = document.getElementById('theater-canvas');
  const theaterCtx = theaterCanvas.getContext('2d');
  const theaterNarrator = document.getElementById('theater-narrator');
  const theaterExtraOps = document.getElementById('theater-extra-ops');
  let theaterMode = null;
  let theaterOpen = false;

  document.querySelectorAll('[data-open-theater]').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const mode = btn.getAttribute('data-open-theater');
      openTheater(mode);
    });
  });

  function openTheater(mode) {
    theaterMode = mode;
    theaterOpen = true;
    theaterModal.classList.add('open');
    theaterExtraOps.style.display = mode === 'gasa' ? 'flex' : 'none';
    document.getElementById('theater-modal-title').textContent =
      mode === 'pso' ? '🎬 Mode Teater: Hybrid PSO-EO' :
      mode === 'gasa' ? '🎬 Mode Teater: Hybrid GA-SA' :
      '🎬 Mode Teater: Arena Adu Hasil';
  }

  function closeTheater() {
    theaterOpen = false;
    theaterModal.classList.remove('open');
  }

  function syncTheaterNarrator() {
    if (theaterMode === 'pso') {
      theaterNarrator.textContent = psoSteps[psoStepIdx].narrator;
    } else if (theaterMode === 'gasa') {
      theaterNarrator.textContent = gasaStepIdx === 2
        ? saOpDetails[currentSaOp].narrator
        : gasaSteps[gasaStepIdx].narrator;
    } else if (theaterMode === 'arena') {
      theaterNarrator.textContent = arenaSteps[arenaStepIdx].narrator;
    }
  }

  document.querySelectorAll('[data-open-theater]').forEach(el => {
    el.addEventListener('click', (e) => {
      e.stopPropagation();
      openTheater(el.getAttribute('data-open-theater'));
    });
  });

  document.getElementById('theater-close').addEventListener('click', closeTheater);
  theaterModal.addEventListener('click', (e) => {
    if (e.target === theaterModal) closeTheater();
  });

  document.getElementById('theater-prev').addEventListener('click', () => {
    if (theaterMode === 'pso') { psoStepIdx = (psoStepIdx - 1 + psoSteps.length) % psoSteps.length; updatePsoUI(); }
    else if (theaterMode === 'gasa') { gasaStepIdx = (gasaStepIdx - 1 + gasaSteps.length) % gasaSteps.length; updateGasaUI(); }
    else if (theaterMode === 'arena') { arenaStepIdx = (arenaStepIdx - 1 + arenaSteps.length) % arenaSteps.length; updateArenaUI(); }
  });
  document.getElementById('theater-next').addEventListener('click', () => {
    if (theaterMode === 'pso') { psoStepIdx = (psoStepIdx + 1) % psoSteps.length; updatePsoUI(); }
    else if (theaterMode === 'gasa') { gasaStepIdx = (gasaStepIdx + 1) % gasaSteps.length; updateGasaUI(); }
    else if (theaterMode === 'arena') { arenaStepIdx = (arenaStepIdx + 1) % arenaSteps.length; updateArenaUI(); }
  });
  document.getElementById('theater-reset').addEventListener('click', () => {
    if (theaterMode === 'pso') { psoStepIdx = 0; updatePsoUI(); }
    else if (theaterMode === 'gasa') { gasaStepIdx = 0; updateGasaUI(); }
    else if (theaterMode === 'arena') { arenaStepIdx = 0; updateArenaUI(); }
  });

  const theaterAutoBtn = document.getElementById('theater-auto');
  if (theaterAutoBtn) {
    theaterAutoBtn.addEventListener('click', () => {
      const mainBtn = document.getElementById(`${theaterMode}-auto`);
      if (mainBtn) mainBtn.click();
    });
  }

  function renderTheaterLoop(ts) {
    if (theaterOpen) {
      const mode = theaterMode;
      const mainAuto = document.getElementById(`${mode}-auto`);
      if (mainAuto && theaterAutoBtn) theaterAutoBtn.textContent = mainAuto.textContent;
      const W = theaterCanvas.width;
      const H = theaterCanvas.height;
      if (mode === 'pso') {
        renderPsoCanvas(theaterCtx, W, H, ts);
        theaterNarrator.textContent = psoSteps[psoStepIdx].narrator;
      } else if (mode === 'gasa') {
        renderGasaCanvas(theaterCtx, W, H, ts);
        theaterNarrator.textContent = gasaSteps[gasaStepIdx].narrator;
      } else if (mode === 'arena') {
        renderArenaCanvas(theaterCtx, W, H, ts);
        theaterNarrator.textContent = arenaSteps[arenaStepIdx].narrator;
      }
    }
    requestAnimationFrame(renderTheaterLoop);
  }
  requestAnimationFrame(renderTheaterLoop);

  document.querySelectorAll('[data-theater-sa]').forEach(btn => {
    btn.addEventListener('click', () => {
      setSaOperator(btn.getAttribute('data-theater-sa'));
    });
  });
})();