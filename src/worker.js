/* Server game di Cloudflare.
   Worker menyajikan file di public/, memberi konfigurasi lewat /konfig, dan meneruskan /ws ke satu Durable Object "Dunia".
   Dunia memegang semua yang real-time: posisi pemain, chat, undangan, meja mabar, dan sinyal suara.
   Data tetap (akun, stok, teman, blokir, laporan) ada di Supabase.
   Semua pesan dari pemain dianggap tidak bisa dipercaya dan diperiksa di sini. */
import '../public/js/fitur/catur-aturan.js';
import '../public/js/fitur/meja-aturan.js';
import '../public/js/fitur/aturan.js';   // aturan lampion, meriam, catur, meja, dan photobox, sama persis dengan mode lokal

const MAKS_RUANG = 40, MAKS_TOTAL = 400, JUMLAH_RUANG = 20, UMUR_CHAT = 6 * 3600e3;
const JENIS = ['chat', 'emote', 'lompat', 'petasan', 'makan', 'klakson', 'kentong', 'batuk'], GAME = ['karung', 'petasan', 'tambang'];

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    if (url.pathname === '/konfig') return Response.json(env.SUPABASE_URL && env.SUPABASE_KEY ? { url: env.SUPABASE_URL, key: env.SUPABASE_KEY } : {}, { headers: { 'Cache-Control': 'no-store' } });
    if (url.pathname === '/ws') {
      if (req.headers.get('Upgrade') !== 'websocket') return new Response('Butuh WebSocket', { status: 426 });
      const asal = req.headers.get('Origin'); if (asal && new URL(asal).host !== url.host) return new Response('Asal tidak diizinkan', { status: 403 });
      return env.DUNIA.get(env.DUNIA.idFromName('utama'), { locationHint: 'apac' }).fetch(req);
    }
    return env.ASSETS.fetch(req);
  }
};

const privat = r => r.startsWith('ronda-');   // room Pos Ronda: tidak disimpan, dan hilang semenit setelah kosong
const angka = (v, a, b) => typeof v === 'number' && Number.isFinite(v) && v >= a && v <= b;
const teks = (v, n, min = 1) => typeof v === 'string' && v.length >= min && v.length <= n;
const objek = v => !!v && typeof v === 'object' && !Array.isArray(v);
const lookSah = l => objek(l) && Object.keys(l).length <= 14 && Object.entries(l).every(([k, v]) => k.length <= 10 && angka(v, 0, 99));
const PERIKSA = {
  nama: v => teks(v, 14), look: lookSah, x: v => angka(v, 0, 960), d: v => angka(v, 0, 1), arah: v => v === 1 || v === -1, pegang: v => typeof v === 'boolean',
  kend: v => v === null || angka(v, 0, 5), ikut: v => v === null || (teks(v, 66) && /^[12]:[A-Za-z0-9-]{1,64}$/.test(v)), makan: v => v === null || angka(v, 0, 99), sv: v => v === null || angka(v, 0, 3), v: v => v === null || angka(v, -1, 1), w: v => v === null || angka(v, -1, 1),
  pp: v => v === null || teks(v, 24), py: v => v === null || v === 1, pose: v => v === null || angka(v, 0, 4), bk: v => v === null || (typeof v === 'string' && /^[js][0-3]$/.test(v))
};
const saringKeadaan = d => { const o = {}; if (objek(d)) for (const k in PERIKSA) if (k in d && PERIKSA[k](d[k])) o[k] = d[k]; return o; };

export class Dunia {
  constructor(ctx, env) { this.ctx = ctx; this.env = env; this.orang = new Map(); this.sambungan = new Set(); this.ruang = new Map(); this.pohon = {}; this.pendengar = new Map(); this.jam = null; }

  async fetch() {
    if (this.sambungan.size >= MAKS_TOTAL + 50) return new Response('Server penuh', { status: 503 });
    const [klien, ws] = Object.values(new WebSocketPair()); try { ws.binaryType = 'arraybuffer'; } catch (e) { /* bawaannya sudah begitu */ } ws.accept();
    const o = { ws, uid: null, ruang: null, s: null, dengar: new Set(), putus: new Set(), blokir: new Set(), lewat: new Set(), suaraK: 15, suaraT: 0, kuota: 60, kuotaT: Date.now(), hidup: Date.now(), kejadianT: 0, chatT: 0 }; this.sambungan.add(o);
    ws.addEventListener('message', e => { this.terima(o, e.data).catch(x => { console.error(x); }); }); const pergi = () => this.lepas(o); ws.addEventListener('close', pergi); ws.addEventListener('error', pergi);
    if (!this.jam) this.jam = setInterval(() => this.periksa(), 15000);
    return new Response(null, { status: 101, webSocket: klien });
  }
  kirim(o, m) { try { o.ws.send(JSON.stringify(m)); } catch (e) { /* sudah tertutup */ } }
  tutup(o, kode, alasan) { try { o.ws.close(kode, alasan); } catch (e) { /* sudah tertutup */ } this.lepas(o); }
  periksa() { const t = Date.now(); for (const o of [...this.sambungan]) if (t - o.hidup > (o.uid ? 70000 : 12000)) this.tutup(o, 4000, 'diam'); if (!this.sambungan.size) { clearInterval(this.jam); this.jam = null; } }

  async terima(o, data) {
    const t = Date.now(); o.hidup = t; if (data instanceof ArrayBuffer) return this.suara(o, data, t); if (typeof data !== 'string' || data.length > 20000) return this.tutup(o, 4002, 'pesan tidak sah');
    o.kuota = Math.min(60, o.kuota + (t - o.kuotaT) / 1000 * 25); o.kuotaT = t; if (--o.kuota < 0) { if (o.kuota < -200) this.tutup(o, 4002, 'terlalu cepat'); return; }
    let m; try { m = JSON.parse(data); } catch (e) { return; } if (!objek(m)) return;
    if (m.a === 'ping') return this.kirim(o, { a: 'pong', t: m.t, s: t });
    if (m.a === 'halo') return this.halo(o, m); if (!o.uid) return;
    const balas = (ok, v) => { if (m.i !== undefined) this.kirim(o, { a: ok ? 'ok' : 'no', i: m.i, v }); };
    switch (m.a) {
      case 'masuk': return this.masuk(o, m, t);
      case 'cek': { if (t - (o.cekT || 0) < 500 || !teks(m.ruang, 20)) return balas(false, 'terlalu cepat'); o.cekT = t; const R = this.ruang.get(m.ruang); return balas(true, R ? R.anggota.size : -1); }
      case 'ice': { if (t - (o.iceT || -1e9) < 5000) return balas(false, 'terlalu cepat'); o.iceT = t; return balas(true, await this.turn(t)); }
      case 'k': { if (!o.ruang) return; const d = saringKeadaan(m.d); if (d.ikut && !this.bolehIkut(o, d.ikut)) { delete d.ikut; this.kirim(o, { a: 'turun' }); } if (!Object.keys(d).length) return; for (const k in d) if (d[k] === null) delete o.s[k]; else o.s[k] = d[k]; return this.siar(o.ruang, { a: 'k', id: o.uid, d }, o); }
      case 'turunkan': { const q = this.orang.get(m.id); if (!q || !q.s || q.ruang !== o.ruang || !q.s.ikut || q.s.ikut.slice(2) !== o.uid) return; delete q.s.ikut; this.kirim(q, { a: 'turun' }); return this.siar(o.ruang, { a: 'k', id: q.uid, d: { ikut: null } }, q); }
      case 'f': { const R = this.ruang.get(o.ruang); if (R && o.s) R.fitur.terima(o.uid, o.s.nama, m.m, t, R.anggota.size, o.s.x); return; }
      case 'e': return this.kejadian(o, m.e, t);
      case 'ubah': { if (!objek(m.u) || Object.keys(m.u).length > 12) return balas(false, 'tidak sah'); for (const j in m.u) {
        if (!this.boleh(o, j, m.u[j])) return balas(false, 'ditolak'); if (!j.startsWith('undangan/') || m.u[j] === null) continue;   // ajakan ke orang yang sama paling cepat tiap 8 detik
        const U = o.undang ||= new Map(), ke = j.split('/')[1]; if (t - (U.get(ke) || 0) < 8000) return balas(false, 'terlalu sering'); if (U.size > 200) U.clear(); U.set(ke, t);
      } this.tulis(m.u); return balas(true); }
      case 'klaim': { const ada = teks(m.j, 120) && this.ambil(m.j) != null; if (ada || !teks(m.j, 120) || m.v == null || !this.boleh(o, m.j, m.v, true)) return balas(true, false); this.tulis({ [m.j]: m.v }); return balas(true, true); }
      case 'baca': return teks(m.j, 120) && this.bolehBaca(o, m.j) ? balas(true, this.ambil(m.j)) : balas(false, 'ditolak');
      case 'dengar': { if (!teks(m.j, 120) || !this.bolehBaca(o, m.j) || o.dengar.size > 150) return balas(false, 'ditolak'); o.dengar.add(m.j); if (!this.pendengar.has(m.j)) this.pendengar.set(m.j, new Set()); this.pendengar.get(m.j).add(o); return this.kirim(o, { a: 'v', j: m.j, v: this.ambil(m.j) }); }
      case 'lewat': { if (!Array.isArray(m.d) || t - (o.lewatT || 0) < 300) return; o.lewatT = t; const lama = o.lewat; o.lewat = new Set(m.d.filter(x => teks(x, 64) && x !== o.uid).slice(0, 8)); for (const id of new Set([...lama, ...o.lewat])) if (lama.has(id) !== o.lewat.has(id)) this.kabarPendengar(this.orang.get(id)); return; }
      case 'henti': return this.henti(o, m.j);
      case 'putus': if (teks(m.j, 120) && o.putus.size < 12 && this.boleh(o, m.j, null)) o.putus.add(m.j); return;
      case 'batal': o.putus.delete(m.j); return;
      case 'blokir': if (Array.isArray(m.d)) { o.blokir = new Set(m.d.filter(x => teks(x, 64)).slice(0, 500)); this.kabarPendengar(o); for (const id of o.lewat) this.kabarPendengar(this.orang.get(id)); } return;
      case 'colek': { const q = this.orang.get(m.ke); if (q && !q.blokir.has(o.uid) && ['teman', 'permintaan'].includes(m.apa)) this.kirim(q, { a: 'colek', apa: m.apa }); return; }
    }
  }
  /* ---------- suara lewat server ----------
     Dipakai kalau sambungan langsung antar-pemain diblokir jaringan. Pendengar menyebut siapa yang ingin didengar, dan pembicara hanya mengirim
     selama ada pendengarnya. Hanya sampai ke orang seruang yang berdekatan atau semeja, dan tidak saling memblokir. */
  pendengarnya(o) { const R = o && this.ruang.get(o.ruang); return R ? [...R.anggota].filter(q => q !== o && q.s && q.s.sv && q.lewat.has(o.uid) && !q.blokir.has(o.uid) && !o.blokir.has(q.uid)) : []; }
  kabarPendengar(o) { if (!o || !o.uid) return; const n = this.pendengarnya(o).length; if (n !== (o.pendengarN || 0)) { o.pendengarN = n; this.kirim(o, { a: 'pendengar', n }); } }
  semeja(a, b) { const M = this.pohon.meja || {}; for (const g in M) for (const k in M[g]) { const U = Object.values(M[g][k].kursi || {}).map(q => q.uid); if (U.includes(a) && U.includes(b)) return true; } return false; }
  suara(o, data, t) {
    if (!o.uid || !o.s || !(o.s.sv >= 2) || data.byteLength < 6 || data.byteLength > 1000) return; o.suaraK = Math.min(15, o.suaraK + (t - o.suaraT) / 1000 * 12); o.suaraT = t; if (o.suaraK < 1) return; o.suaraK--; const b = new Uint8Array(data); if (b[0] !== 1) return; let paket = null;
    for (const q of this.pendengarnya(o)) { if (Math.abs(q.s.x - o.s.x) > 400 && !this.semeja(o.uid, q.uid)) continue; if (!paket) { const id = new TextEncoder().encode(o.uid); paket = new Uint8Array(1 + id.length + b.length); paket[0] = id.length; paket.set(id, 1); paket.set(b, 1 + id.length); } try { q.ws.send(paket); } catch (e) { /* sudah tertutup */ } }
  }
  /* Server perantara suara (TURN) dari Cloudflare Realtime, untuk pemain yang jaringannya memblokir sambungan langsung.
     Kuncinya disimpan sebagai Secret di Cloudflare (TURN_KEY_ID dan TURN_KEY_API_TOKEN). Pemain hanya menerima sandi sementara. */
  async turn(t) {
    const { TURN_KEY_ID: id, TURN_KEY_API_TOKEN: kunci, TURN_API } = this.env; if (!id || !kunci) return null; if (this.ice && t < this.ice.sampai) return this.ice.v;
    this.ice = { sampai: t + 30000, v: this.iceMinta ||= this.mintaTurn(TURN_API || 'https://rtc.live.cloudflare.com', id.trim(), kunci.trim()) }; const v = await this.iceMinta; this.iceMinta = null; this.ice = { sampai: t + (v ? 3 * 3600e3 : 30000), v }; return v;
  }
  async mintaTurn(asal, id, kunci) {
    try {
      const r = await fetch(`${asal}/v1/turn/keys/${encodeURIComponent(id)}/credentials/generate-ice-servers`, { method: 'POST', headers: { Authorization: 'Bearer ' + kunci, 'Content-Type': 'application/json' }, body: JSON.stringify({ ttl: 8 * 3600 }) }); if (!r.ok) { console.error('TURN ditolak Cloudflare', r.status); return null; }
      const S = [(await r.json()).iceServers].flat().filter(q => objek(q) && q.username && q.credential), pilih = u => /:3478\?transport=udp|:80\?transport=tcp|:443\?transport=tcp/.test(u);   // UDP biasa, lalu TCP dan TLS untuk jaringan yang ketat
      const v = S.map(q => { const U = [q.urls].flat(), P = U.filter(pilih); return { urls: P.length ? P : U.filter(u => !/:53(\?|$)/.test(u)), username: q.username, credential: q.credential }; }).filter(q => q.urls.length); return v.length ? v : null;
    } catch (e) { console.error('TURN gagal dihubungi', e); return null; }
  }
  /* identitas diperiksa Supabase: token palsu tidak menghasilkan apa-apa */
  async halo(o, m) {
    if (o.uid || o.proses || !teks(m.token, 6000)) return; o.proses = true; let v = null;
    try { const r = await fetch(this.env.SUPABASE_URL.replace(/\/$/, '') + '/rest/v1/rpc/siapa_saya', { method: 'POST', headers: { apikey: this.env.SUPABASE_KEY, Authorization: 'Bearer ' + m.token, 'Content-Type': 'application/json' }, body: '{}' }); if (r.ok) v = await r.json(); else if (r.status >= 500) return this.tutup(o, 4005, 'database sibuk'); } catch (e) { console.error(e); return this.tutup(o, 4005, 'database tidak terjangkau'); }
    o.proses = false; if (!this.sambungan.has(o)) return; if (!v || !v.id) return this.tutup(o, 4001, 'login tidak sah'); if (v.dilarang) return this.tutup(o, 4003, 'dilarang');
    const lama = this.orang.get(v.id); if (lama) this.tutup(lama, 4004, 'dibuka di tempat lain'); else if (this.orang.size >= MAKS_TOTAL) return this.tutup(o, 4006, 'penuh');
    o.uid = v.id; this.orang.set(v.id, o); this.kirim(o, { a: 'halo', uid: v.id, s: Date.now() });
  }
  /* juga dipakai untuk pindah ruang: ruang lama ditinggalkan dulu */
  async masuk(o, m, t) {
    const s = saringKeadaan(m.s); if (!s.nama || !s.look || s.x === undefined || s.d === undefined || o.masukT > t - 700) return; let r = null; if (o.ruang) this.tinggal(o, true); o.masukT = t; o.ruang = o.s = null;
    if (teks(m.ruang, 20) && /^[a-z0-9-]+$/.test(m.ruang) && (this.ruang.get(m.ruang)?.anggota.size || 0) < (privat(m.ruang) ? globalThis.NTBAturan.MAKS_ROOM : 100) && (this.ruang.has(m.ruang) || this.ruang.size < 400)) r = m.ruang;
    for (let i = 1; !r && i <= JUMLAH_RUANG; i++) if ((this.ruang.get('plaza-' + i)?.anggota.size || 0) < MAKS_RUANG) r = 'plaza-' + i; r = r || 'plaza-' + JUMLAH_RUANG;
    if (!this.ruang.has(r)) { const q = { anggota: new Set(), chat: [], simpan: null }; let nanti = null; q.fitur = new globalThis.NTBAturan.RuangFitur({ lebar: privat(r) ? 560 : 960, siar: x => this.siar(r, { a: 'f', m: x }), simpan: () => { if (!nanti && !privat(r)) nanti = setTimeout(() => { nanti = null; this.ctx.storage.put('lampion:' + r, q.fitur.lampion).catch(() => {}); }, 3000); } });
      this.ruang.set(r, q); q.muat = privat(r) ? null : Promise.all([this.ctx.storage.get('chat:' + r).then(v => { q.chat = (v || []).concat(q.chat); }), this.ctx.storage.get('lampion:' + r).then(v => q.fitur.muat(v))]); } const R = this.ruang.get(r); R.anggota.add(o); await R.muat; if (!this.sambungan.has(o)) { R.anggota.delete(o); return; }
    o.ruang = r; o.s = s; if (s.ikut && !this.bolehIkut(o, s.ikut)) delete s.ikut; const P = {}; for (const q of R.anggota) if (q !== o && q.s) P[q.uid] = q.s; const batas = Date.now() - UMUR_CHAT; R.chat = R.chat.filter(c => c.t > batas).slice(-50);
    this.kirim(o, { a: 'ruang', r, P, C: R.chat, F: R.fitur.awal(o.uid, Date.now()) }); this.siar(r, { a: 'p', id: o.uid, s }, o);
  }
  /* ikut = 'kursi:sopir'. Sopirnya harus seruang dan memakai motor roda tiga (5), kursinya kosong, dan tidak saling memblokir. */
  bolehIkut(o, v) { const s = this.orang.get(v.slice(2)); return !!s && s !== o && s.ruang === o.ruang && !!s.s && s.s.kend === 5 && !s.s.ikut && !s.blokir.has(o.uid) && !o.blokir.has(s.uid) && ![...this.ruang.get(o.ruang).anggota].some(q => q !== o && q.s && q.s.ikut === v); }
  siar(r, m, kecuali) { const R = this.ruang.get(r); if (!R) return; const d = JSON.stringify(m); for (const q of R.anggota) if (q !== kecuali && q.s) try { q.ws.send(d); } catch (e) { /* sudah tertutup */ } }
  kejadian(o, e, t) {
    if (!o.ruang || !objek(e) || !JENIS.includes(e.jenis) || t - o.kejadianT < 60) return; const k = { jenis: e.jenis };
    if (e.jenis === 'chat') { if (!teks(e.teks, 60) || t - o.chatT < 700) return this.kirim(o, { a: 'chatGagal' }); o.chatT = t; k.teks = e.teks; }
    if (e.jenis === 'emote') { if (!teks(e.nama, 12)) return; k.nama = e.nama; } if (e.jenis === 'petasan') { if (!angka(e.x, 0, 960) || !angka(e.seed, 0, 4294967295)) return; k.x = e.x; k.seed = e.seed; if (angka(e.jp, 1, 6)) k.jp = e.jp; this.ruang.get(o.ruang).fitur.petasan(e.jp === 5 ? 2 : 1, t, this.ruang.get(o.ruang).anggota.size); } if (e.jenis === 'klakson' && angka(e.tl, 1, 3)) k.tl = e.tl;
    o.kejadianT = t; this.siar(o.ruang, { a: 'e', id: o.uid, e: k }, o);
    if (k.teks) { const r = o.ruang, R = this.ruang.get(r), c = { k: t.toString(36) + Math.random().toString(36).slice(2, 6), uid: o.uid, nama: o.s.nama, teks: k.teks, t }; R.chat.push(c); if (R.chat.length > 50) R.chat.shift(); this.siar(o.ruang, { a: 'c', c }); if (!R.simpan && !privat(r)) R.simpan = setTimeout(() => { R.simpan = null; this.ctx.storage.put('chat:' + r, R.chat).catch(() => {}); }, 4000); }
  }
  tinggal(o, segera) {
    const r = o.ruang, R = this.ruang.get(r); o.ruang = null; if (!R) return; R.anggota.delete(o); this.siar(r, { a: 'x', id: o.uid }); R.fitur.pergi(o.uid, segera); const L = [...o.lewat]; o.lewat.clear(); for (const id of L) this.kabarPendengar(this.orang.get(id)); if (o.pendengarN) { o.pendengarN = 0; this.kirim(o, { a: 'pendengar', n: 0 }); }
    if (privat(r) && !R.anggota.size) { clearTimeout(R.hapus); R.hapus = setTimeout(() => { if (!R.anggota.size && this.ruang.get(r) === R) this.ruang.delete(r); }, 60000); }
  }
  lepas(o) {
    if (!this.sambungan.delete(o)) return; for (const j of [...o.dengar]) this.henti(o, j);
    if (o.uid && this.orang.get(o.uid) === o) this.orang.delete(o.uid); if (o.ruang) this.tinggal(o, false);
    if (o.putus.size) this.tulis(Object.fromEntries([...o.putus].filter(j => this.boleh(o, j, null)).map(j => [j, null])));
  }

  /* ---------- pohon data sementara: online, undangan, sinyal, meja ---------- */
  ambil(j) { let a = this.pohon; for (const k of j.split('/')) { if (!objek(a) || !Object.hasOwn(a, k)) return null; a = a[k]; } return a ?? null; }
  tulis(u) {
    for (const j in u) {
      const k = j.split('/'), akhir = k.pop(), jejak = []; let a = this.pohon, buntu = false; for (const q of k) { if (!Object.hasOwn(a, q)) { if (u[j] === null) { buntu = true; break; } a[q] = {}; } jejak.push([a, q]); a = a[q]; } if (buntu) continue;
      if (u[j] === null) delete a[akhir]; else a[akhir] = u[j]; for (const [x, q] of jejak.reverse()) if (objek(x[q]) && !Object.keys(x[q]).length) delete x[q];
    }
    const J = Object.keys(u); for (const [j, siapa] of this.pendengar) if (J.some(q => q === j || q.startsWith(j + '/') || j.startsWith(q + '/'))) { const d = JSON.stringify({ a: 'v', j, v: this.ambil(j) }); for (const o of siapa) try { o.ws.send(d); } catch (e) { /* sudah tertutup */ } }
  }
  henti(o, j) { o.dengar.delete(j); const s = this.pendengar.get(j); if (s) { s.delete(o); if (!s.size) this.pendengar.delete(j); } }
  bolehBaca(o, j) { const k = j.split('/'); if (k.some(q => !q || q === '__proto__')) return false; return (k[0] === 'online' && k.length === 2) || (k[0] === 'meja' && k.length >= 2) || (['undangan', 'sinyal'].includes(k[0]) && k[1] === o.uid); }
  boleh(o, j, v, klaim) {
    if (!teks(j, 120)) return false; const k = j.split('/'), n = k.length, u = o.uid; if (k.some(q => !/^[A-Za-z0-9-]{1,64}$/.test(q))) return false;
    if (k[0] === 'online') return n === 2 && k[1] === u && (v === null || (objek(v) && teks(v.ruang, 20) && angka(v.t, 0, 9e15) && Object.keys(v).length === 2));
    if (k[0] === 'undangan' || k[0] === 'sinyal') {
      if (v === null) return k[1] === u ? n <= 3 : n === 3 && k[2] === u; if (n !== 3 || k[2] !== u || k[1] === u || !objek(v) || !angka(v.t, 0, 9e15)) return false; const ke = this.orang.get(k[1]); if (!ke || ke.blokir.has(u)) return false;
      return k[0] === 'undangan' ? teks(v.nama, 14) && teks(v.meja, 45) && (GAME.includes(v.game) || (v.game === 'ronda' && privat(v.meja))) && Object.keys(v).length === 4 : ['tawar', 'jawab'].includes(v.j) && teks(v.sesi, 12) && teks(v.sdp, 12000) && Object.keys(v).length === 4;
    }
    if (k[0] !== 'meja' || n < 3 || !/^[a-z0-9-]{1,20}$/.test(k[1])) return false;
    const M = this.ambil(k.slice(0, 3).join('/')), host = !!M && M.host === u;
    const kursiSah = q => objek(q) && teks(q.uid, 64) && teks(q.nama, 14) && lookSah(q.look) && angka(q.nilai, 0, 2000) && (q.bot === undefined || typeof q.bot === 'boolean') && Object.keys(q).length <= 5;
    if (n === 3) return v === null ? host : !M && objek(v) && v.host === u && GAME.includes(v.game) && v.status === 'tunggu' && v.ronde === 0 && angka(v.t, 0, 9e15) && objek(v.kursi) && Object.keys(v.kursi).join() === '0' && kursiSah(v.kursi[0]) && v.kursi[0].uid === u && Object.keys(v).length === 6;
    if (!M) return false; const f = k[3];
    if (f === 'kursi' && /^[0-2]$/.test(k[4] || '')) {
      const q = M.kursi?.[k[4]]; if (n === 5) { if (v === null) return !!q && (q.uid === u || (host && !!q.bot)); if (!kursiSah(v) || Object.values(M.kursi || {}).some(x => x.uid === v.uid)) return false; return !q && M.status === 'tunggu' && (v.uid === u ? !v.bot : host && v.bot === true && !this.orang.has(v.uid)); }
      return n === 6 && k[5] === 'nilai' && angka(v, 0, 2000) && !!q && (q.uid === u || (host && (q.bot || v === 0)));
    }
    if (f === 'rebut' && n === 5) return !!klaim && M.status === 'main' && /^[0-9]{1,3}$/.test(k[4]) && (v === u ? Object.values(M.kursi || {}).some(q => q.uid === u) : host && Object.values(M.kursi || {}).some(q => q.uid === v && q.bot));
    if (n !== 4 || !host) return false; if (f === 'rebut') return v === null; if (f === 'status') return v === 'tunggu' || v === 'main'; return ['ronde', 'seed', 'mulai'].includes(f) && angka(v, 0, 9e15);
  }
}
