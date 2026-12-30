/* Papan skor ringkas yang bisa dibuka-tutup: Sultan Petasan dan Raja Mini Game, untuk semua plaza dan room. */
(function () {
  const U = NTB.util, E = NTB.E, $ = id => document.getElementById(id); let ctx = null, tab = 'petasan', data = null, muatT = -1e9, galat = '', buka = false;
  const JUDUL = { petasan: ['Sultan Petasan', 'petasan'], game: ['Raja Mini Game', 'poin'] };
  async function muat() { if (!ctx || ctx.t() - muatT < 8) return; muatT = ctx.t(); try { const v = await ctx.net.papanSkor(); if (ctx) { data = v; galat = ''; } } catch (e) { console.warn('Papan skor belum bisa dimuat.', e); galat = /papan_skor|schema cache/.test(e.message) ? 'Papan skor belum aktif. Pengelola perlu menjalankan ulang skema.sql.' : 'Papan skor belum bisa dimuat. Cek koneksi.'; } isi(); }
  function isi() {
    const k = $('isiSkor'); $('bSkor').setAttribute('aria-expanded', String(buka)); k.hidden = !buka; if (!buka || !ctx) return; const tabs = E('div.tab-skor', { role: 'group', 'aria-label': 'Kategori' }, Object.entries(JUDUL).map(([v, [n]]) => { const b = E('button', { 'aria-pressed': String(v === tab), klik: e => { e.currentTarget.blur(); tab = v; NTB.audio.klik(); isi(); } }, n); return b; }));
    if (!data) { k.replaceChildren(tabs, E('p.kecil', null, galat || 'Memuat...')); return; } const D = data[tab].filter(q => !NTB.aman.diblokir(q.id)).slice(0, 5), s = data.saya[tab], masuk = D.some(q => q.id === ctx.aku.id);
    k.replaceChildren(...[tabs, D.length ? E('ol', null, D.map((q, i) => E('li' + (q.id === ctx.aku.id ? '.aku' : ''), null, E('b.juara' + (i < 3 ? '.j' + (i + 1) : ''), null, String(i + 1)), E('span.nama-skor', null, NTB.saring(U.bersihTeks(q.nama, 14)) || 'Tamu', q.bot ? ' (bot)' : ''), E('b', null, q.n.toLocaleString('id-ID'))))) : E('p.kecil', null, 'Masih kosong. Jadilah yang pertama.'), E('p.kecil', null, s && s.n ? (masuk ? '' : `Kamu: peringkat ${s.r}, ${s.n.toLocaleString('id-ID')} ${JUDUL[tab][1]}`) : tab === 'petasan' ? 'Nyalakan petasan untuk masuk papan skor.' : 'Main mini game, mabar, atau catur untuk dapat poin.'), galat ? E('p.kecil', null, galat) : null].filter(Boolean));
  }
  function alih() { buka = !buka; U.store.set('papanSkor', buka); isi(); if (buka) muat(); }
  NTB.skor = NTB.fitur.pasang({
    mulai(c) { ctx = c; data = null; muatT = -1e9; buka = !NTB.hp() && U.store.get('papanSkor', false); $('bSkor').onclick = () => { $('bSkor').blur(); NTB.audio.klik(); alih(); }; isi(); if (buka) muat(); }, berhenti() { ctx = null; },
    tuts(k) { if (k !== 'Digit8') return false; if (NTB.hp()) return true; alih(); return true; },
    /* poin Raja Mini Game: sama dengan petasan yang dimenangkan */
    tambah(n) { if (!ctx || !(n > 0)) return; ctx.net.catatSkor(Math.min(12, Math.round(n))).then(() => { muatT = -1e9; if (buka) muat(); }).catch(e => console.warn('Skor belum tercatat.', e)); },
    update(dt, t) { if (buka && t - muatT > 45) muat(); }
  });
})();
