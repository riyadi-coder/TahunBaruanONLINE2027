/* Hujan Kado setiap ganti jam. Letak dan isi kado dihitung dari nomor jam, jadi sama di semua layar; siapa yang lebih dulu ditentukan server. */
(function () {
  const U = NTB.util, S = NTB.sprites, A = NTB.audio, R0 = NTBAturan, ISI = { petasan: ['#d8342b', '#ffe08a'], koin: ['#2f7fb8', '#fff1d0'], naga: ['#f4b62c', '#8f1c22'] };
  let ctx = null, acara = null, ditunggu = 0, dompet = 0, kirimT = 0, ingat = -1, lompatT = 0; const art = {};
  const gambarKado = j => art[j] || (art[j] = NTB.gambar(16, 16, g => { const [a, c] = ISI[j], R = (x, y, w, h, k) => { g.fillStyle = k; g.fillRect(x, y, w, h); }; R(2, 6, 12, 9, a); R(1, 4, 14, 3, a); R(2, 7, 12, 1, 'rgba(0,0,0,.25)'); R(7, 4, 2, 11, c); R(2, 10, 12, 1, c); R(4, 1, 3, 3, c); R(9, 1, 3, 3, c); R(7, 2, 2, 2, c); R(2, 7, 1, 7, 'rgba(255,255,255,.35)'); S.garisTepi(g, 16, 16); }));
  function mulaiAcara(jam, mulai, tes) { acara = { jam, mulai, tes, D: R0.daftarKado(jam, NTB.DUNIA), diambil: new Set(), minta: new Map(), dapat: 0 }; NTB.ui.toast(tes ? 'Tes Hujan Kado dimulai!' : 'HUJAN KADO! Lari dan ambil sebanyak-banyaknya!'); A.tangga([523, 659, 784, 1047, 784, 1047, 1319], 0.09, 0.08); }
  const penuh = () => !acara.tes && acara.dapat >= R0.MAKS_KADO ? `. Kamu sudah dapat ${R0.MAKS_KADO}, sisanya buat yang lain!` : '';
  function terima(i, uid) {
    if (!acara || acara.diambil.has(i)) return; acara.diambil.add(i); const q = acara.D[i], p = ctx.pemain.get(uid); if (!q) return; ctx.api.percik(q.x, ctx.lantai(q.d) - 8, 14); if (p) p.lompat = ctx.t(); if (uid !== ctx.aku.id) return; acara.dapat++; A.dapat(true);
    if (acara.tes && ctx.jenis === 'online') { NTB.ui.toast(`Kado ke-${acara.dapat} (tes saja, tanpa hadiah).`); return; }
    if (q.j === 'petasan') { dompet += 2; NTB.ui.toast('Isi kado: +2 petasan' + penuh()); } else if (q.j === 'koin') { NTB.misi.koin(5); NTB.ui.toast('Isi kado: +5 koin' + penuh()); } else { NTB.misi.langka(1); NTB.ui.toast('PETASAN LANGKA! Kamu dapat 1 Naga Emas. Pilih lewat tombol jenis petasan.'); A.menang(); }
  }
  /* ---------- banner kecil dan jadwal ---------- */
  const $ = id => document.getElementById(id), E = NTB.E, WIB = 7 * 3600e3, dua = v => String(v).padStart(2, '0'), pukul = T => dua(Math.floor((T + WIB) / 3600e3) % 24) + '.00'; let tampil = '', panel = null;
  function banner(T) {
    const sisa = Math.ceil((3600e3 - T % 3600e3) / 1000), dekat = !acara && sisa <= 300, jam = pukul(T + 3600e3), k = acara ? Math.max(0, Math.ceil((R0.LAMA_KADO - (T - acara.mulai)) / 1000)) + ' dtk' : dekat ? dua(Math.floor(sisa / 60)) + ':' + dua(sisa % 60) : Math.ceil(sisa / 60) + ' mnt lagi', s = acara ? 'Hujan Kado!' : `Hujan Kado ${jam}`; if (s + k === tampil) return; tampil = s + k;
    const b = $('jadwalKado'); if (!b.firstChild) b.append(gambarKado('petasan'), E('span'), E('b')); b.children[1].textContent = NTB.hp() ? (acara || dekat ? '' : jam) : s; b.children[2].textContent = NTB.hp() && !acara && !dekat ? '' : k; b.setAttribute('aria-label', `${s}, ${k}. Lihat jadwal`); b.classList.toggle('ramai', !!acara); b.classList.toggle('dekat', dekat);
  }
  function jadwal() {
    panel = panel || NTB.panel('Jadwal Hujan Kado', { id: 'mJadwal', lebar: 560 }); const T = ctx.kini(), kini = Math.floor((T + WIB) / 3600e3) % 24, brt = (kini + 1) % 24;
    panel.isikan(E('p', null, 'Setiap jam pas, 24 kali sehari (WIB). Kadonya turun selama 1 menit, jadi datang sebelum jamnya, ya.'), E('ol.jam-kado', null, Array.from({ length: 24 }, (_, i) => E('li' + (i === brt ? '.berikut' : i <= kini ? '.lewat' : ''), i === brt ? { 'aria-label': `${dua(i)}.00, berikutnya` } : null, dua(i) + '.00'))),
      E('p', null, `Ada ${R0.KADO} kado untuk satu plaza atau room, paling banyak ${R0.MAKS_KADO} per orang. Lari ke kadonya untuk mengambil.`), E('ul.daftar.isi-kado', null, [['petasan', '+2 petasan'], ['koin', '+5 koin'], ['naga', 'Langka: 1 petasan Naga Emas']].map(([j, n]) => E('li.baris-orang', null, NTB.gambar(16, 16, g => g.drawImage(gambarKado(j), 0, 0)), E('b.tengah-baris', null, n))))); panel.buka();
  }
  NTB.kado = NTB.fitur.pasang({
    tes() { if (acara) { NTB.ui.toast('Hujan Kado masih berlangsung.'); return; } mulaiAcara(Math.floor(Math.random() * 1e6), ctx.kini() + 500, true); },
    mulai(c) { ctx = c; acara = null; dompet = 0; ingat = -1; tampil = ''; $('jadwalKado').onclick = e => { e.currentTarget.blur(); A.klik(); jadwal(); }; const b = document.getElementById('bKado'); b.hidden = !NTB.config.tombolWaktu; b.onclick = () => { b.blur(); NTB.kado.tes(); }; }, berhenti() { if (panel) panel.tutup(); ctx = acara = null; }, pindah() { acara = null; },
    pesan(m) { if (m.f === 'awal' && m.kado) { mulaiAcara(m.kado.j, m.kado.j * 3600e3); m.kado.a.forEach(i => acara.diambil.add(i)); } if (m.f === 'kado' && acara && !acara.tes && m.j === acara.jam) terima(m.i, m.uid); },
    update(dt, t) {
      const T = ctx.kini(), jam = Math.floor(T / 3600e3), lalu = T - jam * 3600e3; banner(T); if (!acara && lalu < R0.LAMA_KADO - 5000) mulaiAcara(jam, jam * 3600e3); if (3600e3 - lalu < 60e3 && ingat !== jam) { ingat = jam; NTB.ui.toast('Hujan Kado 1 menit lagi. Siap-siap di plaza!'); }
      if (dompet && t - kirimT > 4) { const n = Math.min(12, dompet); dompet -= n; kirimT = t; ctx.hadiah(n).catch(e => { console.warn(e); NTB.ui.toast('Isi kado belum tersimpan. Cek koneksi.'); }); }
      if (!acara) return; const u = (T - acara.mulai) / 1000; if (u * 1000 > R0.LAMA_KADO) { NTB.ui.toast(acara.dapat ? `Hujan Kado selesai. Kamu dapat ${acara.dapat} kado.` : 'Hujan Kado selesai. Coba lagi di pergantian jam berikutnya.'); acara = null; return; }
      const ambil = (p, i) => { if (acara.tes) terima(i, p.id); else if (p === ctx.aku) ctx.kirim({ f: 'kado', i }); else ctx.net.oleh(p.id, p.nama, { f: 'kado', i }, Date.now(), p.x); };
      for (const p of ctx.pemain.values()) if ((p === ctx.aku && (acara.tes || acara.dapat < R0.MAKS_KADO)) || p.bot) acara.D.forEach((q, i) => { if (acara.diambil.has(i) || u < q.t0 + R0.JATUH || Math.abs(p.x - q.x) > (p.kend ? 20 : 13) || Math.abs(p.d - q.d) > 0.4 || t - (acara.minta.get(p.id + i) ?? -9) < 1) return; acara.minta.set(p.id + i, t); ambil(p, i); });
    },
    gambarKado(b, cx, t, jatuh) {
      if (!acara) return; const u = (ctx.kini() - acara.mulai) / 1000, { VW } = ctx.layar(); acara.D.forEach((q, i) => {
        const a = u - q.t0; if (a < 0 || acara.diambil.has(i) || (a < R0.JATUH) !== jatuh) return; const x = Math.round(q.x - cx + (jatuh ? Math.sin(a * 2.4 + i) * 7 * (1 - a / R0.JATUH) : 0)), y0 = ctx.lantai(q.d), y = Math.round(jatuh ? -30 + (y0 + 30) * a / R0.JATUH : y0 - Math.abs(Math.sin(Math.min(a - R0.JATUH, 1) * 9)) * 4 * Math.max(0, 1 - (a - R0.JATUH))); if (x < -20 || x > VW + 20) return;
        b.fillStyle = 'rgba(20,12,26,.35)'; b.fillRect(x - 6, Math.round(y0) - 1, 12, 2); if (jatuh) { b.fillStyle = S.INK; b.fillRect(x - 11, y - 31, 22, 7); b.fillRect(x - 8, y - 34, 16, 4); for (let k = 0; k < 5; k++) { b.fillStyle = k % 2 ? '#fff1d0' : ISI[q.j][0]; b.fillRect(x - 10 + k * 4, y - 30 - (k > 0 && k < 4 ? 3 : 0), 4, 5 + (k > 0 && k < 4 ? 3 : 0)); } b.fillStyle = '#fff1d0'; for (let k = 0; k < 8; k++) { b.fillRect(x - 10 + k, y - 24 + k, 1, 1); b.fillRect(x + 9 - k, y - 24 + k, 1, 1); } }
        if (q.j === 'naga') { b.fillStyle = `rgba(255,220,110,${0.16 + Math.sin(t * 7) * 0.07})`; b.fillRect(x - 13, y - 17, 26, 20); } b.drawImage(gambarKado(q.j), x - 8, y - 16); if (!jatuh && Math.floor(t * 5 + i) % 6 === 0) { b.fillStyle = '#ffffff'; b.fillRect(x - 5 + i % 10, y - 14, 1, 1); }
      });
    },
    belakang(b, cx, t) { NTB.kado.gambarKado(b, cx, t, false); }, depan(b, cx, t) { NTB.kado.gambarKado(b, cx, t, true); }
  });
})();
