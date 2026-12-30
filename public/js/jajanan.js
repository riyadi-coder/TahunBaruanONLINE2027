/* Pedagang dan jajanan. Makanan digambar 14x14: dipakai besar di menu dan kecil di tangan pemain. */
(function () {
  const S = NTB.sprites, F = NTB.font, U = NTB.util;
  const MENU = [null,
    { nama: 'Tahu Bulat', harga: 2, ket: 'Digoreng dadakan, masih hangat.', g: R => { R(1, 8, 12, 5, '#f3ead8'); R(1, 8, 12, 1, '#d8342b'); R(3, 10, 8, 1, '#d8342b'); [[2, 4], [6, 2], [9, 4], [5, 5]].forEach(([x, y]) => { R(x, y, 4, 4, '#e8a840'); R(x + 1, y, 2, 1, '#ffd98a'); R(x, y + 3, 4, 1, '#b97a24'); }); R(11, 3, 2, 1, '#3f9c6d'); } },
    { nama: 'Sotong Goreng', harga: 3, ket: 'Tipis, garing, pakai bumbu tabur.', g: R => { R(3, 7, 8, 6, '#f3ead8'); R(3, 9, 8, 2, '#f4b62c'); [2, 5, 8, 10].forEach((x, i) => { R(x, 2 + i % 2, 2, 7, '#d98a34'); R(x, 2 + i % 2, 1, 5, '#f4bb62'); }); } },
    { nama: 'Jagung Bakar', harga: 3, ket: 'Pedas manis, dibakar arang.', g: R => { R(5, 1, 4, 10, '#f4b62c'); R(4, 2, 6, 8, '#f4b62c'); [[4, 3], [6, 2], [8, 4], [5, 5], [7, 6], [9, 7], [4, 8], [6, 9]].forEach(([x, y]) => R(x, y, 1, 1, '#8a4a1c')); [[5, 3], [7, 4], [6, 7], [8, 8]].forEach(([x, y]) => R(x, y, 1, 1, '#ffe9a0')); R(3, 9, 2, 3, '#6fae52'); R(9, 9, 2, 3, '#6fae52'); R(6, 11, 2, 3, '#cbb27a'); } },
    { nama: 'Bakso Kuah', harga: 5, ket: 'Kuah panas, bakso kenyal, mi kuning.', g: R => { R(0, 6, 14, 2, '#ffffff'); R(1, 8, 12, 3, '#f3ead8'); R(3, 11, 8, 2, '#d8cbb0'); R(1, 9, 12, 1, '#2f7fb8'); R(2, 5, 10, 1, '#d99a5a'); [[2, 3], [6, 2], [9, 3]].forEach(([x, y]) => { R(x, y, 3, 3, '#a8704a'); R(x, y, 1, 1, '#d8a27c'); }); R(5, 5, 4, 1, '#f4d35e'); R(12, 3, 1, 3, '#3f9c6d'); } },
    { nama: 'Sate Ayam', harga: 5, ket: 'Tiga tusuk dengan bumbu kacang.', g: R => { [2, 6, 10].forEach(x => { R(x, 0, 1, 14, '#d9c08a'); [1, 4, 7].forEach(y => { R(x - 1, y, 3, 3, '#9a5328'); R(x - 1, y, 1, 1, '#d08a4a'); R(x + 1, y + 2, 1, 1, '#5f2f16'); }); }); R(1, 9, 11, 1, '#c98a3a'); } },
    { nama: 'Es Teh', harga: 2, ket: 'Manis dan dingin, pakai es batu.', g: R => { R(3, 3, 8, 10, '#c06a2c'); R(3, 3, 8, 2, '#f3ead8'); R(4, 6, 2, 2, '#e8b078'); R(8, 8, 2, 2, '#e8b078'); R(3, 5, 1, 8, '#e59a58'); R(8, 0, 1, 6, '#d8342b'); R(4, 13, 6, 1, '#8a4418'); } },
    { nama: 'Martabak Manis', harga: 4, ket: 'Tebal, lembut, cokelat keju.', g: R => { R(1, 5, 12, 6, '#e8b04a'); R(1, 5, 12, 2, '#b9702a'); R(1, 8, 12, 1, '#4a2818'); R(2, 9, 10, 1, '#fff1b8'); R(1, 11, 12, 1, '#8f5a1e'); R(4, 3, 6, 2, '#b9702a'); R(5, 3, 1, 1, '#fff1b8'); R(8, 4, 1, 1, '#fff1b8'); } },
    { nama: 'Siomay', harga: 4, ket: 'Siomay, kol, dan bumbu kacang.', g: R => { R(0, 9, 14, 3, '#ffffff'); R(2, 12, 10, 1, '#c9c2cf'); [[1, 5], [5, 4], [9, 5]].forEach(([x, y]) => { R(x, y, 4, 4, '#f0dcae'); R(x + 1, y - 1, 2, 1, '#e8a87a'); R(x, y + 3, 4, 1, '#c9a86a'); }); R(3, 8, 8, 1, '#b9702a'); R(11, 7, 2, 2, '#9ad36f'); } },
    { nama: 'Sosis Bakar', harga: 0, ket: 'Hasil bakar sendiri di panggangan plaza.', g: R => { R(6, 10, 2, 4, '#d9c08a'); R(5, 0, 4, 11, '#b8442f'); R(4, 1, 6, 9, '#b8442f'); R(5, 1, 1, 8, '#e88a6a'); [2, 5, 8].forEach(y => R(5, y, 4, 1, '#6b1f14')); } }
  ];
  const art = {};
  const gambar = id => art[id] || (art[id] = NTB.gambar(16, 16, g => { MENU[id].g((x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x + 1, y + 1, w, h); }); S.garisTepi(g, 16, 16); }));

  const L = o => S.rapikan({ kulit: 2, gaya: 1, ...o });
  /* x, w: letak di dunia. dagang: nomor di MENU */
  const PEDAGANG = [
    { id: 'siomay', nama: 'Abang Siomay', x: 6, w: 52, dagang: [8], sapa: 'Siomay, Kak? Bumbunya baru diulek.', look: L({ topi: 3, baju: 3, muka: 1 }) },
    { id: 'jagung', nama: 'Tukang Jagung Bakar', x: 100, w: 68, dagang: [3], sapa: 'Mau pedas atau manis? Dua-duanya juga boleh.', look: L({ topi: 1, baju: 0, motif: 2, kulit: 3 }) },
    { id: 'sate', nama: 'Tukang Sate', x: 180, w: 52, dagang: [5], sapa: 'Satenya baru diangkat dari arang, silakan.', look: L({ kostum: 2, muka: 1, kulit: 3 }) },
    { id: 'bakso', nama: 'Tukang Bakso', x: 300, w: 68, dagang: [4], sapa: 'Bakso panas, pas buat malam tahun baru.', look: L({ kostum: 1, gaya: 2, muka: 0 }) },
    { id: 'tahu', nama: 'Tukang Tahu Bulat', x: 372, w: 66, dagang: [1, 2], sapa: 'Tahu bulat, digoreng dadakan!', look: L({ kostum: 7, muka: 1 }) },
    { id: 'esteh', nama: 'Ibu Es Teh', x: 610, w: 68, dagang: [6], sapa: 'Haus habis keliling? Es tehnya manis, lho.', look: L({ gaya: 7, wrambut: 5, motif: 5, baju: 4, kulit: 1 }) },
    { id: 'martabak', nama: 'Koko Martabak', x: 790, w: 68, dagang: [7], sapa: 'Cokelat kejunya banyak, tidak pelit.', look: L({ topi: 4, baju: 7, motif: 3, kulit: 0, muka: 0 }) }
  ];

  /* ---------- gambar pedagang di latar plaza (dipanggil scene.js) ---------- */
  function mobilTahu(g, x, y, N) {
    const R = (a, b, w, h, k) => { g.fillStyle = N(k); g.fillRect(x + a, y + b, w, h); };
    g.drawImage(S.karakter(PEDAGANG[4].look), x + 8, y - 44);
    R(0, -17, 44, 13, '#f3ead8'); R(0, -17, 44, 2, '#2f7fb8'); R(0, -6, 44, 2, '#2f7fb8'); R(26, -25, 16, 8, '#8d97a6'); R(26, -25, 16, 1, '#dfe5ea'); [28, 32, 36].forEach(a => { R(a, -28, 4, 4, '#e8a840'); R(a + 1, -28, 2, 1, '#ffd98a'); });
    R(44, -26, 13, 22, '#f3ead8'); R(47, -23, 9, 8, '#8fc9e0'); R(47, -23, 9, 1, '#5a5468'); R(57, -15, 7, 11, '#f3ead8'); R(44, -10, 20, 2, '#2f7fb8'); R(63, -12, 2, 3, '#ffe08a'); R(63, -6, 3, 2, '#5a5468');
    R(46, -31, 7, 5, '#c9c2cf'); R(53, -33, 3, 9, '#e8e2ea'); R(45, -30, 1, 3, '#5a5468');   // toa
    g.fillStyle = N('#2a1420'); g.fillRect(x + 1, y - 14, 42, 7); F.tengah(g, 'TAHU BULAT', x + 22, y - 13, N('#ffe08a'));
  }
  function gerobakSate(g, x, y, N) {
    const R = (a, b, w, h, k) => { g.fillStyle = N(k); g.fillRect(x + a, y + b, w, h); };
    g.drawImage(S.karakter(PEDAGANG[2].look), x + 24, y - 40);
    R(2, -40, 2, 25, '#7a4a35'); R(46, -40, 2, 25, '#7a4a35'); R(-2, -44, 54, 6, '#d8342b'); for (let i = 0; i < 9; i++) R(-2 + i * 6, -44, 3, 6, '#fff1d0'); R(-2, -38, 54, 1, '#7c1f1a');
    R(3, -21, 20, 5, '#4a4456'); R(4, -21, 18, 1, '#ff7a3c'); [6, 10, 14, 18].forEach(a => { R(a, -26, 1, 6, '#d9c08a'); R(a - 1, -25, 3, 4, '#9a5328'); });
    R(0, -16, 50, 13, '#7c2f20'); R(0, -16, 50, 2, '#f4b62c'); g.fillStyle = N('#2a1420'); g.fillRect(x + 13, y - 12, 24, 7); F.tengah(g, 'SATE', x + 25, y - 11, N('#ffe08a'));
  }

  NTB.jajanan = {
    MENU, PEDAGANG, gambar, mobilTahu, gerobakSate, look: id => PEDAGANG.find(p => p.id === id).look,
    /* pedagang di titik dunia (x, y relatif terhadap garis plaza) */
    di: (x, y) => NTB.peta === 'ronda' ? undefined : PEDAGANG.find(p => x > p.x - 3 && x < p.x + p.w + 3 && y > -52 && y < 10),
    dekat: x => NTB.peta === 'ronda' ? undefined : PEDAGANG.map(p => [Math.abs(x - p.x - p.w / 2), p]).filter(q => q[0] < 40).sort((a, b) => a[0] - b[0]).map(q => q[1])[0],
    /* makanan di tangan, makin habis setiap gigitan (0-1) */
    pegang(g, id, x, y, habis) { const h = Math.round(16 * (1 - habis)); if (h > 1) g.drawImage(gambar(id), 0, 16 - h, 16, h, x, y + 16 - h, 16, h); },
    /* ajakan khas dari toa: nada pendek buatan sendiri */
    toa(v) { const A = NTB.audio; A.tangga([392, 440, 523, 523, 440, 523, 587, 523], 0.11, 0.045 * v, 'square'); A.tangga([196, 220, 262, 262], 0.22, 0.03 * v, 'sawtooth'); },
    kunyah() { const A = NTB.audio; [0, 0.38, 0.76].forEach(t => { A.desis(3200, 0.08, 0.35, t); A.tangga([240, 170], 0.03, 0.08, 'square', t); }); }
  };
})();
