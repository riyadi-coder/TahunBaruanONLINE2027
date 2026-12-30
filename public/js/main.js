/* Alur utama: masuk, plaza, input, hitung mundur, dan perayaan. */
(function () {
  const U = NTB.util, S = NTB.sprites, C = NTB.config, UI = NTB.ui, A = NTB.audio;
  const cv = document.getElementById('layar'), g = cv.getContext('2d');
  const target = Date.parse(C.target), pemain = new Map(), api = new NTB.KembangApi(), tombol = {};
  const ketik = () => /INPUT|TEXTAREA/.test((document.activeElement || {}).tagName || '');
  let net, aku = null, stok = 0, ruang = '', nyambung = false, buf, b, skala, VW, VH, latar, cam = NTB.DUNIA / 2, t = 0;
  let sim = null, apiOtomatis = 0, tikAkhir = -1, tesWaktu = '', jingle = false, kirimT = 0, kirimAkhir = '', chatT = 0, nyalaT = 0, papanSembunyi = false, urutChat = 0, masukT = 0, jp = U.store.get('jenisPetasan', 0) % 6, klaksonT = 0, meter = 0, toaT = 6, tikus = null; const J = NTB.petasan.JENIS, KD = NTB.kendaraan.DAFTAR, MKN = NTB.jajanan; let efek = [];
  const konfeti = [], LEBAR_PLAZA = NTB.DUNIA;

  function ukur() {
    const dpr = window.devicePixelRatio || 1, hp = NTB.hp(), tinggi = innerHeight - NTB.tinggiDek(), w = Math.round(innerWidth * dpr), h = Math.round(tinggi * dpr);
    skala = Math.max(1, Math.round(h / 255), Math.ceil(w / NTB.DUNIA)); while (skala > 1 && w / skala < (hp ? 186 : 300)) skala--;
    VW = Math.ceil(w / skala); VH = Math.ceil(h / skala); cv.width = w; cv.height = h; cv.style.width = innerWidth + 'px'; cv.style.height = tinggi + 'px';
    buf = U.canvas(VW, VH); b = buf.getContext('2d'); if (latar) latar.ukur(VW, VH); else latar = new NTB.Latar(VW, VH, faseJam());
    latar.papanY = NTB.tegak() && aku ? Math.ceil(64 * dpr / skala) : 5; const k = latar.kotakPapan, css = document.documentElement.style; css.setProperty('--papan-kanan', (k.x + k.w + 2) * skala / dpr + 'px'); css.setProperty('--papan-atas', k.y * skala / dpr + 'px'); css.setProperty('--papan-tengah', (k.x + k.w / 2) * skala / dpr + 'px'); css.setProperty('--papan-bawah', (k.y + k.h + (NTB.peta === 'ronda' ? 4 : 15)) * skala / dpr + 'px');
  }
  /* plaza atau Pos Ronda (room privat). Dipanggil setiap kali ruang berganti. */
  function gantiPeta(r) {
    const baru = /^ronda-/.test(r) ? 'ronda' : 'plaza'; if (baru === (NTB.peta || 'plaza')) return; NTB.peta = baru; NTB.DUNIA = baru === 'ronda' ? NTB.LEBAR_RONDA : LEBAR_PLAZA;
    latar = new (baru === 'ronda' ? NTB.LatarRonda : NTB.Latar)(VW, VH, faseKini()); efek = []; tikus = null; Object.assign(api, new NTB.KembangApi()); if (aku) aku.x = baru === 'ronda' && aku.x > 390 ? U.rnd(200, 370) : U.clamp(aku.x, 20, NTB.DUNIA - 20); ukur(); cam = aku ? U.clamp(aku.x, VW / 2, NTB.DUNIA - VW / 2) : NTB.DUNIA / 2;
  }
  addEventListener('resize', () => { if (NTB.hp() && ketik() && cv.style.width === innerWidth + 'px') return; ukur(); }); ukur();

  /* ---------- waktu ---------- */
  const kini = () => net ? net.waktu() : Date.now();
  function jam() {
    if (sim) { const s = Math.ceil((sim.sampai - performance.now()) / 1000); return s > 0 ? { sisa: s, status: 'simulasi', lewat: -s } : { sisa: 0, status: 'pesta', lewat: (performance.now() - sim.sampai) / 1000 }; }
    const s = (target - kini()) / 1000; return s > 0 ? { sisa: Math.ceil(s), status: 'normal', lewat: -s } : { sisa: 0, status: 'pesta', lewat: -s };
  }

  /* Suasana ikut jam perangkat, kecuali dipilih lewat tombol tes. Simulasi 2027 dimainkan malam hari. */
  function faseJam() { const d = new Date(); return NTB.Latar.dariJam(d.getHours() + d.getMinutes() / 60); }
  const faseKini = () => tesWaktu || (sim ? 'malam' : faseJam());

  /* ---------- pemain ---------- */
  const lantai = d => VH - 62 + d * 30, SUMBU = 0.85;
  const tinggiLompat = p => { if (p.pose === 2 && !p.kend && !p.ikut && !p.jalan) return 11; const u = p.lompat ? (t - p.lompat) / 0.45 : 1; return u < 1 ? Math.round(Math.sin(u * Math.PI) * 13) : 0; };
  /* titik ujung sumbu petasan yang sedang dipegang, dalam koordinat dunia */
  const tangan = p => ({ x: p.x + (8.5 + duduk(p)[0]) * p.arah, y: Math.round(lantai(p.d)) - 18 + duduk(p)[1] - tinggiLompat(p) - (p.jalan ? Math.floor(p.langkah * 8) % 2 : 0) });
  /* ---------- penumpang motor roda tiga ----------
     Penumpang menyimpan ikut = 'kursi:idSopir'. Posisinya selalu mengikuti sopir di setiap layar, jadi tidak perlu dikirim. */
  const BAK = NTB.kendaraan.BAK, KURSI = NTB.kendaraan.KURSI;
  const sopir = p => { const q = p.ikut && pemain.get(p.ikut.slice(2)); return q && q !== p && q.kend === BAK && !q.ikut ? q : null; };
  const penumpang = q => q.kend === BAK && !q.ikut ? [...pemain.values()].filter(p => p.ikut && p.ikut.slice(2) === q.id) : [];
  const duduk = p => sopir(p) ? KURSI[p.ikut[0] - 1] : KD[p.kend || 0].duduk;
  const kursiKosong = q => { if (!aku || aku.ikut || q === aku || q.kend !== BAK || q.ikut || NTB.aman.diblokir(q.id)) return 0; const isi = penumpang(q).map(p => +p.ikut[0]); return [1, 2].find(k => !isi.includes(k)) || 0; };
  const bakDekat = () => [...pemain.values()].filter(q => Math.abs(q.x - aku.x) < 60 && kursiKosong(q)).sort((a, c) => Math.abs(a.x - aku.x) - Math.abs(c.x - aku.x))[0];
  function ikut(q) {
    const k = kursiKosong(q); if (!k) { UI.toast('Baknya sudah penuh.'); return; } if (Math.abs(q.x - aku.x) > 160) { UI.toast(`Dekati ${q.nama} dulu untuk ikut naik.`); return; }
    aku.kend = 0; aku.v = aku.w = 0; aku.ikut = k + ':' + q.id; A.lompat(); segarKonteks(); siar(true); UI.toast(NTB.hp() ? `Kamu naik di bak ${q.nama}. Ketuk Turun kalau mau turun.` : `Kamu naik di bak ${q.nama}. Tekan I untuk turun.`);
  }
  function turun(pesan) { if (!aku || !aku.ikut) return; delete aku.ikut; aku.x = U.clamp(aku.x - 34 * aku.arah, 12, NTB.DUNIA - 12); A.lompat(); segarKonteks(); siar(true); if (pesan) UI.toast(pesan); }
  const tombolIkut = () => { if (aku.ikut) { turun(); return; } const q = bakDekat(); if (q) ikut(q); };
  NTB.bak = { kosong: kursiKosong, ikut, penumpangku: p => !!aku && sopir(p) === aku, turunkan: p => net.turunkan(p.id) };
  function papanDari(p, s, id) { const v = U.bersihTeks(s.pp, 24); if (v && v !== p.ppAsli) NTB.aman.ingat(id, U.bersihTeks(s.nama, 14), '[papan] ' + v); p.ppAsli = v; return v && NTB.saring(v); }
  function terima(id, s, posisi) {
    if (!s || typeof s !== 'object') return;
    let x = U.clamp(Number(s.x) || 0, 8, NTB.DUNIA - 8), d = U.clamp(Number(s.d) || 0, 0, 1), p = pemain.get(id);
    if (!p) { if (pemain.size > 150) return; pemain.set(id, p = { id, x, d, langkah: 0 }); }
    if (posisi === false) { x = p.tx; d = p.td; }   // pesan tanpa posisi: jangan tarik mundur pemain yang sedang berjalan
    const ik = typeof s.ikut === 'string' && /^[12]:./.test(s.ikut) ? s.ikut : undefined, baru = ik && ik !== p.ikut && aku && aku.kend === BAK && ik.slice(2) === aku.id;
    Object.assign(p, { ikut: ik, tx: x, td: d, v: Math.sign(Number(s.v) || 0), w: Math.sign(Number(s.w) || 0), kabarT: t, arah: s.arah < 0 ? -1 : 1, nama: NTB.saring(U.bersihTeks(s.nama, 14)) || 'Tamu', sv: Math.floor(U.clamp(Number(s.sv) || 0, 0, 3)), look: S.rapikan(s.look), pegang: !!s.pegang, pp: papanDari(p, s, id), py: s.py ? 1 : 0, pose: Math.floor(U.clamp(Number(s.pose) || 0, 0, 4)), bk: /^[js][0-3]$/.test(s.bk) ? s.bk : undefined, kend: Math.floor(U.clamp(Number(s.kend) || 0, 0, 5)), makan: MKN.MENU[s.makan] ? s.makan : 0, bot: !!s.bot && net.jenis === 'lokal' }); if (baru) UI.toast(p.nama + ' ikut naik di bakmu.');
  }
  function kejadian(id, e) {
    const p = pemain.get(id); if (!p || !e) return;
    if (NTB.aman.diblokir(id) && (e.jenis === 'chat' || e.jenis === 'emote')) return;
    if (e.jenis === 'chat') { const s = NTB.saring(U.bersihTeks(e.teks, 60)); if (s) { p.gelembung = { teks: s, sampai: t + 4 + s.length * 0.06 }; A.pop(); if (!net.punyaRiwayat) catat('l' + ++urutChat, { uid: id, nama: p.nama, teks: s, t: kini(), bot: p.bot }); } }
    else if (e.jenis === 'emote' && S.emote.includes(e.nama)) { p.gelembung = { ikon: e.nama, sampai: t + 2.6 }; A.pop(); }
    else if (e.jenis === 'lompat') p.lompat = t;
    else if (e.jenis === 'batuk') NTB.bakar.batuk(p);
    else if (e.jenis === 'kentong') NTB.ronda.pukul(p);
    else if (e.jenis === 'klakson') { const k = KD[p.kend || 0], v = id === aku?.id ? 1 : U.clamp(0.7 - Math.abs(p.x - cam) / 700, 0.08, 0.6); if (!e.tl && k.bunyi) k.bunyi(v); if (p.kend) NTB.telolet.dengar(p, e, v); }
    else if (e.jenis === 'makan') { p.gigit = t; p.gigitId = p.makan || p.gigitId; if (id === aku?.id) MKN.kunyah(); }
    else if (e.jenis === 'petasan' && !document.hidden && J[e.jp] && J[e.jp].efek) { const q = J[e.jp].efek({ api, x: p.x, y: Math.round(lantai(p.d)), d: p.d + 0.002, arah: p.arah, seed: Number(e.seed) >>> 0, vol: id === aku?.id ? 1 : U.clamp(0.6 - Math.abs(p.x - cam) / NTB.DUNIA, 0.1, 0.6) }); if (efek.length < 40) efek.push(Object.assign(q, { t0: t })); }
    else if (e.jenis === 'petasan' && !document.hidden) { p.sumbu = t + SUMBU; A.sumbu(id === aku?.id ? 1 : 0.3); p.kirim = { x: U.clamp(Number(e.x) || p.x, 0, NTB.DUNIA), seed: Number(e.seed) >>> 0 }; }
  }
  /* satu baris riwayat chat, dari server atau dari kejadian langsung */
  function catat(kunci, m) {
    const teks = NTB.saring(U.bersihTeks(m && m.teks, 60)); if (!teks || NTB.aman.diblokir(m.uid)) return; if (!aku || m.uid !== aku.id) NTB.aman.ingat(m.uid, m.nama, U.bersihTeks(m.teks, 60));
    UI.chat.tambah({ kunci, dari: m.uid, nama: NTB.saring(U.bersihTeks(m.nama, 14)) || 'Tamu', teks, t: Number(m.t) || kini(), bot: !!m.bot, lama: Number(m.t) < masukT, aku: !!aku && m.uid === aku.id });
  }
  const keadaan = () => ({ nama: aku.nama, look: aku.look, x: Math.round(aku.x), d: Math.round(aku.d * 100) / 100, arah: aku.arah, pegang: stok > 0, ...(aku.v ? { v: aku.v } : {}), ...(aku.w ? { w: aku.w } : {}), ...(aku.kend ? { kend: aku.kend } : {}), ...(aku.ikut ? { ikut: aku.ikut } : {}), ...(aku.pp ? { pp: aku.pp } : {}), ...(aku.py ? { py: 1 } : {}), ...(aku.pose ? { pose: aku.pose } : {}), ...(aku.bk ? { bk: aku.bk } : {}), ...(aku.makan ? { makan: aku.makan } : {}), ...(aku.sv ? { sv: aku.sv } : {}) });
  function siar(paksa) { if (!aku) return; // Saat berjalan cukup kirim arah; layar lain melanjutkan sendiri. Posisi dikoreksi tiap 1,2 detik dan saat berhenti.
    const s = keadaan(), gerak = !!(s.v || s.w), k = JSON.stringify(gerak || s.ikut ? { ...s, x: 0, d: 0 } : s); if ((k === kirimAkhir && !(gerak && t - kirimT > 1.2)) || (!paksa && t - kirimT < 0.12)) return; kirimAkhir = k; kirimT = t; net.kirimKeadaan(s); }
  function lakukan(e) { kejadian(aku.id, e); net.kirimKejadian(e); }

  function setStok(n) { stok = n; if (aku) { aku.pegang = stok > 0; UI.segar({ nama: aku.nama, look: aku.look, stok }); siar(true); } }
  function nyalakan() {
    if (!aku || t < nyalaT) return;
    if (J[jp].langka) { if (NTB.misi.langka() < 1) { pilihJenis(0); UI.toast('Naga Emasmu habis. Kembali ke roket.'); return; } NTB.misi.langka(-1); nyalaT = t + SUMBU + 0.25; lakukan({ jenis: 'petasan', x: Math.round(aku.x), seed: Math.floor(Math.random() * 4e9), jp }); return; }
    const biaya = J[jp].biaya; if (stok < biaya) { UI.toast(stok ? `${J[jp].nama} butuh ${biaya} stok. Ganti jenis atau main mini game dulu.` : 'Petasanmu habis. Main mini game dulu untuk dapat stok.'); UI.ajakGame(); return; }
    nyalaT = t + SUMBU + 0.25; setStok(stok - biaya); lakukan({ jenis: 'petasan', x: Math.round(aku.x), seed: Math.floor(Math.random() * 4e9), ...(jp ? { jp } : {}) }); NTB.misi.catat('petasan'); NTB.meriam.ikut(); NTB.misi.catat('jenis', jp);
    net.ubahStok(-biaya).catch(e => { console.warn(e); UI.toast('Stok belum tersimpan. Cek koneksi.'); });
  }
  const chat = s => { if (t < chatT) { UI.toast('Pelan-pelan, tunggu sebentar.'); return false; } chatT = t + 1; lakukan({ jenis: 'chat', teks: s }); return true; };   // disaring saat ditampilkan, supaya laporan memuat pesan aslinya
  const papan = () => { papanSembunyi = !papanSembunyi; UI.papan(papanSembunyi); };
  const emote = n => { if (t < chatT) return; chatT = t + 0.6; lakukan({ jenis: 'emote', nama: n }); };
  const lompat = () => { if (aku.ikut) { turun(); return; } if (aku.lompat && t - aku.lompat < 0.5) return; A.lompat(); lakukan({ jenis: 'lompat' }); };
  async function dandan() { const r = await UI.karakter({ nama: aku.nama, look: aku.look }); if (!r) return; Object.assign(aku, r); setStok(stok); NTB.teman.umumkan(); net.simpanProfil(r).catch(() => UI.toast('Perubahan belum tersimpan. Cek koneksi.')); }
  const tambahStok = async n => setStok(await net.ubahStok(n));
  const bukaGame = () => UI.game.buka(aku.look, async n => { NTB.misi.koin(n); NTB.skor.tambah(n); await tambahStok(n); });
  /* ---------- petasan, kendaraan, jajanan ---------- */
  function pilihJenis(i) { jp = i; if (i < 6) U.store.set('jenisPetasan', i); NTB.plazaUI.jenis(i); }
  const gantiJenis = () => { pilihJenis((jp + 1) % (NTB.misi.langka() ? 7 : 6)); UI.toast(J[jp].nama + (J[jp].biaya > 1 ? ` (${J[jp].biaya} stok)` : '')); };
  const segarKonteks = () => NTB.plazaUI.konteks({ makan: aku.makan, kendaraan: aku.kend }), segarIkut = () => { const b = document.getElementById('bIkut'), q = !aku.ikut && !aku.kend && bakDekat(); b.hidden = !aku.ikut && !q; b.firstChild.data = aku.ikut ? 'Turun ' : 'Ikut naik '; };
  function naik(i) { if (NTB.misi.kendaraanTerkunci(i)) return; if (aku.ikut) { if (!i) return; turun(); } aku.kend = i; meter = 0; segarKonteks(); siar(true); if (i) klakson(); }
  const garasi = () => { lepas(); NTB.plazaUI.garasi(aku.kend || 0, aku.look, naik); };
  function klakson() { if (!aku.kend || t < klaksonT) return; klaksonT = t + 0.8; lakukan({ jenis: 'klakson' }); }
  function makan() { if (!aku.makan || (aku.gigit && t - aku.gigit < 1.4)) return; lakukan({ jenis: 'makan' }); aku.makan = 0; segarKonteks(); siar(true); NTB.misi.catat('jajan'); }
  function jajan(p) { lepas(); NTB.misi.catat('pedagang', MKN.PEDAGANG.indexOf(p)); NTB.teman.tutupKartu(); NTB.plazaUI.dagangan(p, { punya: () => aku.makan, makan, beli: id => { if (aku.makan || !NTB.misi.koin(-MKN.MENU[id].harga)) return false; aku.makan = id; A.dapat(true); segarKonteks(); siar(true); return true; } }); if (p.id === 'tahu') MKN.toa(1); }
  /* benda di titik layar: pemain lain lebih dulu, lalu pedagang */
  function di(e) {
    const dpr = window.devicePixelRatio || 1, x = e.clientX * dpr / skala, y = e.clientY * dpr / skala, P = [...pemain.values()].filter(p => p !== aku && p.tampak && Math.abs(x - p.sx) < (p.kend ? 22 : 13) && y < p.sy + 8 && y > p.sy - (p.kend ? 46 : 34)).sort((a, c) => c.d - a.d)[0];
    return P ? { p: P } : NTB.fitur.satu('klik', x, y, true) ? { f: [x, y] } : { w: MKN.di(x + Math.round(cam - VW / 2), y - latar.tanah) };
  }
  cv.addEventListener('pointermove', e => { if (!aku || e.pointerType !== 'mouse') return; tikus = di(e); cv.style.cursor = tikus.p || tikus.f || tikus.w ? 'pointer' : ''; });
  cv.addEventListener('click', e => { if (!aku || UI.modal() || NTB.foto.aktif()) return; const q = di(e); if (q.f) { NTB.teman.tutupKartu(); NTB.fitur.satu('klik', q.f[0], q.f[1], false); } else if (q.p) { A.klik(); NTB.teman.profil(q.p, e.clientX, e.clientY - 40); } else { NTB.teman.tutupKartu(); if (q.w) { A.klik(); jajan(q.w); } } });
  function simulasi() { sim = sim ? null : { sampai: performance.now() + C.detikSimulasi * 1000 }; tikAkhir = -1; konfeti.length = 0; UI.simulasi(!!sim); }

  /* ---------- masuk dan keluar ---------- */
  async function mulai(u) {
    const { profil, stok: s, data } = await net.muatProfil(); let p = profil && profil.nama ? { nama: U.bersihTeks(profil.nama, 14), look: S.rapikan(profil.look) } : null;
    document.getElementById('masuk').hidden = true; NTB.misi.mulai(data, { look: () => (aku || p || { look: {} }).look, simpan: d => net.simpanData(d), tambahStok });
    if (!p) { const look = S.acak(); if (NTB.misi.terkunci(look.kostum)) look.kostum = 0; p = await UI.karakter({ nama: u.nama, look }, true); await net.simpanProfil(p); }
    pemain.clear(); aku = { id: u.uid, ...p, x: U.rnd(420, 540), d: U.rnd(0.3, 0.9), arah: 1, langkah: 0, kend: 0, makan: 0, sv: 0 }; pemain.set(aku.id, aku); efek = [];
    UI.hud({ simulasi, keluar, karakter: dandan, game: bukaGame, nyala: nyalakan, emote, chat, papan, jenis: () => { lepas(); NTB.plazaUI.petasan(jp, pilihJenis); }, garasi, makan, klakson, lompat, ikut: tombolIkut }); pilihJenis(jp); segarKonteks(); UI.chat.kosong(); masukT = kini(); UI.papan(papanSembunyi); UI.waktu({ nilai: tesWaktu, pilih: v => { tesWaktu = v; } }); setStok(s); nyambung = net.jenis === 'lokal';
    NTB.aman.mulai({ net, aku }); aku.pp = U.store.get('papan', '') || undefined; if (!aku.pp) delete aku.pp;
    NTB.fitur.mulai({ aku, net, pemain, api, t: () => t, ruang: () => ruang, kini, kirim: m => net.kirimFitur(m), siar: () => siar(true), lakukan, lantai, pindahRuang, jenis: net.jenis, cekRuang: r => net.cekRuang(r), lepas, cam: () => cam, layar: () => ({ VW, VH, tanah: latar.tanah, skala, cv }), hadiah: tambahStok, beriMakan: id => { aku.makan = id; segarKonteks(); siar(true); } });
    await net.gabung(keadaan(), { pemain: terima, hilang: id => pemain.delete(id), kejadian, riwayat: catat, hapusRiwayat: k => UI.chat.hapus(k), chatGagal: () => UI.toast('Pesan belum terkirim. Coba lagi.'), ruang: r => { const lama = ruang; ruang = r; gantiPeta(r); if (lama && lama !== r) { UI.chat.kosong(); masukT = kini(); NTB.fitur.semua('pindah', r); NTB.teman.hadir(); } NTB.ronda.segar(r); }, fitur: m => { if (aku) NTB.fitur.semua('pesan', m); }, koneksi: v => { nyambung = v; if (v) NTB.teman.hadir(); }, gagal: async () => UI.toast(await net.db.baca('larangan/' + aku.id).catch(() => null) ? 'Akun ini dibatasi oleh pengelola game, jadi tidak bisa masuk plaza.' : 'Belum tersambung ke server plaza. Mencoba lagi...'), berhenti: s => UI.toast(s), turun: () => turun('Kamu diturunkan dari bak, atau kursinya sudah terisi.') });
    if (!aku) return; const orang = () => [...pemain.values()].map(p => ({ id: p.id, nama: p.nama, bot: p.bot, look: p.look }));
    NTB.mabar.mulai({ net, aku, h: { ruang: () => ruang, pemain: orang, lepas, hadiah: async n => { NTB.misi.catat('mabar'); if (n) { NTB.misi.koin(n); NTB.skor.tambah(n); await tambahStok(n); } } } });
    NTB.suaraDekat.mulai({ net, aku, h: { pemain: () => [...pemain.values()], ruang: () => ruang, ubah: v => { aku.sv = v; siar(true); } } });
    NTB.teman.mulai({ net, aku, h: { ruang: () => ruang, gabung: j => NTB.mabar.gabung(j), ajak: (uid, nama) => NTB.mabar.buka({ uid, nama }) } });
  }
  /* pindah ke room privat (r) atau kembali ke plaza publik (null) */
  async function pindahRuang(r) { lepas(); if (aku.ikut) turun(); aku.kend = 0; aku.v = aku.w = 0; await NTB.mabar.tinggalkan(); aku.x = r ? U.rnd(180, 380) : U.rnd(420, 540); aku.d = U.rnd(0.3, 0.9); segarKonteks(); await net.pindah(r, keadaan()); }
  async function keluar() { NTB.fitur.berhenti(); NTB.suaraDekat.berhenti(); NTB.aman.berhenti(); NTB.teman.berhenti(); await NTB.mabar.berhenti(); NTB.misi.berhenti(); efek = []; aku = null; sim = null; UI.simulasi(false); pemain.clear(); await net.keluar().catch(() => {}); ruang = ''; gantiPeta(''); document.documentElement.classList.remove('di-ronda'); net = await buatNet(); layarMasuk(); }
  async function buatNet() {
    if (!(await NTB.NetOnline.diatur())) return new NTB.NetLokal();
    try { return NTB._net || (NTB._net = await NTB.NetOnline.buat()); } catch (e) { console.warn('Mode online gagal dimuat', e); UI.toast('Server tidak bisa dihubungi, memakai mode lokal.'); return new NTB.NetLokal(); }
  }
  function layarMasuk() {
    UI.masuk({
      diatur: net.jenis === 'online', google: async () => mulai(await net.google()),
      tamu: async () => {
        let u; try { u = await net.tamu(); } catch (e) { if (net.jenis === 'lokal' || e.code !== 'anonymous_provider_disabled') throw e; net = new NTB.NetLokal(); u = await net.tamu(); UI.toast('Login tamu belum diaktifkan di Supabase, jadi kamu main di mode lokal.'); }
        await mulai(u);
      }
    });
  }

  /* ---------- input ---------- */
  const mengetik = ketik;
  addEventListener('keydown', e => {
    UI.game.tombol(e, true); if (!aku || UI.modal() || mengetik() || e.ctrlKey || e.metaKey || e.altKey) return;
    if (/^(Arrow|Space)/.test(e.code)) e.preventDefault(); tombol[e.code] = true; if (e.repeat || (NTB.foto.aktif() && e.code !== 'KeyP')) return;
    if (/^Key[JKP]$/.test(e.code)) { e.preventDefault(); lepas(); } if (NTB.fitur.satu('tuts', e.code)) { A.siap(); return; }
    if (e.code === 'Enter' && (document.activeElement || {}).tagName !== 'BUTTON') { e.preventDefault(); lepas(); UI.chat.buka(true); }
    else if (e.code === 'KeyN') UI.gantiMusik(); else if (e.code === 'KeyH') papan();
    else if (e.code === 'KeyG') gantiJenis(); else if (e.code === 'KeyO') { lepas(); NTB.suaraDekat.buka(); } else if (e.code === 'KeyV') garasi(); else if (e.code === 'KeyR') klakson(); else if (e.code === 'KeyI') tombolIkut(); else if (e.code === 'KeyX') makan();
    else if (e.code === 'KeyT') { e.preventDefault(); lepas(); NTB.teman.buka(); } else if (e.code === 'KeyQ') { lepas(); NTB.misi.buka(); } else if (e.code === 'KeyB') { lepas(); NTB.mabar.buka(); }
    else if (e.code === 'KeyE') { const w = MKN.dekat(aku.x); if (w) jajan(w); else if (!NTB.fitur.satu('sapa')) UI.toast(NTB.peta === 'ronda' ? 'Dekati kentongan, catur, karambol, atau ular tangga, lalu tekan E.' : 'Dekati pedagang dulu, lalu tekan E.'); }
    else if (e.code === 'KeyF') { A.siap(); nyalakan(); } else if (e.code === 'KeyC') { e.preventDefault(); lepas(); dandan(); } else if (e.code === 'KeyM') { lepas(); bukaGame(); } else if (e.code === 'Space') lompat();
    else if (e.code === 'Digit7') { e.preventDefault(); lepas(); NTB.ronda.buka(); } else if (/^Digit[1-6]$/.test(e.code)) emote(S.emote[e.code[5] - 1]);
  });
  document.addEventListener('visibilitychange', () => { if (!document.hidden && net && net.bangun) net.bangun(); });
  const lepas = () => { for (const k in tombol) tombol[k] = false; UI.game.k = {}; };
  addEventListener('keyup', e => { tombol[e.code] = false; UI.game.tombol(e, false); }); addEventListener('blur', lepas);
  // Browser baru mengizinkan suara setelah pemain menyentuh halaman.
  ['pointerdown', 'pointerup', 'touchend', 'keydown'].forEach(n => addEventListener(n, () => { if (aku) A.siap(); })); cv.addEventListener('pointerdown', () => { if (mengetik()) document.activeElement.blur(); });

  /* ---------- simulasi dunia ---------- */
  function update(dt) {
    t += dt;
    if (aku && !aku.ikut && !UI.modal() && !mengetik()) {
      const vx = (tombol.KeyD || tombol.ArrowRight || NTB.stik.x > 0 ? 1 : 0) - (tombol.KeyA || tombol.ArrowLeft || NTB.stik.x < 0 ? 1 : 0), vd = (tombol.KeyS || tombol.ArrowDown || NTB.stik.y > 0 ? 1 : 0) - (tombol.KeyW || tombol.ArrowUp || NTB.stik.y < 0 ? 1 : 0);
      const laju = KD[aku.kend].laju, xl = aku.x; aku.x = U.clamp(aku.x + vx * laju * dt, 12, NTB.DUNIA - 12); const mk = [null, 'motor', 'sepeda', 'becak', 'delman'][aku.kend]; if (mk && aku.x !== xl) { meter += Math.abs(aku.x - xl) / 10; if (meter >= 10) { NTB.misi.catat(mk, meter); meter = 0; } } aku.d = U.clamp(aku.d + vd * 1.5 * dt, 0, 1); if (vx) aku.arah = vx; aku.jalan = !!(vx || vd); aku.v = vx; aku.w = vd;
    } else if (aku) { aku.jalan = false; aku.v = aku.w = 0; }
    siar();
    for (const p of pemain.values()) {
      if (p !== aku && (p.v || p.w) && t - p.kabarT < 2.5) { p.tx = U.clamp(p.tx + p.v * KD[p.kend || 0].laju * dt, 12, NTB.DUNIA - 12); p.td = U.clamp(p.td + p.w * 1.5 * dt, 0, 1); }
      if (p !== aku) { const dx = p.tx - p.x, dd = p.td - p.d, m = p.bot ? 45 : Math.max(KD[p.kend || 0].laju * 1.1, Math.abs(dx) * 7); p.jalan = Math.abs(dx) > 1 || Math.abs(dd) > 0.03; p.x += U.clamp(dx, -m * dt, m * dt); p.d += U.clamp(dd, -1.6 * dt, 1.6 * dt); }
      p.langkah = p.jalan ? p.langkah + dt : 0; const kd = KD[p.kend || 0]; if (kd.jalan && p.jalan && (p === aku || p.kend >= 4) && t > (p.bunyiT || 0)) { p.bunyiT = t + kd.jeda; const v = p === aku ? 1 : U.clamp(0.3 - Math.abs(p.x - cam) / 900, 0, 0.3); if (v) kd.jalan(v); }
      if (p.gigit && t - p.gigit > 1.2) { p.gigit = 0; p.gelembung = { ikon: 'enak', sampai: t + 2.6 }; if (p === aku) A.pop(); }
      if (p.sumbu && t >= p.sumbu) { p.sumbu = 0; const jauh = Math.abs(p.x - cam) / NTB.DUNIA; const q = tangan(p), d = NTB.KembangApi.data(p.kirim.x, p.kirim.seed); d.x = q.x; p.lepas = t; api.letup(q.x, q.y); api.luncur(d, q.y, latar.tanah, p === aku ? 1 : U.clamp(0.7 - jauh, 0.15, 0.7)); }
    }
    for (const p of pemain.values()) { const q = sopir(p); if (q) { p.x = q.x; p.d = q.d; p.arah = q.arah; p.jalan = false; if (p !== aku) { p.tx = q.x; p.td = q.d; } } }
    if (aku && aku.ikut && !sopir(aku)) turun('Motornya berhenti, kamu turun.');
    const fokus = U.clamp(aku ? aku.x : NTB.DUNIA / 2 + Math.sin(t * 0.06) * 180, VW / 2, NTB.DUNIA - VW / 2); cam += (fokus - cam) * Math.min(1, dt * 5);

    // percikan sumbu mengikuti tangan, lalu roket lepas dari titik yang sama
    for (const p of pemain.values()) if (p.sumbu > t) { const q = tangan(p), sisa = (p.sumbu - t) / SUMBU; p.percik = (p.percik || 0) + dt; if (p.percik > 0.028) { p.percik = 0; api.percik(q.x, q.y + (1 - sisa) * 2, sisa < 0.35 ? 4 : 2); } }
    for (const q of efek) q.update(t - q.t0, dt); efek = efek.filter(q => t - q.t0 < q.umur);
    if (t > toaT && NTB.peta !== 'ronda') { toaT = t + 16; const w = MKN.PEDAGANG[4], j = Math.abs(w.x + 33 - cam); if (aku && j < VW / 2) { w.gelembung = { teks: U.pick(['Tahu bulat! Digoreng dadakan!', 'Tahu bulat, masih hangat!']), sampai: t + 4 }; MKN.toa(0.5); } }
    if (NTB.peta !== 'ronda' && Math.random() < dt * 2.4) { const [x, y] = U.pick([[193, -16], [136, -16]]); if (Math.abs(x - cam) < VW / 2) api.asap(x + U.rnd(-6, 6), latar.tanah + y, 1, 7); }
    NTB.fase = faseKini(); latar.ganti(NTB.fase, 1.4); latar.update(dt); NTB.fitur.semua('update', dt, t);
    const j = jam(); NTB.bgm.cepat = j.status === 'pesta' && j.lewat < 180;
    if (j.status !== 'pesta') jingle = false; else if (!jingle) { jingle = true; if (j.lewat < 3) A.pesta(); }
    if (j.status !== 'pesta' && j.sisa <= 10 && j.sisa !== tikAkhir) { tikAkhir = j.sisa; A.tik(); }
    if (j.status === 'pesta') {
      if (sim && j.lewat > 25) { sim = null; UI.simulasi(false); UI.toast('Simulasi selesai. Kembali ke hitung mundur asli.'); }
      else {
        const ramai = j.lewat < 180; apiOtomatis -= dt;   // tiga menit pertama paling meriah
        if (apiOtomatis <= 0) { apiOtomatis = ramai ? U.rnd(0.2, 0.5) : U.rnd(4, 9); const d = NTB.KembangApi.data(cam + U.rnd(-VW / 2, VW / 2), Math.floor(Math.random() * 4e9)); d.tx = cam + U.rnd(-VW / 2 + 25, VW / 2 - 25); d.x = d.tx + U.rnd(-40, 40); if (j.lewat < 1.2) d.bentuk = '2027'; api.luncur(d, latar.tanah - 10, latar.tanah, 0.35, true); }
        if (ramai) { if (konfeti.length < 90) konfeti.push({ x: U.rnd(0, VW), y: -4, v: U.rnd(18, 40), o: U.rnd(0, 6), c: U.pick(['#d8342b', '#f4b62c', '#9fdcf5', '#e67fa8', '#fff1d0']) }); for (const p of pemain.values()) if (Math.random() < dt * 0.6 && !(p.lompat && t - p.lompat < 0.5)) p.lompat = t; }
      }
    }
    for (const k of konfeti) k.y += k.v * dt; for (let i = konfeti.length - 1; i >= 0; i--) if (konfeti[i].y > VH) konfeti.splice(i, 1);
    api.update(dt, cam - VW / 2, cam + VW / 2); UI.game.langkah(dt); NTB.mabar.langkah(dt); NTB.suaraDekat.langkah();
  }

  /* ---------- gambar ---------- */
  function gambar() {
    const cx = Math.round(cam - VW / 2), j = jam(); b.imageSmoothingEnabled = false;
    latar.gambarLangit(b, cx, t);
    const redup = api.redup * latar.terang;   // langit terang diredupkan sebentar supaya kembang api tetap jelas
    if (redup > 0.01) { b.globalAlpha = redup * 0.46; b.fillStyle = '#101a3c'; b.fillRect(0, 0, VW, latar.tanah + 4); b.globalAlpha = 1; }
    const papan = () => { if (!papanSembunyi || (j.status !== 'pesta' && j.sisa <= 10)) { latar.gambarPapan(b, j.sisa, j.status, t); if (!papanSembunyi) NTB.fitur.semua('papan', b, latar.kotakPapan, t); } };
    if (NTB.peta !== 'ronda') papan();   // di belakang kembang api
    api.gambar(b, cx, VW, latar.tanah + 4); latar.gambarBelakang(b, cx, t); NTB.fitur.semua('belakang', b, cx, t); if (NTB.peta === 'ronda') papan();   // atap pos tidak boleh menutupi hitung mundur
   
    if (redup > 0.01) { b.globalAlpha = redup * 0.12; b.fillStyle = '#101a3c'; b.fillRect(0, 0, VW, VH); b.globalAlpha = 1; }
    if (api.kilat > 0 && !U.kurangiGerak) { b.globalAlpha = api.kilat * 0.12; b.fillStyle = api.warnaKilat; b.fillRect(0, latar.tanah, VW, VH - latar.tanah); b.globalAlpha = 1; }
    const urut = [...pemain.values()].sort((a, c) => a.d - c.d || (a.id < c.id ? -1 : 1)), bawah = [...efek].sort((a, c) => a.d - c.d); let ie = 0;
    const rupa = (p, pose, diKend) => { const nyala = p.sumbu > t, gigit = p.gigit ? (t - p.gigit) / 1.2 : 0, jajanan = p.gigit ? p.gigitId : p.makan; const gaya = p.jalan ? 0 : p.pose; return { nyala, gigit, jajanan, gaya, sp: S.karakter(p.look, diKend ? 0 : pose, nyala ? 1 : t - (p.lepas ?? -9) < 0.45 ? 2 : jajanan ? 5 : gaya === 1 ? 2 : gaya === 4 ? 0 : gaya ? 3 : p.pp && !diKend ? 3 : p.pegang ? 1 : 0) }; };
    for (const p of urut) {
      if (sopir(p)) continue; if (NTB.booth.di(p.id)) { p.sx = Math.round(p.x) - cx; p.sy = Math.round(lantai(p.d)); p.sz = 0; p.tampak = false; continue; }
      while (ie < bawah.length && bawah[ie].d < p.d) { const q = bawah[ie++]; q.gambar(b, cx, t - q.t0); }
      const x = Math.round(p.x) - cx, y = Math.round(lantai(p.d)); p.sx = x; p.sy = y; p.tampak = x > -46 && x < VW + 46; const isi = penumpang(p); for (const r of isi) { const [kx, ky] = duduk(r); r.sx = x + kx * p.arah; r.sy = y; r.sz = -ky; r.tampak = p.tampak && r.sx > -20 && r.sx < VW + 20; } if (!p.tampak) continue;
      const z = tinggiLompat(p), kd = p.kend || 0; p.sz = z - KD[kd].duduk[1]; if (kd) { b.fillStyle = 'rgba(20,12,26,.35)'; b.fillRect(x - KD[kd].lebar, y - 1, KD[kd].lebar * 2, 3); }
      b.fillStyle = 'rgba(20,12,26,.45)'; b.fillRect(x - 6 + (z >> 2), y - 1, 12 - (z >> 1), 2); b.fillRect(x - 4, y - 2, 8, 4);
      const pose = p.jalan ? 1 + Math.floor(p.langkah * 8) % 2 : 0, bob = p.jalan ? Math.floor(p.langkah * 8) % 2 : Math.sin(t * 2.4 + p.x) > 0.6 ? 1 : 0;
      const R0 = rupa(p, pose, kd), sp = R0.sp, isiR = isi.map(r => [r, rupa(r, 0, 1)]);
      if (kd) { b.save(); b.translate(x, y - z); if (p.arah < 0) b.scale(-1, 1); NTB.kendaraan.gambar(b, kd, sp, p.langkah, p.jalan, isiR.map(([r, q]) => [q.sp, +r.ikut[0]])); b.restore(); }
      for (const [o, { nyala, gigit, jajanan, gaya }] of [[p, R0], ...isiR]) {
      const p = o, [ux, uy] = duduk(p); b.save(); b.translate(x + ux * p.arah, y - 29 - z + uy + (p.jalan && !kd ? -bob : 0)); if (p.arah < 0) b.scale(-1, 1); if (!kd) { if (gaya === 4) b.drawImage(sp, 0, 0, 26, 25, -13, 5, 26, 25); else b.drawImage(sp, -13, 0); }
      if (jajanan && !nyala) { const m = p.gigit ? 1 : 0, g2 = Math.floor(gigit * 3) / 3; MKN.pegang(b, jajanan, m ? -4 : 3, (m ? 8 : 4) + (m && Math.floor(t * 9) % 2), g2); if (m && Math.random() < 0.3) { b.fillStyle = '#f0d9a8'; b.fillRect(U.rnd(-4, 8), U.rnd(17, 24), 1, 1); } }
      if (gaya === 1 && !nyala) { b.fillStyle = S.INK; b.fillRect(8, 5, 7, 8); b.fillStyle = '#fff1d0'; b.fillRect(9, 6, 1, 4); b.fillRect(12, 5, 1, 5); b.fillRect(13, 6, 1, 2); b.fillRect(9, 9, 4, 3); } if (gaya === 3 && !nyala) { b.save(); b.translate(-5, -14); b.scale(2, 2); S.petasan(b, 0, 0, true); b.restore(); }
      if (nyala) { const s = Math.round((1 - (p.sumbu - t) / SUMBU) * 2), k = Math.floor(t * 20) % 2; b.fillStyle = '#ffe58f'; b.fillRect(7 - k, 11 + s, 3 + k * 2, 1); b.fillRect(8, 10 + s - k, 1, 3 + k * 2); b.fillStyle = '#ffffff'; b.fillRect(8, 11 + s, 1, 1); }
      b.restore();
      }
    }
    // penanda sedang bicara di atas kepala
    for (const p of urut) if (p.tampak && p.sv === 3) { const x = p.sx + 9, y = p.sy - 38 - p.sz, diam = NTB.aman.dibisukan(p.id) || NTB.aman.diblokir(p.id); b.fillStyle = S.INK; b.fillRect(x - 1, y - 1, 13, 11); b.fillStyle = diam ? '#8d8798' : '#3f9c6d'; b.fillRect(x, y, 11, 9); b.fillStyle = '#ffffff'; [0, 1, 2].forEach(i => { const k = diam ? 1 : 2 + Math.round((Math.sin(t * 14 + i * 1.9) + 1) * 2.4); b.fillRect(x + 2 + i * 3, y + 8 - k, 2, k); }); }
    while (ie < bawah.length) { const q = bawah[ie++]; q.gambar(b, cx, t - q.t0); }
    api.gambarDepan(b, cx, VW); NTB.fitur.semua('depan', b, cx, t);
    for (const k of konfeti) { b.fillStyle = k.c; b.fillRect(Math.round(k.x + Math.sin(t * 3 + k.o) * 6), Math.round(k.y), 2, Math.sin(t * 9 + k.o) > 0 ? 2 : 1); }
    g.imageSmoothingEnabled = false; g.drawImage(buf, 0, 0, VW * skala, VH * skala);
    // teks digambar di resolusi penuh supaya tajam
    const f = Math.max(NTB.hp() ? Math.round(14 * (window.devicePixelRatio || 1)) : 15, Math.round(skala * 4.6)), dy = skala * 27; g.textAlign = 'center'; g.textBaseline = 'middle';
    for (const p of urut) { if (!p.tampak) continue; const n = p.nama + (p.bot ? ' (bot)' : ''); g.font = (p === aku ? 700 : 400) + ` ${f}px 'Jersey 15',monospace`; g.lineJoin = 'round'; g.lineWidth = f * 0.3; g.strokeStyle = 'rgba(27,18,32,.85)'; const qs = sopir(p), x = (qs || p).sx * skala, y = (p.sy + 5) * skala + (qs ? +p.ikut[0] * f * 1.02 : 0); g.strokeText(n, x, y); g.fillStyle = p === aku ? '#ffe08a' : '#fff1d0'; g.fillText(n, x, y); }
    NTB.fitur.semua('teks', g, skala, f, t);
    for (const p of urut) if (p.sx > 0 && p.sx < VW && p.gelembung && p.gelembung.sampai > t) gelembung(p, f, dy);
    // ajakan jajan di atas pedagang yang ditunjuk atau didekati
    const wd = aku && !UI.modal() && !NTB.foto.aktif() && ((tikus && tikus.w) || MKN.dekat(aku.x)), wt = NTB.peta === 'ronda' ? {} : MKN.PEDAGANG[4]; const label = (w, q) => gelembung({ sx: w.x + w.w / 2 - cx, sy: latar.tanah - 14, sz: 0, gelembung: q }, f, dy);
    const fd = !wd && aku && !UI.modal() && !NTB.foto.aktif() && NTB.fitur.label(); if (fd) gelembung({ sx: fd[0] - cx, sy: latar.tanah - fd[1], sz: 0, gelembung: { teks: fd[2] + (NTB.hp() ? ' (ketuk)' : ' (E)') } }, f, dy); if (wd) label(wd, { teks: wd.nama + (NTB.hp() ? ' (ketuk)' : ' (E)') }); if (aku && !NTB.foto.aktif() && wt !== wd && wt.gelembung && wt.gelembung.sampai > t) label(wt, wt.gelembung);
  }
  function gelembung(p, f, dy) {
    const s = skala, q = p.gelembung; let baris = [], w, h; g.font = `400 ${f}px 'Jersey 15',monospace`;
    if (q.ikon) { w = 15 * s; h = 14 * s; } else {
      for (const kata of q.teks.split(' ')) { let k = kata; while (k.length > 22) { baris.push(k.slice(0, 22)); k = k.slice(22); } const a = baris.length - 1; if (a >= 0 && (baris[a] + ' ' + k).length <= 24) baris[a] += ' ' + k; else baris.push(k); }
      w = Math.ceil(Math.max(...baris.map(r => g.measureText(r).width)) / s + 8) * s; h = Math.ceil((baris.length * f * 1.15) / s + 5) * s;
    }
    const x = Math.round(U.clamp(p.sx * s - w / 2, 2 * s, cv.width - w - 2 * s) / s) * s, y = p.sy * s - dy - h - 6 * s - (p.sz + (p.tPapan || 0) + (p.py ? 14 : 0)) * s, tx = p.sx * s;
    g.fillStyle = S.INK; g.fillRect(x, y - s, w, h + 2 * s); g.fillRect(x - s, y, w + 2 * s, h); g.fillRect(tx - 3 * s, y + h, 6 * s, 2 * s); g.fillRect(tx - 2 * s, y + h + 2 * s, 4 * s, s);
    g.fillStyle = '#fffaf0'; g.fillRect(x, y, w, h); g.fillRect(tx - 2 * s, y + h, 4 * s, s); g.fillRect(tx - s, y + h + s, 2 * s, s);
    if (q.ikon) g.drawImage(S.ikon(q.ikon), x + 3 * s, y + 2.5 * s | 0, 9 * s, 9 * s); else { g.fillStyle = S.INK; baris.forEach((r, i) => g.fillText(r, x + w / 2, y + 2.5 * s + f * 1.15 * (i + 0.5))); }
  }

  let lalu = performance.now(), hudT = 0;
  function bingkai(n) {
    const dt = Math.min(0.05, (n - lalu) / 1000); lalu = n; update(dt); gambar();
    if (aku && n - hudT > 500) {
      hudT = n; segarIkut(); const bot = [...pemain.values()].filter(p => p.bot).length;
      const kode = /^ronda-/.test(ruang) && ruang.slice(6).toUpperCase(); UI.online(kode && (nyambung || net.jenis === 'lokal') ? NTB.hp() ? `${kode}: ${pemain.size}` : `${pemain.size} orang di Pos Ronda ${kode}` : NTB.hp() ? (net.jenis === 'lokal' ? 'Lokal' : nyambung ? `${pemain.size} orang` : 'Menyambung...') : net.jenis === 'lokal' ? `Mode lokal: ${pemain.size - bot} pemain, ${bot} bot` : nyambung ? `${pemain.size} orang di ${ruang}` : 'Menyambung ulang...', net.jenis === 'online' && nyambung);
      const j = jam(); document.getElementById('srWaktu').textContent = j.status === 'pesta' ? 'Selamat tahun baru 2027!' : `Sisa ${Math.floor(j.sisa / 86400)} hari ${Math.floor(j.sisa / 3600) % 24} jam ${Math.floor(j.sisa / 60) % 60} menit ${C.labelZona}`;
    }
    requestAnimationFrame(bingkai);
  }
  requestAnimationFrame(bingkai);

  (async () => {
    net = await buatNet(); layarMasuk();
    try { const u = await net.pulihkan(); if (u) await mulai(u); } catch (e) { console.warn(e); layarMasuk(); UI.galatMasuk(e); }
  })();
})();
