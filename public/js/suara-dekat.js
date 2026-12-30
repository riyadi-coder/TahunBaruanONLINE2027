/* Ngobrol suara berdasarkan jarak. Suara dikirim langsung antar-browser (WebRTC), atau lewat server game kalau jaringan memblokirnya (suara-server.js). Server dipakai
   untuk saling menemukan lewat sinyal/{penerima}/{pengirim}, yang dihapus begitu dibaca.
   sv di keadaan pemain: 0 tidak ikut, 1 mendengar saja, 2 punya mikrofon, 3 sedang bicara.
   Mikrofon hanya mengirim suara selama tombol ditahan. */
(function () {
  const U = NTB.util, E = NTB.E, A = NTB.audio, C = NTB.config.suara, $ = id => document.getElementById(id);
  let net, db, aku, h, sv = 0, mik = null, lepas = null, jam = null, panel, tahan = false, coba = {}, tesJalan = false, turn = null, turnT = -1e15, turnMinta = null, lewat = new Set(), lewatTanda = '', nunggu = new Map(); const SS = NTB.suaraServer, kawan = new Map();
  const vol = d => Math.pow(U.clamp(1 - (d - C.jarakPenuh) / (C.jarakHabis - C.jarakPenuh), 0, 1), 1.4);
  const jarak = p => NTB.mabar.rekan().includes(p.id) ? 0 : Math.hypot(p.x - aku.x, (p.d - aku.d) * 40);
  const boleh = id => !NTB.aman.diblokir(id), sesiBaru = () => Math.random().toString(36).slice(2, 10);
  const kirim = (ke, isi) => db.ubah({ [`sinyal/${ke}/${aku.id}`]: { ...isi, t: net.waktu() } }).catch(e => console.warn('Sinyal suara gagal.', e));

  /* ---------- sambungan ---------- */
  /* sandi server perantara (TURN) berlaku beberapa jam, jadi diperbarui kalau sudah lama */
  function siapTurn() {
    if (!net || !net.ice || Date.now() - turnT < (turn ? 2 * 3600e3 : 30000)) return Promise.resolve(); if (turnMinta) return turnMinta;
    turnMinta = net.ice().then(v => { turn = Array.isArray(v) && v.length ? v : null; }).catch(e => console.warn('Server perantara suara belum bisa diminta.', e.message)).finally(() => { turnT = Date.now(); turnMinta = null; }); return Promise.race([turnMinta, new Promise(ok => setTimeout(ok, 4000))]);
  }
  function buat(id, sesi) {
    putus(id); const pc = new RTCPeerConnection({ iceServers: [...C.ice, ...(turn || [])], iceTransportPolicy: C.hanyaRelay ? 'relay' : 'all' }), el = new Audio(); el.autoplay = true; el.volume = 0;
    const k = { pc, el, sesi, t0: Date.now(), kirimT: null }; pc.ontrack = e => { el.srcObject = e.streams[0] || new MediaStream([e.track]); el.play().catch(() => {}); };
    pc.onconnectionstatechange = () => { if (kawan.get(id) !== k) return; if (pc.connectionState === 'connected') { coba[id] = null; batasi(k); } if (pc.connectionState === 'failed') gagal(id); segar(); }; kawan.set(id, k); return k;
  }
  function gagal(id) { const c = coba[id] || { n: 0 }; coba[id] = { n: c.n + 1, t: Date.now() }; putus(id); }
  function putus(id) { const k = kawan.get(id); if (!k) return; kawan.delete(id); k.pc.onconnectionstatechange = k.pc.ontrack = null; k.pc.close(); k.el.pause(); k.el.srcObject = null; }
  function batasi(k) { try { const p = k.kirimT.sender.getParameters(); if (p.encodings && p.encodings[0]) { p.encodings[0].maxBitrate = 28000; k.kirimT.sender.setParameters(p).catch(() => {}); } } catch (e) { /* browser lama */ } }
  /* menunggu daftar alamat jaringan lengkap, paling lama 2 sampai 3,5 detik, supaya cukup satu pesan per arah */
  const lengkap = pc => pc.iceGatheringState === 'complete' ? Promise.resolve() : new Promise(ok => { const s = () => { if (pc.iceGatheringState === 'complete') { pc.removeEventListener('icegatheringstatechange', s); ok(); } }; pc.addEventListener('icegatheringstatechange', s); setTimeout(ok, turn ? 3500 : 2000); });
  const hemat = d => ({ type: d.type, sdp: d.sdp.replace(/useinbandfec=1(?!;usedtx)/g, 'useinbandfec=1;usedtx=1') });   // saat diam nyaris tidak memakai data
  const track = () => mik ? mik.getAudioTracks()[0] : null;
  async function tawarkan(id) {
    const k = buat(id, sesiBaru()); siapTurn(); try { k.kirimT = k.pc.addTransceiver('audio', { direction: 'sendrecv' }); if (track()) await k.kirimT.sender.replaceTrack(track()); await k.pc.setLocalDescription(hemat(await k.pc.createOffer())); await lengkap(k.pc); if (kawan.get(id) === k) kirim(id, { j: 'tawar', sesi: k.sesi, sdp: k.pc.localDescription.sdp }); } catch (e) { console.warn(e); gagal(id); }
  }
  async function terima(dari, m) {
    if (!sv || !boleh(dari) || typeof m.sdp !== 'string' || net.waktu() - m.t > 20000) return;
    try {
      if (m.j === 'tawar') { const k = buat(dari, m.sesi); await k.pc.setRemoteDescription({ type: 'offer', sdp: m.sdp }); k.kirimT = k.pc.getTransceivers()[0]; k.kirimT.direction = 'sendrecv'; if (track()) await k.kirimT.sender.replaceTrack(track()); await k.pc.setLocalDescription(hemat(await k.pc.createAnswer())); await lengkap(k.pc); if (kawan.get(dari) === k) kirim(dari, { j: 'jawab', sesi: k.sesi, sdp: k.pc.localDescription.sdp }); }
      else if (m.j === 'jawab') { const k = kawan.get(dari); if (k && k.sesi === m.sesi && k.pc.signalingState === 'have-local-offer') await k.pc.setRemoteDescription({ type: 'answer', sdp: m.sdp }); }
    } catch (e) { console.warn('Sambungan suara gagal.', e); gagal(dari); }
  }
  /* Pemain dekat yang belum tersambung langsung setelah 5 detik didengar lewat server. Begitu sambungan langsung berhasil, jalur server dilepas. */
  function jalurServer(P) {
    if (!net.lewat || !SS.bisa()) return; const mau = P.filter(([d, p]) => d <= C.jarakHabis + 30 && p.sv > 1).slice(0, C.maksTersambung).map(([, p]) => p.id), kini = Date.now(); for (const id of nunggu.keys()) if (!mau.includes(id)) nunggu.delete(id);
    lewat = new Set(mau.filter(id => { const k = kawan.get(id); if (k && k.pc.connectionState === 'connected') { nunggu.delete(id); return false; } if (!nunggu.has(id)) nunggu.set(id, kini); return kini - nunggu.get(id) > 5000 || lewat.has(id); }));
    for (const id of [...SS.orang.keys()]) if (!lewat.has(id)) SS.lepas(id); const tanda = [h.ruang(), net.sambunganKe || 0, ...[...lewat].sort()].join(); if (tanda !== lewatTanda) { if (net.siap) { net.lewat([...lewat]); lewatTanda = tanda; } }
  }
  /* mikrofon hanya diolah untuk server kalau ada yang mendengarkan lewat sana */
  let akhirBicara = 0; const saluranServer = () => { if (mik && net.pendengar > 0) SS.mik(mik, b => { if (net.pendengar > 0 && (tahan || Date.now() - akhirBicara < 250)) net.kirimSuara(b); }); else SS.mik(null); };
  /* dua kali per detik: siapa yang perlu disambung atau dilepas */
  function atur() {
    if (!sv || !aku) return; const P = h.pemain().filter(p => p !== aku && !p.bot && p.sv && boleh(p.id) && (sv > 1 || p.sv > 1)).map(p => [jarak(p), p]).sort((a, b) => a[0] - b[0]), dekat = new Map(P.map(([d, p]) => [p.id, d]));
    for (const [id, k] of kawan) { const d = dekat.get(id); if (d === undefined || d > C.jarakHabis + 90) putus(id); else if (k.pc.connectionState !== 'connected' && Date.now() - k.t0 > 14000) gagal(id); }
    for (const [d, p] of P.slice(0, C.maksTersambung)) { if (d > C.jarakHabis + 30 || kawan.has(p.id) || aku.id > p.id || kawan.size >= C.maksTersambung) continue; const c = coba[p.id]; if (c && (c.n > 3 ? Date.now() - c.t < 60000 : Date.now() - c.t < 4000)) continue; tawarkan(p.id); }
    jalurServer(P); saluranServer(); if (panel && panel.terbuka()) isi();
  }
  /* ---------- dipanggil setiap bingkai ---------- */
  function langkah() {
    if (!sv || !aku) return; let ramai = sv === 3; const peta = new Map(h.pemain().map(p => [p.id, p]));
    for (const [id, k] of kawan) { const p = peta.get(id); if (!p) continue; const v = NTB.aman.dibisukan(id) ? 0 : vol(jarak(p)) * A.volSuara; if (Math.abs(k.el.volume - v) > 0.01 || v === 0) k.el.volume = v; if (p.sv === 3 && v > 0.05) ramai = true; }
    for (const id of lewat) { const p = peta.get(id); if (!p) continue; const v = NTB.aman.dibisukan(id) ? 0 : vol(jarak(p)) * A.volSuara; SS.volume(id, v); if (p.sv === 3 && v > 0.05) ramai = true; }
    A.kecilkan(ramai);
  }
  function bicara(on) {
    if (on === tahan) return; if (on && (sv < 2 || !track())) return; tahan = on; if (on) SS.siap(); else akhirBicara = Date.now(); const tr = track(); if (tr) tr.enabled = on; ganti(on ? 3 : mik ? 2 : sv ? 1 : 0); if (on) A.nada(620, 760, 0.05, 0.05, 'sine'); $('bBicara').classList.toggle('aktif', on);
  }
  function ganti(v) { if (sv === v) return; sv = v; h.ubah(v); segar(); }
  /* ---------- masuk dan keluar ---------- */
  const PESAN = { NotAllowedError: 'Izin mikrofon ditolak. Klik ikon di sebelah alamat web untuk mengizinkannya.', NotFoundError: 'Mikrofon tidak ditemukan. Colok mikrofon atau headset dulu.', NotReadableError: 'Mikrofon sedang dipakai aplikasi lain.' };
  async function ambilMik() {
    if (!navigator.mediaDevices || !window.RTCPeerConnection) { NTB.ui.toast('Suara butuh alamat HTTPS atau http://localhost, dan browser terbaru.'); return false; }
    try { const s = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } }); if (!aku) { s.getTracks().forEach(t => t.stop()); return false; } mik = s; SS.siap(); const t = track(); t.enabled = false; t.onended = () => { NTB.ui.toast('Mikrofon terputus.'); lepasMik(); }; return true; } catch (e) { console.warn(e); NTB.ui.toast(PESAN[e.name] || 'Mikrofon tidak bisa dipakai. Coba lagi.'); return false; }
  }
  function lepasMik() { bicara(false); if (mik) mik.getTracks().forEach(t => { t.onended = null; t.stop(); }); mik = null; SS.mik(null); for (const k of kawan.values()) if (k.kirimT) k.kirimT.sender.replaceTrack(null).catch(() => {}); if (sv > 1) ganti(1); }
  async function ikut(denganMik) {
    if (!window.RTCPeerConnection) { NTB.ui.toast('Browser ini belum mendukung obrolan suara.'); return; } if (denganMik && !mik && !(await ambilMik())) return; if (!aku) return; A.siap(); SS.siap(); net.suaraMasuk = SS.terima; net.saatPendengar = saluranServer; await siapTurn(); if (!aku) return;
    if (!lepas) { db.saatPutus('sinyal/' + aku.id); lepas = db.dengar('sinyal/' + aku.id, v => { for (const d in v || {}) { const m = v[d]; db.ubah({ [`sinyal/${aku.id}/${d}`]: null }).catch(() => {}); terima(d, m); } }, e => { console.warn('Suara gagal dimuat.', e); NTB.ui.toast('Suara belum bisa dipakai. Coba lagi sebentar.'); keluar(); }); jam = setInterval(atur, 500); }
    for (const k of kawan.values()) if (k.kirimT && track()) k.kirimT.sender.replaceTrack(track()).catch(() => {}); ganti(mik ? 2 : 1); atur(); NTB.ui.toast(mik ? NTB.hp() ? 'Suara aktif. Tahan tombol hijau untuk bicara.' : 'Suara aktif. Tahan L untuk bicara.' : 'Kamu mendengarkan pemain di dekatmu.');
  }
  function keluar() { if (!aku) return; lepasMik(); if (lepas) lepas(); lepas = null; clearInterval(jam); jam = null; SS.berhenti(); if (lewat.size && net.lewat) net.lewat([]); lewat = new Set(); lewatTanda = ''; nunggu.clear(); [...kawan.keys()].forEach(putus); coba = {}; db.batalPutus('sinyal/' + aku.id); db.ubah({ ['sinyal/' + aku.id]: null }).catch(() => {}); A.kecilkan(false); ganti(0); }
  /* rekam 3 detik lalu putar balik, supaya mikrofon bisa dites sendirian */
  async function tes(b) {
    if (tesJalan) return; const pinjam = !mik; if (pinjam && !(await ambilMik())) return; tesJalan = true; const tr = track().clone(); tr.enabled = true;
    try { const r = new MediaRecorder(new MediaStream([tr])), d = []; r.ondataavailable = e => d.push(e.data); const beres = new Promise(ok => { r.onstop = ok; }); r.start(); for (let i = 3; i > 0; i--) { b.textContent = `Bicaralah... ${i}`; await new Promise(o => setTimeout(o, 1000)); } r.stop(); await beres; b.textContent = 'Memutar ulang...'; const u = URL.createObjectURL(new Blob(d, { type: r.mimeType })), a = new Audio(u); await a.play(); await new Promise(o => { a.onended = o; setTimeout(o, 5000); }); URL.revokeObjectURL(u); } catch (e) { console.warn(e); NTB.ui.toast('Tes mikrofon gagal. Coba lagi.'); }
    tr.stop(); tesJalan = false; b.textContent = 'Tes mikrofon'; if (pinjam && sv < 2 && mik) { mik.getTracks().forEach(t => { t.onended = null; t.stop(); }); mik = null; }
  }
  /* ---------- tampilan ---------- */
  function segar() { const b = $('bBicara'); b.hidden = sv < 2; $('bNgobrol').firstChild.data = sv === 0 ? 'Suara: mati ' : 'Suara: ikut '; $('bNgobrol').classList.toggle('kuning', sv > 0); if (panel && panel.terbuka()) isi(); }
  const nungguLama = id => !!coba[id] && coba[id].n > 0;
  let tombolTes = null;
  function isi() {
    tombolTes = tombolTes || E('button.btn', { 'data-k': 'tes', klik: e => tes(e.currentTarget) }, 'Tes mikrofon'); const D = sv ? h.pemain().filter(p => p !== aku && !p.bot && p.sv && boleh(p.id)).map(p => [vol(jarak(p)), p]).sort((a, b) => b[0] - a[0]).slice(0, 12) : [], B = NTB.aman.daftarBlokir(), rekan = NTB.mabar.rekan();
    panel.isikan(E('p', null, 'Ngobrol dengan pemain di dekatmu. Makin dekat karakternya, makin keras suaranya.'),
      E('ul.catatan', null, E('li', null, 'Mikrofon mati sampai kamu menahan ', NTB.hp() ? null : [E('kbd', null, 'L'), ' atau '], 'tombol Bicara.'), E('li', null, 'Suara dikirim langsung antar-perangkat', C.hanyaRelay ? ' lewat server perantara.' : ', jadi alamat IP-mu bisa terlihat oleh pemain yang tersambung. Kalau jaringan membatasi, suara dioper lewat server game dan tidak direkam.'), E('li', null, 'Pakai headset supaya suaranya tidak menggema.')),
      E('div.baris-tombol', null, sv < 2 ? E('button.btn.merah', { 'data-k': 'mik', klik: () => ikut(true) }, 'Nyalakan mikrofon') : E('button.btn', { 'data-k': 'lepas', klik: lepasMik }, 'Lepas mikrofon'), sv === 0 && E('button.btn', { 'data-k': 'dengar', klik: () => ikut(false) }, 'Dengar saja'), tombolTes, sv > 0 && E('button.btn', { 'data-k': 'keluar', klik: keluar }, 'Keluar dari suara')),
      sv > 0 && E('h3', null, 'Di sekitarmu'), sv > 0 && (D.length ? E('ul.daftar', null, D.map(([v, p]) => { const k = kawan.get(p.id), st = v === 0 ? 'Terlalu jauh' : sv === 1 && p.sv === 1 ? 'Sama-sama hanya mendengar' : k && k.pc.connectionState === 'connected' ? (NTB.aman.dibisukan(p.id) ? 'Dibisukan' : p.sv === 3 ? 'Sedang bicara' : `Terdengar ${Math.round(v * 100)}%`) : lewat.has(p.id) || (p.sv === 1 && nungguLama(p.id)) ? (NTB.aman.dibisukan(p.id) ? 'Dibisukan' : p.sv === 3 ? 'Sedang bicara' : p.sv === 1 ? 'Hanya mendengarkan' : `Terdengar ${Math.round(v * 100)}% (lewat server)`) : coba[p.id] && coba[p.id].n > 2 ? 'Tidak tersambung (jaringan membatasi)' : 'Menyambungkan...'; return E('li.baris-orang', null, E('div.tengah-baris', null, E('b', null, p.nama + (rekan.includes(p.id) ? ' (semeja)' : '')), E('span.kecil', null, st)), E('button.btn.mini', { 'data-k': 'b' + p.id, klik: () => NTB.aman.bisukan(p.id, p.nama) }, NTB.aman.dibisukan(p.id) ? 'Dengarkan' : 'Bisukan'), E('button.btn.mini', { 'data-k': 'x' + p.id, klik: () => NTB.aman.blokir(p.id, p.nama) }, 'Blokir'), E('button.btn.mini', { 'data-k': 'r' + p.id, klik: () => NTB.aman.lapor(p.id, p.nama, h.ruang()) }, 'Lapor')); })) : E('p.kecil', null, 'Belum ada pemain lain yang mengaktifkan suara. Dekati temanmu dan minta ia menekan tombol Suara.')),
      B.length > 0 && E('h3', null, 'Diblokir'), B.length > 0 && E('ul.daftar', null, B.map(o => E('li.baris-orang', null, E('b.tengah-baris', null, o.nama), E('button.btn.mini', { 'data-k': 'u' + o.id, klik: () => NTB.aman.bukaBlokir(o.id, o.nama) }, 'Buka blokir')))));
  }
  const ketik = () => /INPUT|TEXTAREA/.test((document.activeElement || {}).tagName || '');
  addEventListener('keydown', e => { if (e.code !== 'KeyL' || e.repeat || e.ctrlKey || e.metaKey || !aku || ketik()) return; if (sv < 2) { if (!NTB.ui.modal()) NTB.suaraDekat.buka(); return; } bicara(true); });
  addEventListener('keyup', e => { if (e.code === 'KeyL') bicara(false); }); addEventListener('blur', () => bicara(false)); document.addEventListener('visibilitychange', () => { if (document.hidden) bicara(false); });
  NTB.suaraDekat = {
    mulai(ctx) { ({ net, aku, h } = ctx); db = net.db; sv = 0; const b = $('bBicara'); b.onpointerdown = e => { e.preventDefault(); b.setPointerCapture(e.pointerId); bicara(true); }; b.onpointerup = b.onpointercancel = b.onlostpointercapture = () => bicara(false); b.oncontextmenu = e => e.preventDefault(); $('bNgobrol').hidden = !C.aktif; segar(); },
    berhenti() { if (!aku) return; keluar(); if (panel) panel.tutup(); aku = null; }, langkah, ikut,
    /* untuk pengujian */ status: () => ({ sv, kawan: [...kawan].map(([id, k]) => [id, k.pc.connectionState, +k.el.volume.toFixed(2)]), kawanMentah: kawan, lewat: [...lewat], server: [...SS.orang].map(([id, q]) => [id, q.paket, q.energi, q.v]) }),
    buka() { panel = panel || NTB.panel('Suara di sekitar', { id: 'mSuara', lebar: 700 }); isi(); panel.buka(); }
  };
  NTB.aman.saatBerubah(() => { if (aku) { for (const id of [...kawan.keys()]) if (!boleh(id)) putus(id); segar(); } });
})();
