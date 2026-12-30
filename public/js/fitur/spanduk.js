/* Papan kardus bertuliskan teks bebas yang diangkat di atas kepala. */
(function () {
  const U = NTB.util, E = NTB.E, S = NTB.sprites, MAKS = 24, CONTOH = ['Info bakar-bakar', 'Jomblo 2027', 'Ajak mabar', 'Om telolet om!', 'Cari teman nongkrong', 'Butuh petasan'];
  let ctx = null, panel = null;
  function pakai(s) {
    const v = U.bersihTeks(s, MAKS); if (v && NTB.saring(v) !== v) { NTB.ui.toast('Tulisannya mengandung kata kasar. Ganti dulu, ya.'); return; }
    if (v) ctx.aku.pp = v; else delete ctx.aku.pp; U.store.set('papan', v); ctx.siar(); panel.tutup(); NTB.ui.toast(v ? 'Papan diangkat. Semua orang di plaza bisa membacanya.' : 'Papan diturunkan.');
  }
  function buka() {
    panel = panel || NTB.panel('Papan spanduk', { id: 'mSpanduk', lebar: 560 }); const i = E('input', { maxlength: String(MAKS), placeholder: 'Tulis apa saja, maksimal 24 huruf', 'aria-label': 'Tulisan papan', autocomplete: 'off' }); i.value = ctx.aku.pp || U.store.get('papan', '') || '';
    const f = E('form.cari', null, i, E('button.btn.merah', null, 'Angkat')); f.onsubmit = e => { e.preventDefault(); if (!U.bersihTeks(i.value, MAKS)) { NTB.ui.toast('Tulis sesuatu dulu, ya.'); return; } pakai(i.value); };
    panel.isikan(E('p', null, 'Karaktermu mengangkat papan kardus dengan tulisan ini.'), f, E('div.baris-tombol', null, CONTOH.map(c => E('button.btn.mini', { klik: () => pakai(c) }, c))), ctx.aku.pp ? E('div.kaki', null, E('button.btn', { klik: () => pakai('') }, 'Turunkan papan')) : null); panel.buka();
  }
  NTB.spanduk = NTB.fitur.pasang({
    buka, mulai(c) { ctx = c; }, berhenti() { if (panel) panel.tutup(); ctx = null; },
    tuts(k) { if (k !== 'KeyK') return false; buka(); return true; },
    teks(g, s, f) {
      const F = Math.round(f * 1.08); g.font = `400 ${F}px 'Jersey 15',monospace`; g.textAlign = 'center'; g.textBaseline = 'middle';
      for (const p of ctx.pemain.values()) {
        p.tPapan = 0; if (!p.pp || !p.tampak || NTB.aman.diblokir(p.id)) continue; const w = Math.ceil(g.measureText(p.pp).width / s + 8) * s, h = Math.ceil(F * 1.2 / s + 4) * s; p.tPapan = h / s + 5;
        const y = (p.sy - 33 - p.sz - (p.py ? 15 : 0) - (p.pose === 3 && !p.kend && !p.jalan ? 16 : 0)) * s - h, x = Math.round(p.sx) * s - w / 2;
        g.fillStyle = S.INK; [-6, 5].forEach(a => g.fillRect((Math.round(p.sx) + a) * s, y + h, 2 * s, 7 * s)); g.fillRect(x - s, y, w + 2 * s, h); g.fillRect(x, y - s, w, h + 2 * s); g.fillStyle = '#d9a566'; g.fillRect(x, y, w, h); g.fillStyle = '#c08a4a'; g.fillRect(x, y + h - s, w, s); for (let a = 2; a < w / s; a += 5) g.fillRect(x + a * s, y, s, s);
        g.fillStyle = '#2a1420'; g.fillText(p.pp, x + w / 2, y + h / 2 + F * 0.04);
      }
    }
  });
})();
