/* Mabar 1: Balap Karung. Tekan A dan D bergantian. Tombol sama dua kali = tersandung.
   nilai: 0-100 jarak, lalu 1000 + sisa waktu (x10) setelah finis. */
(function () {
  const U = NTB.util, S = NTB.sprites, F = NTB.font, W = 300, H = 160, DURASI = 40, LANGKAH = 0.95;
  function buat({ kursi, saya, nilai }) {
    const L = new NTB.Latar(W, H + 26, NTB.fase).lapisan(NTB.fase || 'malam'); let maju = 0, akhir = 0, jatuh = 0, lalu = 0, finis = false; const lihat = kursi.map(() => 0), y = i => 88 + i * (kursi.length > 2 ? 27 : 36);
    return {
      W, H,
      update(dt, t, k) {
        jatuh = Math.max(0, jatuh - dt); if (t < 0 || finis) return; let a = k.kiriT ? 1 : k.kananT ? 2 : 0;
        if (a && !jatuh && t - lalu > 0.05) { lalu = t; if (a === akhir) { jatuh = 0.5; akhir = 0; NTB.audio.kena(); } else { akhir = a; maju = Math.min(100, maju + LANGKAH); NTB.audio.nada(260, 420, 0.06, 0.05); } if (maju >= 100) { finis = true; nilai(1000 + Math.round((DURASI - t) * 10)); NTB.audio.menang(); } else nilai(Math.round(maju * 10) / 10); }
      },
      gambar(g, t, n) {
        g.imageSmoothingEnabled = false; g.drawImage(L.langit, 0, -30); g.drawImage(L.kota, -20, -50); g.drawImage(L.tengah, -60, -50); g.fillStyle = 'rgba(9,17,39,.25)'; g.fillRect(0, 0, W, 60); g.fillStyle = '#4b8a4c'; g.fillRect(0, 56, W, 8); g.fillStyle = '#b98a5a'; g.fillRect(0, 64, W, H - 64);
        const r = U.rng(3); g.fillStyle = '#a5784a'; for (let i = 0; i < 90; i++) g.fillRect(r() * W, 66 + r() * (H - 70), 3, 1); for (let i = 0; i < 22; i++) { g.fillStyle = i % 2 ? '#d8342b' : '#fff1d0'; g.fillRect(i * 14, 44 + Math.round(Math.sin(i * 0.9) * 2), 10, 6); }
        for (let i = 0; i < 16; i++) for (let j = 0; j < 2; j++) { g.fillStyle = (i + j) % 2 ? '#2a1420' : '#fff1d0'; g.fillRect(262 + j * 5, 64 + i * 6, 5, 6); }
        kursi.forEach((q, i) => {
          const m = Math.min(100, n[i]); lihat[i] += (m - lihat[i]) * 0.18; const x = Math.round(24 + lihat[i] / 100 * 236), gerak = m - lihat[i] > 0.06 || (n[i] >= 1000), z = gerak ? Math.abs(Math.sin(t * 11 + i)) * 7 | 0 : 0, by = y(i);
          g.fillStyle = 'rgba(255,241,208,.35)'; g.fillRect(0, by + 5, W, 1); g.fillStyle = 'rgba(30,15,20,.35)'; g.fillRect(x - 8, by, 16, 3); const jt = i === saya && jatuh > 0;
          g.save(); g.translate(x, by - z); if (jt) g.rotate(0.5); g.drawImage(S.karakter(S.rapikan(q.look)), -13, -32); g.fillStyle = S.INK; g.fillRect(-9, -12, 18, 14); g.fillStyle = '#c9a066'; g.fillRect(-8, -11, 16, 12); g.fillStyle = '#e2c08a'; g.fillRect(-8, -11, 16, 2); g.fillStyle = '#a67c44'; g.fillRect(-4, -7, 1, 7); g.fillRect(3, -8, 1, 8); g.fillStyle = NTB.warnaKursi[q.n]; g.fillRect(-8, -5, 16, 2); g.restore();
          if (n[i] >= 1000) F.tengah(g, 'FINIS!', x - 26, by - 18, '#ffe08a', 2);
        });
        g.fillStyle = 'rgba(27,18,32,.8)'; g.fillRect(4, 4, 120, 6 + kursi.length * 9); kursi.forEach((q, i) => { g.fillStyle = '#4a3a48'; g.fillRect(10, 9 + i * 9, 106, 5); g.fillStyle = NTB.warnaKursi[q.n]; g.fillRect(10, 9 + i * 9, Math.min(100, n[i]) * 1.06, 5); if (i === saya) { g.fillStyle = '#fff'; g.fillRect(6, 10 + i * 9, 2, 3); } });
        if (jatuh > 0) F.tengah(g, 'TERSANDUNG!', W / 2, 40, '#ff8a7a', 2); if (t < 0) F.angka(g, String(Math.min(3, Math.ceil(-t))), W / 2 - 15, 14, 5, '#ffe08a'); else if (t < 0.8) F.tengah(g, 'LARI!', W / 2, 20, '#ffe08a', 4);
      }
    };
  }
  NTB.mabar.pasangGame({ id: 'karung', judul: 'Balap Karung', ket: 'Adu cepat sampai garis finis.', kontrolHP: 'Ketuk KIRI dan KANAN bergantian. Sisi yang sama dua kali bikin tersandung.', kontrol: 'Tekan [A] dan [D] bergantian. Tombol yang sama dua kali bikin tersandung.', DURASI, selesai: true, hadiah: [10, 6, 4], buat,
    bot(b, t, dt) { if (b.nilai >= 1000) return; b.laju = b.laju || U.rnd(5.6, 7.6); b.m = (b.m || 0) + b.laju * dt * (0.75 + 0.5 * Math.random()); b.nilai = b.m >= 100 ? 1000 + Math.round((DURASI - t) * 10) : Math.round(b.m * 10) / 10; },
    tulis: v => v >= 1000 ? `Finis ${(DURASI - (v - 1000) / 10).toFixed(1).replace('.', ',')} detik` : Math.floor(v) + ' meter',
    kartu(g, l) { g.fillStyle = '#b98a5a'; g.fillRect(0, 30, 80, 10); [[8, 0], [40, 1]].forEach(([x, i]) => { const c = S.karakter(i ? S.rapikan({ jenis: 1, baju: 3 }) : l); g.drawImage(c, x, 2 - i * 3); g.fillStyle = S.INK; g.fillRect(x + 4, 22 - i * 3, 18, 14); g.fillStyle = '#c9a066'; g.fillRect(x + 5, 23 - i * 3, 16, 12); }); for (let i = 0; i < 10; i++) { g.fillStyle = i % 2 ? '#2a1420' : '#fff1d0'; g.fillRect(74, i * 4, 6, 4); } } });
})();
