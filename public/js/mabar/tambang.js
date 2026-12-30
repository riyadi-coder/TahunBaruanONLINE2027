/* Mabar 3: Tarik Tambang Rebutan Terompet. Penanda bolak-balik di batang; tekan saat ada di tengah untuk menarik kuat. */
(function () {
  const U = NTB.util, S = NTB.sprites, F = NTB.font, W = 300, H = 168, DURASI = 25;
  /* posisi penanda 0-1 dan nomor lintasan, makin lama makin cepat */
  const penanda = t => { const p = t < 0 ? 0 : t * (0.85 + t / DURASI * 0.55), n = Math.floor(p), s = p - n; return [n % 2 ? 1 - s : s, n]; };
  function buat({ kursi, saya, nilai }) {
    const L = new NTB.Latar(W, H + 20, NTB.fase).lapisan(NTB.fase || 'malam'), POS = kursi.length > 2 ? [[52, 92], [248, 92], [150, 128]] : [[52, 98], [248, 98]]; let n = 0, lintas = -1, teks = null, tarik = 0, tx = 150, ty = 88;
    return {
      W, H,
      update(dt, t, k) {
        tarik = Math.max(0, tarik - dt); if (teks && (teks.u -= dt) <= 0) teks = null; if (t < 0 || !k.tekan) return; const [p, l] = penanda(t); if (l === lintas) return; lintas = l;
        const d = Math.abs(p - 0.5), a = d < 0.075 ? 3 : d < 0.19 ? 1 : -1; n = Math.max(0, n + a); nilai(n); tarik = a > 0 ? 0.3 : 0; teks = { s: a > 2 ? 'KUAT! +3' : a > 0 ? 'LUMAYAN +1' : 'LEPAS -1', c: a > 2 ? '#ffe08a' : a > 0 ? '#9fdcf5' : '#ff8a7a', u: 0.6 }; if (a > 0) { NTB.audio.tangga([160, 200, 250], 0.04, 0.12); if (a > 2) NTB.audio.terompet(523, 0.18); } else NTB.audio.kena();
      },
      gambar(g, t, v) {
        g.imageSmoothingEnabled = false; g.drawImage(L.langit, 0, -30); g.drawImage(L.kota, -20, -46); g.drawImage(L.tengah, -200, -46); g.fillStyle = 'rgba(9,17,39,.28)'; g.fillRect(0, 0, W, 66); g.fillStyle = '#5a9a54'; g.fillRect(0, 62, W, H - 62); const r = U.rng(8); g.fillStyle = '#4a8548'; for (let i = 0; i < 80; i++) g.fillRect(r() * W, 64 + r() * (H - 64), 3, 1);
        const rata = v.reduce((a, b) => a + b, 0) / v.length; let ax = 150, ay = 88; v.forEach((q, i) => { const e = U.clamp((q - rata) / 22, -1, 1); ax += (POS[i][0] - 150) * e * 0.62; ay += (POS[i][1] - 88) * e * 0.62; }); tx += (ax - tx) * 0.1; ty += (ay - ty) * 0.1;
        g.fillStyle = 'rgba(255,241,208,.6)'; for (let a = 0; a < 44; a++) g.fillRect(Math.round(150 + Math.cos(a / 44 * 6.283) * 34), Math.round(90 + Math.sin(a / 44 * 6.283) * 15), 2, 1);
        const tali = i => { const [x, y] = POS[i], s = x < tx ? 1 : -1, q = [i === 2 ? x + 6 : x + 9 * s, y - 9], m = 40; for (let a = 0; a <= m; a++) { g.fillStyle = a % 4 < 2 ? '#d9b87a' : '#a67c44'; g.fillRect(Math.round(q[0] + (tx - q[0]) * a / m), Math.round(q[1] + (ty - q[1]) * a / m), 2, 2); } };
        kursi.forEach((_, i) => tali(i)); const R = (a, b, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(tx + a), Math.round(ty + b), w, h); }; R(-15, -4, 24, 7, S.INK); R(-14, -3, 22, 5, '#d8342b'); R(-10, -3, 3, 5, '#fff1d0'); R(-3, -3, 3, 5, '#fff1d0'); R(8, -8, 8, 15, S.INK); R(9, -7, 6, 13, '#f4b62c'); R(9, -7, 2, 13, '#ffe9a0');
        kursi.forEach((q, i) => { const [x, y] = POS[i], b = (i === saya ? tarik > 0 : Math.sin(t * 7 + i * 2) > 0.7) ? 2 : 0; g.fillStyle = 'rgba(20,12,26,.35)'; g.fillRect(x - 8, y, 16, 3); g.save(); g.translate(x + (i === 0 ? -b : i === 1 ? b : 0), y); if (i === 1) g.scale(-1, 1); g.drawImage(S.karakter(S.rapikan(q.look), b ? 1 : 0, 2), -13, -29); g.restore(); const w = F.lebar(String(v[i]), 2) + 8; g.fillStyle = NTB.warnaKursi[q.n]; g.fillRect(Math.round(x - w / 2), y - 46, w, 14); F.tengah(g, String(v[i]), x, y - 44, '#2a1420', 2); if (i === saya) F.tengah(g, 'KAMU', x, y + 5, '#fff1d0'); });
        const [p] = penanda(t), bx = 70, bw = 160, by = 146; g.fillStyle = S.INK; g.fillRect(bx - 3, by - 3, bw + 6, 16); g.fillStyle = '#7c2f2a'; g.fillRect(bx, by, bw, 10); g.fillStyle = '#4a9be0'; g.fillRect(bx + bw * 0.31, by, bw * 0.38, 10); g.fillStyle = '#ffd34d'; g.fillRect(bx + bw * 0.425, by, bw * 0.15, 10); g.fillStyle = '#ffffff'; g.fillRect(Math.round(bx + p * bw) - 2, by - 4, 4, 18); g.fillStyle = S.INK; g.fillRect(Math.round(bx + p * bw) - 1, by - 3, 2, 16);
        if (teks) { g.fillStyle = 'rgba(27,18,32,.75)'; g.fillRect(90, 20, 120, 17); F.tengah(g, teks.s, 150, 23, teks.c, 2); } g.fillStyle = 'rgba(27,18,32,.8)'; g.fillRect(W - 40, 4, 36, 15); F.tulis(g, String(Math.ceil(U.clamp(DURASI - t, 0, DURASI))), W - 34, 7, '#ffe08a', 2); if (t < 0) F.angka(g, String(Math.min(3, Math.ceil(-t))), W / 2 - 15, 14, 5, '#ffe08a');
      }
    };
  }
  NTB.mabar.pasangGame({ id: 'tambang', judul: 'Tarik Tambang Terompet', ket: 'Rebut terompet dengan tarikan yang pas waktunya. Hadiahnya paling besar.', kontrolHP: 'Ketuk layar saat penanda ada di bagian kuning', kontrol: 'Tekan [Spasi] atau klik saat penanda ada di bagian kuning', DURASI, hadiah: [12, 8, 5], buat, tulis: v => v + ' tarikan',
    bot(b, t) { const [, l] = penanda(t); if (l === b.l) return; b.l = l; if (Math.random() < 0.2) return; const q = Math.random(); b.nilai = Math.max(0, b.nilai + (q < 0.34 ? 3 : q < 0.84 ? 1 : -1)); },
    kartu(g, l) { g.fillStyle = '#d9b87a'; g.fillRect(20, 24, 40, 2); g.drawImage(S.karakter(l, 0, 2), -2, 3); g.save(); g.translate(80, 0); g.scale(-1, 1); g.drawImage(S.karakter(S.rapikan({ jenis: 4, baju: 2 }), 0, 2), 0, 3); g.restore(); g.fillStyle = S.INK; g.fillRect(31, 20, 14, 7); g.fillStyle = '#d8342b'; g.fillRect(32, 21, 12, 5); g.fillStyle = '#f4b62c'; g.fillRect(43, 17, 5, 13); } });
})();
