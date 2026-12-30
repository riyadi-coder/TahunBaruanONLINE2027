/* Pendaftaran fitur plaza. Setiap fitur satu berkas dan memanggil NTB.fitur.pasang({...}) dengan kait yang dibutuhkan saja:
   mulai(ctx), berhenti(), pindah() saat berganti ruang, update(dt, t), pesan(m) dari server, klik(x, y, uji), tuts(code) dari keyboard,
   belakang(b, cx, t) di belakang pemain, depan(b, cx, t) di depan pemain, papan(b, kotak, t) di bawah hitung mundur, teks(g, s, f, t) di resolusi penuh.
   ctx dibuat main.js: { aku, net, pemain, api, ruang(), kini(), kirim(m), siar(), layar(), lantai(d), cam(), hadiah(n) } */
(function () {
  const daftar = [], $ = id => document.getElementById(id); let ctx = null;
  /* peta: 'plaza' atau 'ronda' membatasi fitur ke satu peta */
  const cocok = (f, kait) => !f.peta || f.peta === (NTB.peta || 'plaza') || ['mulai', 'berhenti', 'pindah'].includes(kait);
  const semua = (kait, ...a) => { if (ctx || kait === 'mulai') for (const f of daftar) if (f[kait] && cocok(f, kait)) f[kait](...a); };
  const satu = (kait, ...a) => !!ctx && daftar.some(f => f[kait] && cocok(f, kait) && f[kait](...a));
  NTB.fitur = {
    pasang(f) { daftar.push(f); return f; },
    get ctx() { return ctx; },
    mulai(c) { ctx = c; semua('mulai', c); },
    berhenti() { semua('berhenti'); ctx = null; },
    semua, satu,
    /* label [x, tinggi, teks] benda yang bisa disapa di dekat pemain */
    label() { for (const f of daftar) if (ctx && f.label && cocok(f, 'label')) { const v = f.label(); if (v) return v; } return null; },
    /* tombol yang muncul sesuai keadaan, di atas tombol aksi. Bereaksi langsung saat disentuh. */
    tombol(id, nama, tuts, kelas, f) {
      const b = NTB.E('button.btn' + (kelas ? '.' + kelas : ''), { id }, nama + ' ', NTB.E('kbd', null, tuts)); b.hidden = true; b.onclick = e => { NTB.audio.siap(); e.currentTarget.blur(); f(); }; $('konteks').append(b); NTB.tombolCepat(b); return b;
    },
    /* teks bergaris tepi, dipakai untuk tulisan yang melayang */
    tulisan(g, s, x, y, f, warna) { g.font = `400 ${f}px 'Jersey 15',monospace`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = f * 0.3; g.strokeStyle = 'rgba(27,18,32,.9)'; g.strokeText(s, x, y); g.fillStyle = warna; g.fillText(s, x, y); }
  };
})();
