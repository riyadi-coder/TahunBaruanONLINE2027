/* Foto Bareng 2027: sembunyikan UI, pilih pose, jepret, lalu jadikan polaroid PNG. */
(function () {
  const E = NTB.E, U = NTB.util, A = NTB.audio, H = document.documentElement, POSE = [['Biasa', 0], ['Peace', 1], ['Lompat', 2], ['Angkat petasan', 3]];
  let ctx = null, bar = null, panel = null, aktif = false, hitung = null;
  const pose = n => { if (n) ctx.aku.pose = n; else delete ctx.aku.pose; ctx.siar(); bar.querySelectorAll('[data-pose]').forEach(b => b.setAttribute('aria-pressed', String(+b.dataset.pose === n))); };
  function pasang() {
    if (bar) return; const angka = E('div', { id: 'hitungFoto' }), kilat = E('div', { id: 'kilatFoto' });
    bar = E('div', { id: 'barFoto', role: 'dialog', 'aria-label': 'Mode foto' }, E('div.pose', null, POSE.map(([n, i]) => E('button.btn.mini', { 'data-pose': String(i), 'aria-pressed': 'false', klik: e => { e.currentTarget.blur(); pose(i); } }, n))), E('div.aksi-foto', null, E('button.btn', { klik: tutup }, 'Batal'), E('button.btn.merah', { id: 'bJepret', klik: jepret }, 'Jepret'))); bar.hidden = true; document.body.append(bar, angka, kilat);
    addEventListener('keydown', e => { if (aktif && e.key === 'Escape') tutup(); });
  }
  function buka() { pasang(); NTB.teman.tutupKartu(); NTB.ui.chat.tutup(); aktif = true; H.classList.add('mode-foto'); bar.hidden = false; pose(1); }
  function tutup() { if (!aktif) return; aktif = false; clearInterval(hitung); hitung = null; document.getElementById('hitungFoto').textContent = ''; H.classList.remove('mode-foto'); bar.hidden = true; if (ctx) pose(0); }
  function jepret() {
    if (hitung) return; let n = 3; const a = document.getElementById('hitungFoto'); a.textContent = n; A.tik(); document.getElementById('bJepret').disabled = true;
    hitung = setInterval(() => { n--; if (n > 0) { a.textContent = n; A.tik(); return; } clearInterval(hitung); hitung = null; a.textContent = ''; document.getElementById('bJepret').disabled = false; if (!ctx) return; const k = document.getElementById('kilatFoto'); k.classList.remove('nyala'); void k.offsetWidth; k.classList.add('nyala'); A.desis(9000, 0.08, 0.4); A.nada(1800, 900, 0.06, 0.12); const c = polaroid(); tutup(); hasil(c); }, 800);
  }
  const wrap = (g, s, w, maks) => { const L = ['']; for (const k of s.split(' ')) { const c = L[L.length - 1], q = c ? c + ' ' + k : k; if (g.measureText(q).width > w && c) L.push(k); else L[L.length - 1] = q; } return L.slice(0, maks); };
  function polaroid() {
    const cv = ctx.layar().cv, s = ctx.layar().skala, W = 1080, PW = 984, PH = 846, X = 48; let cw = Math.min(cv.width, cv.height * PW / PH), ch = cw * PH / PW; const sx = U.clamp(ctx.aku.sx * s - cw / 2, 0, cv.width - cw), sy = cv.height - ch;
    const c = U.canvas(W, 1240), g = c.getContext('2d'); g.fillStyle = '#fffaf0'; g.fillRect(0, 0, W, 1240); g.fillStyle = '#efe4cd'; g.fillRect(0, 1232, W, 8); g.fillRect(1072, 0, 8, 1240); g.fillStyle = '#2a1420'; g.fillRect(X - 4, 44, PW + 8, PH + 8); g.imageSmoothingEnabled = false; g.drawImage(cv, sx, sy, cw, ch, X, 48, PW, PH);
    const d = new Date(ctx.kini()), z = o => new Intl.DateTimeFormat('id-ID', { timeZone: 'Asia/Jakarta', ...o }).format(d), waktu = z({ day: 'numeric', month: 'long', year: 'numeric' }) + ', ' + z({ hour: '2-digit', minute: '2-digit', hour12: false }) + ' ' + NTB.config.labelZona;
    const sisa = Math.floor((Date.parse(NTB.config.target) - d) / 1000), lagi = sisa <= 0 ? 'Selamat Tahun Baru 2027!' : sisa >= 86400 ? `${Math.floor(sisa / 86400)} hari ${Math.floor(sisa / 3600) % 24} jam lagi` : sisa >= 3600 ? `${Math.floor(sisa / 3600)} jam ${Math.floor(sisa / 60) % 60} menit lagi` : `${Math.ceil(sisa / 60)} menit lagi`;
    const P = [...ctx.pemain.values()].filter(p => p !== ctx.aku && p.tampak && p.sx * s > sx && p.sx * s < sx + cw).sort((a, b) => Math.abs(a.x - ctx.aku.x) - Math.abs(b.x - ctx.aku.x)), nama = [ctx.aku, ...P].map(p => p.nama), ekor = nama.length > 10 ? ` dan ${nama.length - 10} lainnya` : '';
    g.textAlign = 'left'; g.textBaseline = 'alphabetic'; g.fillStyle = '#2a1420'; g.font = "700 62px 'Jersey 15',monospace"; g.fillText('Nunggu 2027 di Plaza Nusantara', X, 984); g.font = "400 38px 'Jersey 15',monospace"; g.fillStyle = '#6b4b48'; g.fillText(waktu, X, 1034); g.fillStyle = '#2a1420'; g.font = "400 36px 'Jersey 15',monospace"; wrap(g, 'Bareng: ' + nama.slice(0, 10).join(', ') + ekor, 700, 3).forEach((r, i) => g.fillText(r, X, 1092 + i * 42));
    // cap merah
    g.save(); g.translate(900, 1118); g.rotate(-0.12); g.strokeStyle = g.fillStyle = 'rgba(200,42,36,.86)'; g.lineWidth = 6; g.strokeRect(-128, -58, 256, 116); g.lineWidth = 2; g.strokeRect(-118, -48, 236, 96); g.textAlign = 'center'; g.font = "700 60px 'Jersey 15',monospace"; g.fillText('2027', 0, 6); g.font = "400 27px 'Jersey 15',monospace"; g.fillText(lagi, 0, 36, 220); g.restore(); return c;
  }
  /* tombol Bagikan (kalau didukung perangkat) dan Download untuk gambar PNG; juga dipakai photobox */
  NTB.tombolFoto = (png, awalan, id) => {
    const s = atob(png.split(',')[1]), a = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) a[i] = s.charCodeAt(i); const blob = new Blob([a], { type: 'image/png' }), d = new Date(), nama = `${awalan}-${[d.getMonth() + 1, d.getDate(), d.getHours(), d.getMinutes(), d.getSeconds()].map(v => String(v).padStart(2, '0')).join('')}.png`, berkas = () => new File([blob], nama, { type: 'image/png' }), bisa = !!(navigator.canShare && navigator.canShare({ files: [berkas()] }));
    return [bisa ? E('button.btn.kuning', { klik: () => navigator.share({ files: [berkas()], title: 'Nunggu 2027 Bareng-Bareng' }).catch(() => {}) }, 'Bagikan') : null, E('button.btn.merah', { id, klik: () => { const u = URL.createObjectURL(blob), l = E('a', { href: u, download: nama }); document.body.append(l); l.click(); l.remove(); setTimeout(() => URL.revokeObjectURL(u), 20000); NTB.ui.toast('Foto diunduh.'); } }, 'Download Foto')];
  };
  function hasil(c) {
    panel = panel || NTB.panel('Foto Bareng 2027', { id: 'mFoto', lebar: 560 }); const png = c.toDataURL('image/png');
    panel.isikan(E('img.hasil-foto', { src: png, alt: 'Polaroid bertuliskan Nunggu 2027 di Plaza Nusantara' }), E('div.kaki', null, E('button.btn', { klik: () => { panel.tutup(); buka(); } }, 'Foto lagi'), NTB.tombolFoto(png, 'nunggu-2027', 'bUnduhFoto')), NTB.hp() ? E('p.kecil.tengah-teks', null, 'Bisa juga tekan lama fotonya untuk menyimpan.') : null); panel.buka();
  }
  NTB.foto = NTB.fitur.pasang({ buka, aktif: () => aktif, mulai(c) { ctx = c; }, berhenti() { tutup(); if (panel) panel.tutup(); ctx = null; }, tuts(k) { if (k !== 'KeyP') return false; if (aktif) jepret(); else buka(); return true; } });
})();
