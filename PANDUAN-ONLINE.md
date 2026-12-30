# Panduan online: Supabase + GitHub + Cloudflare

Ikuti berurutan. Nama tombol di dashboard bisa sedikit berbeda kalau tampilannya baru diperbarui.

- **Supabase**: login dan data tersimpan (profil, petasan, koin, teman, laporan)
- **Cloudflare**: menayangkan game dan menjalankan server real-time (gerak, chat, mabar)
- **GitHub**: menyimpan kode. Setiap perubahan otomatis ditayangkan ulang oleh Cloudflare

## 1. Supabase: buat database

1. Buka https://supabase.com/dashboard, lalu buat proyek baru. Pilih region **Singapore**. Simpan kata sandi databasenya untuk dirimu sendiri; game tidak memakainya.
2. Buka **SQL Editor > New query**. Tempel seluruh isi `supabase/skema.sql`, lalu klik **Run**. Kalau muncul peringatan soal "destructive", lanjutkan: skema ini tidak menghapus data pemain.
3. Buka **Authentication > Sign In / Providers**, lalu aktifkan **Allow anonymous sign-ins**. Ini untuk tombol "Main sebagai tamu".
4. Buka **Authentication > Rate Limits**. Batas login tamu bawaannya 30 per jam untuk satu alamat IP. Naikkan (misalnya 300) kalau banyak temanmu akan memakai Wi-Fi yang sama.
5. Klik **Connect** di bagian atas, atau buka **Settings > API Keys**. Catat dua nilai:
   - **Project URL**, bentuknya `https://xxxx.supabase.co`
   - **Publishable key**, bentuknya `sb_publishable_...`

> Kunci `sb_secret_...` dan `service_role` jangan pernah dimasukkan ke kode, GitHub, atau chat.

## 2. Isi dua nilai di `wrangler.jsonc`

```
"SUPABASE_URL": "https://xxxx.supabase.co",
"SUPABASE_KEY": "sb_publishable_..."
```

Hanya ini yang perlu diubah di kode. Keduanya memang boleh terlihat publik.

## 3. GitHub: unggah kode

1. Buat repo baru di https://github.com/new, misalnya `TahunBaruanONLINE2027`. Boleh **Private**. Jangan centang "Add a README".
2. Di halaman repo, klik **uploading an existing file**.
3. Buka folder `nunggu-2027`, pilih **semua isinya**, seret ke halaman itu, lalu klik **Commit changes**.

Pastikan `wrangler.jsonc` terlihat langsung di halaman depan repo, bukan di dalam folder lagi.

## 4. Cloudflare: tayangkan

1. Buka https://dash.cloudflare.com, lalu **Workers & Pages > Create application**. Klik **Get started** di sebelah **Import a repository**, hubungkan GitHub, lalu pilih repo tadi.
2. Nama Worker harus **`tahunbaruanonline2027`**, sama dengan `name` di `wrangler.jsonc`.
3. **Build command** kosongkan. **Deploy command** biarkan `npx wrangler deploy`.
4. Klik **Deploy**, lalu tunggu selesai. Kamu mendapat alamat seperti `https://tahunbaruanonline2027.NAMAMU.workers.dev`.

Buka alamat itu dan masuk sebagai tamu. Kalau tulisan "1 orang di plaza-1" muncul, server sudah jalan.

## 5. Supabase: daftarkan alamat game

Buka **Authentication > URL Configuration**:

- **Site URL**: `https://tahunbaruanonline2027.NAMAMU.workers.dev`
- **Redirect URLs**: tambahkan `https://tahunbaruanonline2027.NAMAMU.workers.dev/**`

## 6. Google: aktifkan login

1. Di Supabase, buka **Authentication > Sign In / Providers > Google**. Salin **Callback URL**, bentuknya `https://xxxx.supabase.co/auth/v1/callback`.
2. Buka https://console.cloud.google.com, buat proyek, lalu buka **Google Auth Platform**. Isi nama aplikasi dan email. Pilih audience **External**.
3. Buka **Clients > Create client > Web application**:
   - **Authorized JavaScript origins**: alamat `workers.dev` kamu, tanpa garis miring di akhir
   - **Authorized redirect URIs**: Callback URL dari langkah 1
4. Salin **Client ID** dan **Client Secret** ke halaman Google di Supabase, aktifkan, lalu **Save**. Client Secret hanya ditaruh di situ.
5. Di **Google Auth Platform > Audience**, klik **Publish app**. Selama statusnya masih "Testing", hanya akun yang kamu daftarkan yang bisa masuk.

## 7. Tes sebelum dibagikan

- [ ] Login Google berhasil dan kembali ke game
- [ ] Tamu berhasil masuk dari HP atau komputer lain, dan kalian saling terlihat bergerak
- [ ] Di HP: stik, Nyalakan, dan satu mini game jalan, posisi tegak dan mendatar
- [ ] Chat muncul di kedua sisi
- [ ] Setelah muat ulang, nama, petasan, dan koin tetap ada
- [ ] Tambah teman lalu Ajak mabar berhasil
- [ ] Tahan L dan bicara, lawan di dekatmu mendengar

## 8. TURN untuk suara (opsional)

Tidak wajib. Pemain yang jaringannya ketat sudah otomatis memakai server game. TURN hanya berguna kalau obrolan suara sangat ramai sampai menghabiskan kuota Cloudflare.

1. Di Cloudflare, buka **Realtime > TURN Server**, lalu buat TURN key. Salin **key ID** dan **secret**-nya; secret hanya tampil sekali.
2. Buka Worker game > **Settings > Variables and Secrets**. Tambahkan dua nilai, keduanya bertipe **Secret**:
   - `TURN_KEY_ID`
   - `TURN_KEY_API_TOKEN`
3. Klik **Deploy**, lalu semua pemain memuat ulang halaman.

Jangan menaruh secret ini di GitHub. Gratis sampai 1.000 GB per bulan.

## Kalau ada masalah

| Gejala | Periksa |
|---|---|
| "Menyambung ulang..." terus | `skema.sql` sudah dijalankan? URL dan kunci di `wrangler.jsonc` benar? |
| Tombol Google bilang belum aktif | Dua nilai di `wrangler.jsonc` masih kosong, atau perubahannya belum di-commit |
| Google: `redirect_uri_mismatch` | Callback URL di langkah 6.3 harus sama persis |
| Setelah login Google malah ke alamat lain | Langkah 5 belum diisi |
| Google menolak login dari link di TikTok atau Instagram | Google memblokir browser bawaan aplikasi. Buka link-nya di Chrome atau Safari |
| Tamu gagal masuk | Anonymous belum aktif, atau batas per IP tercapai (langkah 1.4) |
| Build gagal, `wrangler.jsonc` tidak ketemu | File terunggah di dalam subfolder. Isi **Root directory** di pengaturan build |

Log server ada di Cloudflare: Worker `tahunbaruanonline2027` > **Logs**.

## Mengubah game setelah tayang

Edit file di GitHub (ikon pensil), lalu **Commit**. Cloudflare menayangkan ulang sendiri. Saat itu sambungan pemain putus sebentar lalu pulih otomatis, jadi hindari mengubah kode menjelang hitung mundur.

### Memperbarui dari versi lama

1. Di Supabase, tempel dan jalankan ulang seluruh `supabase/skema.sql`. Data pemain tidak hilang. Lakukan ini lebih dulu, sebelum kodenya.
2. Di GitHub, timpa folder `public`, folder `supabase`, dan file `src/worker.js`. Jangan timpa `wrangler.jsonc`.

Kalau langkah 1 terlewat, game tetap jalan, tetapi papan skor menampilkan pesan bahwa `skema.sql` perlu dijalankan ulang.

Kalau versi yang sudah tayang sudah punya papan skor, langkah 1 boleh dilewati untuk pembaruan photobox, karambol, dan ular tangga.

### Sebelum malam tahun baru

Tombol tes (waktu, cuaca, kado, simulasi) otomatis tersembunyi di alamat online dan hanya muncul kalau game dibuka dari file.

## Laporan dan larangan

1. Di Supabase, buka **Table Editor > laporan**. Kolom `ke` adalah ID akun yang dilaporkan, `bukti` berisi pesan chat terakhirnya.
2. Untuk melarang, buka tabel **larangan > Insert row**, lalu isi `id` dengan ID itu. Larangan berlaku saat ia menyambung berikutnya.
3. Hapus barisnya untuk mencabut larangan.

Tamu yang dilarang masih bisa membuat akun tamu baru. Kalau mengganggu, matikan **anonymous sign-ins**.

## Batas paket gratis

- **Kapasitas game**: 40 orang per plaza, 400 orang total. Angkanya ada di bagian atas `src/worker.js`. Uji yang sudah dilakukan: 80 pemain sekaligus.
- **Cloudflare**: 100.000 permintaan Durable Object per hari. 20 pesan dari pemain dihitung 1 permintaan. Perkiraan kasar: 80 orang yang terus bergerak menghabiskannya dalam 3 sampai 4 jam. Kuota kembali pukul 07.00 WIB. Kalau habis, bagian online berhenti sampai kuota kembali.
- Kalau mengharapkan lebih ramai dari itu pada malam tahun baru, naikkan ke **Workers Paid** sehari sebelumnya.
- **Supabase**: proyek gratis bisa dijeda kalau lama tidak dipakai. Buka dashboard untuk mengaktifkannya lagi.
