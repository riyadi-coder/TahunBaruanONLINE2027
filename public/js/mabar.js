/* Mabar: meja 2-3 orang dengan undangan, bot pengganti, dan tiga permainan di folder mabar/.
   Data meja/{ruang}/{id}: {host, game, status: 'tunggu'|'main', ronde, seed, mulai, t, kursi: {0..2: {uid, nama, look, nilai, bot}}, rebut: {n: uid}}
   Host menjalankan bot. Setiap pemain mengirim nilainya sendiri, dan semua layar memakai jam server yang sama. */
(function () {
  const U = NTB.util, E = NTB.E, A = NTB.audio, S = NTB.sprites, GAME = {}, URUT = ['karung', 'petasan', 'tambang'], WARNA = NTB.warnaKursi = ['#ff6a5a', '#4fb4ff', '#6fdc8c'];
  let net, db, aku, h, panel, jalur = null, meja = null, kursiku = -1, lepasMeja = null, lepasDaftar = null, terbuka = {}, tampilan = 'depan', main = null, ajakan = null, hasil = null, k = {};
  const kursi = v => Object.entries((v || meja || {}).kursi || {}).filter(q => q[1]).map(([n, q]) => ({ ...q, n: +n, nama: U.bersihTeks(q.nama, 14) || 'Tamu', nilai: Number(q.nilai) || 0 })).sort((a, b) => a.n - b.n);
  const aduHost = () => meja && meja.host === aku.id, toast = t => NTB.ui.toast(t), idAcak = () => Math.random().toString(36).slice(2, 10);
  const dudukku = () => ({ uid: aku.id, nama: aku.nama, look: aku.look, nilai: 0 });

  async function buat(game) {
    const j = `meja/${h.ruang()}/${idAcak()}`;
    try { await db.ubah({ [j]: { host: aku.id, game, status: 'tunggu', ronde: 0, t: net.waktu(), kursi: { 0: dudukku() } } }); } catch (e) { console.warn(e); toast('Meja belum bisa dibuat. Cek koneksi.'); return; }
    db.saatPutus(j); kursiku = 0; pasang(j); if (ajakan) { NTB.teman.undang(ajakan.uid, ajakan.nama, j, game); ajakan = null; }
  }
  async function gabung(j) {
    if (jalur === j) { buka(); return; } if (jalur) await keluar(); const v = await db.baca(j).catch(() => null);
    if (!v || !v.host) { toast('Mejanya sudah ditutup.'); return; } if (v.status !== 'tunggu') { toast('Permainannya sedang berjalan. Coba sebentar lagi.'); return; }
    for (let n = 0; n < 3; n++) { if ((v.kursi || {})[n]) continue; if (await db.klaim(`${j}/kursi/${n}`, dudukku())) { db.saatPutus(`${j}/kursi/${n}`); kursiku = n; pasang(j); buka(); return; } }
    toast('Mejanya sudah penuh.');
  }
  function pasang(j) {
    jalur = j; tampilan = 'meja'; hentikanDaftar(); let ronde = -1;
    lepasMeja = db.dengar(j, v => {
      const dulu = meja; if (!v || !v.host || !kursi(v).some(q => q.uid === aku.id)) { if (dulu) { toast(v && v.host ? 'Kamu keluar dari meja.' : 'Meja ditutup oleh pembuatnya.'); lupakan(); } return; }
      meja = v; if (ronde < 0) ronde = v.status === 'main' ? v.ronde - 1 : v.ronde;
      if (v.status === 'main' && v.ronde > ronde) { ronde = v.ronde; mulaiRonde(); } else if (!main) segar();
    }, e => { console.warn(e); lupakan(); });
  }
  function lupakan() { if (lepasMeja) lepasMeja(); lepasMeja = null; if (jalur) { db.batalPutus(jalur); if (kursiku >= 0) db.batalPutus(`${jalur}/kursi/${kursiku}`); } jalur = meja = main = hasil = null; kursiku = -1; A.redamMusik(false); tampilan = 'depan'; if (panel && panel.terbuka()) buka(); }
  async function keluar() { if (!jalur) return; const j = jalur, t = aduHost() ? j : `${j}/kursi/${kursiku}`; meja = null; lupakan(); await db.ubah({ [t]: null }).catch(() => {}); }
  function tambahBot(b) {
    if (!aduHost() || meja.status !== 'tunggu') return; const isi = kursi(), n = [0, 1, 2].find(i => !isi.some(q => q.n === i)); if (n == null) { toast('Mejanya sudah penuh.'); return; } if (b && isi.some(q => q.uid === b.uid)) return;
    const nama = b ? b.nama : U.pick(['Ujang', 'Wati', 'Tono', 'Mimin', 'Joko'].filter(x => !isi.some(q => q.nama === x))); db.ubah({ [`${jalur}/kursi/${n}`]: { uid: b ? b.uid : 'bot-' + idAcak(), nama, look: b ? b.look : S.acak(), nilai: 0, bot: true } }).catch(() => toast('Bot belum bisa ditambahkan.'));
  }
  function mulaiMeja() {
    const u = { status: 'main', ronde: (meja.ronde || 0) + 1, seed: Math.floor(Math.random() * 1e9), mulai: net.waktu() + 3600, rebut: null }, o = {}; for (const q in u) o[`${jalur}/${q}`] = u[q]; kursi().forEach(q => { o[`${jalur}/kursi/${q.n}/nilai`] = 0; }); db.ubah(o).catch(e => { console.warn(e); toast('Belum bisa dimulai. Coba lagi.'); });
  }
  /* ---------- satu ronde ---------- */
  function mulaiRonde() {
    const def = GAME[meja.game], K = kursi(), d = { def, seed: meja.seed, mulai: meja.mulai, peserta: K, kirimT: 0, terkirim: 0, nilaiku: 0, tik: 4, tamatT: 0, bot: {} }; hasil = null; k = {};
    d.main = def.buat({ kursi: K, saya: K.findIndex(q => q.uid === aku.id), seed: meja.seed, nilai: v => { d.nilaiku = v; }, klaim: i => db.klaim(`${jalur}/rebut/${i}`, aku.id), rebut: () => (meja && meja.rebut) || {} });
    main = d; tampilan = 'main'; A.redamMusik(!!def.sunyi); buka();
  }
  const nilaiKini = d => { const v = kursi(); return d.peserta.map((q, i) => { const s = v.find(x => x.uid === q.uid); if (!s) q.pergi = true; let n = q.uid === aku.id ? d.nilaiku : s ? s.nilai : q.nilai; if (d.def.hitung) n = d.def.hitung(q.uid, (meja && meja.rebut) || {}, d.seed); return (q.nilai = n); }); };
  function langkah(dt) {
    const d = main; if (!d || !meja) return; const now = net.waktu(), t = (now - d.mulai) / 1000, n = nilaiKini(d);
    if (t < 0 && Math.ceil(-t) < d.tik) { d.tik = Math.ceil(-t); if (d.tik <= 3) A.tik(); } if (t >= 0 && d.tik > 0) { d.tik = 0; A.nada(1200, 1210, 0.25, 0.14); }
    if (t < d.def.DURASI) {
      d.main.update(dt, t, k); k.tekan = k.kiriT = k.kananT = false; k.sel = null;
      if (aduHost() && t > 0) d.peserta.forEach(q => { if (q.bot && !q.pergi) { const b = d.bot[q.uid] = d.bot[q.uid] || { nilai: 0, t: 0 }; d.def.bot(b, t, dt, { seed: d.seed, rebut: meja.rebut || {}, klaim: i => db.klaim(`${jalur}/rebut/${i}`, q.uid) }); if (b.nilai !== b.kirim && t - b.t > 0.3) { b.t = t; b.kirim = b.nilai; db.ubah({ [`${jalur}/kursi/${q.n}/nilai`]: b.nilai }).catch(() => {}); } } });
    }
    if (d.nilaiku !== d.terkirim && !d.def.hitung && (now - d.kirimT > 250 || d.nilaiku >= 1000)) { d.kirimT = now; d.terkirim = d.nilaiku; db.ubah({ [`${jalur}/kursi/${kursiku}/nilai`]: d.nilaiku }).catch(() => {}); }
    const c = document.getElementById('cMabar'); if (c) d.main.gambar(c.getContext('2d'), t, n);
    const beres = d.def.selesai && d.peserta.every((q, i) => q.pergi || n[i] >= 1000); if ((t > d.def.DURASI || beres) && !d.tamatT) d.tamatT = now; if (d.tamatT && now - d.tamatT > 1300) tamat(d);
  }
  async function tamat(d) {
    const n = nilaiKini(d), P = d.peserta.map((q, i) => ({ ...q, nilai: n[i] })).sort((a, b) => (a.pergi ? 1 : 0) - (b.pergi ? 1 : 0) || b.nilai - a.nilai); P.forEach((q, i) => { q.juara = i && P[i - 1].nilai === q.nilai && !q.pergi ? P[i - 1].juara : i + 1; });
    const saya = P.find(q => q.uid === aku.id), dapat = saya.nilai > 0 ? d.def.hadiah[saya.juara - 1] : 0; main = null; A.redamMusik(false); hasil = { P, dapat, def: d.def }; tampilan = 'hasil'; if (aduHost()) db.ubah({ [`${jalur}/status`]: 'tunggu' }).catch(() => {}); buka(); if (dapat) A.menang();
    try { await h.hadiah(dapat); } catch (e) { console.warn(e); toast('Hadiah belum tersimpan. Cek koneksi.'); }
  }
  /* ---------- tampilan ---------- */
  function hentikanDaftar() { if (lepasDaftar) { lepasDaftar(); lepasDaftar = null; } }
  function buka() {
    panel = panel || NTB.panel('Mabar', { id: 'mMabar', lebar: 960, tutup: () => { hentikanDaftar(); ajakan = null; if (main || tampilan === 'hasil' || jalur) keluar(); } });
    if (tampilan === 'depan' && !lepasDaftar) lepasDaftar = db.dengar(`meja/${h.ruang()}`, v => { terbuka = v || {}; if (tampilan === 'depan') segar(); }, e => console.warn('Mabar gagal dimuat.', e));
    if (!panel.terbuka()) { h.lepas(); panel.isikan(); panel.el.hidden = false; } gambarPanel(); const b = tampilan === 'main' ? null : panel.isi.querySelector('button:not([disabled])'); if (b && !panel.isi.contains(document.activeElement)) setTimeout(() => b.focus(), tampilan === 'hasil' ? 900 : 0); if (tampilan === 'main' && document.activeElement) document.activeElement.blur();
  }
  const segar = () => { if (panel && panel.terbuka() && tampilan !== 'main') gambarPanel(); };
  const tuts = s => s.split(/(\[[^\]]+\])/).map(q => q[0] === '[' ? E('kbd', null, q.slice(1, -1)) : q);
  const kartuGame = g => E('div.slot', null, NTB.gambar(80, 40, c => g.kartu(c, aku.look)), E('h3', null, g.judul), E('p', null, g.ket), E('div.tarif', null, E('b', null, `Juara 1: ${g.hadiah[0]} petasan`), E('span', null, `Juara 2: ${g.hadiah[1]}, juara 3: ${g.hadiah[2]}. Koinnya sama.`)));
  function gambarPanel() {
    panel.judul(tampilan === 'depan' ? (ajakan ? `Ajak ${ajakan.nama} main apa?` : 'Mabar 2-3 orang') : (GAME[(meja || {}).game || (hasil && hasil.def.id)] || { judul: 'Menyiapkan meja...' }).judul);
    if (tampilan === 'depan') {
      const buka2 = Object.entries(terbuka).filter(([, v]) => v && v.host && v.status === 'tunggu' && GAME[v.game] && kursi(v).length < 3 && net.waktu() - v.t < 3600e3);
      panel.isikan(E('div.tiga', null, URUT.map(id => { const d = kartuGame(GAME[id]); d.append(E('button.btn.merah', { 'data-k': 'b' + id, klik: () => buat(id) }, ajakan ? 'Pilih ini' : 'Buat meja')); return d; })), E('h3', null, 'Meja terbuka di plaza ini'),
        buka2.length ? E('ul.daftar', null, buka2.map(([id, v]) => E('li.baris-orang', null, E('div.tengah-baris', null, E('b', null, GAME[v.game].judul), E('span.kecil', null, kursi(v).map(q => q.nama).join(', ') + ` \u00b7 ${kursi(v).length}/3`)), E('button.btn.kuning', { 'data-k': 'g' + id, klik: () => gabung(`meja/${h.ruang()}/${id}`) }, 'Gabung')))) : E('p.kecil', null, 'Belum ada. Buat meja, lalu undang teman atau tambah bot.'));
    }
    if (tampilan === 'meja' && meja) {
      const K = kursi(), host = aduHost(), ada = new Set(K.map(q => q.uid)), T = NTB.teman.daftar().filter(o => o.on && !ada.has(o.uid)), L = h.pemain().filter(p => p.id !== aku.id && !ada.has(p.id) && !T.some(o => o.uid === p.id)).slice(0, 8), g = GAME[meja.game];
      const undang = (uid, nama, b) => E('button.btn.mini', { 'data-k': 'u' + uid, disabled: K.length > 2, klik: () => NTB.teman.undang(uid, nama, jalur, meja.game) }, nama + (b ? ' (bot)' : ''));
      panel.isikan(E('p', null, g.ket, ' ', E('span.kecil', null, tuts(NTB.hp() ? g.kontrolHP : g.kontrol))), E('div.kursi', null, [0, 1, 2].map(n => { const q = K.find(x => x.n === n); return E('div.kursi-1' + (q ? '' : '.kosong'), { style: `--w:${WARNA[n]}` }, q ? NTB.gambar(26, 36, c => c.drawImage(S.karakter(S.rapikan(q.look)), 0, 0)) : E('span.tanya', null, '?'), E('b', null, q ? q.nama + (q.bot ? ' (bot)' : q.uid === aku.id ? ' (kamu)' : '') : 'Kursi kosong'), q && q.bot && host ? E('button.btn.mini', { 'data-k': 'k' + n, klik: () => db.ubah({ [`${jalur}/kursi/${n}`]: null }) }, 'Keluarkan') : null); })),
        host && K.length < 3 && E('div.undang', null, T.length > 0 && E('div', null, E('span.kecil', null, 'Undang teman: '), T.map(o => undang(o.uid, o.nama, o.bot))), L.length > 0 && E('div', null, E('span.kecil', null, 'Undang pemain di plaza: '), L.map(p => undang(p.id, p.nama, p.bot)))),
        E('div.kaki', null, E('button.btn', { 'data-k': 'keluar', klik: keluar }, host ? 'Bubarkan meja' : 'Keluar'), host && E('button.btn', { 'data-k': 'bot', disabled: K.length > 2, klik: () => tambahBot() }, 'Tambah bot'), host ? E('button.btn.merah', { 'data-k': 'mulai', disabled: K.length < 2, klik: mulaiMeja }, K.length < 2 ? 'Butuh 2 pemain' : 'Mulai') : E('span.kecil', null, 'Menunggu pembuat meja memulai...')));
    }
    if (tampilan === 'main' && main) {
      const m = main.main, dua = main.def.id === 'karung', c = NTB.gambar(m.W, m.H, () => {}); c.id = 'cMabar'; if (dua) c.dataset.tombol = 1; NTB.skalaArena(c, m.W, m.H, 100, 190);
      const arena = E('div.arena-mabar', null, c, NTB.hp() && dua ? E('div.kiri-kanan', null, E('span.btn', null, 'KIRI'), E('span.btn', null, 'KANAN')) : null, E('p.kecil.tengah-teks', null, tuts(NTB.hp() ? main.def.kontrolHP : main.def.kontrol)));
      c.onpointerdown = panel.el.onpointerdown = null; (NTB.hp() ? panel.el : c).onpointerdown = e => { if (NTB.hp()) { if (!main || e.target.closest('button')) return; e.preventDefault(); if (dua) { if (e.clientX < innerWidth / 2) k.kiriT = true; else k.kananT = true; return; } } const r = c.getBoundingClientRect(); k.tekan = true; k.mx = (e.clientX - r.left) / r.width * m.W; k.my = (e.clientY - r.top) / r.height * m.H; if (main && main.main.sel) k.sel = main.main.sel(k.mx, k.my); }; panel.isikan(arena);
    }
    if (tampilan === 'hasil' && hasil) {
      const host = aduHost(); panel.isikan(E('ol.podium', null, hasil.P.map(q => E('li' + (q.uid === aku.id ? '.aku' : ''), null, E('b.juara', null, String(q.juara)), NTB.wajah(q.look), E('b.tengah-baris', null, q.nama + (q.bot ? ' (bot)' : q.uid === aku.id ? ' (kamu)' : '')), E('span', null, q.pergi ? 'Keluar' : hasil.def.tulis(q.nilai))))),
        E('p.besar.tengah-teks', null, hasil.dapat ? `+${hasil.dapat} petasan, +${hasil.dapat} koin` : 'Belum dapat hadiah'), E('div.kaki', null, E('button.btn', { 'data-k': 'selesai', klik: () => panel.tutup() }, 'Kembali ke plaza'), E('button.btn.merah', { 'data-k': 'lagi', klik: () => { hasil = null; tampilan = 'meja'; gambarPanel(); } }, host ? 'Main lagi' : 'Kembali ke meja')));
    }
  }
  const SEL = { KeyQ: 0, KeyW: 1, KeyE: 2, KeyA: 3, KeyS: 4, KeyD: 5, KeyZ: 6, KeyX: 7, KeyC: 8, Numpad7: 0, Numpad8: 1, Numpad9: 2, Numpad4: 3, Numpad5: 4, Numpad6: 5, Numpad1: 6, Numpad2: 7, Numpad3: 8 };
  addEventListener('keydown', e => { if (!main || !panel.terbuka()) return; if (e.key === 'Escape') { panel.tutup(); return; } if (e.repeat) { if (/^(Space|Arrow)/.test(e.code)) e.preventDefault(); return; } if (e.code === 'KeyA' || e.code === 'ArrowLeft') k.kiriT = true; if (e.code === 'KeyD' || e.code === 'ArrowRight') k.kananT = true; if (e.code === 'Space') k.tekan = true; if (e.code in SEL) k.sel = SEL[e.code]; if (/^(Space|Arrow|Key|Numpad)/.test(e.code) && !e.ctrlKey && !e.metaKey) e.preventDefault(); });
  NTB.mabar = {
    pasangGame(d) { GAME[d.id] = d; }, nama: id => (GAME[id] || { judul: 'mabar' }).judul, WARNA, bermain: () => !!main, async tinggalkan() { hentikanDaftar(); await keluar(); if (panel) panel.tutup(); }, rekan: () => (meja && aku ? kursi().map(q => q.uid) : []), langkah, segar, tambahBot, gabung,
    mulai(ctx) { ({ net, aku, h } = ctx); db = net.db; },
    /* orang: {uid, nama} yang langsung diundang begitu meja dibuat */
    buka(orang) { if (jalur) { if (orang) NTB.teman.undang(orang.uid, orang.nama, jalur, meja.game); } else { ajakan = orang || null; tampilan = 'depan'; } buka(); },
    async berhenti() { hentikanDaftar(); await keluar(); if (panel) panel.tutup(); aku = null; }
  };
})();
