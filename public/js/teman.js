/* Pertemanan: cari pemain, kirim/terima permintaan, status online, dan undangan mabar.
   Di mode lokal, bot ikut bisa dijadikan teman supaya semua alur dapat dites sendirian. */
(function () {
  const U = NTB.util, E = NTB.E, UI = () => NTB.ui;
  let net, db, aku, h, lepas = [], pantau = {}, teman = {}, minta = {}, terkirim = {}, daring = {}, lihatUndangan = {}, panel, hasilCari = null, kartu = null, tunda = [], undangT = {}, diamkan = {}; const kartuUndang = new Map();
  /* ID pendek 6 huruf yang selalu sama untuk satu akun */
  const kode = uid => { let a = 2166136261, s = ''; for (const c of uid) a = Math.imul(a ^ c.charCodeAt(0), 16777619) >>> 0; for (let i = 0; i < 6; i++) { s += 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[a % 32]; a = Math.imul(a ^ (a >>> 15), 2246822519) >>> 0; } return s; };
  const kunciNama = n => n.toLowerCase().trim();
  const bots = () => net.jenis === 'lokal' ? [...(net.bot || []).map(b => ({ uid: b.id, nama: b.s.nama, look: b.s.look, hidup: true })), { uid: 'botLibur', nama: 'Budi', look: { kulit: 2, gaya: 1, baju: 3 }, hidup: false }] : [];
  const bot = uid => bots().find(b => b.uid === uid), aktif = uid => bot(uid) ? bot(uid).hidup : !!daring[uid];
  const nanti = (f, ms) => tunda.push(setTimeout(f, ms));

  function mulai(ctx) {
    ({ net, aku, h } = ctx); db = net.db; lepas = []; pantau = {}; teman = {}; minta = {}; terkirim = {}; daring = {}; lihatUndangan = {}; undangT = {}; diamkan = {}; const saya = aku.id;
    const gagal = e => console.warn('Fitur teman gagal dimuat.', e);
    umumkan(); hadir(); if (net.jenis === 'lokal') { const i = setInterval(hadir, 3000); lepas.push(() => clearInterval(i)); }
    lepas.push(db.dengar('teman/' + saya, v => { teman = v || {}; pantauStatus(); if (Object.keys(teman).length) NTB.misi.catat('teman', 1); segar(); }, gagal));
    lepas.push(db.dengar('permintaan/' + saya, v => { for (const d in v || {}) if (NTB.aman.diblokir(d)) { delete v[d]; tolak(d); } const baru = Object.keys(v || {}).filter(k => !minta[k]); minta = v || {}; if (baru.length && !NTB.mabar.bermain()) { UI().toast(`${U.bersihTeks(minta[baru[0]].nama, 14)} ingin berteman denganmu.`); NTB.audio.pop(); } segar(); }, gagal));
    lepas.push(db.dengar('undangan/' + saya, v => { for (const d in v || {}) { const u = v[d]; if (NTB.aman.diblokir(d)) { db.ubah({ [`undangan/${saya}/${d}`]: null }).catch(() => {}); continue; } if (net.waktu() - u.t > 60000 || lihatUndangan[d] === u.t) continue; lihatUndangan[d] = u.t; tampilUndangan(d, u); } }, gagal));
    if (net.jenis === 'lokal') nanti(() => { if (!Object.keys(teman).length && !Object.keys(minta).length && bot('bot1')) db.ubah({ [`permintaan/${saya}/bot1`]: { nama: bot('bot1').nama, kode: kode('bot1'), t: net.waktu() } }); }, 14000);
  }
  const umumkan = () => db.ubah({ ['direktori/' + aku.id]: { nama: aku.nama, cari: kunciNama(aku.nama), kode: kode(aku.id) } }).catch(e => console.warn('Direktori pemain belum bisa ditulis.', e));
  const hadir = () => { db.saatPutus('online/' + aku.id); return db.ubah({ ['online/' + aku.id]: { ruang: /^ronda-/.test(h.ruang()) ? 'privat' : h.ruang() || '-', t: net.waktu() } }).catch(() => {}); };
  function pantauStatus() {
    for (const id in teman) if (!pantau[id] && !bot(id)) pantau[id] = db.dengar('online/' + id, v => { const on = !!v && (net.jenis !== 'lokal' || net.waktu() - v.t < 10000); if (daring[id] !== on) { daring[id] = on; segar(); } }, () => {});
    for (const id in pantau) if (!teman[id]) { pantau[id](); delete pantau[id]; delete daring[id]; }
  }
  async function kirimMinta(uid, nama) {
    if (uid === aku.id) { UI().toast('Itu ID kamu sendiri.'); return; } if (teman[uid]) { UI().toast(nama + ' sudah jadi temanmu.'); return; } if (minta[uid]) return terima(uid);
    try {
      if (bot(uid)) { nanti(() => db.ubah({ [`teman/${aku.id}/${uid}`]: { nama, t: net.waktu() } }).then(() => UI().toast(nama + ' menerima permintaanmu.')), 1600); }
      else await db.ubah({ [`permintaan/${uid}/${aku.id}`]: { nama: aku.nama, kode: kode(aku.id), t: net.waktu() } });
      terkirim[uid] = true; UI().toast('Permintaan dikirim ke ' + nama + '.'); segar();
    } catch (e) { console.warn(e); UI().toast('Permintaan belum terkirim. Coba lagi.'); }
  }
  async function terima(uid) {
    const m = minta[uid], t = net.waktu(), u = { [`teman/${aku.id}/${uid}`]: { nama: U.bersihTeks(m.nama, 14) || 'Teman', t }, [`permintaan/${aku.id}/${uid}`]: null }; if (!bot(uid)) u[`teman/${uid}/${aku.id}`] = { nama: aku.nama, t };
    try { await db.ubah(u); UI().toast(`${m.nama} sekarang temanmu.`); } catch (e) { console.warn(e); UI().toast('Belum berhasil diterima. Coba lagi.'); }
  }
  const tolak = uid => db.ubah({ [`permintaan/${aku.id}/${uid}`]: null }).catch(() => {});
  const hapus = uid => db.ubah(bot(uid) ? { [`teman/${aku.id}/${uid}`]: null } : { [`teman/${aku.id}/${uid}`]: null, [`teman/${uid}/${aku.id}`]: null }).catch(() => UI().toast('Belum terhapus. Coba lagi.'));
  async function cari(q) {
    q = U.bersihTeks(q, 14); if (!q) return; const K = q.toUpperCase(), n = kunciNama(q); hasilCari = 'cari'; segar();
    try { const [a, b] = await Promise.all([db.cari('direktori', 'kode', K), db.cari('direktori', 'cari', n)]); const o = { ...a, ...b }; delete o[aku.id]; hasilCari = [...Object.entries(o).map(([uid, v]) => ({ uid, nama: U.bersihTeks(v.nama, 14), kode: v.kode })), ...bots().filter(x => kode(x.uid) === K || kunciNama(x.nama) === n).map(x => ({ uid: x.uid, nama: x.nama, kode: kode(x.uid), bot: true }))]; }
    catch (e) { console.warn(e); hasilCari = 'gagal'; } segar();
  }
  /* ---------- undangan mabar ---------- */
  async function undang(uid, nama, meja, game) {
    if (game !== 'ronda' && bot(uid)) { UI().toast(nama + ' (bot) sedang menuju meja...'); nanti(() => NTB.mabar.tambahBot(bot(uid)), 1100); return; }
    const sisa = Math.ceil(((undangT[uid] || 0) + JEDA_UNDANG - Date.now()) / 1000); if (sisa > 0) { UI().toast(`${nama} baru saja diundang. Coba lagi ${sisa} detik lagi.`); return; } undangT[uid] = Date.now();
    try { await db.ubah({ [`undangan/${uid}/${aku.id}`]: { nama: aku.nama, meja, game, t: net.waktu() } }); UI().toast('Undangan dikirim ke ' + nama + '.'); } catch (e) { console.warn(e); if (!/sering/.test(e.message)) delete undangT[uid]; UI().toast(/sering/.test(e.message) ? `${nama} baru saja diundang. Tunggu sebentar.` : 'Undangan belum terkirim. Coba lagi.'); }
  }
  /* Satu pengirim satu kartu, paling banyak dua kartu, hilang sendiri setelah 10 detik. Ajakan ulang mengganti isi kartunya tanpa menambah waktu.
     Ajakan dari orang yang sama tidak muncul dulu selama 10 detik kalau didiamkan, atau 30 detik kalau ditolak. */
  const LAMA_UNDANG = 10000, JEDA_UNDANG = 10000;
  function tutupUndangan(dari) { const q = kartuUndang.get(dari); if (!q) return; clearTimeout(q.jam); q.el.remove(); kartuUndang.delete(dari); }
  const tutupSemuaUndangan = () => [...kartuUndang.keys()].forEach(tutupUndangan);
  function tampilUndangan(dari, u) {
    db.ubah({ [`undangan/${aku.id}/${dari}`]: null }).catch(() => {}); if (NTB.mabar.bermain() || Date.now() < (diamkan[dari] || 0) || u.meja === h.ruang()) return;
    const lama = kartuUndang.get(dari); if (!lama && kartuUndang.size >= 2) return; const sudah = jeda => { diamkan[dari] = Date.now() + jeda; tutupUndangan(dari); }, ikut = () => {
      tutupSemuaUndangan(); if (u.game === 'ronda' && /^ronda-[a-z0-9]{4}$/.test(u.meja)) { NTB.ronda.masuk(u.meja.slice(6)); return; } if (typeof u.meja === 'string' && /^meja\/[a-z0-9-]{1,20}\/[a-z0-9]{1,12}$/.test(u.meja)) h.gabung(u.meja);
    };
    const el = E('div.kartu.undangan', { role: 'alert' }, E('div', null, E('b', null, NTB.saring(U.bersihTeks(u.nama, 14)) || 'Tamu'), u.game === 'ronda' ? ` mengajakmu ke Pos Ronda ${String(u.meja).slice(6).toUpperCase()}` : ' mengajakmu main ' + NTB.mabar.nama(u.game)), E('button.btn.merah', { klik: ikut }, 'Ikut'), E('button.btn', { klik: () => sudah(30000) }, 'Nanti'), E('i.waktu-undangan'));
    const mulaiT = lama ? lama.t : Date.now(), sisa = Math.max(500, LAMA_UNDANG - (Date.now() - mulaiT)); el.lastChild.style.animationDelay = -(LAMA_UNDANG - sisa) + 'ms'; if (lama) { clearTimeout(lama.jam); lama.el.replaceWith(el); } else { document.getElementById('undangan').append(el); NTB.audio.menang(); } kartuUndang.set(dari, { el, t: mulaiT, jam: setTimeout(() => sudah(10000), sisa) });
  }
  /* ---------- tampilan ---------- */
  function segar() { const n = Object.keys(minta).length, l = document.getElementById('lTeman'); l.hidden = !n; l.textContent = n; if (panel && panel.terbuka()) isi(); NTB.mabar.segar(); }
  function daftar() { return Object.entries(teman).map(([uid, v]) => ({ uid, nama: U.bersihTeks(v.nama, 14) || 'Teman', on: aktif(uid), bot: !!bot(uid) })).sort((a, b) => b.on - a.on || a.nama.localeCompare(b.nama)); }
  let medan = null;
  function isi() {
    if (!medan) { const i = E('input', { maxlength: '14', placeholder: 'Nama atau ID pemain', 'aria-label': 'Cari nama atau ID pemain', autocomplete: 'off' }); medan = E('form.cari', null, i, E('button.btn.merah', null, 'Cari')); medan.onsubmit = e => { e.preventDefault(); cari(i.value); }; }
    const M = Object.entries(minta), T = daftar(), baris = (k, nama, ket, ...tombol) => E('li.baris-orang', null, E('div.tengah-baris', null, E('b', null, nama), E('span.kecil', null, ket)), ...tombol);
    const ketik = document.activeElement === medan.firstChild; panel.isikan(
      E('p', null, 'ID kamu: ', E('b.kode', null, kode(aku.id)), E('span.kecil', null, '  Bagikan supaya temanmu bisa mencarimu.')), medan,
      hasilCari && E('ul.daftar', null, hasilCari === 'cari' ? E('li.kecil', null, 'Mencari...') : hasilCari === 'gagal' ? E('li.kecil', null, 'Pencarian gagal. Cek koneksi.') : !hasilCari.length ? E('li.kecil', null, 'Tidak ketemu. Tulis nama lengkap persis seperti di game, atau pakai ID.') : hasilCari.map(o => baris(o.uid, o.nama + (o.bot ? ' (bot)' : ''), 'ID ' + o.kode, teman[o.uid] ? E('span.kecil', null, 'Sudah teman') : E('button.btn.merah', { disabled: !!terkirim[o.uid], 'data-k': 'c' + o.uid, klik: () => kirimMinta(o.uid, o.nama) }, terkirim[o.uid] ? 'Terkirim' : 'Tambah')))),
      M.length > 0 && E('h3', null, 'Permintaan masuk'), M.length > 0 && E('ul.daftar', null, M.map(([uid, m]) => baris(uid, U.bersihTeks(m.nama, 14), 'ID ' + U.bersihTeks(m.kode, 6), E('button.btn.merah', { 'data-k': 't' + uid, klik: () => terima(uid) }, 'Terima'), E('button.btn', { 'data-k': 'x' + uid, klik: () => tolak(uid) }, 'Tolak')))),
      E('h3', null, `Daftar teman (${T.length})`), T.length ? E('ul.daftar', null, T.map(o => baris(o.uid, o.nama + (o.bot ? ' (bot)' : ''), E('span.status' + (o.on ? '.on' : ''), null, o.on ? 'Online' : 'Offline'), E('button.btn.kuning', { disabled: !o.on, 'data-k': 'm' + o.uid, klik: () => { panel.tutup(); h.ajak(o.uid, o.nama); } }, 'Ajak mabar'), E('button.btn.mini', { 'data-k': 'h' + o.uid, 'aria-label': 'Hapus teman ' + o.nama, klik: () => hapus(o.uid) }, 'Hapus')))) : E('p.kecil', null, 'Belum ada teman. Klik karakter pemain di plaza, atau cari lewat nama dan ID.'));
    if (ketik) medan.firstChild.focus();
  }
  /* kartu kecil saat karakter pemain lain diklik */
  function profil(p, x, y) {
    tutupKartu(); const sudah = teman[p.id]; kartu = E('div.kartu.kartu-orang', { role: 'dialog', 'aria-label': 'Pemain ' + p.nama }, NTB.wajah(p.look), E('div', null, E('b.nama', null, p.nama + (p.bot ? ' (bot)' : '')), E('div.kecil', null, 'ID ' + kode(p.id)), E('div.baris-tombol', null,
      sudah ? E('span.kecil', null, 'Temanmu') : E('button.btn.mini.merah', { disabled: !!terkirim[p.id], klik: () => { kirimMinta(p.id, p.nama); tutupKartu(); } }, terkirim[p.id] ? 'Terkirim' : 'Tambah teman'), E('button.btn.mini.kuning', { klik: () => { tutupKartu(); h.ajak(p.id, p.nama); } }, 'Ajak mabar'), NTB.bak.kosong(p) > 0 && E('button.btn.mini.hijau', { klik: () => { tutupKartu(); NTB.bak.ikut(p); } }, 'Ikut naik'), NTB.bak.penumpangku(p) && E('button.btn.mini', { klik: () => { tutupKartu(); NTB.bak.turunkan(p); } }, 'Turunkan'), !p.bot && E('button.btn.mini', { klik: () => { NTB.aman.bisukan(p.id, p.nama); tutupKartu(); } }, NTB.aman.dibisukan(p.id) ? 'Dengarkan' : 'Bisukan'), !p.bot && (NTB.aman.diblokir(p.id) ? E('button.btn.mini', { klik: () => { NTB.aman.bukaBlokir(p.id, p.nama); tutupKartu(); } }, 'Buka blokir') : E('button.btn.mini', { klik: () => { NTB.aman.blokir(p.id, p.nama); tutupKartu(); } }, 'Blokir')), !p.bot && E('button.btn.mini', { klik: () => { NTB.aman.lapor(p.id, p.nama, h.ruang()); tutupKartu(); } }, 'Lapor'), E('button.btn.mini', { klik: tutupKartu }, 'Tutup'))));
    document.getElementById('hud').append(kartu); const r = kartu.getBoundingClientRect(); kartu.style.left = U.clamp(x - r.width / 2, 12, innerWidth - r.width - 12) + 'px'; kartu.style.top = U.clamp(y - r.height - 18, 12, innerHeight - r.height - 90) + 'px';
  }
  function tutupKartu() { if (kartu) { kartu.remove(); kartu = null; } }
  NTB.teman = {
    mulai, umumkan: () => db && umumkan(), hadir: () => aku && hadir(), kode, daftar, undang, profil, tutupKartu, tutupSemuaUndangan, putus(id) { tutupUndangan(id); if (teman[id]) hapus(id); if (minta[id]) tolak(id); },
    berhenti() { lepas.forEach(f => f()); Object.values(pantau).forEach(f => f()); tunda.forEach(clearTimeout); tunda = []; pantau = {}; hasilCari = null; tutupKartu(); if (panel) panel.tutup(); tutupSemuaUndangan(); if (db && aku) { db.ubah({ ['online/' + aku.id]: null }).catch(() => {}); } aku = null; },
    buka() { panel = panel || NTB.panel('Teman', { id: 'mTeman', lebar: 680 }); isi(); panel.buka(); }
  };
})();
