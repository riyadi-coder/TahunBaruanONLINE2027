/* Lampion Harapan: satu harapan per orang, melayang di langit, bisa dibaca dan diaminkan. */
(function () {
  const U = NTB.util, E = NTB.E, S = NTB.sprites, A = NTB.audio, MAKS = 60, TERBANG = 26;
  let ctx = null, L = new Map(), panel = null, kartu = null, dibuka = null, sprite = null, dekat = [];
  const CONTOH = ['Lulus tahun ini', 'Sehat sekeluarga', 'Dapat kerja impian', 'Berani bilang suka'];
  const acak = k => { let h = 7; for (const c of k) h = (h * 33 + c.charCodeAt(0)) >>> 0; return U.rng(h); };
  const gambarLampion = () => sprite || (sprite = NTB.gambar(15, 19, g => { const R = (x, y, w, h, k) => { g.fillStyle = k; g.fillRect(x, y, w, h); }; R(3, 1, 9, 1, '#ffb75c'); R(2, 2, 11, 2, '#ff9a3c'); R(1, 4, 13, 7, '#ff8a2c'); R(2, 11, 11, 3, '#ffb14a'); R(3, 14, 9, 1, '#ffe08a'); R(4, 4, 3, 9, '#ffc56a'); R(6, 10, 4, 4, '#fff1b8'); R(1, 5, 1, 5, '#d8641c'); R(12, 4, 2, 7, '#e0701f'); R(6, 16, 3, 2, '#ffe58f'); S.garisTepi(g, 15, 19); }));
  function tambah(q, lama) { const r = acak(q.k); L.set(q.k, { ...q, nama: NTB.saring(U.bersihTeks(q.nama, 14)) || 'Tamu', teks: NTB.saring(U.bersihTeks(q.teks, MAKS)), h: 0.1 + r() * 0.36, o: r() * 6.28, v: (r() - 0.5) * 1.6, x0: lama ? 40 + r() * (NTB.DUNIA - 80) : null }); if (q.uid !== ctx.aku.id) NTB.aman.ingat(q.uid, q.nama, '[lampion] ' + U.bersihTeks(q.teks, MAKS)); }
  const tampil = () => [...L.values()].filter(q => !NTB.aman.diblokir(q.uid)).sort((a, b) => b.t - a.t);
  function terbangkan(s) {
    const v = U.bersihTeks(s, MAKS); if (!v) { NTB.ui.toast('Tulis harapanmu dulu, ya.'); return; } if (NTB.saring(v) !== v) { NTB.ui.toast('Ada kata kasar di harapanmu. Ganti dulu, ya.'); return; }
    if (Date.now() - (terbangkan.t || 0) < 15500) { NTB.ui.toast('Tunggu sebentar sebelum menerbangkan lampion lagi.'); return; } terbangkan.t = Date.now(); ctx.kirim({ f: 'lampion', teks: v }); panel.tutup(); [523, 659, 784, 1047].forEach((f, i) => A.nada(f, f * 1.01, 0.5, 0.05, 'triangle', i * 0.16));
  }
  const aamiin = q => { if (q.s || q.uid === ctx.aku.id) return; q.s = 1; q.n++; ctx.kirim({ f: 'aamiin', k: q.k }); A.nada(784, 1175, 0.3, 0.07, 'triangle'); segar(); };
  const tombolAamiin = q => q.uid === ctx.aku.id ? E('b.hitung', null, `${q.n} Aamiin`) : E('button.btn.mini' + (q.s ? '' : '.kuning'), { disabled: !!q.s, 'data-k': 'a' + q.k, klik: () => aamiin(q) }, (q.s ? 'Sudah diaminkan' : 'Aamiin') + ` (${q.n})`);
  function isi() {
    const punya = tampil().find(q => q.uid === ctx.aku.id), i = E('input', { maxlength: String(MAKS), placeholder: 'Harapanku di 2027...', 'aria-label': 'Harapan 2027', autocomplete: 'off' }), f = E('form.cari', null, i, E('button.btn.merah', null, 'Terbangkan')); f.onsubmit = e => { e.preventDefault(); terbangkan(i.value); };
    const D = tampil(); panel.isikan(E('p', null, punya ? 'Lampionmu sedang terbang. Menerbangkan yang baru akan menggantikannya.' : 'Tulis satu harapan untuk 2027. Lampionnya melayang di langit plaza selama sehari.'), f, E('div.baris-tombol', null, CONTOH.map(c => E('button.btn.mini', { klik: () => { i.value = c; } }, c))),
      E('h3', null, `Harapan di langit (${D.length})`), D.length ? E('ul.daftar', null, D.map(q => E('li.baris-orang', null, E('div.tengah-baris', null, E('b', null, q.teks), E('span.kecil', null, q.nama + (q.uid === ctx.aku.id ? ' (kamu)' : ''))), tombolAamiin(q)))) : E('p.kecil', null, 'Belum ada. Jadilah yang pertama.'));
  }
  function segar() { if (panel && panel.terbuka() && !/INPUT/.test((document.activeElement || {}).tagName || '')) isi(); if (kartu && kartu.terbuka() && dibuka) baca(dibuka); }
  const buka = () => { panel = panel || NTB.panel('Lampion Harapan', { id: 'mLampion', lebar: 640 }); isi(); panel.buka(); };
  function baca(k) {
    const q = L.get(k); if (!q) { if (kartu) kartu.tutup(); return; } dibuka = k; const milikku = q.uid === ctx.aku.id; kartu = kartu || NTB.panel('Harapan', { id: 'mHarapan', lebar: 440, tutup: () => { dibuka = null; } });
    kartu.isikan(E('p.harapan', null, q.teks), E('p.kecil.tengah-teks', null, 'dari ' + q.nama + (milikku ? ' (kamu)' : '')), E('div.kaki', null, !milikku && !q.uid.startsWith('bot') ? E('button.btn.mini', { klik: () => { kartu.tutup(); NTB.aman.lapor(q.uid, q.nama, ctx.ruang()); } }, 'Lapor') : null, E('button.btn', { 'data-k': 'semua', klik: () => { kartu.tutup(); buka(); } }, 'Semua harapan'), tombolAamiin(q))); if (!kartu.terbuka()) kartu.buka();
  }
  /* posisi dunia: naik dari tangan pemain, lalu hanyut pelan di langit */
  function letak(q, tanah) {
    const a = Math.max(0, (ctx.kini() - q.t) / 1000), naik = Math.min(1, a / TERBANG), e = 1 - (1 - naik) ** 2, p = ctx.pemain.get(q.uid); if (q.x0 == null) q.x0 = p ? p.x : 40 + acak(q.k)() * (NTB.DUNIA - 80);
    const lebar = NTB.DUNIA - 40; let x = q.x0 - 20 + q.v * a; x = ((x % (lebar * 2)) + lebar * 2) % (lebar * 2); if (x > lebar) x = lebar * 2 - x;
    return [20 + x + Math.sin(a * 0.5 + q.o) * 4, tanah - 6 + (tanah * q.h - tanah + 6) * e + Math.sin(a * 0.8 + q.o) * 2, a];
  }
  NTB.lampion = NTB.fitur.pasang({
    pindah() { L.clear(); if (panel) panel.tutup(); if (kartu) kartu.tutup(); }, buka, mulai(c) { ctx = c; L.clear(); }, berhenti() { if (panel) panel.tutup(); if (kartu) kartu.tutup(); L.clear(); ctx = null; },
    tuts(k) { if (k !== 'KeyJ') return false; buka(); return true; },
    pesan(m) {
      if (m.f === 'awal') { L.clear(); (m.lampion || []).forEach(q => tambah(q, true)); segar(); }
      if (m.f === 'lampion') { if (m.ganti) L.delete(m.ganti); tambah(m.q); if (m.q.uid === ctx.aku.id) NTB.ui.toast('Lampionmu terbang! Semoga terkabul di 2027.'); segar(); }
      if (m.f === 'aamiin') { const q = L.get(m.k); if (!q) return; q.n = m.n; if (m.uid === ctx.aku.id) q.s = 1; else if (q.uid === ctx.aku.id && !NTB.aman.diblokir(m.uid)) { NTB.ui.toast(`${NTB.saring(U.bersihTeks(m.nama, 14))} mengaminkan harapanmu (${m.n} Aamiin).`); A.dapat(true); } segar(); }
    },
    depan(b, cx, t) {
      const { VW, tanah } = ctx.layar(), sp = gambarLampion(); dekat = [];
      for (const q of tampil().slice(0, 24)) {
        const [wx, y, a] = letak(q, tanah), x = Math.round(wx - cx), Y = Math.round(y); if (x < -20 || x > VW + 20) continue; dekat.push([x, Y, q.k]);
        b.fillStyle = 'rgba(255,170,70,.13)'; b.fillRect(x - 13, Y - 7, 26, 14); b.fillRect(x - 9, Y - 12, 18, 24); b.fillStyle = 'rgba(255,190,90,.12)'; b.fillRect(x - 8, Y - 7, 16, 16); b.drawImage(sp, x - 7, Y - 9); if (Math.sin(t * 9 + q.o) > 0) { b.fillStyle = '#ffffff'; b.fillRect(x, Y + 6, 1, 1); }
        if (q.n) { const s = String(q.n), w = NTB.font.lebar(s) + 9; b.fillStyle = 'rgba(42,20,32,.85)'; b.fillRect(x - (w >> 1), Y + 11, w, 7); b.fillStyle = '#ff7a8a'; b.fillRect(x - (w >> 1) + 1, Y + 13, 5, 2); b.fillRect(x - (w >> 1) + 2, Y + 15, 3, 1); b.fillRect(x - (w >> 1) + 1, Y + 12, 2, 1); b.fillRect(x - (w >> 1) + 4, Y + 12, 2, 1); NTB.font.tulis(b, s, x - (w >> 1) + 8, Y + 12, '#fff1d0'); }
      }
    },
    klik(x, y, uji) { const m = NTB.hp() ? 14 : 10, q = dekat.filter(d => Math.abs(d[0] - x) < m && Math.abs(d[1] - y) < m + 2).sort((a, b) => Math.hypot(a[0] - x, a[1] - y) - Math.hypot(b[0] - x, b[1] - y))[0]; if (q && !uji) { A.klik(); baca(q[2]); } return !!q; }
  });
})();
