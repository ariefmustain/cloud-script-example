# Cara Download Invoice Tanzil Dental dari Gmail

Skrip ini akan otomatis mengunduh semua file PDF invoice dari Tanzil Dental Care
di Gmail Anda ke folder `tanzil_invoices/`.

## Langkah 1 — Install Python & Library

Pastikan Python 3.8+ sudah terinstall, lalu:

```bash
pip install google-auth google-auth-oauthlib google-api-python-client
```

## Langkah 2 — Siapkan Gmail API Credentials

1. Buka [Google Cloud Console](https://console.cloud.google.com/)
2. Buat project baru (mis. `tanzil-invoice-downloader`)
3. Di menu kiri, pilih **APIs & Services > Library**
4. Cari **Gmail API** → klik **Enable**
5. Pilih **APIs & Services > Credentials**
6. Klik **+ Create Credentials > OAuth client ID**
   - Application type: **Desktop App**
   - Name: bebas (mis. `invoice-downloader`)
7. Klik **Create**, lalu **Download JSON**
8. Rename file download tersebut menjadi **`credentials.json`**
9. Taruh `credentials.json` di folder yang sama dengan skrip ini

> **Catatan:** Saat pertama kali setup, Google mungkin menampilkan
> "App not verified". Klik **Advanced > Go to (unsafe)** untuk lanjut —
> ini aman karena Anda sendiri yang membuat app-nya.

## Langkah 3 — Jalankan Skrip

```bash
python download_tanzil_invoices.py
```

- Browser akan terbuka otomatis untuk login Google
- Login dengan akun **mustain.arief@gmail.com**
- Izinkan akses **read-only** ke Gmail
- Skrip akan mulai mengunduh semua invoice

## Hasil

Semua file PDF invoice tersimpan di folder:
```
tanzil_invoices/
├── INV-15382.pdf
├── INV-15417.pdf
├── INV-15462.pdf
├── INV-15802.pdf
├── INV-15860.pdf
├── INV-15957.pdf
├── INV-16042.pdf
├── INV-16109.pdf
├── INV-16272.pdf
├── INV-16431.pdf
└── invoice_list.json   ← daftar lengkap dalam format JSON
```

## Catatan Keamanan

- Skrip hanya meminta akses **read-only** (`gmail.readonly`) — tidak bisa kirim atau hapus email
- Token login disimpan di `token.json` secara lokal
- Jangan upload `credentials.json` dan `token.json` ke GitHub
