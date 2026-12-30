/* Karakter, ikon, dan benda kecil: semua digambar kotak demi kotak. */
(function () {
  const U = NTB.util, INK = '#2a1420';
  /* Urutan pilihan disimpan sebagai angka di profil pemain, jadi tambahkan yang baru di akhir daftar. */
  const P = NTB.pilihan = {
    jenis: ['Manusia', 'Kucing Oren', 'Kucing Tuxedo', 'Komodo', 'Ayam Jago', 'Garuda Mini'],
    kulit: ['#ffe0c2', '#f6c79b', '#e0a470', '#c07f4f', '#8f5734', '#5f3a26'],
    wrambut: ['#2b2230', '#5b3524', '#a5622f', '#e8b04a', '#d9483b', '#e67fa8', '#3f7fbf', '#58a86a', '#d9d5dd'],
    baju: ['#d8342b', '#f4b62c', '#3f9c6d', '#2f7fb8', '#e67fa8', '#f3ead8', '#3a3448', '#e87b2f', '#7a4a2c'],
    gaya: ['Botak', 'Pendek', 'Jabrik', 'Bob', 'Kuncir dua', 'Panjang', 'Kribo', 'Hijab'],
    topi: ['Tanpa topi', 'Peci', 'Topi pesta', 'Caping', 'Kupluk', 'Bando kucing', 'Mahkota', 'Panci', 'Blangkon', 'Udeng Bali'],
    motif: ['Kaus polos', 'Kaus garis', 'Batik', 'Kemeja', 'Baju koko', 'Kebaya'],
    bawahan: ['Celana', 'Sarung', 'Kain batik'],
    muka: ['Senyum', 'Ketawa', 'Kaget', 'Ngantuk', 'Melet', 'Kacamata'],
    kostum: ['Tanpa kostum', 'Tukang Bakso', 'Tukang Sate', 'Anak SMA', 'Guru', 'Driver Ojol', 'Hansip', 'Tahu Bulat', 'Penari Bali', 'Kusir Delman', 'Raja Nusantara']
  };
  const gelap = (h, k = 0.72) => 'rgb(' + U.hex(h).map(v => Math.round(v * k)).join(',') + ')';

  function rapikan(l) {   // data dari jaringan tidak pernah dipercaya mentah-mentah
    const o = {}; l = l || {};
    for (const k in P) o[k] = Math.abs(Math.floor(Number(l[k]) || 0)) % P[k].length;
    return o;
  }
  function acak() { const o = {}; for (const k in P) o[k] = Math.floor(Math.random() * P[k].length); if (Math.random() < 0.4) o.topi = 0; if (Math.random() < 0.45) o.jenis = 0; if (Math.random() < 0.5) o.kostum = 0; return o; }

  const W = 26, H = 36, cache = new Map();
  const BULU = [null, '#f39a42', '#35303f', '#83a45c', '#c2512f', '#a96a30'], PERUT = [null, '#fff3df', '#fffaf2', '#e2d998', '#f6c95a', '#f6e6bf'];
  /* celana, sepatu, warna lengan tiap kostum */
  const SERAGAM = [null, ['#3d4a6b', '#e8b04a', '#8fc9e0'], ['#2b2632', '#7a4a2c', '#d8342b'], ['#8b93a3', '#2b2632', '#ffffff'], ['#9c8048', '#3a2a22', '#c9ab70'], ['#2f3340', '#f3ead8', '#2fab52'], ['#56703f', '#241f2a', '#6d8a4f'],
    ['#3d4a6b', '#d8342b', '#f7c53c'], ['#e0a83c', '#f6c79b', '#2f9c6d'], ['#4a3428', '#7a4a2c', '#8a6440'], ['#3a2a4a', '#f4b62c', '#2b2632']];

  const BERTOPI = [2, 5, 6, 7, 8, 9, 10];   // kostum yang membawa topinya sendiri
  /* pose: 0 diam, 1 & 2 langkah kaki. pegang: 0 kosong, 1 petasan, 2 tangan terangkat kosong (roket baru lepas), 5 tangan terangkat membawa jajanan, 3 dua tangan ke atas, 4 tangan kanan ke mulut */
  function karakter(look, pose = 0, pegang = 0) {
    const key = Object.values(look).join() + '|' + pose + pegang;
    let c = cache.get(key); if (c) return c;
    c = U.canvas(W, H); const g = c.getContext('2d', { willReadFrequently: true });
    const R = (x, y, w, h, col) => { g.fillStyle = col; g.fillRect(x + 1, y + 1, w, h); };
    const J = look.jenis || 0, X = look.kostum || 0, SR = SERAGAM[X], kulit = J ? BULU[J] : P.kulit[look.kulit], ks = gelap(kulit, 0.85), perut = PERUT[J];
    const rb = P.wrambut[look.wrambut], rs = gelap(rb), bj = X ? SR[2] : P.baju[look.baju], bs = gelap(bj), G = J ? -1 : look.gaya;

    // ---------- bagian belakang: ekor, sayap, rambut ----------
    if (J === 1 || J === 2) { R(4, 24, 5, 2, kulit); R(2, 19, 2, 6, kulit); R(3, 23, 2, 2, kulit); R(2, 17, 2, 2, J === 1 ? '#fff3df' : kulit); if (J === 1) { R(2, 21, 2, 1, '#c86a22'); R(5, 24, 1, 2, '#c86a22'); } }
    if (J === 3) { R(2, 23, 7, 3, kulit); R(0, 21, 3, 3, kulit); R(0, 19, 1, 2, kulit); R(3, 22, 1, 1, '#5b7a3e'); R(5, 22, 1, 1, '#5b7a3e'); R(1, 20, 1, 1, '#5b7a3e'); }
    if (J === 4) { R(4, 16, 3, 8, '#2f9c7a'); R(2, 13, 3, 9, '#1f6f5c'); R(0, 14, 2, 6, '#2f9c7a'); R(1, 12, 3, 2, '#f4b62c'); R(0, 19, 1, 3, '#f4b62c'); }
    if (J === 5) [0, 1].forEach(s => [[0, 13, 7, '#f4b62c'], [2, 15, 8, '#d18f24'], [4, 17, 8, '#f4b62c']].forEach(([a, y, h, k]) => R(s ? 22 - a : a, y, 2, h, k)));
    if (G === 4) { R(3, 12, 3, 5, rb); R(18, 12, 3, 5, rb); R(3, 16, 2, 2, rs); R(19, 16, 2, 2, rs); R(5, 12, 1, 2, '#f4b62c'); R(18, 12, 1, 2, '#f4b62c'); }
    if (G === 5) R(5, 11, 14, 13, rs);
    if (G === 6) { R(5, 6, 14, 12, rb); R(4, 8, 16, 8, rb); }
    if (G === 7) R(5, 10, 14, 13, rs);

    if (X === 10) { R(5, 20, 14, 7, '#b3271f'); R(4, 23, 16, 5, '#b3271f'); R(4, 27, 16, 1, '#f4b62c'); }
    if (X === 8) { R(4, 20, 3, 8, '#f4b62c'); R(17, 20, 3, 8, '#f4b62c'); R(4, 22, 3, 1, '#d8342b'); R(17, 24, 3, 1, '#d8342b'); }

    // ---------- kaki dan bawahan ----------
    const kiri = pose === 1 ? 2 : 3, kanan = pose === 2 ? 2 : 3, kk = X ? SR[0] : '#3d4a6b', cakar = J === 4 || J === 5 ? '#f4b62c' : J ? perut : null, sp = X ? SR[1] : cakar || '#f3ead8';
    R(9, 25, 2, kiri, kk); R(9, 25 + kiri - 1, 3, 1, sp); R(13, 25, 2, kanan, kk); R(13, 25 + kanan - 1, 3, 1, sp);
    if (!X && look.bawahan) { const s = look.bawahan === 1; R(7, 25, 10, 2, s ? '#3f6f8f' : '#6b3f26'); if (s) { R(7, 26, 10, 1, '#d8e2e6'); [8, 11, 14].forEach(x => R(x, 25, 1, 2, '#c23b34')); } else [7, 10, 13, 16].forEach((x, i) => { R(x, 25 + i % 2, 1, 1, '#f0c878'); R(x + 1, 26 - i % 2, 1, 1, '#d59a4a'); }); }

    // ---------- badan ----------
    const M = X ? -1 : look.motif, KR = '#fff1d0';
    R(8, 20, 8, 5, bj); if (X || !look.bawahan) R(8, 25, 8, 1, X ? kk : bs);
    const lengan = (x, y, w, h) => { R(x, y, w, h, bj); if (M === 1) for (let q = y + 1; q < y + h; q += 2) R(x, q, w, 1, KR); if (M === 2) { R(x, y + 1, 1, 1, KR); R(x + w - 1, y + h - 1, 1, 1, bs); } if (X === 2) for (let q = y + 1; q < y + h; q += 2) R(x, q, w, 1, '#ffffff'); if (X === 5) R(x, y + 2, w, 1, '#eef6ee'); if (M === 5) R(x, y + h - 1, w, 1, KR); };
    if (M === 1) { R(8, 21, 8, 1, KR); R(8, 23, 8, 1, KR); }
    if (M === 2) { [[8, 20], [11, 20], [14, 20], [9, 22], [12, 22], [15, 22], [8, 24], [11, 24], [14, 24]].forEach(p => { R(p[0], p[1], 1, 1, KR); }); [[9, 21], [12, 21], [15, 21], [8, 23], [10, 23], [13, 23]].forEach(p => R(p[0], p[1], 1, 1, bs)); R(11, 20, 2, 1, kulit); }
    if (M === 3) { R(12, 20, 1, 6, bs); R(12, 21, 1, 1, KR); R(12, 23, 1, 1, KR); R(10, 20, 2, 1, KR); R(13, 20, 2, 1, KR); R(9, 22, 2, 1, bs); }
    if (M === 4) { const e = look.baju === 5 ? '#c98f2c' : '#f7dc8a'; R(10, 20, 4, 1, e); R(12, 21, 1, 4, e); R(10, 21, 1, 1, e); R(14, 21, 1, 1, e); R(11, 22, 1, 1, e); R(13, 22, 1, 1, e); R(10, 23, 1, 1, e); R(14, 23, 1, 1, e); }
    if (M === 5) { R(11, 20, 2, 2, kulit); R(10, 20, 1, 3, KR); R(13, 20, 1, 3, KR); R(11, 22, 2, 1, KR); R(12, 23, 1, 2, KR); R(9, 23, 1, 1, KR); R(14, 23, 1, 1, KR); R(7, 24, 10, 1, bj); R(11, 22, 1, 1, '#f4b62c'); }
    if (X === 1) { R(9, 21, 6, 5, '#d8342b'); R(10, 20, 1, 1, '#d8342b'); R(13, 20, 1, 1, '#d8342b'); R(11, 23, 3, 2, '#a8231f'); R(11, 23, 3, 1, '#f4b62c'); }
    if (X === 2) { R(8, 21, 8, 1, '#ffffff'); R(8, 23, 8, 1, '#ffffff'); R(8, 20, 2, 5, '#2b2632'); R(14, 20, 2, 5, '#2b2632'); }
    if (X === 3) { R(10, 20, 4, 1, '#d9dee6'); R(12, 20, 1, 5, '#6f7788'); R(11, 23, 2, 1, '#6f7788'); R(14, 22, 2, 1, '#d9dee6'); R(14, 21, 1, 1, '#a5622f'); R(8, 24, 8, 1, '#2b2632'); R(12, 24, 1, 1, '#f4b62c'); }
    if (X === 4) { R(12, 20, 1, 5, '#a98c52'); R(10, 20, 1, 1, '#e3ca93'); R(14, 20, 1, 1, '#e3ca93'); R(9, 22, 2, 1, '#a98c52'); R(13, 22, 3, 1, '#2b2632'); R(14, 21, 1, 1, '#f4b62c'); R(8, 24, 8, 1, '#3a2a22'); }
    if (X === 5) { R(8, 20, 8, 1, '#1c1f28'); R(8, 22, 8, 1, '#eef6ee'); R(12, 21, 1, 4, '#1c7a38'); R(9, 23, 2, 1, '#1c7a38'); }
    if (X === 6) { R(12, 20, 1, 4, '#4b6337'); R(9, 21, 2, 1, '#4b6337'); R(14, 21, 1, 1, '#f4b62c'); R(10, 20, 1, 1, '#f4b62c'); R(8, 24, 8, 1, '#241f2a'); R(11, 24, 2, 1, '#e8d9a0'); }

    if (X === 7) { R(10, 20, 4, 1, '#d8342b'); R(9, 22, 6, 4, '#ffffff'); R(10, 23, 4, 2, '#e8a840'); R(10, 23, 2, 1, '#ffd98a'); }
    if (X === 8) { R(10, 20, 4, 1, kulit); R(8, 21, 8, 1, '#f4b62c'); R(8, 23, 8, 1, '#f4b62c'); R(11, 21, 2, 4, '#f4b62c'); R(12, 22, 1, 1, '#d8342b'); R(7, 25, 10, 2, '#d8342b'); [7, 10, 13, 16].forEach(x => R(x, 25, 1, 2, '#f4b62c')); }
    if (X === 9) { [8, 10, 12, 14].forEach(x => R(x, 20, 1, 5, '#5f4128')); R(12, 20, 1, 5, '#2b2632'); R(8, 24, 8, 1, '#c98f2c'); }
    if (X === 10) { R(12, 20, 1, 5, '#f4b62c'); R(10, 20, 4, 1, '#f4b62c'); R(9, 22, 1, 1, '#f4b62c'); R(15, 22, 1, 1, '#f4b62c'); R(8, 24, 8, 1, '#f4b62c'); R(14, 23, 3, 1, '#c98f2c'); R(7, 20, 1, 1, '#f4b62c'); R(16, 20, 1, 1, '#f4b62c'); }

    // ---------- tangan ----------
    if (pegang === 3) { lengan(5, 12, 2, 9); lengan(17, 12, 2, 9); R(5, 10, 2, 2, kulit); R(17, 10, 2, 2, kulit); }
    else {
      if ([1, 2, 4, 6, 7, 8, 9].includes(X)) { lengan(5, 20, 3, 2); R(5, 22, 2, 1, kulit); } else { lengan(6, 20, 2, 4); R(6, 24, 2, 1, kulit); }
      if (pegang === 1 || pegang === 2 || pegang === 5) { lengan(16, 20, 3, 2); R(19, 19, 2, 2, kulit); } else if (pegang === 4) { lengan(16, 20, 2, 2); R(17, 18, 2, 2, kulit); } else { lengan(16, 20, 2, 4); R(16, 24, 2, 1, kulit); }
    }

    // ---------- kepala ----------
    const E = J === 2 ? '#fffaf2' : INK, gm = E, muka = look.muka;
    if (J === 1 || J === 2) { [5, 16].forEach((x, i) => { R(x, 8, 3, 4, kulit); R(i ? 17 : 5, 6, 2, 2, kulit); R(x + 1, 9, 1, 2, '#f0a0a8'); }); }
    R(7, 10, 10, 10, kulit); R(6, 11, 12, 8, kulit); R(8, 19, 8, 1, J ? perut : ks);
    if (J === 1) { R(9, 10, 1, 2, '#c86a22'); R(11, 10, 2, 3, '#c86a22'); R(14, 10, 1, 2, '#c86a22'); R(6, 14, 1, 1, '#c86a22'); R(17, 14, 1, 1, '#c86a22'); }
    if (J === 1 || J === 2) { R(9, 17, 7, 3, perut); if (J === 2) R(11, 10, 2, 4, perut); R(12, 16, 1, 1, '#f0808c'); R(4, 16, 2, 1, '#fffaf2'); R(18, 16, 2, 1, '#fffaf2'); R(4, 18, 2, 1, '#fffaf2'); R(18, 18, 2, 1, '#fffaf2'); }
    if (J === 3) { R(13, 15, 8, 4, kulit); R(13, 18, 7, 2, perut); R(19, 15, 1, 1, INK); R(8, 10, 1, 1, '#5b7a3e'); R(10, 11, 1, 1, '#5b7a3e'); R(13, 11, 1, 1, '#5b7a3e'); R(7, 13, 1, 1, '#5b7a3e'); R(8, 17, 1, 1, '#5b7a3e'); [8, 11, 14].forEach(x => R(x, 9, 2, 1, '#5b7a3e')); }
    if (J === 4) { R(7, 18, 10, 2, '#f4b62c'); R(8, 17, 1, 1, '#f4b62c'); R(11, 17, 1, 1, '#f4b62c'); R(14, 18, 2, 3, '#e0332c'); R(17, 15, 3, 2, '#f9c846'); R(17, 17, 2, 1, '#d18f24'); R(8, 7, 2, 4, '#e0332c'); R(11, 6, 2, 5, '#e0332c'); R(14, 7, 2, 4, '#e0332c'); R(8, 9, 8, 2, '#e0332c'); }
    if (J === 5) { R(6, 11, 5, 8, '#8a5424'); R(7, 9, 9, 2, '#f4b62c'); R(4, 9, 4, 2, '#f4b62c'); R(3, 7, 3, 2, '#f4b62c'); R(5, 12, 2, 1, '#f4b62c'); R(8, 18, 8, 2, perut); R(16, 15, 4, 2, '#f9c846'); R(18, 17, 2, 2, '#d18f24'); R(16, 14, 2, 1, '#f9c846'); }
    if (!J) { R(7, 17, 2, 1, '#ec8a7c'); R(16, 17, 2, 1, '#ec8a7c'); }
    // ekspresi
    const mata = x => { if (J === 2) { R(x, 14, 2, 3, '#f7d85a'); R(x + 1, 14, 1, 2, INK); } else { R(x, 14, 2, 3, INK); R(x, 14, 1, 1, '#fff'); } }, mk = (x, y, w, h, k) => { if (J < 3) R(x, y + (J ? 1 : 0), w, h, k); };
    if (muka === 0) { mata(9); mata(14); mk(11, 17, 1, 1, INK); mk(12, 18, 1, 1, INK); mk(13, 17, 1, 1, INK); }
    if (muka === 1) { [9, 14].forEach(x => { R(x - 1, 15, 1, 1, gm); R(x, 14, 1, 1, gm); R(x + 1, 15, 1, 1, gm); }); if (J < 3) { mk(11, 16 + (J ? 1 : 0), 3, 1, INK); mk(11, 17, 3, J ? 1 : 2, '#c5332f'); } else if (J > 3) R(17, 17, 2, 2, '#c5332f'); }
    if (muka === 2) { mata(9); mata(14); R(9, 12, 2, 1, gm); R(14, 12, 2, 1, gm); mk(12, 17, 1, 2, INK); }
    if (muka === 3) { R(8, 15, 3, 1, gm); R(14, 15, 3, 1, gm); mk(12, 18, 1, 1, INK); }
    if (muka === 4) { mata(9); R(14, 15, 3, 1, gm); mk(11, 17, 3, 1, INK); mk(12, 18, 2, 1, '#f0708a'); }
    if (muka === 5) { R(8, 14, 4, 2, INK); R(13, 14, 4, 2, INK); R(6, 14, 12, 1, INK); R(9, 14, 1, 1, '#9fd4e8'); R(14, 14, 1, 1, '#9fd4e8'); mk(12, 18, 2, 1, INK); }
    if (J === 3 && (muka === 4 || muka === 0)) { R(21, 18, 2, 1, '#e0332c'); R(23, 17, 1, 1, '#e0332c'); R(23, 19, 1, 1, '#e0332c'); }
    if (X === 4 && muka !== 5) { const k = J === 1 || J === 4 ? '#5a3420' : '#e0a83c'; [8, 13].forEach(x => { R(x, 13, 4, 1, k); R(x, 17, 4, 1, k); R(x, 13, 1, 5, k); R(x + 3, 13, 1, 5, k); }); R(12, 14, 1, 1, k); }

    // ---------- rambut depan ----------
    if (G === 0) R(8, 11, 2, 1, '#fff');
    if (G > 0 && G !== 7) {
      R(7, 8, 10, 2, rb); R(6, 9, 12, 3, rb); R(6, 12, 1, 3, rb); R(17, 12, 1, 3, rb); R(9, 9, 4, 1, 'rgba(255,255,255,.22)');
      if (G === 1) { R(7, 12, 4, 1, rb); R(13, 12, 2, 1, rb); }
      if (G === 2) { [6, 9, 12, 15].forEach((x, i) => { R(x, 7, 2, 2, rb); R(x + (i < 2 ? 0 : 1), 5, 1, 2, rb); }); R(8, 12, 1, 1, rb); R(12, 12, 1, 1, rb); }
      if (G === 3) { R(5, 10, 2, 9, rb); R(17, 10, 2, 9, rb); R(7, 12, 10, 1, rs); }
      if (G === 4) { R(7, 12, 3, 1, rb); R(14, 12, 3, 1, rb); }
      if (G === 5) { R(5, 10, 2, 13, rb); R(17, 10, 2, 13, rb); R(7, 12, 6, 1, rb); }
      if (G === 6) { R(6, 6, 12, 5, rb); [[8, 7], [13, 6], [16, 9], [10, 10]].forEach(p => R(p[0], p[1], 1, 1, rs)); }
    }
    if (G === 7) { R(7, 8, 10, 2, rb); R(6, 9, 12, 3, rb); R(5, 11, 2, 9, rb); R(17, 11, 2, 9, rb); R(6, 19, 12, 3, rb); R(9, 21, 6, 1, rs); R(7, 12, 10, 1, rs); }

    // ---------- penutup kepala (kostum tertentu punya topi sendiri) ----------
    const T = BERTOPI.includes(X) ? -X : look.topi;
    if (T === 1) { R(7, 5, 10, 6, '#2c2a3a'); R(7, 5, 10, 1, '#4a475c'); R(6, 10, 12, 1, '#1b1924'); }
    if (T === 2) { for (let i = 0; i < 9; i++) R(12 - Math.floor(i / 2), 1 + i, 1 + Math.floor(i / 2) * 2, 1, i % 4 < 2 ? '#d8342b' : '#f4b62c'); R(11, 0, 3, 2, '#fff1d0'); }
    if (T === 3) { for (let i = 0; i < 6; i++) R(11 - i * 2, 4 + i, 2 + i * 4, 1, i % 2 ? '#d3a55a' : '#e8c47c'); R(1, 9, 22, 1, '#a87a3a'); }
    if (T === 4) { R(7, 5, 10, 5, '#2f7fb8'); R(6, 7, 12, 3, '#2f7fb8'); R(5, 9, 14, 2, '#fff1d0'); R(10, 3, 4, 2, '#fff1d0'); }
    if (T === 5) { [[6, 1], [15, -1]].forEach(([x, s]) => { R(x, 6, 3, 3, '#3a3448'); R(s > 0 ? x : x + 2, 4, 1, 2, '#3a3448'); R(x + 1, 7, 1, 2, '#f0a0b0'); }); R(6, 9, 12, 1, '#3a3448'); }
    if (T === 6) { R(7, 7, 10, 3, '#f4b62c'); [7, 11, 12, 16].forEach(x => R(x, 5, 1, 2, '#f4b62c')); R(9, 8, 1, 1, '#d8342b'); R(14, 8, 1, 1, '#3f9c6d'); R(7, 9, 10, 1, '#c98518'); }
    if (T === 7) { R(6, 5, 12, 6, '#8d97a6'); R(6, 5, 12, 1, '#c3cbd6'); R(5, 10, 14, 1, '#667080'); R(19, 8, 4, 1, '#3a3448'); R(8, 7, 1, 2, '#c3cbd6'); }
    if (T === 8) { R(8, 5, 8, 2, '#7a4a2c'); R(6, 7, 12, 4, '#7a4a2c'); R(3, 9, 3, 3, '#5a3420'); R(6, 10, 12, 1, '#4a2a1a'); [[7, 8], [10, 7], [13, 8], [16, 7], [9, 9], [12, 9], [15, 9], [10, 5], [13, 5]].forEach(p => R(p[0], p[1], 1, 1, '#f0c878')); R(12, 10, 6, 1, '#d59a4a'); }
    if (T === 9) { R(6, 8, 12, 3, '#fffaf2'); R(6, 10, 12, 1, '#f4b62c'); R(7, 7, 4, 1, '#fffaf2'); R(11, 5, 3, 4, '#fffaf2'); R(12, 3, 2, 3, '#fffaf2'); R(14, 6, 2, 2, '#fffaf2'); R(12, 8, 1, 2, '#f4b62c'); R(8, 9, 1, 1, '#d18f24'); R(15, 9, 1, 1, '#d18f24'); }
    if (T === -2) { R(6, 8, 12, 3, '#8a2420'); R(7, 7, 10, 1, '#8a2420'); [[7, 9], [10, 8], [13, 9], [16, 8]].forEach(p => R(p[0], p[1], 1, 1, '#f4b62c')); R(4, 9, 2, 2, '#8a2420'); R(3, 7, 1, 2, '#8a2420'); R(3, 11, 1, 2, '#8a2420'); }
    if (T === -5) { R(8, 4, 8, 2, '#37bd5c'); R(6, 5, 12, 6, '#2fab52'); R(5, 8, 14, 4, '#2fab52'); R(5, 12, 1, 5, '#2fab52'); R(18, 12, 1, 5, '#2fab52'); R(11, 4, 2, 7, '#ffffff'); R(8, 5, 2, 1, '#8fe3a5'); R(6, 11, 13, 1, '#1c1f28'); R(7, 19, 10, 1, '#1c1f28'); }
    if (T === -6) { R(6, 5, 12, 4, '#56703f'); R(5, 5, 14, 2, '#6d8a4f'); R(6, 9, 12, 1, '#241f2a'); R(8, 10, 11, 1, '#241f2a'); R(11, 6, 2, 2, '#f4b62c'); }

    if (T === -7) { R(7, 5, 10, 5, '#d8342b'); R(6, 7, 12, 3, '#d8342b'); R(12, 9, 9, 1, '#8f1c22'); R(9, 6, 5, 3, '#ffffff'); R(10, 7, 3, 1, '#e8a840'); }
    if (T === -8) { R(6, 9, 12, 2, '#f4b62c'); R(7, 6, 10, 3, '#f4b62c'); R(9, 3, 6, 3, '#f4b62c'); R(11, 1, 2, 2, '#f4b62c'); R(4, 8, 3, 3, '#d8342b'); R(17, 8, 3, 3, '#d8342b'); R(8, 7, 2, 1, '#d8342b'); R(14, 7, 2, 1, '#d8342b'); R(11, 4, 2, 2, '#ffffff'); R(5, 12, 1, 4, '#fffaf2'); R(18, 12, 1, 4, '#fffaf2'); }
    if (T === -9) { R(8, 5, 8, 2, '#3a4a6b'); R(6, 7, 12, 4, '#3a4a6b'); R(3, 9, 3, 3, '#2b3550'); R(6, 10, 12, 1, '#f0c878'); [[8, 8], [11, 7], [14, 8], [16, 9]].forEach(p => R(p[0], p[1], 1, 1, '#f0c878')); }
    if (T === -10) { R(6, 8, 12, 3, '#f4b62c'); R(6, 10, 12, 1, '#c98518'); [[6, 5, 3], [9, 4, 4], [11, 2, 6], [14, 4, 4], [16, 5, 3]].forEach(([x, y, h]) => R(x, y, 2, h, '#f4b62c')); R(11, 6, 2, 2, '#d8342b'); R(8, 8, 1, 1, '#3f9c6d'); R(15, 8, 1, 1, '#3f9c6d'); R(11, 2, 1, 1, '#fff8d8'); }

    // ---------- perlengkapan di tangan kiri dan leher ----------
    if (X === 1) { R(7, 20, 10, 1, '#ffffff'); R(7, 21, 2, 3, '#ffffff'); R(7, 23, 2, 1, '#8fc9e0'); R(15, 21, 2, 2, '#ffffff'); R(15, 22, 2, 1, '#8fc9e0'); }
    if (pegang !== 3) {
      if (X === 1) { R(1, 21, 2, 1, '#a8704a'); R(4, 21, 2, 1, '#a8704a'); R(3, 20, 1, 1, '#7bbf5a'); R(0, 22, 7, 1, '#ffffff'); R(1, 23, 5, 1, '#f3ead8'); R(1, 24, 5, 1, '#d8342b'); R(2, 25, 3, 1, '#f3ead8'); }
      if (X === 2) { R(0, 16, 6, 5, '#e2b866'); R(0, 18, 6, 1, '#b98a45'); R(2, 16, 1, 5, '#b98a45'); R(4, 16, 1, 5, '#cf9f52'); R(0, 16, 6, 1, '#d8342b'); R(4, 21, 2, 3, '#7a4a2c'); }
      if (X === 4) { R(1, 20, 5, 6, '#2f7fb8'); R(1, 20, 1, 6, '#1f5a86'); R(3, 22, 2, 1, '#fff1d0'); R(2, 25, 4, 1, '#fff8e8'); }
      if (X === 7) { R(3, 20, 3, 3, '#8d97a6'); R(1, 18, 2, 7, '#d8342b'); R(0, 17, 1, 9, '#ffffff'); }
      if (X === 8) { for (let i = 0; i < 6; i++) R(0, 16 + i, 6 - (i >> 1), 1, i % 2 ? '#f4b62c' : '#d8342b'); R(4, 21, 1, 2, '#7a4a2c'); }
      if (X === 9) { R(4, 12, 1, 11, '#7a4a2c'); R(3, 9, 1, 3, '#7a4a2c'); R(1, 8, 2, 1, '#e8d9a0'); R(0, 9, 1, 4, '#e8d9a0'); }
      if (X === 6) { R(4, 15, 2, 9, '#4a3428'); R(4, 15, 1, 6, '#7a5640'); R(4, 21, 2, 1, '#f4b62c'); }
    }
    if (pegang === 1) petasan(g, 20, 11);
    garisTepi(g, W, H);
    if (cache.size > 900) cache.clear();
    cache.set(key, c); return c;
  }
  function petasan(g, x, y, emas) {
    const R = (a, b, w, h, c) => { g.fillStyle = c; g.fillRect(x + a, y + b, w, h); };
    R(0, 2, 3, 7, emas ? '#f4b62c' : '#d8342b'); R(0, 4, 3, 1, emas ? '#fff1d0' : '#f4b62c'); R(0, 7, 3, 1, emas ? '#fff1d0' : '#f4b62c');
    R(1, 0, 1, 2, '#cbbfa6');
  }
  function garisTepi(g, w, h) {
    const im = g.getImageData(0, 0, w, h), d = im.data, a = new Uint8Array(w * h), [r, gg, b] = U.hex(INK);
    for (let i = 0; i < a.length; i++) a[i] = d[i * 4 + 3] > 0;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const i = y * w + x; if (a[i]) continue;
      if ((x && a[i - 1]) || (x < w - 1 && a[i + 1]) || (y && a[i - w]) || (y < h - 1 && a[i + w])) { d[i * 4] = r; d[i * 4 + 1] = gg; d[i * 4 + 2] = b; d[i * 4 + 3] = 255; }
    }
    g.putImageData(im, 0, 0);
  }

  /* Ikon 9x9 untuk emote. Huruf = warna. */
  const PAL = { r: '#d8342b', p: '#ff8f8f', k: INK, y: '#f4b62c', w: '#ffffff', b: '#2f7fb8', c: '#8fc9e0', g: '#3f9c6d', o: '#e87b2f' };
  const IKON = {
    cinta: ['.........', '.rr...rr.', 'rpprrrrrr', 'rprrrrrrr', 'rrrrrrrrr', '.rrrrrrr.', '..rrrrr..', '...rrr...', '....r....'],
    ketawa: ['..yyyyy..', '.yyyyyyy.', 'yykyyykyy', 'ykykykyky', 'yyyyyyyyy', 'yykkkkkyy', 'yykrrrkyy', '.yykkkyy.', '..yyyyy..'],
    kaget: ['...rrr...', '...rrr...', '...rrr...', '...rrr...', '....r....', '....r....', '.........', '...rrr...', '...rrr...'],
    ngantuk: ['.....bbbb', '.......b.', '......b..', '.....bbbb', 'bbbb.....', '..b......', '.b.......', 'bbbb.....', '.........'],
    pesta: ['.r..b..g.', '...y..r..', '.kk..y..b', '.kyk...g.', '.kyyk.r..', 'kyyyyk...', 'kyyykk...', 'kkkk.....', 'k........'],
    enak: ['..yyyyy..', '.yyyyyyy.', 'yykyyykyy', 'ykykykyky', 'yyyyyyyyy', 'yrkkkkkry', 'yyykppkyy', '.yyyppyy.', '..yyyyy..'],
    suara: ['....k....', '...kk..k.', 'kkkkk...k', 'kkkkk.k.k', 'kkkkk.k.k', 'kkkkk.k.k', 'kkkkk...k', '...kk..k.', '....k....'],
    musik: ['...kkkkkk', '...kkkkkk', '...k....k', '...k....k', '...k....k', '.kkk..kkk', 'kkkk.kkkk', 'kkkk.kkkk', '.kk...kk.']
  };
  const ikonCache = {};
  function ikon(nama) {
    if (ikonCache[nama]) return ikonCache[nama];
    const c = U.canvas(9, 9), g = c.getContext('2d');
    (IKON[nama] || IKON.cinta).forEach((b, y) => [...b].forEach((k, x) => { if (PAL[k]) { g.fillStyle = PAL[k]; g.fillRect(x, y, 1, 1); } }));
    return (ikonCache[nama] = c);
  }
  const bintang = k => { const c = U.canvas(11, 11), g = c.getContext('2d', { willReadFrequently: true }); ['....#....', '....#....', '...###...', '#########', '.#######.', '..#####..', '..#####..', '.###.###.', '.#.....#.'].forEach((b, y) => [...b].forEach((q, x) => { if (q === '#') { g.fillStyle = y < 4 && x < 5 ? '#fff8d8' : k; g.fillRect(x + 1, y + 1, 1, 1); } })); garisTepi(g, 11, 11); return c; };
  NTB.sprites = { bintang, BERTOPI, W, H, karakter, rapikan, acak, petasan, garisTepi, ikon, emote: Object.keys(IKON).filter(k => !['suara', 'enak'].includes(k)), INK };
})();
