/* Musik dari perangkat pemain. Lagunya hanya diputar di browser ini: tidak diunggah dan tidak terdengar pemain lain. */
(function () {
  const A = NTB.audio, U = NTB.util, $ = id => document.getElementById(id); let el = null, url = null, nama = '', main = false;
  function segar() {
    const ada = !!el; $('namaLagu').textContent = ada ? nama : 'Gamelan 8-bit (bawaan)'; $('namaLagu').title = $('namaLagu').textContent; $('bPutar').hidden = $('bBawaan').hidden = !ada; $('bPutar').textContent = main ? 'Jeda' : 'Putar';
  }
  function lepas() { if (el) { el.pause(); el.removeAttribute('src'); el.load(); el = null; } if (url) { URL.revokeObjectURL(url); url = null; } main = false; }
  const M = NTB.musikLokal = {
    aktif: () => !!el,
    /* dipanggil audio.js setiap volume berubah. redam 0 = mini game yang punya nada sendiri */
    volume(v) { if (!el) return; el.volume = U.clamp(v, 0, 1); if (v > 0 && main && !document.hidden) el.play().catch(() => {}); else if (v === 0) el.pause(); },
    async pakai(f) {
      if (!f) return; if (f.type && !/^(audio|video)\//.test(f.type)) { NTB.ui.toast('Itu bukan file musik. Pilih MP3, WAV, atau OGG.'); return; }
      const u = URL.createObjectURL(f), e = new Audio(); e.loop = true; e.src = u;
      try { await new Promise((ok, no) => { e.oncanplay = ok; e.onerror = no; setTimeout(no, 8000); }); } catch (x) { URL.revokeObjectURL(u); NTB.ui.toast('File ini tidak bisa diputar browser. Coba MP3, WAV, atau OGG lain.'); return; }
      lepas(); e.oncanplay = e.onerror = null; el = e; url = u; nama = U.bersihTeks(f.name.replace(/\.[^.]+$/, ''), 60); main = true; if (!A.musik) A.musik = true; if (!A.volMusik) A.volMusik = 0.5; NTB.ui.segarSuara(); segar(); NTB.ui.toast('Memutar ' + nama);
    },
    putarJeda() { if (!el) return; main = !main; if (main) { if (!A.musik) A.musik = true; NTB.ui.segarSuara(); } else el.pause(); segar(); },
    bawaan() { lepas(); A.terapkan(); segar(); },
    pasang() {
      $('fLagu').onchange = e => { A.siap(); M.pakai(e.target.files[0]); e.target.value = ''; e.target.blur(); }; $('bPilihLagu').onclick = e => { e.currentTarget.blur(); $('fLagu').click(); }; $('bPutar').onclick = e => { e.currentTarget.blur(); M.putarJeda(); }; $('bBawaan').onclick = e => { e.currentTarget.blur(); M.bawaan(); }; segar();
    }
  };
  document.addEventListener('visibilitychange', () => { if (el) { if (document.hidden) el.pause(); else A.terapkan(); } });
})();
