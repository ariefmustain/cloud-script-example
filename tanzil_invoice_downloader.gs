/**
 * TANZIL DENTAL INVOICE DOWNLOADER — Google Apps Script
 *
 * Cara pakai (5 menit, tidak perlu install apapun):
 * 1. Buka: https://script.google.com/
 * 2. Klik "New project"
 * 3. Hapus semua kode yang ada, paste seluruh kode ini
 * 4. Klik Save (Ctrl+S), beri nama project (bebas)
 * 5. Klik tombol ▶ Run (pastikan function "downloadAllInvoices" dipilih)
 * 6. Saat popup muncul, klik "Review permissions" → pilih akun Gmail Anda
 *    → klik "Allow"
 * 7. Tunggu selesai — cek Google Drive Anda di folder "Tanzil Dental Invoices"
 */

// ── KONFIGURASI ──────────────────────────────────────────────────────────────
var CONFIG = {
  // Nama folder di Google Drive tempat invoice disimpan
  DRIVE_FOLDER_NAME: "Tanzil Dental Invoices",

  // Query Gmail untuk mencari email dari Tanzil Dental
  GMAIL_QUERY: "from:TanzilDentalCare@kreloses.com has:attachment filename:pdf",

  // Maksimal email yang diproses (set null untuk semua)
  MAX_THREADS: null,
};
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Fungsi utama — jalankan ini.
 */
function downloadAllInvoices() {
  var ui = SpreadsheetApp.getUi ? null : null; // optional UI
  Logger.log("=== TANZIL DENTAL INVOICE DOWNLOADER ===");
  Logger.log("Mulai: " + new Date().toLocaleString("id-ID"));

  // Buat atau ambil folder di Google Drive
  var folder = getOrCreateFolder(CONFIG.DRIVE_FOLDER_NAME);
  Logger.log("Folder Drive: " + folder.getName() + " (ID: " + folder.getId() + ")");

  // Cari semua thread email
  Logger.log("\nMencari email dengan query: " + CONFIG.GMAIL_QUERY);
  var threads = GmailApp.search(CONFIG.GMAIL_QUERY, 0, 500);
  Logger.log("Thread ditemukan: " + threads.length);

  var downloaded = 0;
  var skipped = 0;
  var errors = 0;
  var invoiceLog = [];

  // Proses setiap thread
  for (var t = 0; t < threads.length; t++) {
    if (CONFIG.MAX_THREADS && t >= CONFIG.MAX_THREADS) break;

    var thread = threads[t];
    var messages = thread.getMessages();

    for (var m = 0; m < messages.length; m++) {
      var message = messages[m];
      var subject = message.getSubject();
      var date = message.getDate();
      var attachments = message.getAttachments({ includeInlineImages: false });

      for (var a = 0; a < attachments.length; a++) {
        var att = attachments[a];
        var filename = att.getName();

        // Hanya proses file PDF
        if (att.getContentType() !== "application/pdf") continue;

        // Format tanggal untuk nama file (YYYY-MM-DD)
        var dateStr = Utilities.formatDate(date, "Asia/Jakarta", "yyyy-MM-dd");

        // Nama file akhir: tetap nama asli (mis. INV-16272.pdf)
        var finalFilename = filename;

        try {
          // Cek apakah file sudah ada di Drive (skip jika sudah)
          var existing = folder.getFilesByName(finalFilename);
          if (existing.hasNext()) {
            Logger.log("  [SKIP] " + finalFilename + " (sudah ada)");
            skipped++;
            continue;
          }

          // Simpan ke Google Drive
          var blob = att.copyBlob().setName(finalFilename);
          var savedFile = folder.createFile(blob);

          var sizeKB = Math.round(att.getSize() / 1024 * 10) / 10;
          Logger.log(
            "  [OK] " + finalFilename +
            " | " + dateStr +
            " | " + sizeKB + " KB" +
            " | " + subject
          );

          invoiceLog.push({
            filename: finalFilename,
            date: dateStr,
            subject: subject,
            size_kb: sizeKB,
            drive_id: savedFile.getId(),
          });

          downloaded++;

          // Delay kecil untuk hindari quota limit
          if (downloaded % 10 === 0) {
            Utilities.sleep(500);
          }

        } catch (e) {
          Logger.log("  [ERROR] " + finalFilename + ": " + e.message);
          errors++;
        }
      }
    }
  }

  // Simpan log ke file JSON di Drive
  if (invoiceLog.length > 0) {
    var logContent = JSON.stringify(invoiceLog, null, 2);
    var logBlob = Utilities.newBlob(logContent, "application/json", "invoice_log.json");
    var existingLog = folder.getFilesByName("invoice_log.json");
    if (existingLog.hasNext()) {
      existingLog.next().setContent(logContent);
    } else {
      folder.createFile(logBlob);
    }
  }

  // Ringkasan
  Logger.log("\n=== SELESAI ===");
  Logger.log("Invoice diunduh  : " + downloaded);
  Logger.log("Sudah ada (skip) : " + skipped);
  Logger.log("Error            : " + errors);
  Logger.log("Lokasi Drive     : " + CONFIG.DRIVE_FOLDER_NAME);
  Logger.log("Selesai: " + new Date().toLocaleString("id-ID"));

  // Tampilkan popup ringkasan (hanya jika dijalankan manual)
  try {
    Browser.msgBox(
      "Selesai!",
      "Invoice diunduh: " + downloaded + "\n" +
      "Sudah ada (skip): " + skipped + "\n" +
      "Error: " + errors + "\n\n" +
      "Cek Google Drive > " + CONFIG.DRIVE_FOLDER_NAME,
      Browser.Buttons.OK
    );
  } catch (e) {
    // Browser.msgBox tidak tersedia saat dijalankan dari editor — tidak apa-apa
  }

  return {
    downloaded: downloaded,
    skipped: skipped,
    errors: errors,
  };
}

/**
 * Ambil folder yang sudah ada atau buat baru di root Drive.
 */
function getOrCreateFolder(folderName) {
  var folders = DriveApp.getFoldersByName(folderName);
  if (folders.hasNext()) {
    return folders.next();
  }
  return DriveApp.createFolder(folderName);
}

/**
 * (Opsional) Lihat semua email Tanzil Dental tanpa download.
 * Berguna untuk preview sebelum menjalankan downloadAllInvoices().
 */
function previewEmails() {
  Logger.log("=== PREVIEW EMAIL TANZIL DENTAL ===");
  var threads = GmailApp.search(CONFIG.GMAIL_QUERY, 0, 500);
  Logger.log("Total thread: " + threads.length);

  for (var t = 0; t < threads.length; t++) {
    var messages = threads[t].getMessages();
    for (var m = 0; m < messages.length; m++) {
      var msg = messages[m];
      var atts = msg.getAttachments({ includeInlineImages: false });
      if (atts.length > 0) {
        Logger.log(
          Utilities.formatDate(msg.getDate(), "Asia/Jakarta", "yyyy-MM-dd") +
          " | " + msg.getSubject() +
          " | Attachment: " + atts.map(function(a) { return a.getName(); }).join(", ")
        );
      }
    }
  }
}
