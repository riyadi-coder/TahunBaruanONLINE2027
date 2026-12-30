/* Enam jenis petasan. Roket memakai mesin kembang api di fireworks.js; lima lainnya bermain di tanah.
   biaya = stok yang dipakai. efek(ctx) mengembalikan {d, umur, update(t, dt), gambar(g, cam, t)}. */
(function () {
  const U = NTB.util, A = NTB.audio, S = NTB.sprites, PI2 = 6.2832;
  const EMAS = ['#ffffff', '#ffe58f', '#f7b92a', '#9a5c18'], API = ['#fff1d0', '#ffb15c', '#e8542e', '#7c2418'], WARNA = [['#ffffff', '#ffb3d6', '#f072ae', '#8a3468'], ['#ffffff', '#a8e6ff', '#3c9be0', '#24508a'], ['#ffffff', '#a5f2a0', '#3fb76d', '#1f6650'], EMAS, ['#ffffff', '#d9c2ff', '#9b6cf0', '#4c3390']];
  const ASAP = ['#e8504a', '#f4b62c', '#4fb36e', '#4a9be0', '#a978ee', '#f28cb8'];
  const kotak = (g, cam) => (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(x - cam), Math.round(y), w, h); };
  const dar = v => { A.desis(5200, 0.22, 0.95 * v); A.desis(900, 0.35, 0.6 * v); A.tangga([240, 120, 70, 45], 0.03, 0.34 * v); };
  const letus = (v, n) => { A.desis(6000, 0.09, 0.6 * v, n); A.tangga([300 + Math.random() * 120, 110], 0.025, 0.2 * v, 'square', n); };
  const sebar = (api, x, y, n, R, w, o = {}) => api.lapis(x, y, Array.from({ length: n }, () => { const a = Math.random() * PI2, r = 0.4 + Math.random() * 0.6; return [Math.cos(a) * r, Math.sin(a) * r * 0.75 - 0.35]; }), R, { umur: 0.6, g: 34, k: 6, w, ekor: 1, kilau: 0.4, ...o }, Math.random, api.depan);

  const JENIS = [
    { nama: 'Petasan Roket', pendek: 'Roket', biaya: 1, ket: 'Meluncur ke langit dengan jejak asap, lalu meledak besar.' },
    { nama: 'Petasan Banting', pendek: 'Banting', biaya: 1, ket: 'Dilempar ke tanah dan langsung meledak keras.',
      efek({ api, x, y, d, arah, vol }) {
        const tx = x + 26 * arah, ty = y, m = { x: x + 8 * arah, y: y - 20 }; let pecah = false;
        return { d, umur: 1.3, update(t) { if (!pecah && t > 0.32) { pecah = true; dar(vol); sebar(api, tx, ty - 2, 34, 20, EMAS); sebar(api, tx, ty - 2, 12, 9, API, { s: 2 }); api.asap(tx, ty - 3, 9, 11); api.sinar = { x: tx, y: ty - 3, t0: api.t }; } },
          gambar(g, cam, t) { const R = kotak(g, cam); if (t < 0.32) { const k = t / 0.32, a = m.x + (tx - m.x) * k, b = m.y + (ty - m.y) * k - Math.sin(k * 3.14) * 12; R(a - 2, b - 2, 4, 4, S.INK); R(a - 1, b - 1, 2, 2, '#f3ead8'); } else if (t < 0.85) NTB.font.tengah(g, 'DAR!', Math.round(tx - cam), Math.round(ty - 22 - (t - 0.32) * 12), t % 0.1 < 0.05 ? '#ffffff' : '#ffe08a', 2); } };
      } },
    { nama: 'Petasan Asap', pendek: 'Asap', biaya: 1, ket: 'Mengepulkan asap warna-warni di tanah.',
      efek({ api, x, y, d, arah, seed, vol }) {
        const tx = x + 17 * arah, r = U.rng(seed), w0 = Math.floor(r() * 6), puf = []; let lalu = 0; A.desis(2600, 3.2, 0.16 * vol);
        return { d, umur: 7, update(t) { if (t < 5 && t - lalu > 0.085) { lalu = t; puf.push({ t0: t, vx: (Math.random() - 0.5) * 17, vy: -10 - Math.random() * 13, r: 5 + Math.random() * 6, c: ASAP[(w0 + Math.floor(t / 0.85)) % 6] }); } },
          gambar(g, cam, t) {
            const R = kotak(g, cam); R(tx - 3, y - 8, 6, 8, S.INK); R(tx - 2, y - 7, 4, 6, ASAP[w0]); R(tx - 2, y - 5, 4, 1, '#fff1d0');
            for (const p of puf) { const a = t - p.t0; if (a > 2.1) continue; const q = Math.round(p.r * Math.min(1, 0.35 + a)), px = Math.round(tx + p.vx * a + Math.sin(a * 3 + p.r) * 2 - cam), py = Math.round(y - 9 + p.vy * a); g.globalAlpha = 0.62 * (1 - a / 2.1); g.fillStyle = p.c; g.fillRect(px - q, py - (q >> 1), q * 2, q); g.fillRect(px - (q >> 1), py - q, q, q * 2); g.fillRect(px - q + 1, py - q + 2, q * 2 - 2, q * 2 - 4); g.globalAlpha *= 0.5; g.fillStyle = '#ffffff'; g.fillRect(px - (q >> 1), py - q + 1, q >> 1, 2); }
            g.globalAlpha = 1;
          } };
      } },
    { nama: 'Petasan Air Mancur', pendek: 'Air Mancur', biaya: 1, ket: 'Diletakkan di tanah, menyemburkan percikan emas ke atas.',
      efek({ api, x, y, d, arah, vol }) {
        const tx = x + 18 * arah; let lalu = 0, bunyi = 0;
        return { d, umur: 5.6, update(t) {
          if (t > 0.5 && t < 5 && t - lalu > 0.03) { lalu = t; const kuat = Math.min(1, (t - 0.5) * 1.6) * (t > 4.3 ? 0.55 : 1); api.lapis(tx, y - 11, Array.from({ length: 4 }, () => [(Math.random() - 0.5) * 0.62, -0.7 - Math.random() * 0.5]), 62 * kuat, { umur: 1.15, g: 44, k: 2.6, w: EMAS, s: Math.random() < 0.3 ? 2 : 1, ekor: 1, kilau: 0.7 }, Math.random, api.depan); }
          if (t > 0.5 && t < 4.6 && t > bunyi) { bunyi = t + 0.5; A.desis(7000, 0.6, 0.16 * vol); A.tangga([1500, 2100, 1800, 2500, 2000], 0.05, 0.018 * vol); } },
          gambar(g, cam, t) { const R = kotak(g, cam); for (let i = 0; i < 9; i++) { const w = 3 + Math.floor(i * 0.75); R(tx - w / 2 - 1, y - 10 + i, w + 2, 1, S.INK); R(tx - w / 2, y - 10 + i, w, 1, i % 4 < 2 ? '#d8342b' : '#f4b62c'); } R(tx - 5, y - 1, 10, 1, S.INK); if (t < 5) R(tx - 1, y - 12, 2, 2, Math.floor(t * 20) % 2 ? '#ffffff' : '#ffe58f'); } };
      } },
    { nama: 'Petasan Gasing', pendek: 'Gasing', biaya: 1, ket: 'Kupu-kupu yang berputar cepat di tanah sambil memercik warna-warni.',
      efek({ api, x, y, d, arah, seed, vol }) {
        const pusat = x + 34 * arah, w0 = seed % 5; let lalu = 0, bunyi = 0; const pos = t => [pusat + Math.cos(t * 2.6) * 15 * Math.min(1, t) - (t < 0.4 ? (0.4 - t) * 45 * arah : 0), y + Math.sin(t * 2.6) * 4 - (t < 0.4 ? (0.4 - t) * 45 : Math.abs(Math.sin(t * 6)) * 3)];
        return { d, umur: 4.8, update(t) {
          const [a, b] = pos(t); if (t > 0.4 && t < 4.2 && t - lalu > 0.028) { lalu = t; const s = t * 24, w = WARNA[(w0 + Math.floor(t * 1.4)) % 5]; api.lapis(a, b - 3, [[Math.cos(s), Math.sin(s) * 0.55], [-Math.cos(s), -Math.sin(s) * 0.55], [Math.cos(s + 1), Math.sin(s + 1) * 0.55 - 0.3]], 25, { umur: 0.6, g: 14, k: 5, w, ekor: 2, kilau: 0.5 }, Math.random, api.depan); }
          if (t > 0.4 && t < 4 && t > bunyi) { bunyi = t + 0.24; A.tangga([700, 980, 1250, 980], 0.055, 0.035 * vol, 'sawtooth'); } },
          gambar(g, cam, t) { const [a, b] = pos(t), R = kotak(g, cam), f = Math.floor(t * 30) % 4; if (t > 4.4) return; R(a - 4, b - 5, 8, 5, S.INK); R(a - 3, b - 4, 6, 3, '#d8342b'); if (f % 2) { R(a - 7, b - 4, 14, 2, '#f4b62c'); } else { R(a - 3, b - 6, 6, 1, '#f4b62c'); R(a - 3, b, 6, 1, '#f4b62c'); } R(a - 1, b - 3, 2, 1, '#ffffff'); } };
      } },
    { nama: 'Petasan Renteng', pendek: 'Renteng', biaya: 2, ket: 'Mercon panjang yang meledak beruntun. Butuh 2 stok.',
      efek({ api, x, y, d, arah, vol }) {
        const N = 18, tx = i => x + (16 + i * 3.4) * arah, ty = i => y - 1 + (i % 2) * 2; let n = 0; const kertas = [];
        return { d, umur: 4.2, update(t) { while (n < N && t > 0.55 + n * 0.1) { const a = tx(n), b = ty(n); letus(vol * (0.7 + Math.random() * 0.3), 0); sebar(api, a, b - 2, 9, 13, n % 3 ? EMAS : API); if (n % 3 === 0) api.asap(a, b - 3, 2, 7); for (let i = 0; i < 3; i++) kertas.push({ x: a, t0: t, vx: (Math.random() - 0.5) * 34, vy: -22 - Math.random() * 22, b }); n++; } },
          gambar(g, cam, t) {
            const R = kotak(g, cam); for (let i = n; i < N; i++) { R(tx(i) - 2, ty(i) - 6, 4, 7, S.INK); R(tx(i) - 1, ty(i) - 5, 2, 5, '#d8342b'); R(tx(i) - 1, ty(i) - 3, 2, 1, '#f4b62c'); }
            if (n < N && t < 0.55) { R(tx(0) - 2 * arah, y - 7, 2, 2, Math.floor(t * 24) % 2 ? '#ffffff' : '#ffe58f'); }
            if (n > 0 && n < N && Math.floor(t * 30) % 3 === 0 && !U.kurangiGerak) { const a = tx(n - 1); R(a - 5, y - 4, 10, 3, '#fff8d8'); R(a - 1, y - 8, 3, 10, '#fff8d8'); }
            for (const k of kertas) { const a = t - k.t0, yy = Math.min(k.b + 1, k.b - 3 + k.vy * a + 60 * a * a); R(k.x + k.vx * Math.min(a, 0.8), yy, 2, 1, k.vx > 0 ? '#d8342b' : '#ff8a7a'); }
          } };
      } },
    { nama: 'Naga Emas', pendek: 'Naga', biaya: 0, langka: true, ket: 'Langka! Naga emas menari ke langit lalu meledak raksasa. Hanya dari Hujan Kado.',
      efek({ api, x, y, d, arah, vol }) {
        const pos = q => [x + 10 * arah + Math.sin(q * 3.4) * (8 + q * 12) * arah, y - 26 - q * (y - 40) * 0.24 - Math.sin(q * 5) * 4]; let lalu = 0, pecah = 0, bunyi = 0;
        return { d, umur: 6, update(t) {
          if (t < 3.1) { const [a, b] = pos(t); if (t - lalu > 0.03) { lalu = t; api.lapis(a, b, [[Math.random() - 0.5, 0.4], [Math.random() - 0.5, 0.6]], 16, { umur: 0.9, g: 22, k: 4, w: EMAS, ekor: 1, kilau: 0.8 }, Math.random, api.depan); } if (t > bunyi) { bunyi = t + 0.22; A.tangga([400 + t * 260, 520 + t * 300], 0.09, 0.05 * vol, 'sawtooth'); A.desis(3000, 0.2, 0.12 * vol); } }
          else while (pecah < 7 && t > 3.1 + pecah * 0.24) { const [a, b] = pos(3.1), i = pecah++, q = i * 0.9, u = a + (i ? Math.cos(q) * 46 : 0), v = b + (i ? Math.sin(q) * 24 : 0); dar(vol * (i ? 0.45 : 1)); sebar(api, u, v, i ? 46 : 110, i ? 34 : 78, i % 3 === 1 ? API : i % 3 === 2 ? WARNA[0] : EMAS, { umur: 1.7, g: 20, k: 3, ekor: 2, kilau: 0.8, s: i ? 1 : 2 }); if (!i) api.sinar = { x: u, y: v, t0: api.t }; } },
          gambar(g, cam, t) { if (t > 3.1) return; const R = kotak(g, cam); for (let i = 15; i >= 0; i--) { const q = t - i * 0.055; if (q < 0) continue; const [a, b] = pos(q), s = i > 11 ? 3 : 5; R(a - s / 2 - 1, b - s / 2 - 1, s + 2, s + 2, S.INK); R(a - s / 2, b - s / 2, s, s, i % 3 ? '#f4b62c' : '#d8342b'); R(a - s / 2, b - s / 2, s, 1, '#ffe58f'); } const [a, b] = pos(t), m = pos(t + 0.05)[0] >= a ? 1 : -1; R(a - 6, b - 5, 12, 10, S.INK); R(a - 5, b - 4, 10, 8, '#f4b62c'); R(a - 5, b - 4, 10, 2, '#ffe58f'); R(a + 3 * m - 1, b - 2, 2, 2, '#8f1c22'); R(a - 4 * m - 1, b - 8, 2, 4, '#d8342b'); R(a - 1 * m - 1, b - 8, 2, 4, '#d8342b'); R(a + 5 * m - 1, b + 1, 4, 2, '#ff8a3c'); } };
      } }
  ];
  /* ikon 14x14 untuk tombol dan kartu */
  function ikon(i) {
    return NTB.gambar(16, 16, g => {
      const R = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
      if (i === 0) { R(8, 2, 1, 2, '#cbbfa6'); R(6, 4, 4, 7, '#d8342b'); R(6, 6, 4, 1, '#f4b62c'); R(7, 11, 1, 4, '#cbbfa6'); R(5, 12, 1, 2, '#f4b62c'); R(10, 12, 1, 2, '#e87b2f'); }
      if (i === 1) { R(6, 7, 5, 5, '#f3ead8'); R(7, 5, 3, 2, '#d8cbb0'); R(2, 3, 2, 2, '#f4b62c'); R(12, 3, 2, 2, '#f4b62c'); R(3, 12, 2, 2, '#e87b2f'); R(12, 12, 2, 2, '#e87b2f'); R(8, 1, 1, 2, '#ffe08a'); }
      if (i === 2) { R(6, 10, 5, 5, '#4a9be0'); R(6, 12, 5, 1, '#fff1d0'); R(3, 5, 5, 4, '#e8504a'); R(7, 2, 5, 5, '#f4b62c'); R(10, 6, 4, 3, '#4fb36e'); }
      if (i === 3) { R(7, 9, 2, 2, '#d8342b'); R(6, 11, 4, 2, '#f4b62c'); R(5, 13, 6, 2, '#d8342b'); R(7, 4, 2, 5, '#ffe08a'); R(4, 3, 2, 2, '#f4b62c'); R(10, 3, 2, 2, '#f4b62c'); R(2, 6, 2, 2, '#e8a02c'); R(12, 6, 2, 2, '#e8a02c'); R(7, 1, 2, 2, '#ffffff'); }
      if (i === 4) { R(5, 6, 6, 5, '#d8342b'); R(1, 7, 4, 2, '#f4b62c'); R(11, 8, 4, 2, '#4a9be0'); R(7, 2, 2, 4, '#4fb36e'); R(7, 11, 2, 3, '#f072ae'); R(7, 8, 2, 1, '#ffffff'); }
      if (i === 5) for (let k = 0; k < 4; k++) { R(2 + k * 3, 3 + k * 2, 2, 5, '#d8342b'); R(2 + k * 3, 5 + k * 2, 2, 1, '#f4b62c'); }
      if (i === 6) { [[2, 11], [4, 12], [7, 11], [9, 9], [10, 7]].forEach(([x, y], k) => R(x, y, 3, 3, k % 2 ? '#d8342b' : '#f4b62c')); R(9, 3, 5, 5, '#f4b62c'); R(9, 3, 5, 1, '#ffe58f'); R(12, 5, 1, 1, '#8f1c22'); R(9, 1, 1, 2, '#d8342b'); R(12, 1, 1, 2, '#d8342b'); }
      S.garisTepi(g, 16, 16);
    });
  }
  NTB.petasan = { JENIS, ikon };
})();
