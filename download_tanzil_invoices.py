#!/usr/bin/env python3
"""
Download semua invoice PDF dari Tanzil Dental Care di Gmail.

Cara penggunaan:
1. Install dependensi:
   pip install google-auth google-auth-oauthlib google-api-python-client

2. Siapkan credentials Gmail API:
   - Buka: https://console.cloud.google.com/
   - Buat project baru atau pilih yang sudah ada
   - Aktifkan Gmail API
   - Buat OAuth 2.0 credentials (Desktop App)
   - Download file credentials.json ke folder yang sama dengan skrip ini

3. Jalankan skrip:
   python download_tanzil_invoices.py

4. Pertama kali dijalankan, browser akan terbuka untuk login Google.
   Setelah login, token akan disimpan di token.json untuk sesi berikutnya.
"""

import os
import base64
import json
from pathlib import Path

# Coba import library yang diperlukan
try:
    from google.auth.transport.requests import Request
    from google.oauth2.credentials import Credentials
    from google_auth_oauthlib.flow import InstalledAppFlow
    from googleapiclient.discovery import build
except ImportError:
    print("ERROR: Library Google belum terinstall.")
    print("Jalankan: pip install google-auth google-auth-oauthlib google-api-python-client")
    exit(1)

# Scope yang diperlukan (read-only Gmail)
SCOPES = ["https://www.googleapis.com/auth/gmail.readonly"]

# Folder untuk menyimpan invoice yang didownload
OUTPUT_DIR = "tanzil_invoices"

# Query untuk mencari email dari Tanzil Dental
SEARCH_QUERY = "from:TanzilDentalCare@kreloses.com has:attachment filename:pdf"


def authenticate():
    """Autentikasi ke Gmail API menggunakan OAuth2."""
    creds = None

    # Cek apakah token sudah ada dari sesi sebelumnya
    if Path("token.json").exists():
        creds = Credentials.from_authorized_user_file("token.json", SCOPES)

    # Jika belum ada atau sudah expired, minta login ulang
    if not creds or not creds.valid:
        if creds and creds.expired and creds.refresh_token:
            creds.refresh(Request())
        else:
            if not Path("credentials.json").exists():
                print("ERROR: File credentials.json tidak ditemukan!")
                print("\nLangkah-langkah mendapatkan credentials.json:")
                print("1. Buka https://console.cloud.google.com/")
                print("2. Buat/pilih project")
                print("3. Aktifkan Gmail API di 'APIs & Services > Library'")
                print("4. Buat OAuth 2.0 Client ID di 'APIs & Services > Credentials'")
                print("   - Application type: Desktop App")
                print("5. Download file JSON dan simpan sebagai 'credentials.json'")
                print("   di folder yang sama dengan skrip ini")
                exit(1)

            flow = InstalledAppFlow.from_client_secrets_file("credentials.json", SCOPES)
            creds = flow.run_local_server(port=0)

        # Simpan token untuk sesi berikutnya
        with open("token.json", "w") as token_file:
            token_file.write(creds.to_json())

    return creds


def get_all_threads(service, query, max_results=None):
    """Ambil semua thread yang cocok dengan query."""
    threads = []
    page_token = None

    print(f"Mencari email dengan query: {query}")

    while True:
        params = {"userId": "me", "q": query, "maxResults": 50}
        if page_token:
            params["pageToken"] = page_token

        result = service.users().threads().list(**params).execute()
        batch = result.get("threads", [])
        threads.extend(batch)

        print(f"  Ditemukan {len(threads)} thread sejauh ini...")

        page_token = result.get("nextPageToken")
        if not page_token:
            break

        if max_results and len(threads) >= max_results:
            threads = threads[:max_results]
            break

    return threads


def get_attachments_from_thread(service, thread_id):
    """Ekstrak semua attachment PDF dari sebuah thread."""
    attachments = []

    thread = service.users().threads().get(
        userId="me", id=thread_id, format="full"
    ).execute()

    for message in thread.get("messages", []):
        msg_id = message["id"]
        subject = ""
        date_str = ""

        # Ambil subject dan tanggal dari header
        for header in message.get("payload", {}).get("headers", []):
            if header["name"] == "Subject":
                subject = header["value"]
            elif header["name"] == "Date":
                date_str = header["value"]

        # Cari attachment di setiap part
        parts = message.get("payload", {}).get("parts", [])
        for part in parts:
            if part.get("mimeType") == "application/pdf":
                filename = part.get("filename", "")
                attachment_id = part.get("body", {}).get("attachmentId", "")

                if filename and attachment_id:
                    attachments.append({
                        "message_id": msg_id,
                        "attachment_id": attachment_id,
                        "filename": filename,
                        "subject": subject,
                        "date": date_str,
                    })

    return attachments


def download_attachment(service, message_id, attachment_id, filename, output_dir):
    """Download satu attachment dan simpan ke disk."""
    output_path = Path(output_dir) / filename

    # Skip jika file sudah ada
    if output_path.exists():
        print(f"  [SKIP] {filename} sudah ada")
        return False

    attachment = service.users().messages().attachments().get(
        userId="me", messageId=message_id, id=attachment_id
    ).execute()

    data = attachment.get("data", "")
    if not data:
        print(f"  [ERROR] Gagal mengambil data untuk {filename}")
        return False

    # Decode base64 dan simpan ke file
    file_data = base64.urlsafe_b64decode(data)
    with open(output_path, "wb") as f:
        f.write(file_data)

    size_kb = len(file_data) / 1024
    print(f"  [OK] {filename} ({size_kb:.1f} KB)")
    return True


def main():
    print("=" * 60)
    print("  TANZIL DENTAL INVOICE DOWNLOADER")
    print("=" * 60)

    # Autentikasi
    print("\n[1/4] Autentikasi ke Gmail API...")
    creds = authenticate()
    service = build("gmail", "v1", credentials=creds)
    print("  Berhasil terkoneksi ke Gmail!")

    # Buat folder output
    print(f"\n[2/4] Menyiapkan folder output: {OUTPUT_DIR}/")
    Path(OUTPUT_DIR).mkdir(exist_ok=True)

    # Cari semua email dari Tanzil Dental
    print("\n[3/4] Mengambil daftar email...")
    threads = get_all_threads(service, SEARCH_QUERY)
    print(f"  Total thread ditemukan: {len(threads)}")

    # Kumpulkan semua attachment dari setiap thread
    print("\n[4/4] Mengunduh invoice...")
    all_attachments = []
    invoice_list = []

    for i, thread in enumerate(threads, 1):
        thread_id = thread["id"]
        print(f"\nThread {i}/{len(threads)} (ID: {thread_id})")

        try:
            attachments = get_attachments_from_thread(service, thread_id)
            for att in attachments:
                all_attachments.append(att)
                success = download_attachment(
                    service,
                    att["message_id"],
                    att["attachment_id"],
                    att["filename"],
                    OUTPUT_DIR,
                )
                if success:
                    invoice_list.append({
                        "filename": att["filename"],
                        "subject": att["subject"],
                        "date": att["date"],
                        "path": str(Path(OUTPUT_DIR) / att["filename"]),
                    })
        except Exception as e:
            print(f"  [ERROR] Gagal proses thread {thread_id}: {e}")
            continue

    # Simpan daftar invoice ke JSON
    summary_path = Path(OUTPUT_DIR) / "invoice_list.json"
    with open(summary_path, "w", encoding="utf-8") as f:
        json.dump(invoice_list, f, ensure_ascii=False, indent=2)

    # Ringkasan akhir
    print("\n" + "=" * 60)
    print("  SELESAI!")
    print("=" * 60)
    print(f"  Total thread diproses : {len(threads)}")
    print(f"  Total attachment      : {len(all_attachments)}")
    print(f"  Invoice berhasil diunduh: {len(invoice_list)}")
    print(f"  Lokasi file           : ./{OUTPUT_DIR}/")
    print(f"  Daftar invoice        : ./{OUTPUT_DIR}/invoice_list.json")
    print("=" * 60)

    if invoice_list:
        print("\nDaftar invoice yang diunduh:")
        for inv in invoice_list:
            print(f"  - {inv['filename']}")


if __name__ == "__main__":
    main()
