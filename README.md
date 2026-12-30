# Nunggu Tahun Baru 2027 Bareng-Bareng

Game web pixel art (desktop dan HP): kumpul di plaza, main mini game untuk dapat petasan, lalu nyalakan bersama saat hitungan nol. HTML5 Canvas + JavaScript biasa, tanpa proses build.

## Menjalankan

**Coba cepat:** klik dua kali `public/index.html`, lalu pilih "Main sebagai tamu". Plaza diisi 7 bot dan data disimpan di browser.

**Lewat server lokal:**

```
cd public
python -m http.server 8080
```

Buka http://localhost:8080. Buka dua tab untuk melihat dua pemain di plaza yang sama.

**Online:** ikuti `PANDUAN-ONLINE.md` (Supabase, GitHub, Cloudflare).

| Tombol | Fungsi |
|---|---|
| WASD / panah | Jalan |
| Spasi | Lompat |
| F | Nyalakan petasan |
| M / C | Mini game / karakter |
| G | Ganti jenis petasan |
| E / klik | Jajan di pedagang terdekat |
| X | Makan jajanan di tangan |
| I | Ikut naik atau turun dari motor roda tiga |
| V / R | Garasi kendaraan / bunyikan klakson, bel, atau kuda |
| T / Q / B | Teman / misi / mabar |
| O | Obrolan suara: nyalakan, tes mikrofon, daftar blokir |
| Tahan L | Bicara |
| Klik pemain | Tambah teman, ajak mabar, bisukan, blokir, lapor |
| 1-6 | Emote |
| Spasi / klik | Tiup (mini game terompet) |
| Enter | Buka obrolan dan tulis pesan (Esc menutup) |
| 8 | Papan skor |
| E / 9 / 0 di panggangan | Kipas / jagung atau angkat / sosis |
| 7 | Room privat (Pos Ronda) |
| E di Pos Ronda | Pukul kentongan, buka catur, karambol, atau ular tangga |
| E di Photobox | Masuk bilik foto (ada di plaza dan Pos Ronda) |
| P | Foto bareng (P lagi untuk menjepret) |
| J / K | Lampion harapan / papan spanduk |
| Y | Telolet saat naik kendaraan |
| U | Buka atau tutup payung |
| Z | Sumbang percikan di dekat meriam raksasa |
| N | Musik nyala / mati |
| H | Sembunyikan / tampilkan hitung mundur |

## Di HP dan tablet

Tampilan HP aktif otomatis di perangkat sentuh atau jendela yang sempit, dalam posisi tegak maupun mendatar. Semua pengaturannya ada di `js/hp.js` dan bagian terakhir `css/style.css`.

- **Jalan:** geser stik. **Aksi:** tombol Nyalakan, Lompat, dan jenis petasan.
- **Jajan dan berteman:** ketuk pedagang atau pemain.
- **Menu:** Teman, Misi, Mabar, Suara, Garasi, Karakter, musik, layar penuh, dan Keluar.
- **Mini game dan mabar:** jari boleh di mana saja di layar. Balap Karung memakai sisi KIRI dan KANAN.
- Untuk game baru, tambahkan `kontrolHP` (keterangan khusus HP) di samping `kontrol`.

## Fitur sosial dan ekonomi

- **Petasan:** semua jenis memakai satu stok. Renteng memakai 2, lainnya 1.
- **Kendaraan:** sepeda bebas dari awal. Becak, motor, dan delman terbuka lewat misi di `js/misi.js` (kolom `kendaraan`).
- **Motor roda tiga:** satu sopir dan dua penumpang di bak. Terbuka lewat misi keliling naik becak. Pemain lain mendekat lalu menekan **I** atau tombol "Ikut naik"; I atau Lompat untuk turun. Sopir bisa menurunkan penumpang lewat kartu pemainnya. Letak kursi ada di `KURSI` dalam `js/kendaraan.js`, dan server memastikan satu kursi hanya untuk satu orang.
- **Koin:** didapat bersama petasan dari mini game dan mabar (jumlahnya sama), serta dari misi. Pemain baru mulai dengan 5 koin.
- **Teman:** dicari lewat nama persis atau ID 6 huruf. Di mode lokal, bot otomatis menerima permintaan, Sari mengirim permintaan setelah sekitar 14 detik, dan "Budi" selalu offline untuk mengetes tampilan.
- **Mabar:** pembuat meja menjalankan bot. Kalau ia menutup browser, mejanya ikut bubar.
- **Dua pemain di satu komputer (mode lokal):** buka dua tab. Nama, stok, dan koin kedua tab memang sama karena memakai penyimpanan browser yang sama.
- **Musik sendiri:** hanya diputar di browser pemain, tidak diunggah, dan perlu dipilih lagi setelah halaman dimuat ulang.

## Fitur plaza (folder `js/fitur/`)

Satu fitur satu berkas, didaftarkan lewat `NTB.fitur.pasang` di `inti.js`. Penjelasan kaitnya ada di bagian atas berkas itu.

- **`foto.js`**: mode foto dan polaroid PNG. Gambarnya dibuat di browser, tidak diunggah.
- **`lampion.js`**: satu harapan per orang, bertahan 24 jam, paling banyak 40 per plaza.
- **`spanduk.js`**: papan teks, maksimal 24 huruf.
- **`cuaca.js`**: gerimis sesekali. Jadwalnya dihitung dari jam server, jadi serempak. Malam tahun baru dibuat selalu cerah, dari 15 menit sebelum sampai 45 menit sesudah hitungan nol. Tombol tesnya hanya berlaku di layarmu.
- **`meriam.js`**: petasan bernilai 3 percikan (renteng 6), tombol Sumbang bernilai 1. Targetnya 60 sampai 500, tergantung jumlah orang. Penyumbang mendapat 3 petasan.
- **`telolet.js`**: klakson dan telolet.
- **`bakar.js`**: panggangan di dekat bendera. Bara dipanaskan bersama dan turun sendiri (`PADAM` di `aturan.js`); makanan dimasak sendiri-sendiri. Matang pas mendapat 1 petasan.
- **`kado.js`**: Hujan Kado setiap ganti jam, 40 kado selama 55 detik, paling banyak 8 per orang. Letaknya dihitung dari nomor jam, dan server menentukan siapa yang lebih dulu. Kado emas berisi Naga Emas, petasan langka. Tombol "Tes kado" hanya terlihat di layarmu, dan di mode online tidak memberi hadiah.
- **`skor.js`**: Sultan Petasan (jumlah stok petasan yang dinyalakan) dan Raja Mini Game (petasan yang dimenangkan dari mini game, mabar, dan catur). Disimpan di Supabase, berlaku untuk semua plaza dan room.
- **`kado.js`** juga mengurus banner kecil Hujan Kado di bawah hitung mundur dan jendela jadwalnya.
- **`booth.js`**: Photobox Nusantara. Satu bilik 1 sampai 4 orang, 4 jepretan, 8 gaya, 5 latar, 4 bingkai. Hasilnya strip atau gambar 9:16. Bingkai emas hanya terbuka 31 Desember 18.00 sampai 1 Januari 06.00 WIB (`EMAS` di `meja-aturan.js`). Tiap perangkat menggambar fotonya sendiri dari data yang sama, jadi tidak ada gambar yang diunggah.
- **`aturan.js`**: pemeriksaan pesan lampion dan meriam. Berkas ini juga dipakai server, jadi kalau diubah, server ikut berubah.

## Room privat, Pos Ronda, dan permainan meja

- Kode 4 huruf atau angka. Nama ruangnya `ronda-kode`, dan bisa dibagikan lewat link `?ruang=ronda-kode`. Paling banyak 10 orang (`MAKS_ROOM` di `js/fitur/aturan.js`).
- Room privat tidak disimpan. Semenit setelah kosong, room beserta obrolan dan lampionnya hilang.
- Siapa pun yang tahu kodenya bisa masuk. Status online di daftar teman tidak menampilkan kodenya.
- **Peta:** `js/scene-ronda.js`. **Kentongan dan jendela room:** `js/fitur/ronda.js`.
- **Catur:** aturan dan bot di `js/fitur/catur-aturan.js`, tampilan di `js/fitur/catur.js`. Server memeriksa setiap langkah dengan aturan yang sama. Hadiah lawan teman 6 petasan, lawan bot 2, 4, atau 6, dan partainya harus minimal 5 langkah per orang.
- **Karambol** (2 sampai 4 orang) dan **ular tangga** (2 sampai 10 orang): aturan, bot, dan giliran di `js/fitur/meja-aturan.js`, jendelanya di `meja.js`, gambarnya di `karambol.js` dan `ular.js`. Dadu dan hasil tembakan dihitung server. Giliran yang didiamkan dilewati (karambol 45 detik) atau dikocokkan otomatis (ular tangga 15 detik).
- Hadiah menang karambol dan ular tangga: 6 petasan kalau ada teman yang ikut main, 2 kalau lawannya bot saja.
- Pemain yang terputus punya 45 detik untuk kembali. Kalau lawan diam 2 menit, kemenangan bisa diklaim.

## Obrolan suara

- Suara dikirim langsung antar-browser (WebRTC). Server hanya dipakai untuk saling menemukan.
- Volume penuh sampai jarak 70, hilang di jarak 280 (lebar plaza 960). Teman semeja mabar selalu terdengar penuh. Semua angka ada di `suara` dalam `js/config.js`.
- Mikrofon hanya jalan di HTTPS atau http://localhost.
- **Jaringan ketat:** kalau dua pemain tidak bisa tersambung langsung dalam 5 detik, suaranya otomatis dioper lewat server game (`js/suara-server.js`). Tidak perlu layanan tambahan. Satu orang yang bicara terus selama satu jam lewat jalur ini memakai sekitar 1.800 dari 100.000 permintaan gratis per hari.
- **TURN (opsional):** kalau `TURN_KEY_ID` dan `TURN_KEY_API_TOKEN` dipasang sebagai Secret, jalur Cloudflare TURN dicoba lebih dulu (langkah 8 di `PANDUAN-ONLINE.md`).
- **Alamat IP:** pada sambungan langsung, alamat IP pemain bisa terlihat oleh pemain lain yang tersambung. Setelah punya TURN, isi `hanyaRelay: true` untuk menyembunyikannya.

## Suasana waktu

Latar mengikuti jam perangkat: pagi 05.00-10.00, siang 10.00-15.00, sore 15.00-18.30, malam sesudahnya. Jamnya diatur di fungsi `dariJam` dalam `js/scene.js`. Tombol tes waktu di kanan atas bisa dihilangkan lewat `tombolWaktu: false` di `js/config.js`. Simulasi 2027 otomatis memakai suasana malam.

## Cara kerja online

- **Supabase**: login, profil, stok, koin, misi, teman, blokir, laporan. Browser tidak bisa membaca tabel langsung; semuanya lewat fungsi di `supabase/skema.sql` yang memeriksa siapa pemanggilnya.
- **Cloudflare** (`src/worker.js`): file game dan satu Durable Object yang memegang plaza, chat, meja mabar, undangan, dan perkenalan suara.
- Kalau dua nilai Supabase di `wrangler.jsonc` kosong, game berjalan dalam mode lokal.

## Batas yang perlu diketahui

- Satu plaza berisi 40 orang. Pemain berikutnya masuk `plaza-2`, dan seterusnya. Agar teman masuk plaza yang sama, bagikan link dengan `?ruang=nama-ruang`. Kuota paket gratis ada di `PANDUAN-ONLINE.md`.
- Hadiah, koin, misi, dan skor mabar dihitung di browser. Database membatasi kenaikan stok 12 dan koin 60 per penyimpanan, dengan jeda antar-hadiah, tetapi pemain yang paham teknis masih bisa mengakali stoknya sendiri. Pencegahan penuh berarti menghitung skor di server.
- Riwayat chat menampilkan 50 pesan terakhir di ruang itu, termasuk yang dikirim sebelum pemain masuk. Pesan yang lebih tua dari 6 jam dibersihkan saat ada pemain baru masuk.
- Filter kata kasar memakai daftar kata di `js/filter.js`. Ejaan kreatif masih bisa lolos, dan suara tidak bisa disaring.

## Struktur

```
public/
  index.html
  css/style.css, font.css
  js/config.js          pengaturan: waktu target, jumlah bot, tombol simulasi
  js/main.js            alur utama, input, perayaan
  js/ui.js              HUD dan jendela
  js/scene.js           langit, kota, plaza, papan hitung mundur
  js/sprites.js         karakter, topi, ikon emote
  js/fireworks.js       kembang api
  js/audio.js           efek suara dan volume
  js/bgm.js             musik latar (melodi ditulis sebagai angka, mudah diubah)
  js/font.js, util.js
  js/net-local.js       mode lokal dan bot
  js/net-online.js      mode online (fungsi yang sama dengan net-local.js)
  js/data-lokal.js      basis data mini untuk mode lokal (kontrak sama dengan mode online)
  js/panel.js           pembuat jendela
  js/hp.js              tampilan dan kontrol HP
  js/plaza-ui.js        pilih petasan, garasi, menu pedagang
  js/petasan.js         enam jenis petasan
  js/kendaraan.js       motor, sepeda, becak, delman
  js/jajanan.js         pedagang, makanan, harga
  js/misi.js            koin, misi, kostum terkunci
  js/teman.js           pertemanan dan undangan
  js/mabar.js           meja, bot, hasil; permainannya di js/mabar/
  js/musik-lokal.js     musik dari perangkat pemain
  js/suara-dekat.js     obrolan suara berdasarkan jarak
  js/suara-server.js    cadangan suara lewat server game
  js/aman.js            bisukan, blokir, lapor
  js/filter.js          daftar kata kasar
  js/minigames/daftar.js, tangkap.js, terompet.js, kejar.js
src/worker.js           server real-time Cloudflare
supabase/skema.sql      tabel dan fungsi database
wrangler.jsonc          pengaturan Cloudflare dan dua nilai Supabase
```

## Menambah mini game

1. Tambahkan slot di `js/minigames/daftar.js`, misalnya `{ id: 'game4', judul: '...', ket: '...' }`. Kartunya langsung tampil sebagai "Segera hadir".
2. Salin `kejar.js` menjadi `game4.js`, lalu di bagian bawah panggil `NTB.minigame.pasang({ id: 'game4', buat, kontrol, kartu })`.
3. `buat({ look, selesai })` mengembalikan `{ W, H, update(dt, tombol), gambar(g) }`. Panggil `selesai({ skor, hadiah: NTB.minigame.hadiah(skor, poin) })` satu kali saat permainan berakhir. Isi juga `poin` (berapa poin untuk 1 petasan) dan `nilai` (daftar keterangan) saat `pasang`, supaya kartunya menampilkan tarif. Hadiah maksimal 12, sesuai batas di `ubah_stok` (`supabase/skema.sql`).
4. Tambahkan tag `<script>`-nya di `index.html`, setelah `kejar.js`.

## Menambah topi, baju, atau kostum

Tambahkan namanya di **akhir** daftar `NTB.pilihan` dalam `js/sprites.js`, lalu gambar bentuknya di fungsi `karakter`. Jangan mengubah urutan yang sudah ada, karena profil pemain menyimpan nomor urutnya.

## Menambah jajanan, misi, atau game mabar

- **Jajanan:** tambahkan di akhir `MENU` dalam `js/jajanan.js`, lalu masukkan nomornya ke `dagang` milik pedagang.
- **Misi:** tambahkan di `MISI` dalam `js/misi.js` dan panggil `NTB.misi.catat('id')` di tempat kejadiannya. Hadiah petasan maksimal 12. Target misi `semua` menyesuaikan sendiri.
- **Game mabar:** contoh paling sederhana ada di `js/mabar/tambang.js`. Tambahkan id-nya ke `URUT` di `js/mabar.js` dan ke daftar game yang diizinkan di `src/worker.js`.
