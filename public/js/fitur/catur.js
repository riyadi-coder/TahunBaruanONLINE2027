/* Papan catur Pos Ronda: dua pemain lewat server, atau latihan melawan bot di browser sendiri. */
(function () {
  const U = NTB.util, E = NTB.E, A = NTB.audio, S = NTB.sprites, C = globalThis.NTBCatur, X = 280, HADIAH = 6, TINGKAT = [null, 'Mudah', 'Sedang', 'Susah'], HADIAH_BOT = [0, 2, 4, 6];
  const BENTUK = {
    p: ['...........', '...........', '....###....', '...#####...', '...#####...', '....###....', '...#####...', '....###....', '...#####...', '..#######..', '..#######..'],
    r: ['..#.###.#..', '..#######..', '..#######..', '...#####...', '...#####...', '...#####...', '...#####...', '...#####...', '..#######..', '.#########.', '.#########.'],
    n: ['....##.#...', '...######..', '..########.', '.####o####.', '.########..', '..##.#####.', '.....#####.', '....#####..', '...######..', '..########.', '..########.'],
    b: ['.....#.....', '....###....', '...##.##...', '...#.###...', '...#####...', '....###....', '...#####...', '....###....', '...#####...', '..#######..', '.#########.'],
    q: ['.#...#...#.', '.#..###..#.', '.##.###.##.', '.#########.', '..#######..', '..#######..', '...#####...', '...#####...', '..#######..', '.#########.', '.#########.'],
    k: ['.....#.....', '....###....', '.....#.....', '.###.#.###.', '###########', '###########', '.#########.', '..#######..', '..#######..', '.#########.', '.#########.']
  };
  const NAMA = { p: 'pion', r: 'benteng', n: 'kuda', b: 'gajah', q: 'menteri', k: 'raja' }, art = {};
  const bidak = c => { const k = 'b' + c; if (!art[k]) art[k] = NTB.gambar(15, 15, g => { const w = c < 'a'; BENTUK[c.toLowerCase()].forEach((r, y) => [...r].forEach((q, x) => { if (q === '.') return; const kiri = x < 1 || r[x - 1] === '.', kanan = x > 9 || r[x + 1] === '.'; g.fillStyle = q === 'o' ? (w ? '#2a1420' : '#ffe08a') : w ? (kanan ? '#d9bd8c' : '#fffaf0') : (kiri ? '#8a6a86' : '#43293f'); g.fillRect(x + 2, y + 2, 1, 1); })); S.garisTepi(g, 15, 15); }); const c2 = U.canvas(15, 15); c2.getContext('2d').drawImage(art[k], 0, 0); return c2; };
  let ctx = null, panel = null, K = null, bot = null, pilih = -1, promosi = null, jamBot = 0;
  /* papan yang sedang ditampilkan: latihan bot, atau meja bersama */
  const papan = () => bot || K, sisi = () => { const P = papan(); return P ? P.D.findIndex(q => q && q.uid === ctx.aku.id) : -1; }, kirim = m => ctx.kirim({ f: 'catur', ...m });
  const namaOrang = q => q ? NTB.saring(U.bersihTeks(q.nama, 14)) + (q.uid === ctx.aku.id ? ' (kamu)' : '') : 'Kursi kosong';
  const nilaiHilang = b => { const isi = { p: 8, n: 2, b: 2, r: 2, q: 1 }, o = ['', '']; for (const t of 'qrbnp') { const h = c => Math.max(0, isi[t] - [...b].filter(x => x === c).length); o[0] += t.repeat(h(t)); o[1] += t.toUpperCase().repeat(h(t.toUpperCase())); } return o; };
  const SEBAB = { mat: 'Skakmat', menyerah: 'Lawan menyerah', pergi: 'Lawan pergi', waktu: 'Lawan terlalu lama', pat: 'Buntu, tidak ada langkah sah', seri: 'Seri' };
  function status(P) {
    const i = sisi(); if (P.st === 'tunggu') return bot ? '' : P.D[0] || P.D[1] ? 'Menunggu satu pemain lagi...' : 'Pilih kursi untuk mulai.';
    if (P.st === 'selesai') { const h = P.hs; if (h.menang < 0) return (SEBAB[h.sebab] || 'Seri') + '. Hasilnya seri.'; const w = h.menang ? 'Hitam' : 'Putih', q = h.sebab === 'mat' ? 'Skakmat! ' : ''; return i < 0 ? `${q}${w} menang.` : h.menang === i ? `${q || SEBAB[h.sebab] + '. '}Kamu menang!` : `${q}${h.sebab === 'menyerah' ? 'Kamu menyerah. ' : ''}${w} menang.`; }
    const g = P.p.g === 'w' ? 0 : 1, sk = C.skak(P.p) ? 'Skak! ' : ''; return sk + (i === g ? 'Giliranmu.' : i >= 0 ? (bot ? 'Bot sedang berpikir...' : 'Giliran lawan.') : `Giliran ${g ? 'Hitam' : 'Putih'}.`);
  }
  function jalan(l) { pilih = -1; promosi = null; if (bot) langkahBot(l); else { K = { ...K, p: C.jalan(K.p, l), lama: [l[0], l[1]] }; kirim({ a: 'jalan', l }); bunyi(); } isi(); }
  function bunyi() { A.nada(260, 180, 0.06, 0.16, 'triangle'); if (papan() && C.skak(papan().p)) A.nada(880, 660, 0.18, 0.09, 'square', 0.07); }
  function ketuk(i) {
    const P = papan(), s = sisi(); if (!P || P.st !== 'main' || s < 0 || P.p.g !== (s ? 'b' : 'w')) return; const L = pilih >= 0 ? C.sah(P.p).filter(l => l[0] === pilih && l[1] === i) : [];
    if (L.length > 1) { promosi = L; isi(); return; } if (L.length) { jalan(L[0]); return; } promosi = null; pilih = pilih !== i && C.warna(P.p.b[i]) === P.p.g ? i : -1; if (pilih >= 0) A.klik(); isi();
  }
  /* ---------- lawan bot, seluruhnya di browser ---------- */
  function mulaiBot(tingkat, w) { clearTimeout(jamBot); const aku = { uid: ctx.aku.id, nama: ctx.aku.nama }, lawan = { uid: 'bot', nama: `Bot (${TINGKAT[tingkat]})` }; bot = { tingkat, D: w ? [lawan, aku] : [aku, lawan], p: C.baru(), lama: null, n: 0, st: 'main', hs: null, lagi: [], ulang: {}, t: 0 }; pilih = -1; isi(); if (w) giliranBot(); }
  function langkahBot(l) { bot.p = C.jalan(bot.p, l); bot.lama = [l[0], l[1]]; bot.n++; bunyi(); const k = C.kunci(bot.p); bot.ulang[k] = (bot.ulang[k] || 0) + 1; const h = C.hasil(bot.p, bot.ulang[k]); if (h) { bot.st = 'selesai'; bot.hs = { menang: h === 'mat' ? (bot.p.g === 'w' ? 1 : 0) : -1, sebab: h }; tamat(bot, HADIAH_BOT[bot.tingkat]); return; } if (bot.D[bot.p.g === 'w' ? 0 : 1].uid === 'bot') giliranBot(); }
  function giliranBot() { const B = bot; clearTimeout(jamBot); jamBot = setTimeout(() => { if (bot !== B || B.st !== 'main') return; const l = C.pikir(B.p, B.tingkat); if (l) langkahBot(l); isi(); }, 550); }
  function tamat(P, n) { const i = P.D.findIndex(q => q && q.uid === ctx.aku.id); if (i < 0) return; if (P.hs.menang !== i) { if (P.hs.menang >= 0) A.kena(); return; } A.menang(); if (P.n < 10) { NTB.ui.toast('Kamu menang! Hadiah hanya untuk partai yang minimal 5 langkah per orang.'); return; } NTB.ui.toast(`Kamu menang catur! +${n} petasan.`); NTB.skor.tambah(n); ctx.hadiah(n).catch(e => { console.warn(e); NTB.ui.toast('Hadiah catur belum tersimpan. Cek koneksi.'); }); }

  function gambarPapan(P) {
    const s = sisi(), balik = s === 1, L = pilih >= 0 ? C.sah(P.p).filter(l => l[0] === pilih).map(l => l[1]) : [], raja = P.st !== 'tunggu' && C.skak(P.p) ? P.p.b.indexOf(P.p.g === 'w' ? 'K' : 'k') : -1, main = P.st === 'main' && s >= 0 && P.p.g === (s ? 'b' : 'w');
    return E('div.papan-catur' + (main ? '.giliran' : ''), { role: 'grid', 'aria-label': 'Papan catur' }, Array.from({ length: 64 }, (_, q) => {
      const i = balik ? 63 - q : q, c = P.p.b[i], x = i & 7, y = i >> 3, k = ['petak', (x + y) % 2 ? 'gelap2' : 'terang2']; if (i === pilih) k.push('dipilih'); if (P.lama && P.lama.includes(i)) k.push('bekas'); if (L.includes(i)) k.push(c === '.' && i !== P.p.e ? 'bisa' : 'makan'); if (i === raja) k.push('skak');
      const b = E('button.' + k.join('.'), { type: 'button', 'data-k': 's' + i, 'aria-label': C.nama(i) + (c === '.' ? '' : ` ${NAMA[c.toLowerCase()]} ${c < 'a' ? 'putih' : 'hitam'}`) + (L.includes(i) ? ', bisa dituju' : '') }, c === '.' ? null : bidak(c)); b.onclick = () => ketuk(i); if (q % 8 === 0) b.append(E('i.baris2', null, String(8 - y))); if (q > 55) b.append(E('i.lajur', null, 'abcdefgh'[x])); return b;
    }));
  }
  function orang(P, w) {
    const q = P.D[w], g = P.st === 'main' && P.p.g === (w ? 'b' : 'w'), s = sisi(), hilang = nilaiHilang(P.p.b)[w];
    return E('div.lawan' + (g ? '.jalan' : ''), null, bidak(w ? 'k' : 'K'), E('div.tengah-baris', null, E('b', null, namaOrang(q)), E('span.kecil.hilang', null, (w ? 'Hitam' : 'Putih') + (hilang ? ' · memakan ' + hilang.length : ''))), !bot && !q && P.st !== 'main' ? E('button.btn.mini.merah', { 'data-k': 'd' + w, klik: () => kirim({ a: 'duduk', w }) }, s >= 0 ? 'Pindah' : 'Duduk') : null);
  }
  function isi() {
    if (!panel || !panel.terbuka()) return; const P = papan(); if (!P) return; const s = sisi(), atas = s === 1 ? 0 : 1, lama = P.st === 'main' && s >= 0 && !bot && P.p.g !== (s ? 'b' : 'w') && ctx.kini() - P.t > 120000;
    const aksi = [];
    if (promosi) aksi.push(E('div.promosi', null, E('span', null, 'Jadikan: '), promosi.map(l => { const b = E('button.btn', { 'aria-label': NAMA[l[2]], klik: () => jalan(l) }, bidak(P.p.g === 'w' ? l[2].toUpperCase() : l[2])); return b; })));
    if (P.st === 'main' && s >= 0) { if (lama) aksi.push(E('button.btn.kuning', { 'data-k': 'klaim', klik: () => kirim({ a: 'klaim' }) }, 'Klaim menang')); aksi.push(E('button.btn', { 'data-k': 'nyerah', klik: () => { if (bot) { clearTimeout(jamBot); bot.st = 'selesai'; bot.hs = { menang: 1 - s, sebab: 'menyerah' }; tamat(bot, 0); isi(); } else kirim({ a: 'menyerah' }); } }, 'Menyerah')); }
    if (P.st === 'selesai' && s >= 0) aksi.push(bot ? E('button.btn.merah', { 'data-k': 'lagi', klik: () => mulaiBot(bot.tingkat, s === 0 ? 1 : 0) }, 'Main lagi') : P.D[0] && P.D[1] ? E('button.btn.merah', { 'data-k': 'lagi', disabled: P.lagi.includes(ctx.aku.id), klik: () => kirim({ a: 'lagi' }) }, P.lagi.includes(ctx.aku.id) ? 'Menunggu lawan...' : P.lagi.length ? 'Terima rematch' : 'Rematch') : null);
    if (!bot && s >= 0 && P.st !== 'main') aksi.push(E('button.btn', { 'data-k': 'berdiri', klik: () => kirim({ a: 'bangkit' }) }, 'Berdiri')); if (bot) aksi.push(E('button.btn', { 'data-k': 'meja', klik: () => { clearTimeout(jamBot); bot = null; pilih = -1; promosi = null; isi(); } }, 'Meja bersama'));
    panel.isikan(E('div.catur', null, gambarPapan(P), E('div.sisi-catur', null, orang(P, atas), E('p.status-catur', { role: 'status' }, status(P)), orang(P, 1 - atas), E('div.baris-tombol', null, aksi), !bot && P.st !== 'main' ? E('div.latihan', null, E('span.kecil', null, 'Latihan lawan bot:'), E('div.baris-tombol', null, [1, 2, 3].map(n => E('button.btn.mini.kuning', { 'data-k': 't' + n, klik: () => mulaiBot(n, 0) }, TINGKAT[n])))) : null, E('p.kecil', null, bot ? `Menang: +${HADIAH_BOT[bot.tingkat]} petasan.` : `Pemenang lawan teman mendapat ${HADIAH} petasan.`))));
  }
  function buka() { panel = panel || NTB.panel('Catur Pos Ronda', { id: 'mCatur', lebar: 860, tutup: () => { pilih = -1; promosi = null; } }); ctx.lepas(); panel.isikan(); panel.el.hidden = false; isi(); }
  const dekat = () => Math.abs(ctx.aku.x - X) < 40;
  NTB.catur = NTB.fitur.pasang({
    peta: 'ronda', buka, mulai(c) { ctx = c; K = bot = null; }, berhenti() { clearTimeout(jamBot); if (panel) panel.tutup(); K = bot = ctx = null; }, pindah() { clearTimeout(jamBot); bot = null; pilih = -1; if (panel) panel.tutup(); },
    pesan(m) {
      if (m.f === 'awal') { K = m.catur; isi(); return; } if (m.f !== 'catur') return; const dulu = K; K = m.c; const i = K.D.findIndex(q => q && q.uid === ctx.aku.id);
      if (i >= 0 && K.st === 'main' && (!dulu || dulu.st !== 'main')) { bot = null; clearTimeout(jamBot); NTB.ui.toast(`Catur dimulai. Kamu ${i ? 'Hitam' : 'Putih'}.`); A.nada(523, 784, 0.2, 0.1); if (!panel || !panel.terbuka()) buka(); }
      if (dulu && dulu.st === 'main' && K.st === 'selesai') tamat({ ...K, D: K.hs.sebab === 'pergi' || K.hs.sebab === 'menyerah' ? dulu.D : K.D }, HADIAH); if (dulu && K.n > dulu.n && K.p.b !== dulu.p.b && panel && panel.terbuka()) bunyi();
      if (K.st !== 'main' || !dulu || K.n !== dulu.n) { pilih = -1; promosi = null; } if (i >= 0 && K.st === 'main' && K.p.g === (i ? 'b' : 'w') && dulu && dulu.n !== K.n && !(panel && panel.terbuka())) NTB.ui.toast('Giliranmu di papan catur.'); if (!bot) isi();
    },
    label: () => dekat() ? [X, 20, K && K.st === 'main' ? 'Nonton catur' : 'Main catur'] : null, sapa() { if (!dekat()) return false; buka(); return true; },
    klik(x, y, uji) { const { VW, tanah } = ctx.layar(), wx = x + Math.round(ctx.cam() - VW / 2); if (Math.abs(wx - X) > 22 || y < tanah - 30 || y > tanah + 3) return false; if (!uji) buka(); return true; }
  });
})();
