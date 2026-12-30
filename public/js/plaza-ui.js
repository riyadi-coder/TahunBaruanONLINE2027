/* Jendela kecil di plaza: pilih petasan, garasi kendaraan, dan menu pedagang. */
(function () {
  const E = NTB.E, $ = id => document.getElementById(id); let pp, pg, pd;
  const kartuPilih = (kunci, dipilih, gbr, judul, ket, ekstra, klik) => E('button.pilihan', { 'data-k': kunci, 'aria-pressed': String(dipilih), klik }, gbr, E('b', null, judul), E('span', null, ket), ekstra && E('span.harga', null, ekstra));
  const URUT = [0, 2, 3, 5, 1, 4];   // sesuai urutan terbukanya
  NTB.plazaUI = {
    petasan(dipilih, pilih) {
      pp = pp || NTB.panel('Pilih petasan', { id: 'mPetasan', lebar: 760 });
      pp.isikan(E('p.kecil', null, 'Semua jenis memakai stok petasan yang sama.', NTB.hp() ? null : [' Tekan ', E('kbd', null, 'G'), ' di plaza untuk berganti cepat.']), E('div.pilihan-3', null, NTB.petasan.JENIS.map((j, i) => kartuPilih('p' + i, i === dipilih, NTB.petasan.ikon(i), j.nama, j.ket, j.langka ? `Punya ${NTB.misi.langka()}` : `Pakai ${j.biaya} stok`, () => { if (j.langka && !NTB.misi.langka()) { NTB.audio.kena(); NTB.ui.toast('Naga Emas hanya ada di kado emas saat Hujan Kado, setiap ganti jam.'); return; } pilih(i); pp.tutup(); })))); pp.buka();
    },
    garasi(dipilih, look, pilih) {
      pg = pg || NTB.panel('Garasi', { id: 'mGarasi', lebar: 800 });
      pg.isikan(E('div.pilihan-3', null, URUT.map(i => {
        const d = NTB.kendaraan.DAFTAR[i], kunci = NTB.misi.kendaraanTerkunci(i) && NTB.misi.syaratKendaraan(i);
        const k = kartuPilih('k' + i, i === dipilih, NTB.kendaraan.pratinjau(i, look), d.nama, kunci ? 'Terkunci. Misi: ' + kunci.teks : d.ket || 'Turun dan jalan santai.', i ? `${(d.laju / 82).toFixed(1).replace('.', ',')}x lebih cepat` : '', () => { if (kunci) { NTB.audio.kena(); NTB.ui.toast(`Selesaikan misi "${kunci.teks}" dan ambil hadiahnya untuk membuka ${d.nama}.`); return; } pilih(i); pg.tutup(); });
        if (kunci) k.classList.add('terkunci'); return k;
      }))); pg.buka();
    },
    /* beli(id) mengembalikan true kalau berhasil; makan() memakan jajanan di tangan */
    dagangan(p, { beli, makan, punya }) {
      const J = NTB.jajanan; pd = pd || NTB.panel('', { id: 'mDagang', lebar: 620 }); pd.judul(p.nama);
      const isi = () => { const di = punya(); pd.isikan(E('div.sapa', null, NTB.wajah(p.look), E('p', null, p.sapa)), E('div.dagangan', null, p.dagang.map(id => { const m = J.MENU[id], mahal = NTB.misi.saldo() < m.harga; return E('div.barang', null, NTB.gambar(16, 16, g => g.drawImage(J.gambar(id), 0, 0), 'makanan'), E('div', null, E('h3', null, m.nama), E('p.kecil', null, m.ket), E('p.harga', null, m.harga + ' koin'), di ? null : E('button.btn.merah', { 'data-k': 'beli' + id, disabled: mahal, klik: () => { if (beli(id)) isi(); } }, mahal ? 'Koin kurang' : 'Beli'))); })),
        di ? E('div.kaki', null, E('p.tengah-baris', null, J.MENU[di].nama + ' sudah di tanganmu.'), E('button.btn', { 'data-k': 'bawa', klik: () => pd.tutup() }, 'Bawa jalan'), E('button.btn.merah', { 'data-k': 'makan', klik: () => { pd.tutup(); makan(); } }, 'Makan sekarang')) : E('p.kecil', null, `Koinmu ${NTB.misi.saldo()}. Dapatkan koin dari mini game, mabar, dan misi.`)); };
      isi(); pd.buka();
    },
    jenis(i) { const j = NTB.petasan.JENIS[i]; $('bJenis').replaceChildren(NTB.petasan.ikon(i), j.pendek + ' ', E('kbd', null, 'G')); $('bJenis').title = 'Ganti jenis petasan'; },
    konteks({ makan, kendaraan }) { $('bMakan').hidden = !makan; if (makan) $('bMakan').firstChild.data = 'Makan ' + NTB.jajanan.MENU[makan].nama + ' '; $('bKlakson').hidden = !kendaraan; if (kendaraan) $('bKlakson').firstChild.data = (kendaraan === 4 ? 'Ringkik ' : kendaraan === 1 || kendaraan === 5 ? 'Klakson ' : 'Bel '); }
  };
})();
