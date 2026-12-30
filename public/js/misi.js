/* Koin, misi, dan kostum terkunci. Data: {koin, misi: {id: kemajuan}, klaim: {id: true}, bebas: {nomorKostum: true}} */
(function () {
  const E = NTB.E, A = NTB.audio, S = NTB.sprites, P = NTB.pilihan;
  const MISI = [
    { id: 'game', teks: 'Mainkan 2 mini game', target: 2, kostum: 5 },
    { id: 'petasan', teks: 'Nyalakan 5 petasan', target: 5, kostum: 6 },
    { id: 'jajan', teks: 'Beli dan makan 1 jajanan', target: 1, kostum: 7 },
    { id: 'mabar', teks: 'Main 1 ronde mabar', target: 1, kostum: 8 },
    // Kendaraan dibuka berantai. Sepeda bebas dari awal; nomor kendaraan mengikuti DAFTAR di kendaraan.js.
    { id: 'sepeda', teks: 'Keliling naik sepeda 300 meter', target: 300, kendaraan: 3, satuan: ' m' },
    { id: 'becak', teks: 'Keliling naik becak 200 meter', target: 200, kendaraan: 5, satuan: ' m' },
    { id: 'pedagang', teks: 'Sapa 4 pedagang berbeda', target: 4, kendaraan: 1 },
    { id: 'motor', teks: 'Keliling naik motor 500 meter', target: 500, kendaraan: 4, satuan: ' m' },
    { id: 'delman', teks: 'Keliling naik delman 200 meter', target: 200, kostum: 9, satuan: ' m' },
    { id: 'teman', teks: 'Punya 1 teman', target: 1, koin: 10 },
    { id: 'jenis', teks: 'Coba keenam jenis petasan', target: 6, petasan: 10 },
    { id: 'semua', teks: 'Ambil hadiah semua misi lainnya', target: 0, kostum: 10 }
  ];
  MISI.find(m => m.id === 'semua').target = MISI.length - 1;
  const BEDA = ['jenis', 'pedagang'];   // misi yang menghitung hal berbeda, disimpan sebagai bit
  let D = null, h = null, simpanT = 0, panel = null;
  const maju = m => Math.min(m.target, m.id === 'semua' ? Object.keys(D.klaim).filter(k => k !== 'semua').length : BEDA.includes(m.id) ? [...Array(16)].filter((_, i) => (D.misi[m.id] || 0) >> i & 1).length : Math.floor(D.misi[m.id] || 0));
  const selesai = m => maju(m) >= m.target, siap = () => MISI.filter(m => selesai(m) && !D.klaim[m.id]).length;
  const namaK = i => NTB.kendaraan.DAFTAR[i].nama;
  const hadiahTeks = m => m.kendaraan ? namaK(m.kendaraan) : m.kostum ? 'Kostum ' + P.kostum[m.kostum] : m.koin ? m.koin + ' koin' : m.petasan + ' petasan';
  function simpan() { clearTimeout(simpanT); simpanT = setTimeout(kirim, 700); segar(); }
  function kirim() { clearTimeout(simpanT); simpanT = 0; if (D) Promise.resolve(h.simpan(D)).catch(e => console.warn('Koin dan misi belum tersimpan. Cek koneksi.', e)); }
  addEventListener('pagehide', () => { if (simpanT) kirim(); });
  function segar() {
    document.getElementById('hKoin').textContent = D.koin; const n = siap(), l = document.getElementById('lMisi'); l.hidden = !n; l.textContent = n; if (panel && panel.terbuka()) isi();
  }
  function isi() {
    panel.isikan(E('p.kecil', null, 'Kostum dan kendaraan terkunci terbuka setelah misinya selesai dan hadiahnya diambil.'), E('ul.daftar', null, MISI.map(m => {
      const n = maju(m), beres = selesai(m), ambil = D.klaim[m.id], look = m.kostum ? { ...h.look(), kostum: m.kostum } : null;
      return E('li.misi' + (ambil ? '.sudah' : ''), null,
        m.kendaraan ? E('div.kos.tengah-isi', null, NTB.kendaraan.pratinjau(m.kendaraan, h.look())) : look ? NTB.gambar(26, 34, g => g.drawImage(S.karakter(S.rapikan(look)), 0, 0), 'kos') : NTB.gambar(26, 34, g => { if (m.koin) NTB.gambarKoin(g, 7, 11); else for (let i = 0; i < 3; i++) S.petasan(g, 4 + i * 7, 12 + i % 2 * 2); }, 'kos'),
        E('div.tengah-baris', null, E('b', null, m.teks), E('div.batang', { role: 'progressbar', 'aria-valuenow': String(n), 'aria-valuemax': String(m.target), 'aria-label': m.teks }, E('i', { style: `width:${n / m.target * 100}%` })), E('span.kecil', null, `${n} / ${m.target}${m.satuan || ''} \u00b7 Hadiah: ${hadiahTeks(m)}`)),
        ambil ? E('span.kecil', null, 'Sudah diambil') : E('button.btn' + (beres ? '.merah' : ''), { disabled: !beres, 'data-k': m.id, klik: () => klaim(m) }, beres ? 'Ambil' : 'Belum'));
    })));
  }
  async function klaim(m) {
    if (D.klaim[m.id] || !selesai(m)) return; D.klaim[m.id] = true; if (m.kostum) D.bebas[m.kostum] = true; if (m.kendaraan) D.bebas['k' + m.kendaraan] = true; if (m.koin) D.koin += m.koin; A.menang(); simpan(); kirim();
    if (m.petasan) await h.tambahStok(m.petasan).catch(() => NTB.ui.toast('Petasan hadiah belum tersimpan. Cek koneksi.'));
    NTB.ui.toast(m.kendaraan ? `${namaK(m.kendaraan)} terbuka. Naiki lewat tombol Garasi.` : m.kostum ? `Kostum ${P.kostum[m.kostum]} terbuka. Pakai lewat tombol Karakter.` : `Kamu dapat ${hadiahTeks(m)}.`);
  }
  NTB.gambarKoin = (g, x, y) => { const R = (a, b, w, t, c) => { g.fillStyle = c; g.fillRect(x + a, y + b, w, t); }; R(3, 0, 6, 12, '#2a1420'); R(1, 1, 10, 10, '#2a1420'); R(0, 3, 12, 6, '#2a1420'); R(3, 1, 6, 10, '#f4b62c'); R(1, 3, 10, 6, '#f4b62c'); R(2, 2, 8, 8, '#f4b62c'); R(3, 2, 4, 1, '#ffe9a0'); R(2, 3, 1, 4, '#ffe9a0'); R(5, 3, 2, 6, '#c07f18'); R(4, 9, 5, 1, '#c07f18'); };
  NTB.misi = {
    MISI,
    /* data lama yang belum punya koin/misi mendapat modal awal; kostum yang sudah dipakai tetap jadi miliknya */
    mulai(data, ctx) { h = ctx; D = { koin: 5, misi: {}, klaim: {}, bebas: {}, ...(data || {}) }; ['misi', 'klaim', 'bebas'].forEach(k => { D[k] = { ...(D[k] || {}) }; }); D.koin = Math.max(0, Math.floor(Number(D.koin) || 0)); const k = ctx.look().kostum; if (!data && NTB.misi.syarat(k)) D.bebas[k] = true; if (D.misi.delman > 0) D.bebas.k4 = true; const g = document.getElementById('ikKoin').getContext('2d'); NTB.gambarKoin(g, 0, 0); if (!data) simpan(); else segar(); },
    berhenti() { if (simpanT) kirim(); if (panel) panel.tutup(); D = null; },
    catat(id, n = 1) { if (!D) return; const m = MISI.find(q => q.id === id), dulu = selesai(m); if (BEDA.includes(id)) { const v = (D.misi[id] || 0) | 1 << n; if (v === D.misi[id]) return; D.misi[id] = v; } else if (id === 'teman') { if ((D.misi.teman || 0) >= n) return; D.misi.teman = n; } else { if (dulu) return; D.misi[id] = Math.min(m.target, (D.misi[id] || 0) + n); } simpan(); if (!dulu && selesai(m)) { A.menang(); NTB.ui.toast(`Misi selesai: ${m.teks}. Ambil hadiahnya di Misi.`); } },
    koin: n => { if (D && n && D.koin + n >= 0) { D.koin = Math.min(9999, D.koin + n); if (n > 0) A.nada(988, 1319, 0.18, 0.08, 'square', 0.1); simpan(); return true; } return false; },
    /* stok Naga Emas dari Hujan Kado; langka(n) menambah atau memakai, langka() membaca */
    langka(n) { if (!D) return 0; if (n) { D.langka = Math.max(0, Math.min(99, (D.langka || 0) + n)); simpan(); } return D.langka || 0; },
    saldo: () => D ? D.koin : 0,
    /* misi yang membuka kostum ini, atau undefined kalau kostumnya bebas sejak awal */
    syarat: i => i ? MISI.find(m => m.kostum === i) : undefined,
    syaratKendaraan: i => MISI.find(m => m.kendaraan && m.kendaraan === i),
    kendaraanTerkunci: i => !!D && !!NTB.misi.syaratKendaraan(i) && !D.bebas['k' + i],
    terkunci: i => !!D && !!NTB.misi.syarat(i) && !D.bebas[i],
    buka() { panel = panel || NTB.panel('Misi', { id: 'mMisi', lebar: 720 }); isi(); panel.buka(); }
  };
})();
