/* Pembuat elemen dan jendela sederhana untuk fitur-fitur baru.
   Teks selalu dipasang sebagai teks biasa, tidak pernah sebagai HTML. */
(function () {
  const A = NTB.audio, S = NTB.sprites, U = NTB.util;
  const E = NTB.E = (tag, attr, ...anak) => {
    const [n, ...kelas] = tag.split('.'), e = document.createElement(n || 'div'); if (kelas.length) e.className = kelas.join(' ');
    for (const k in attr || {}) { const v = attr[k]; if (k === 'klik') e.onclick = ev => { A.siap(); A.klik(); v(ev); }; else if (v === false || v == null) continue; else if (k in e && typeof v !== 'string') e[k] = v; else e.setAttribute(k, v); }
    e.append(...anak.flat().filter(a => a != null && a !== false)); return e;
  };
  /* kanvas kecil berisi gambar; f(g) menggambar */
  NTB.gambar = (w, h, f, kelas) => { const c = U.canvas(w, h); if (kelas) c.className = kelas; f(c.getContext('2d', { willReadFrequently: true })); return c; };
  NTB.wajah = look => NTB.gambar(26, 24, g => g.drawImage(S.karakter(S.rapikan(look)), 0, -4), 'wajah');
  NTB.panel = (judul, { lebar = 640, tutup, id } = {}) => {
    const h2 = E('h2', { id: 'j' + id }, judul), isi = E('div.isi-panel'), silang = E('button.btn.mini', { klik: () => P.tutup() }, 'Tutup ', E('kbd', null, 'Esc'));
    const el = E('div.lapisan.gelap', { id, role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'j' + id }, E('section.kotak.kotak-panel', { style: `width:min(${lebar}px,100%)` }, E('div.kepala', null, h2, silang), isi)); el.hidden = true; document.body.append(el);
    const P = {
      el, isi, judul: t => { h2.textContent = t; }, terbuka: () => !el.hidden,
      buka() { el.hidden = false; const b = isi.querySelector(NTB.hp() ? 'button:not([disabled])' : 'button:not([disabled]),input') || silang; b.focus(); },
      tutup() { if (el.hidden) return; el.hidden = true; if (document.activeElement) document.activeElement.blur(); if (tutup) tutup(); },
      /* mengganti isi tanpa kehilangan fokus tombol yang punya data-k */
      isikan(...a) { const f = document.activeElement && el.contains(document.activeElement) ? document.activeElement.dataset.k : null; isi.replaceChildren(...a.flat().filter(Boolean)); if (f) { const b = isi.querySelector(`[data-k="${f}"]`); if (b && !b.disabled) b.focus(); } }
    };
    addEventListener('keydown', e => { if (e.key === 'Escape' && !el.hidden) P.tutup(); }); return P;
  };
})();
