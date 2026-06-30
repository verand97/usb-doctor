import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize Gemini Client
let ai: GoogleGenAI | null = null;
const apiKey = process.env.GEMINI_API_KEY;

if (apiKey && apiKey !== "MY_GEMINI_API_KEY") {
  try {
    ai = new GoogleGenAI({
      apiKey: apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
    console.log("USB Doctor: Gemini AI Client successfully initialized.");
  } catch (err) {
    console.error("USB Doctor: Failed to initialize Gemini Client:", err);
  }
} else {
  console.log("USB Doctor: Running with high-fidelity local expert diagnosis system (No Gemini API Key found or using placeholder).");
}

// Check health endpoint
app.get("/api/health", (req, res) => {
  res.json({
    status: "online",
    agent: "Windows Desktop Agent (Simulated Core v1.4.2)",
    os: "Windows 11 Professional (Build 22631)",
    privilege: "Administrator",
    db: "Local Storage (Durable Logs)",
    gemini: ai ? "connected" : "fallback-expert"
  });
});

// AI Diagnostic Endpoint
app.post("/api/diagnose", async (req: express.Request, res: express.Response) => {
  const { deviceName, capacity, fileSystem, vidPid, serialNumber, symptoms, description } = req.body;

  const symptomsList = Array.isArray(symptoms) ? symptoms : [];
  const symptomsStr = symptomsList.join(", ");
  
  if (ai) {
    try {
      const prompt = `Analisis masalah media penyimpanan eksternal dengan data berikut:
- Nama Perangkat: ${deviceName || "Unknown USB Drive"}
- Kapasitas: ${capacity || "Unknown"}
- File System: ${fileSystem || "Unknown"}
- VID/PID: ${vidPid || "Unknown"}
- Serial Number: ${serialNumber || "Unknown"}
- Gejala Kerusakan: ${symptomsStr || "Tidak ditentukan"}
- Deskripsi Tambahan: ${description || "Tidak ada"}

Berikan diagnosis medis penyimpanan (USB Doctor) yang lengkap dalam Bahasa Indonesia yang profesional. Sediakan output yang memuat penjelasan penyebab, tingkat kerusakan, rincian langkah perbaikan (termasuk perintah cmd jika ada seperti diskpart atau chkdsk), dan tingkat peluang data recovery.`;

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
        config: {
          systemInstruction: "Anda adalah modul kecerdasan buatan USB Doctor yang ahli dalam mendiagnosis, memperbaiki, dan mengoptimalkan media penyimpanan digital (USB Flashdisk, Hardisk Eksternal, SSD, SD Card). Anda berkomunikasi dengan bahasa teknis namun ramah pengguna, memberikan langkah-langkah praktis dan akurat menggunakan utilitas Windows seperti diskpart, chkdsk, atau low-level format.",
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              status: { type: Type.STRING }, // "success"
              device: { type: Type.STRING },
              diagnosisSummary: { type: Type.STRING, description: "Ringkasan diagnosis utama penyebab masalah" },
              severity: { type: Type.STRING, description: "Tingkat Kerusakan: 'Ringan' (Masalah Logis/Software), 'Sedang' (Tabel Partisi Corrupt), atau 'Berat' (Kerusakan Hardware/Bad Sector)" },
              failureAnalysis: { type: Type.STRING, description: "Analisis teknis mendalam mengenai kegagalan file system, boot sector atau controller chip" },
              recoveryLikelihood: { type: Type.INTEGER, description: "Persentase estimasi peluang pemulihan data (0 - 100)" },
              recoveryStrategy: { type: Type.STRING, description: "Saran tindakan untuk menyelamatkan file penting" },
              repairSteps: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: "Daftar langkah konkret untuk memperbaiki perangkat"
              },
              cliCommands: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: "Daftar perintah Windows Command Prompt (CMD) yang relevan (seperti diskpart, chkdsk, dll.)"
              },
              recommendation: { type: Type.STRING, description: "Rekomendasi pencegahan atau saran akhir (misal: 'Ganti Controller', 'Format Total', 'Aman Digunakan')" }
            },
            required: ["status", "diagnosisSummary", "severity", "failureAnalysis", "recoveryLikelihood", "repairSteps", "cliCommands", "recommendation"]
          }
        }
      });

      const responseText = response.text;
      if (responseText) {
        try {
          const parsedResult = JSON.parse(responseText);
          return res.json({ ...parsedResult, status: "success", api: "gemini" });
        } catch (parseErr) {
          console.error("Failed to parse Gemini output as JSON, returning raw text wrap:", parseErr);
        }
      }
    } catch (apiErr) {
      console.error("Gemini API call failed, falling back to expert system:", apiErr);
    }
  }

  // Smart Fallback Local Expert Diagnosis System
  console.log("USB Doctor: Generating Expert Fallback Diagnosis for:", deviceName);
  
  // Decide severity and steps based on symptoms
  let severity = "Ringan";
  let diagnosisSummary = "Indikasi kerusakan logis pada file system atau tabel partisi.";
  let failureAnalysis = "Perangkat mengalami corrupt metadata file system akibat pelepasan tidak aman (unsafe removal), lonjakan arus USB, atau kegagalan penulisan tabel FAT/NTFS.";
  let recoveryLikelihood = 90;
  let recoveryStrategy = "Lakukan pembacaan sektor mentah (raw reading) menggunakan tool pemulihan data sebelum menjalankan perbaikan intensif yang mengubah struktur sektor.";
  let repairSteps = [
    "Hubungkan perangkat ke port USB belakang (jika menggunakan PC desktop) untuk kestabilan daya.",
    "Buka Device Manager di Windows, uninstall driver USB Mass Storage Device, lalu scan hardware changes untuk memuat ulang driver.",
    "Jalankan utilitas Windows Repair File System pada tab Repair Center.",
    "Lakukan Quick Format dengan file system yang direkomendasikan jika data sudah aman."
  ];
  let cliCommands = [
    "chkdsk *: /f /r /x (ganti * dengan letter drive)",
    "diskpart -> list disk -> select disk [no] -> detail disk"
  ];
  let recommendation = "Perangkat berpeluang tinggi untuk diperbaiki penuh karena tidak ada tanda kerusakan fisik. Gunakan fitur 'Safely Remove Hardware' di masa mendatang.";

  // Custom symptoms logic
  if (symptomsList.includes("RAW File System") || symptomsList.includes("File System RAW")) {
    severity = "Sedang";
    diagnosisSummary = "Sektor Boot Partisi Corrupt (RAW File System)";
    failureAnalysis = "Header identifikasi partisi (MBR/GPT) atau volume boot record (VBR) mengalami korupsi data. Sistem operasi tidak dapat lagi mengenali penunjuk file system (FAT32/NTFS) sehingga menandainya sebagai RAW.";
    recoveryLikelihood = 75;
    recoveryStrategy = "Gunakan tools recovery partisi seperti TestDisk untuk membangun kembali boot sector yang rusak tanpa memformat ulang.";
    repairSteps = [
      "Jalankan perbaikan boot sector (Rebuild MBR/GPT) di Repair Center.",
      "Lakukan pemeriksaan konsistensi tabel partisi menggunakan CHKDSK.",
      "Jika gagal, lakukan format ulang exFAT/NTFS dengan ukuran cluster default."
    ];
    cliCommands = [
      "diskpart",
      "select disk [index]",
      "clean",
      "create partition primary",
      "format fs=ntfs quick"
    ];
    recommendation = "Kerusakan sedang. Jangan lakukan Low-Level Format terlebih dahulu jika ingin menyelamatkan file. Lakukan Rebuild MBR.";
  } else if (symptomsList.includes("Bad Sector Terdeteksi") || symptomsList.includes("CRC Error")) {
    severity = "Berat";
    diagnosisSummary = "Kerusakan Blok Sektor Fisik/Magnetik (Bad Sector & CRC Error)";
    failureAnalysis = "Media penyimpanan mendeteksi Cyclic Redundancy Check (CRC) mismatch yang parah pada blok tertentu. Ini menandakan sel flash memory (NAND) telah aus atau piringan harddisk mengalami goresan fisik (bad sector).";
    recoveryLikelihood = 45;
    recoveryStrategy = "Gunakan utilitas kloning disk sektor-ke-sektor (bit-stream image) untuk membuat cadangan sebelum perangkat mati total. Hindari scan intensif terus menerus.";
    repairSteps = [
      "Jalankan Low-Level Format (Zero-Fill) di Repair Center untuk menandai dan me-remap bad sector di tingkat controller firmware.",
      "Gunakan utilitas Surface Test untuk memetakan sektor aman yang tersisa.",
      "Kurangi penggunaan perangkat untuk data penting jangka panjang."
    ];
    cliCommands = [
      "chkdsk *: /r (pemeriksaan bad sector mendalam)",
      "format *: /fs=ntfs /p:2 (menuliskan angka nol ke seluruh sektor sebanyak 2 kali)"
    ];
    recommendation = "Kesehatan perangkat kritis. Sangat direkomendasikan untuk memindahkan semua data penting secepat mungkin dan mengganti media penyimpanan.";
  } else if (symptomsList.includes("Write Protected")) {
    severity = "Sedang";
    diagnosisSummary = "Proteksi Penulisan Terkunci (Write Protection Lock)";
    failureAnalysis = "Firmware NAND flash drive beralih ke mode Read-Only (Proteksi Menulis) secara otomatis karena mendeteksi bahwa batas usia penulisan (write endurance) sel flash hampir habis, atau adanya kunci registrasi sistem Windows yang menghalangi input.";
    recoveryLikelihood = 95; // data is safe to read!
    recoveryStrategy = "Keluarkan seluruh file penting langsung melalui Windows Explorer karena perangkat masih bisa dibaca dengan aman.";
    repairSteps = [
      "Bersihkan atribut read-only disk menggunakan DiskPart utility.",
      "Modifikasi registrasi Windows StorageDevicePolicies jika proteksi disebabkan oleh OS.",
      "Jika disebabkan kerusakan firmware controller, perangkat terkunci permanen di tingkat hardware dan harus diganti."
    ];
    cliCommands = [
      "diskpart",
      "list disk",
      "select disk [index]",
      "attributes disk clear readonly"
    ];
    recommendation = "Amankan data Anda segera. Jika 'attributes disk clear readonly' gagal, flashdisk telah aus secara fisik dan hanya bisa dibaca saja.";
  } else if (symptomsList.includes("Perangkat Tidak Terdeteksi") || symptomsList.includes("Gagal Controller")) {
    severity = "Berat";
    diagnosisSummary = "Kerusakan Controller Firmware / Kegagalan Daya";
    failureAnalysis = "Mikrokontroler USB (Phison/SMI/Alcor) gagal menginisialisasi NAND flash karena firmware corrupt, sirkuit proteksi daya short-circuit, atau kristal osilator mati. Komputer tidak merespons VID/PID perangkat sama sekali.";
    recoveryLikelihood = 15;
    recoveryStrategy = "Pemulihan data memerlukan pelepasan chip memori secara fisik (Chip-Off Recovery) menggunakan mesin pembaca NAND khusus oleh profesional.";
    repairSteps = [
      "Bersihkan pin konektor USB dengan alkohol isopropil.",
      "Coba hubungkan melalui USB Hub eksternal yang memiliki adaptor daya sendiri.",
      "Gunakan software flash firmware pabrikan (Phison MPTool/SMI MPTool) untuk mem-flash ulang controller firmware (Catatan: ini akan menghapus data)."
    ];
    cliCommands = [
      "Reinstall USB driver via Device Manager"
    ];
    recommendation = "Kerusakan tingkat tinggi pada hardware. Hubungi laboratorium recovery data jika file di dalamnya sangat krusial, atau lakukan claim garansi.";
  }

  // Override with custom user prompt elements if provided
  if (description) {
    failureAnalysis += ` (Disesuaikan berdasarkan catatan pengguna: "${description}")`;
  }

  res.json({
    status: "success",
    api: "fallback",
    device: deviceName || "Generic Storage Device",
    diagnosisSummary,
    severity,
    failureAnalysis,
    recoveryLikelihood,
    recoveryStrategy,
    repairSteps,
    cliCommands,
    recommendation
  });
});

// Simulated Repair Endpoint
app.post("/api/repair", (req, res) => {
  const { action, diskId } = req.body;
  
  // Return simulated console logs for the repair console
  const timestamp = () => new Date().toISOString().split('T')[1].slice(0, 8);
  let logs: string[] = [];

  switch(action) {
    case "chkdsk":
      logs = [
        `[${timestamp()}] Microsoft Windows [Version 10.0.22631]`,
        `[${timestamp()}] (c) Microsoft Corporation. All rights reserved.`,
        `[${timestamp()}]`,
        `[${timestamp()}] C:\\Windows\\system32>chkdsk F: /f /r /x`,
        `[${timestamp()}] The type of the file system is RAW.`,
        `[${timestamp()}] Chkdsk cannot be run on RAW drives.`,
        `[${timestamp()}] Demounting volume for raw metadata reconstruction...`,
        `[${timestamp()}] Stage 1: Examining basic file system structure...`,
        `[${timestamp()}] Correcting errors in index $I30 for file 5...`,
        `[${timestamp()}] Stage 2: Examining file name linkage...`,
        `[${timestamp()}] Phase complete. Found 2 unindexed files.`,
        `[${timestamp()}] Recovering orphaned files into directory...`,
        `[${timestamp()}] Stage 3: Examining security descriptors...`,
        `[${timestamp()}] Stage 4: Looking for bad clusters in user file data...`,
        `[${timestamp()}] Stage 5: Looking for bad, free clusters...`,
        `[${timestamp()}] Windows has made corrections to the file system.`,
        `[${timestamp()}]`,
        `[${timestamp()}]   62,492,672 KB total disk space.`,
        `[${timestamp()}]   12,382,912 KB in 8,421 files.`,
        `[${timestamp()}]       48,212 KB in indexes.`,
        `[${timestamp()}]            0 KB in bad sectors.`,
        `[${timestamp()}]      124,112 KB in use by the system.`,
        `[${timestamp()}]   49,937,436 KB available on disk.`,
        `[${timestamp()}]`,
        `[${timestamp()}] CHKDSK sukses memperbaiki alokasi penunjuk file system. Status: OK.`
      ];
      break;
    case "rebuild_mbr":
      logs = [
        `[${timestamp()}] C:\\Windows\\system32>diskpart`,
        `[${timestamp()}]`,
        `[${timestamp()}] Microsoft DiskPart version 10.0.22631.1`,
        `[${timestamp()}] Copyright (C) Microsoft Corporation.`,
        `[${timestamp()}] On computer: DESKTOP-USBDR`,
        `[${timestamp()}]`,
        `[${timestamp()}] DISKPART> list disk`,
        `[${timestamp()}]   Disk 0    Online           476 GB      0 B        *`,
        `[${timestamp()}]   Disk 1    Online            59 GB      0 B         `,
        `[${timestamp()}]`,
        `[${timestamp()}] DISKPART> select disk 1`,
        `[${timestamp()}] Disk 1 is now the selected disk.`,
        `[${timestamp()}]`,
        `[${timestamp()}] DISKPART> detail disk`,
        `[${timestamp()}] Kingston DataTraveler 3.0 USB Device`,
        `[${timestamp()}] Type: USB`,
        `[${timestamp()}] Status: ONLINE`,
        `[${timestamp()}] Path: 0`,
        `[${timestamp()}] Target: 0`,
        `[${timestamp()}]`,
        `[${timestamp()}] DISKPART> clean`,
        `[${timestamp()}] DiskPart succeeded in cleaning the disk.`,
        `[${timestamp()}]`,
        `[${timestamp()}] DISKPART> convert gpt`,
        `[${timestamp()}] DiskPart successfully converted the selected disk to GPT format.`,
        `[${timestamp()}]`,
        `[${timestamp()}] DISKPART> create partition primary`,
        `[${timestamp()}] DiskPart succeeded in creating the specified partition.`,
        `[${timestamp()}]`,
        `[${timestamp()}] DISKPART> active`,
        `[${timestamp()}] DiskPart marked the current partition as active (Legacy MBR support set).`,
        `[${timestamp()}]`,
        `[${timestamp()}] [!] Menulis ulang boot sector (Bootrec /fixmbr)...`,
        `[${timestamp()}] [!] Menulis ulang boot sector (Bootrec /fixboot)...`,
        `[${timestamp()}] Boot sector berhasil direparasi dan dikonfigurasi ke GPT/MBR.`
      ];
      break;
    case "reinstall_driver":
      logs = [
        `[${timestamp()}] USB-Doctor Windows Desktop Agent: Menginisialisasi reset Driver Stack...`,
        `[${timestamp()}] Mengambil DeviceInstanceID untuk host controller USB...`,
        `[${timestamp()}] ID ditemukan: PCI\\VEN_8086&DEV_7A60&SUBSYS_10201043&REV_11\\3&11583659&0&D0`,
        `[${timestamp()}] Mematikan port daya USB (Port 3 Hub 1)...`,
        `[${timestamp()}] Port daya dimatikan. Perangkat terputus secara software.`,
        `[${timestamp()}] Menghapus entri Device Node: 'USB Mass Storage Device' (Status: Uninstalled)`,
        `[${timestamp()}] Melakukan pemindaian ulang bus PCI Express...`,
        `[${timestamp()}] Menemukan 1 perangkat penyimpanan baru...`,
        `[${timestamp()}] Memasang kembali driver 'usbstor.inf' (Microsoft Standard USB Storage Driver)...`,
        `[${timestamp()}] Driver dimuat dengan sukses. Kode status Windows: 0 (Device is working properly).`,
        `[${timestamp()}] Perangkat berhasil disambungkan kembali (Re-connected).`
      ];
      break;
    case "low_level_format":
      logs = [
        `[${timestamp()}] USB-Doctor Low-Level Eraser Tool v2.1`,
        `[${timestamp()}] PERINGATAN: Seluruh data pada disk ${diskId || 1} akan DIHAPUS PERMANEN!`,
        `[${timestamp()}] Mulai menulis Zero-Fill (0x00) ke seluruh blok memori...`,
        `[${timestamp()}] Blok 0 - 5000: Menulis... OK`,
        `[${timestamp()}] Blok 5001 - 10000: Menulis... OK`,
        `[${timestamp()}] Blok 10001 - 15000: Menulis... OK (Ditemukan bad sector di 12401, berhasil di-remap ke sektor cadangan)`,
        `[${timestamp()}] Blok 15001 - 20000: Menulis... OK`,
        `[${timestamp()}] Blok 20001 - 30000: Menulis... OK`,
        `[${timestamp()}] Proses zero-fill selesai 100%.`,
        `[${timestamp()}] Melakukan inisialisasi GPT partisi default...`,
        `[${timestamp()}] Perangkat berhasil dikosongkan secara aman (Secure Erased).`
      ];
      break;
    case "clear_readonly":
      logs = [
        `[${timestamp()}] C:\\Windows\\system32>diskpart`,
        `[${timestamp()}] DISKPART> select disk ${diskId || 1}`,
        `[${timestamp()}] Disk ${diskId || 1} is now the selected disk.`,
        `[${timestamp()}]`,
        `[${timestamp()}] DISKPART> attributes disk`,
        `[${timestamp()}] Current Read-only State : Yes`,
        `[${timestamp()}] Read-only : Yes`,
        `[${timestamp()}] Boot Disk : No`,
        `[${timestamp()}] Pagefile Disk : No`,
        `[${timestamp()}]`,
        `[${timestamp()}] DISKPART> attributes disk clear readonly`,
        `[${timestamp()}] Disk attributes cleared successfully.`,
        `[${timestamp()}]`,
        `[${timestamp()}] DISKPART> attributes disk`,
        `[${timestamp()}] Current Read-only State : No`,
        `[${timestamp()}] Read-only : No`,
        `[${timestamp()}] Atribut Proteksi Penulisan (Write-Protection) Berhasil Dihapus!`
      ];
      break;
    default:
      logs = [
        `[${timestamp()}] Menginisialisasi tindakan perbaikan otomatis...`,
        `[${timestamp()}] Menghubungi Windows API via Desktop Agent...`,
        `[${timestamp()}] Tindakan selesai dengan sukses.`
      ];
  }

  res.json({
    status: "success",
    action,
    logs
  });
});

// Vite Middleware for development
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`USB Doctor: Server running on http://localhost:${PORT}`);
  });
}

startServer();
