/* Mode online. Supabase: login (Google/tamu) dan data tetap. Server Cloudflare di /ws: semua yang real-time.
   Kontraknya sama dengan net-local.js, jadi bagian lain dari game tidak perlu tahu bedanya. */
(function () {
  const U = NTB.util; let konfig = null;
  const PERMANEN = /^(teman|permintaan|users)\//;
  class NetOnline {
    /* /konfig hanya ada kalau game disajikan server Cloudflare dan Supabase sudah diisi */
    static async diatur() {
      if (konfig !== null) return !!konfig.url; konfig = {}; if (!/^https?:$/.test(location.protocol)) return false;
      try { const r = await fetch('/konfig', { cache: 'no-store' }); if (r.ok && (r.headers.get('content-type') || '').includes('json')) konfig = await r.json(); } catch (e) { /* bukan server Cloudflare */ } return !!konfig.url;
    }
    static async buat() {
      if (!window.supabase) await new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'js/vendor/supabase.js'; s.onload = ok; s.onerror = no; document.head.append(s); });
      const n = new NetOnline(); n.sb = window.supabase.createClient(konfig.url, konfig.key, { auth: { flowType: 'pkce' } }); return n;
    }
    constructor() {
      this.jenis = 'online'; this.punyaRiwayat = true; this.selisih = 0; this.tunggu = new Map(); this.urut = 0; this.sub = new Map(); this.tetap = new Map(); this.putus = new Set(); this.orang = new Map(); this.aktif = false; this.dilarang = false; const n = this;
      this.db = {
        async baca(j) { if (j.startsWith('larangan/')) return n.dilarang; return n.minta({ a: 'baca', j }); },
        ubah: u => n.ubahPohon(u),
        dengar(j, f, g) {
          const d = { f }; if (PERMANEN.test(j)) { const k = j.startsWith('users/') ? 'blokir' : j.split('/')[0]; if (!n.tetap.has(k)) n.tetap.set(k, new Set()); n.tetap.get(k).add(d); n.muatTetap(k, d).catch(e => g && g(e)); return () => n.tetap.get(k).delete(d); }
          if (!n.sub.has(j)) { n.sub.set(j, new Set()); n.lempar({ a: 'dengar', j }); } else n.minta({ a: 'baca', j }).then(f).catch(() => {}); n.sub.get(j).add(d); return () => { const s = n.sub.get(j); if (s) { s.delete(d); if (!s.size) { n.sub.delete(j); n.lempar({ a: 'henti', j }); } } };
        },
        klaim: (j, v) => n.minta({ a: 'klaim', j, v }).catch(() => false),
        async cari(j, anak, v) { return n.rpc('cari_pemain', { q: v }); },
        saatPutus(j) { n.putus.add(j); n.lempar({ a: 'putus', j }); }, batalPutus(j) { n.putus.delete(j); n.lempar({ a: 'batal', j }); }, tutup() {}
      };
    }
    waktu() { return Date.now() + this.selisih; }
    async rpc(f, a) { const { data, error } = await this.sb.rpc(f, a || {}); if (error) throw Object.assign(new Error(error.message), { code: error.code }); return data; }

    /* ---------- login ---------- */
    pengguna(u) { this.uid = u.id; const m = u.user_metadata || {}; return { uid: u.id, nama: U.bersihTeks(String(m.full_name || m.name || 'Tamu' + u.id.slice(0, 4)).split(' ')[0], 14), tamu: !!u.is_anonymous }; }
    async pulihkan() {
      const q = new URLSearchParams(location.search), h = new URLSearchParams(location.hash.slice(1)), salah = q.get('error_description') || h.get('error_description'); const { data } = await this.sb.auth.getSession();
      if (salah) { history.replaceState(null, '', location.pathname); if (!data.session) throw Object.assign(new Error(salah), { code: 'google-gagal' }); }
      return data.session ? this.pengguna(data.session.user) : null;
    }
    async google() {
      try { const r = new URLSearchParams(location.search).get('ruang'); if (r) sessionStorage.setItem('ntb.ruang', r); } catch (e) { /* diblokir */ }
      const { error } = await this.sb.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: location.origin + '/', queryParams: { prompt: 'select_account' } } }); if (error) throw error; return new Promise(() => {});   // halaman berpindah ke Google
    }
    async tamu() { const { data, error } = await this.sb.auth.signInAnonymously(); if (error) throw error; return this.pengguna(data.user); }
    async keluar() { this.berhenti(); await this.sb.auth.signOut({ scope: 'local' }); }

    /* ---------- data tetap ---------- */
    async muatProfil() { return { profil: null, stok: 0, data: null, ...((await this.rpc('muat')) || {}) }; }
    simpanProfil(p) { return this.rpc('simpan_profil', { p_nama: p.nama, p_look: p.look }); }
    simpanData(d) { return this.rpc('simpan_data', { d }); }
    /* database memberi jeda 3 detik antar-hadiah; hadiah yang datang beruntun menunggu sebentar */
    catatSkor(n) { return this.rpc('catat_skor', { n }); }
    papanSkor() { return this.rpc('papan_skor'); }
    async ubahStok(n) { try { return await this.rpc('ubah_stok', { n }); } catch (e) { if (n < 0 || !/terlalu cepat/.test(e.message)) throw e; await new Promise(o => setTimeout(o, 3300)); return this.rpc('ubah_stok', { n }); } }
    async muatTetap(k, satu) { const v = (await this.rpc('daftar_' + k)) || {}; if (k === 'blokir') { this.blokir = Object.keys(v); this.lempar({ a: 'blokir', d: this.blokir }); } for (const d of satu ? [satu] : [...(this.tetap.get(k) || [])]) d.f(structuredClone(v)); }
    /* jalur data tetap diterjemahkan ke fungsi database, sisanya ke server real-time */
    async ubahPohon(u) {
      const S = {}, saya = this.uid; let segar = new Set(); const colek = (ke, apa) => this.lempar({ a: 'colek', ke, apa });
      for (const j in u) {
        const [a, b, c, d] = j.split('/'), v = u[j];
        if (a === 'direktori') continue;
        if (a === 'teman') { if (b !== saya) continue; if (v) { await this.rpc('terima_teman', { p_dari: c }); segar.add('permintaan'); } else await this.rpc('hapus_teman', { p_id: c }); segar.add('teman'); colek(c, 'teman'); }
        else if (a === 'permintaan') { if (b === saya) { if (!(`teman/${saya}/${c}` in u)) { await this.rpc('tolak_teman', { p_dari: c }); segar.add('permintaan'); } } else { await this.rpc('minta_teman', { p_ke: b }); colek(b, 'permintaan'); colek(b, 'teman'); segar.add('teman'); segar.add('permintaan'); } }
        else if (a === 'users' && c === 'blokir') { await this.rpc(v ? 'blokir_pemain' : 'buka_blokir', { p_id: d }); segar.add('blokir').add('teman').add('permintaan'); colek(d, 'teman'); }
        else if (a === 'laporan') await this.rpc('lapor', { p_ke: v.ke, p_nama: v.nama, p_alasan: v.alasan, p_bukti: v.bukti, p_ruang: v.ruang });
        else S[j] = v;
      }
      for (const k of segar) if (this.tetap.has(k)) await this.muatTetap(k); if (Object.keys(S).length) await this.minta({ a: 'ubah', u: S });
    }

    /* ---------- sambungan real-time ---------- */
    lempar(m) { if (this.ws && this.ws.readyState === 1 && this.siap) this.ws.send(JSON.stringify(m)); }
    minta(m) { return new Promise((ok, no) => { if (!this.siap) { no(new Error('belum tersambung')); return; } const i = ++this.urut, T = setTimeout(() => { this.tunggu.delete(i); no(new Error('server tidak menjawab')); }, 8000); this.tunggu.set(i, { ok, no, T }); this.lempar({ ...m, i }); }); }
    async sambung() {
      const { data } = await this.sb.auth.getSession(); if (!this.aktif) return; if (!data.session) { this.ulang(); return; }
      const ws = this.ws = new WebSocket(location.origin.replace(/^http/, 'ws') + '/ws'); ws.binaryType = 'arraybuffer'; ws.onopen = () => ws.send(JSON.stringify({ a: 'halo', token: data.session.access_token })); ws.onmessage = e => { if (this.ws !== ws) return; if (typeof e.data === 'string') this.terima(JSON.parse(e.data)); else if (this.suaraMasuk) this.suaraMasuk(e.data); };
      ws.onclose = e => {
        if (this.ws !== ws) return; const pernah = this.siap; this.siap = false; clearInterval(this.jam); for (const p of this.tunggu.values()) { clearTimeout(p.T); p.no(new Error('sambungan terputus')); } this.tunggu.clear(); if (!this.aktif) return; this.h.koneksi(false); if (pernah) for (const s of this.sub) if (/^meja\/[^/]+\/./.test(s[0])) for (const d of [...s[1]]) d.f(null);
        if (e.code === 4003) { this.dilarang = true; this.aktif = false; this.h.gagal(); return; } if (e.code === 4004) { this.aktif = false; this.h.berhenti('Akunmu dibuka di tab atau perangkat lain. Muat ulang halaman ini untuk main di sini.'); return; } if (e.code === 4006) this.h.berhenti('Server sedang penuh. Mencoba lagi...'); this.ulang();
      };
    }
    ulang() { this.coba = Math.min(6, (this.coba || 0) + 1); clearTimeout(this.ulangT); this.ulangT = setTimeout(() => { if (this.aktif) this.sambung(); }, 500 * 2 ** this.coba * (0.7 + Math.random() * 0.6)); }
    /* HP memutus sambungan diam-diam saat pindah aplikasi. Begitu kembali, periksa dan sambung lagi tanpa menunggu jeda. */
    bangun() {
      if (!this.aktif) return; if (!this.siap) { if (!this.ws || this.ws.readyState > 1) { clearTimeout(this.ulangT); this.coba = 0; this.sambung(); } return; }
      const ws = this.ws, T = this.kabar; this.lempar({ a: 'ping', t: Date.now() }); setTimeout(() => { if (this.ws === ws && this.kabar === T && this.aktif) { ws.onclose({ code: 0 }); ws.close(); clearTimeout(this.ulangT); this.coba = 0; this.sambung(); } }, 3000);
    }
    terima(m) {
      this.kabar = performance.now();
      const h = this.h;
      switch (m.a) {
        case 'halo': { this.siap = true; this.sambunganKe = (this.sambunganKe || 0) + 1; this.pendengar = 0; this.coba = 0; this.selisih = m.s - Date.now(); let r = new URLSearchParams(location.search).get('ruang'); try { r = r || sessionStorage.getItem('ntb.ruang'); } catch (e) { /* diblokir */ } this.lempar({ a: 'masuk', ruang: this.ruang || r || undefined, s: this.s }); if (this.blokir) this.lempar({ a: 'blokir', d: this.blokir }); for (const j of this.sub.keys()) this.lempar({ a: 'dengar', j }); for (const j of this.putus) this.lempar({ a: 'putus', j }); const ping = () => this.lempar({ a: 'ping', t: Date.now() }); ping(); this.jam = setInterval(ping, 25000); return; }
        case 'pong': { const rtt = Date.now() - m.t; if (rtt < 3000) this.selisih = m.s + rtt / 2 - Date.now(); return; }
        case 'ruang': { if (this.ruang !== m.r) this.kenal = null; this.ruang = m.r; if (this.pindahOk) { this.pindahOk(m.r); this.pindahOk = null; } h.ruang(m.r); for (const id of [...this.orang.keys()]) if (!m.P[id]) { this.orang.delete(id); h.hilang(id); } for (const id in m.P) { this.orang.set(id, m.P[id]); h.pemain(id, m.P[id]); } for (const c of m.C) this.riwayat(c); h.koneksi(true); if (m.F) h.fitur({ f: 'awal', ...m.F }); this.lempar({ a: 'k', d: this.s }); if (this.masukOk) { this.masukOk(); this.masukOk = null; } return; }
        case 'p': this.orang.set(m.id, m.s); h.pemain(m.id, m.s); return;
        case 'k': { const s = this.orang.get(m.id); if (!s) return; for (const k in m.d) if (m.d[k] === null) delete s[k]; else s[k] = m.d[k]; h.pemain(m.id, s, 'x' in m.d); return; }
        case 'x': this.orang.delete(m.id); h.hilang(m.id); return;
        case 'e': h.kejadian(m.id, m.e); return;
        case 'c': this.riwayat(m.c); return;
        case 'v': { for (const d of [...(this.sub.get(m.j) || [])]) d.f(structuredClone(m.v)); return; }
        case 'ok': case 'no': { const p = this.tunggu.get(m.i); if (p) { this.tunggu.delete(m.i); clearTimeout(p.T); if (m.a === 'ok') p.ok(m.v); else p.no(new Error(m.v)); } return; }
        case 'colek': if (this.tetap.has(m.apa)) this.muatTetap(m.apa).catch(() => {}); return;
        case 'turun': h.turun(); return;
        case 'pendengar': this.pendengar = m.n; if (this.saatPendengar) this.saatPendengar(m.n); return;
        case 'f': h.fitur(m.m); return;
        case 'chatGagal': h.chatGagal(); return;
      }
    }
    /* berapa orang di ruang itu; -1 = belum ada */
    /* suara lewat server: siapa yang ingin didengar, dan paket suara sendiri */
    lewat(d) { this.lempar({ a: 'lewat', d }); }
    kirimSuara(b) { if (this.ws && this.ws.readyState === 1 && this.siap && this.ws.bufferedAmount < 20000) this.ws.send(b); }
    /* server perantara suara; null = belum dipasang */
    ice() { return this.minta({ a: 'ice' }); }
    cekRuang(r) { return this.minta({ a: 'cek', ruang: r }); }
    pindah(r, s) { if (!this.siap) return Promise.reject(new Error('belum tersambung')); this.s = s; try { if (r) sessionStorage.setItem('ntb.ruang', r); else sessionStorage.removeItem('ntb.ruang'); if (location.search) history.replaceState(null, '', location.pathname); } catch (e) { /* diblokir */ } return new Promise((ok, no) => { this.pindahOk = ok; setTimeout(() => no(new Error('server tidak menjawab')), 8000); this.lempar({ a: 'masuk', ruang: r || undefined, s }); }); }
    kirimFitur(m) { this.lempar({ a: 'f', m }); }
    turunkan(id) { this.lempar({ a: 'turunkan', id }); }
    riwayat(c) { this.kenal = this.kenal || new Set(); if (this.kenal.has(c.k)) return; this.kenal.add(c.k); this.h.riwayat(c.k, c); }
    gabung(s, h) { this.s = s; this.h = h; this.aktif = true; this.dilarang = false; const siap = new Promise((ok, no) => { this.masukOk = ok; setTimeout(() => no(new Error('server real-time belum menjawab')), 12000); }); this.sambung(); return siap.catch(e => { console.warn(e); if (this.aktif) h.gagal(e); }); }
    kirimKeadaan(s) { if (!this.siap || !this.ruang) { this.s = s; return; } const L = this.s, d = {};   // belum masuk: keadaan terbaru ikut terkirim saat masuk
      for (const k in s) if (JSON.stringify(s[k]) !== JSON.stringify(L[k])) d[k] = s[k]; for (const k in L) if (!(k in s)) d[k] = null; this.s = s; if (Object.keys(d).length) this.lempar({ a: 'k', d }); }
    kirimKejadian(e) { if (e.jenis === 'chat' && !this.siap) { this.h.chatGagal(); return; } this.lempar({ a: 'e', e }); }
    berhenti() { this.aktif = false; this.siap = false; clearInterval(this.jam); clearTimeout(this.ulangT); if (this.ws) { const w = this.ws; this.ws = null; w.close(1000); } this.sub.clear(); this.tetap.clear(); this.putus.clear(); this.orang.clear(); this.ruang = null; this.kenal = null; }
  }
  NTB.NetOnline = NetOnline;
})();
