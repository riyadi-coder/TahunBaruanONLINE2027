/* Kendaraan khas Indonesia. Pemain digambar dulu, lalu badan kendaraan menutupi kakinya.
   duduk: geseran pemain dari titik tengah. laju dalam piksel dunia per detik (jalan kaki 82). */
(function () {
  const U = NTB.util, A = NTB.audio, S = NTB.sprites, W = 92, H = 60, CX = 46, CY = 56, cache = {};
  const DAFTAR = [
    { nama: 'Jalan kaki', laju: 82, duduk: [0, 0] },
    { nama: 'Motor', laju: 175, duduk: [-4, -13], ket: 'Paling cepat. Klakson tin-tin.', lebar: 20, bunyi: v => { [0, 0.16].forEach(t => { A.tangga([440, 440], 0.05, 0.1 * v, 'square', t); A.tangga([554, 554], 0.05, 0.08 * v, 'square', t); }); }, jalan: v => A.tangga([72, 64, 76, 66], 0.045, 0.035 * v, 'sawtooth'), jeda: 0.18 },
    { nama: 'Sepeda', laju: 125, duduk: [-4, -14], ket: 'Santai dan gesit. Bel kring-kring.', lebar: 18, bunyi: v => { for (let i = 0; i < 8; i++) A.nada(i % 2 ? 2350 : 2100, i % 2 ? 2340 : 2090, 0.07, 0.07 * v, 'triangle', i * 0.055); } },
    { nama: 'Becak', laju: 105, duduk: [-19, -15], ket: 'Kayuh pelan-pelan. Bel ting-tong.', lebar: 30, bunyi: v => { A.nada(1568, 1560, 0.35, 0.12 * v, 'triangle'); A.nada(1175, 1170, 0.45, 0.12 * v, 'triangle', 0.2); } },
    { nama: 'Delman', laju: 145, duduk: [-17, -17], ket: 'Ditarik kuda, lengkap dengan derap kakinya.', lebar: 40, bunyi: v => { A.tangga([900, 1180, 1020, 1240, 980, 1100, 820, 700, 560], 0.06, 0.07 * v, 'sawtooth'); }, jalan: v => { A.nada(620, 260, 0.045, 0.13 * v, 'triangle'); A.nada(520, 220, 0.045, 0.1 * v, 'triangle', 0.09); }, jeda: 0.3 },
    { nama: 'Motor Roda Tiga', laju: 135, duduk: [12, -14], ket: 'Muat bertiga: kamu menyetir, dua teman duduk di bak.', lebar: 42, bunyi: v => { [0, 0.2].forEach(t => { A.tangga([330, 330, 330], 0.05, 0.1 * v, 'square', t); A.tangga([415, 415, 415], 0.05, 0.08 * v, 'square', t); }); }, jalan: v => A.tangga([58, 50, 62, 52], 0.055, 0.04 * v, 'sawtooth'), jeda: 0.22 }
  ];
  const BAK = 5, KURSI = [[-12, -14], [-31, -14]];   // kendaraan yang bisa membawa penumpang, dan letak dua kursinya
  function badan(id, f) {   // f: 0-3, putaran roda atau langkah kuda
    const kunci = id + '_' + f; if (cache[kunci]) return cache[kunci];
    const c = U.canvas(W, H), g = c.getContext('2d', { willReadFrequently: true }), R = (x, y, w, h, k) => { g.fillStyle = k; g.fillRect(CX + x, CY + y, w, h); };
    const roda = (x, r, jari = 4) => { for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) { const d = Math.hypot(i, j); if (d > r + 0.3) continue; if (d > r - 1.4) R(x + i, -r + j, 1, 1, '#2f2a38'); else if (d < 1.4) R(x + i, -r + j, 1, 1, '#c9c2cf'); } for (let q = 0; q < jari; q++) { const a = q / jari * 6.283 + f * 0.4; for (let l = 1; l < r - 1; l++) R(Math.round(x + Math.cos(a) * l), Math.round(-r + Math.sin(a) * l), 1, 1, '#a59eb0'); } };
    const garis = (x1, y1, x2, y2, k, t = 1) => { const n = Math.max(Math.abs(x2 - x1), Math.abs(y2 - y1)); for (let i = 0; i <= n; i++) R(Math.round(x1 + (x2 - x1) * i / n), Math.round(y1 + (y2 - y1) * i / n), t, t, k); };
    if (id === 1) { roda(-13, 5); roda(13, 5); R(-15, -13, 18, 4, '#d8342b'); R(-17, -15, 6, 3, '#d8342b'); R(-18, -14, 2, 2, '#ffd0c0'); R(-12, -16, 14, 3, '#2f2a38'); R(-6, -9, 12, 4, '#8d8798'); R(-3, -8, 5, 3, '#5a5468'); R(2, -11, 5, 5, '#b3271f'); garis(6, -9, 9, -20, '#d8342b', 3); garis(11, -12, 13, -5, '#8d8798', 1); R(8, -22, 5, 3, '#2f2a38'); R(5, -22, 4, 1, '#2f2a38'); R(12, -19, 3, 3, '#ffe08a'); R(9, -11, 8, 2, '#d8342b'); R(-20, -6, 6, 2, '#c9c2cf'); }
    if (id === 2) { roda(-12, 6, 6); roda(12, 6, 6); const k = '#2f9c7a'; garis(-12, -6, -4, -15, k); garis(-12, -6, -1, -5, k); garis(-4, -15, -1, -5, k); garis(-1, -5, 9, -16, k); garis(-4, -14, 8, -15, k); garis(9, -18, 12, -6, k); R(-8, -18, 7, 2, '#2f2a38'); R(6, -20, 4, 1, '#c9c2cf'); R(9, -21, 2, 3, '#c9c2cf'); garis(-1, -5, -1 + (f % 2 ? 3 : -3), -5 + (f < 2 ? 2 : -2), '#5a5468'); R(12, -17, 5, 5, '#c98a4a'); R(12, -17, 5, 1, '#e8b87a'); R(11, -20, 2, 2, '#f4b62c'); }
    if (id === 3) {
      roda(-22, 7, 6); garis(-22, -7, -14, -14, '#4a4456', 2); garis(-14, -14, 0, -10, '#4a4456', 2); R(-23, -18, 8, 2, '#2f2a38'); garis(-19, -16, -20, -8, '#4a4456'); garis(-13, -14, -9, -22, '#4a4456'); R(-11, -23, 5, 2, '#2f2a38'); garis(-17, -8, -17 + (f % 2 ? 2 : -2), -8 + (f < 2 ? 2 : -2), '#c9c2cf');
      R(-2, -20, 24, 12, '#2f7fb8'); R(-2, -20, 24, 2, '#f4b62c'); R(1, -16, 6, 4, '#fff1d0'); R(8, -16, 6, 4, '#d8342b'); R(15, -16, 5, 4, '#fff1d0'); R(-1, -9, 25, 2, '#1f5a86'); R(1, -25, 14, 5, '#d8342b'); R(1, -25, 14, 1, '#ff7a5c'); for (let i = 0; i < 10; i++) R(-1 + (i >> 2), -36 + i, 21 - (i >> 1), 1, i % 4 < 2 ? '#d8342b' : '#f4b62c'); R(-1, -27, 2, 8, '#4a4456'); R(17, -27, 1, 8, '#4a4456'); roda(12, 7, 6);
    }
    if (id === 4) {
      // kuda
      const k = '#8a5230', t = '#6d3d22', L = [[0, 3], [2, 0], [3, 1], [1, 2]][f]; R(14, -23, 21, 9, k); R(14, -23, 21, 2, '#a5683e'); [[16, L[0]], [20, L[1]], [29, L[1]], [33, L[0]]].forEach(([x, s], i) => { R(x - (s >> 1), -14, 3, 11 - (s >> 1), i % 2 ? t : k); R(x - (s >> 1) + (s > 1 ? 1 : 0), -4 - (s >> 1), 3, 4 - (s > 1 ? 1 : 0), '#2f2a38'); });
      garis(32, -24, 37, -34, k, 5); R(37, -37, 8, 6, k); R(43, -34, 3, 4, t); R(38, -40, 2, 3, k); R(41, -35, 1, 1, S.INK); garis(32, -27, 36, -38, '#2f2a38', 2); R(11, -23, 3, 10, '#2f2a38'); R(38, -42, 2, 3, '#d8342b'); R(36, -31, 9, 1, '#d8342b'); R(31, -25, 3, 11, '#d8342b'); R(31, -21, 3, 1, '#f4b62c');
      // kereta
      garis(-2, -15, 30, -17, '#7a4a2c', 2); R(-33, -24, 32, 11, '#a5422a'); R(-33, -24, 32, 2, '#f4b62c'); R(-33, -14, 32, 2, '#7c2f20'); for (let i = -30; i < -4; i += 7) { R(i, -20, 4, 4, '#f0b84a'); R(i + 1, -19, 2, 2, '#a5422a'); } R(-35, -51, 38, 3, '#2f6b52'); R(-33, -53, 34, 2, '#3f9c6d'); for (let i = -35; i < 3; i += 4) R(i, -48, 2, 2, '#f4b62c'); R(-33, -48, 2, 24, '#7a4a2c'); R(0, -48, 2, 34, '#7a4a2c'); R(-1, -30, 4, 4, '#ffe08a'); roda(-17, 10, 8);
    }
    if (id === 5) {
      roda(31, 6, 5); garis(22, -20, 31, -7, '#8d8798', 2); R(26, -14, 11, 2, '#2f6b52'); R(20, -25, 4, 6, '#2f6b52'); R(24, -23, 3, 4, '#ffe08a'); R(16, -26, 6, 2, '#2f2a38'); R(5, -15, 13, 4, '#2f2a38'); R(6, -11, 14, 6, '#5a5468'); R(8, -9, 5, 3, '#8d8798'); R(17, -14, 5, 7, '#3f9c6d'); garis(0, -5, 27, -6, '#4a4456', 2);
      R(-43, -20, 44, 12, '#3f9c6d'); R(-43, -20, 44, 2, '#8be0a0'); R(-43, -9, 44, 2, '#24634a'); for (let i = -39; i < -2; i += 9) R(i, -17, 1, 7, '#24634a'); R(-29, -16, 17, 5, '#fff1d0'); R(-27, -14, 13, 1, '#d8342b'); R(-44, -14, 2, 3, '#ff6a4d'); garis(-43, -7, 1, -7, '#4a4456', 2); roda(-24, 7, 6);
    }
    S.garisTepi(g, W, H); return (cache[kunci] = c);
  }
  /* g sudah dipindah ke titik kaki dan dibalik sesuai arah; sprite = gambar karakter */
  function gambar(g, id, sprite, langkah, jalan, penumpang = []) {
    const [dx, dy] = DAFTAR[id].duduk, f = jalan ? Math.floor(langkah * 11) % 4 : 0, b = jalan && f % 2 ? -1 : 0; for (const [s, k] of penumpang) g.drawImage(s, KURSI[k - 1][0] - 13, KURSI[k - 1][1] - 29 + b); g.drawImage(sprite, dx - 13, dy - 29 + b); g.drawImage(badan(id, f), -CX, -CY + (id === 1 || id >= 4 ? b : 0));
  }
  NTB.kendaraan = { DAFTAR, BAK, KURSI, gambar, pratinjau: (id, look) => NTB.gambar(id ? 92 : 40, 62, g => { g.translate(id ? 46 : 20, 58); if (id) gambar(g, id, S.karakter(look), 0, false, id === BAK ? [[S.karakter(S.rapikan({ jenis: 1, baju: 2 })), 1], [S.karakter(S.rapikan({ jenis: 4, baju: 3 })), 2]] : []); else g.drawImage(S.karakter(look), -13, -29); }) };
})();
