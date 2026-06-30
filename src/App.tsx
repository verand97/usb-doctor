import React, { useState, useEffect, useRef } from "react";
import { 
  Activity, 
  Cpu, 
  Database, 
  FileSpreadsheet, 
  FileText, 
  Gauge, 
  HardDrive, 
  Info, 
  LogOut, 
  RefreshCw, 
  RotateCcw, 
  Settings, 
  ShieldCheck, 
  Sparkles, 
  Stethoscope, 
  Thermometer, 
  Trash2, 
  Usb, 
  User, 
  Wrench, 
  AlertTriangle,
  CheckCircle,
  HelpCircle,
  Clock,
  Download,
  Terminal,
  ShieldAlert,
  FolderOpen
} from "lucide-react";

import { Device, AIDiagnosisResult, SMARTAttribute } from "./types";
import { initialDevices, smartAttributesData } from "./devicesData";

import SurfaceTest from "./components/SurfaceTest";
import SpeedBenchmark from "./components/SpeedBenchmark";
import FakeCapacity from "./components/FakeCapacity";
import RepairCenter from "./components/RepairCenter";
import AIDoctor from "./components/AIDoctor";

export default function App() {
  const [activeTab, setActiveTab] = useState<"dashboard" | "smart" | "surface" | "benchmark" | "fake" | "repair" | "ai" | "logs">("dashboard");
  const [devices, setDevices] = useState<Device[]>(initialDevices);
  const [selectedDeviceId, setSelectedDeviceId] = useState<number>(1);
  const [agentConnected, setAgentConnected] = useState<boolean>(true);
  const [agentPing, setAgentPing] = useState<number>(4);
  const [logs, setLogs] = useState<string[]>([]);
  const [testCompleted, setTestCompleted] = useState<boolean>(false);

  // Initialize background diagnostic log entries
  useEffect(() => {
    const timestamp = () => new Date().toISOString().split('T')[1].slice(0, 8);
    setLogs([
      `[${timestamp()}] USB-Doctor Windows Desktop Agent v1.4.2 diinisialisasi.`,
      `[${timestamp()}] Menghubungi WMI & Win32_DiskDrive API...`,
      `[${timestamp()}] Terhubung secara aman ke Local Port 1337 (Websocket Protocol).`,
      `[${timestamp()}] Berhasil memuat driver penulisan langsung DeviceIoControl.`,
      `[${timestamp()}] Mendeteksi 4 perangkat penyimpanan aktif yang terhubung.`,
    ]);

    // Simulate occasional agent network ping updates
    const pingInterval = setInterval(() => {
      setAgentPing(() => Math.floor(Math.random() * 5) + 3);
    }, 4000);

    return () => clearInterval(pingInterval);
  }, []);

  const addLog = (text: string) => {
    const timestamp = () => new Date().toISOString().split('T')[1].slice(0, 8);
    setLogs((prev) => [`[${timestamp()}] ${text}`, ...prev]);
  };

  const getSelectedDevice = (): Device | null => {
    return devices.find((d) => d.id === selectedDeviceId) || null;
  };

  const getSMARTAttributes = (): SMARTAttribute[] => {
    return smartAttributesData[selectedDeviceId] || [];
  };

  // Handler to mutate states after a repair center action succeeds!
  const handleRepairCompleted = (deviceId: number, updatedFileSystem?: string, clearedBadSectors?: boolean) => {
    setDevices((prevDevices) =>
      prevDevices.map((dev) => {
        if (dev.id === deviceId) {
          const updated: Partial<Device> = {};
          if (updatedFileSystem) {
            updated.fileSystem = updatedFileSystem as any;
          }
          if (clearedBadSectors) {
            updated.badSectors = 0;
            updated.health = 95;
            updated.status = "Sehat";
          } else if (updatedFileSystem === "FAT32") {
            updated.status = "Sehat";
            updated.health = 94;
          } else if (updatedFileSystem === "NTFS") {
            updated.status = "Sehat";
            updated.health = 92;
          }
          return { ...dev, ...updated };
        }
        return dev;
      })
    );
  };

  const reconnectAgent = () => {
    setAgentConnected(true);
    addLog("Menghubungkan kembali ke Windows Desktop Agent...");
    setTimeout(() => {
      addLog("Windows Desktop Agent terhubung! Driver SMART dan Win32_DiskDrive dimuat.");
    }, 800);
  };

  const disconnectAgent = () => {
    setAgentConnected(false);
    addLog("Koneksi agen desktop terputus oleh pengguna.");
  };

  // Helper to export reports
  const exportDiagnosticReport = (result: AIDiagnosisResult) => {
    const reportText = `================================================================
                    USB DOCTOR DIAGNOSTIC REPORT
================================================================
Tanggal Diagnosa    : ${new Date().toLocaleString()}
Perangkat Target    : ${result.device}
Tingkat Kerusakan   : ${result.severity.toUpperCase()}
Peluang Recovery    : ${result.recoveryLikelihood}%
----------------------------------------------------------------
KESIMPULAN DIAGNOSA:
${result.diagnosisSummary}

ANALISIS PATOLOGI KERUSAKAN:
${result.failureAnalysis}

REKOMENDASI PENYELAMATAN DATA:
${result.recoveryStrategy}

RESEP TINDAKAN PERBAIKAN:
${result.repairSteps.map((step, idx) => `${idx + 1}. ${step}`).join("\n")}

PERINTAH Windows CMD REKOMENDASI:
${result.cliCommands.join("\n")}

SARAN DOKTER PENCEGAHAN:
${result.recommendation}
================================================================
Laporan dibuat otomatis oleh modul AI USB Doctor Platform.
(c) 2026 USB-Doctor Inc. All rights reserved.
================================================================`;

    const blob = new Blob([reportText], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `USB_Doctor_Report_${result.device.replace(/\s+/g, "_")}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    addLog(`Laporan diagnostik untuk ${result.device} berhasil diekspor ke file teks.`);
  };

  // Download raw system logs
  const downloadSystemLogs = () => {
    const logsText = logs.join("\n");
    const blob = new Blob([logsText], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "USB_Doctor_System_Activity_Logs.txt";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    addLog("Log aktivitas sistem berhasil diekspor.");
  };

  const selectedDevice = getSelectedDevice();

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-cyan-500 selection:text-slate-950">
      
      {/* Top Navigation Bar / Header */}
      <header className="border-b border-slate-900 bg-slate-950/80 backdrop-blur-md sticky top-0 z-50 px-4 lg:px-8 py-3 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-gradient-to-tr from-cyan-500 to-blue-600 rounded-lg text-slate-950 shadow-[0_0_15px_rgba(6,182,212,0.5)]">
            <Usb className="w-5 h-5 animate-pulse" />
          </div>
          <div>
            <h1 className="text-md lg:text-lg font-black tracking-wider text-slate-100 uppercase">
              USB <span className="text-cyan-400">Doctor</span>
            </h1>
            <p className="text-[10px] text-slate-500 font-mono tracking-widest mt-0.5 uppercase">Hardware Storage Medic</p>
          </div>
        </div>

        {/* Windows Desktop Agent Connection Status */}
        <div className="flex flex-wrap items-center gap-3 bg-slate-900/60 p-2 rounded-xl border border-slate-800">
          {agentConnected ? (
            <div className="flex items-center gap-2 px-2.5 py-1 bg-emerald-950/40 border border-emerald-800/40 text-emerald-400 rounded-lg text-xs font-semibold">
              <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-ping" />
              <span>DESKTOP AGENT: ONLINE</span>
              <span className="text-[10px] font-mono opacity-65 border-l border-emerald-800 pl-1.5">{agentPing}ms</span>
            </div>
          ) : (
            <div className="flex items-center gap-2 px-2.5 py-1 bg-red-950/40 border border-red-800/40 text-red-400 rounded-lg text-xs font-semibold">
              <span className="w-1.5 h-1.5 bg-red-500 rounded-full" />
              <span>DESKTOP AGENT: OFFLINE</span>
            </div>
          )}

          <div className="flex items-center gap-1.5">
            {agentConnected ? (
              <button 
                onClick={disconnectAgent} 
                className="px-2 py-1 bg-slate-950 hover:bg-slate-800 border border-slate-850 hover:border-slate-700 text-slate-300 rounded text-[10px] font-mono transition cursor-pointer"
              >
                Putuskan
              </button>
            ) : (
              <button 
                onClick={reconnectAgent} 
                className="px-2 py-1 bg-cyan-600 hover:bg-cyan-500 text-white rounded text-[10px] font-mono font-bold transition cursor-pointer"
              >
                Hubungkan
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Main Workspace Frame */}
      <div className="flex-1 flex flex-col lg:flex-row">
        
        {/* Left Side menu panel */}
        <aside className="w-full lg:w-64 border-b lg:border-b-0 lg:border-r border-slate-900 bg-slate-950 p-4 flex flex-col gap-2 shrink-0">
          <p className="text-[10px] text-slate-500 uppercase font-black tracking-widest px-3 mb-2">Modul Diagnostik</p>
          
          <button
            onClick={() => setActiveTab("dashboard")}
            className={`flex items-center gap-2.5 px-3 py-2 text-xs font-bold rounded-xl transition cursor-pointer ${
              activeTab === "dashboard"
                ? "bg-cyan-950/50 border border-cyan-900/50 text-cyan-400"
                : "text-slate-400 hover:bg-slate-900 hover:text-slate-200 border border-transparent"
            }`}
          >
            <Activity className="w-4 h-4" />
            <span>Dashboard Perangkat</span>
          </button>

          <button
            onClick={() => setActiveTab("smart")}
            className={`flex items-center gap-2.5 px-3 py-2 text-xs font-bold rounded-xl transition cursor-pointer ${
              activeTab === "smart"
                ? "bg-cyan-950/50 border border-cyan-900/50 text-cyan-400"
                : "text-slate-400 hover:bg-slate-900 hover:text-slate-200 border border-transparent"
            }`}
          >
            <ShieldCheck className="w-4 h-4" />
            <span>Monitor Kesehatan SMART</span>
          </button>

          <button
            onClick={() => setActiveTab("surface")}
            className={`flex items-center gap-2.5 px-3 py-2 text-xs font-bold rounded-xl transition cursor-pointer ${
              activeTab === "surface"
                ? "bg-cyan-950/50 border border-cyan-900/50 text-cyan-400"
                : "text-slate-400 hover:bg-slate-900 hover:text-slate-200 border border-transparent"
            }`}
          >
            <Database className="w-4 h-4" />
            <span>Uji Sektor (Surface Test)</span>
          </button>

          <button
            onClick={() => setActiveTab("benchmark")}
            className={`flex items-center gap-2.5 px-3 py-2 text-xs font-bold rounded-xl transition cursor-pointer ${
              activeTab === "benchmark"
                ? "bg-cyan-950/50 border border-cyan-900/50 text-cyan-400"
                : "text-slate-400 hover:bg-slate-900 hover:text-slate-200 border border-transparent"
            }`}
          >
            <Gauge className="w-4 h-4" />
            <span>Benchmark Kecepatan</span>
          </button>

          <button
            onClick={() => setActiveTab("fake")}
            className={`flex items-center gap-2.5 px-3 py-2 text-xs font-bold rounded-xl transition cursor-pointer ${
              activeTab === "fake"
                ? "bg-cyan-950/50 border border-cyan-900/50 text-cyan-400"
                : "text-slate-400 hover:bg-slate-900 hover:text-slate-200 border border-transparent"
            }`}
          >
            <ShieldAlert className="w-4 h-4" />
            <span>Uji Kapasitas Palsu</span>
          </button>

          <p className="text-[10px] text-slate-500 uppercase font-black tracking-widest px-3 mt-6 mb-2">Penanganan &amp; AI</p>

          <button
            onClick={() => setActiveTab("ai")}
            className={`flex items-center justify-between px-3 py-2 text-xs font-bold rounded-xl transition cursor-pointer ${
              activeTab === "ai"
                ? "bg-gradient-to-r from-cyan-950/60 to-blue-950/60 border border-cyan-900/40 text-cyan-400"
                : "text-slate-400 hover:bg-slate-900 hover:text-slate-200 border border-transparent"
            }`}
          >
            <div className="flex items-center gap-2.5">
              <Sparkles className="w-4 h-4 text-cyan-400 animate-pulse" />
              <span>Konsultasi AI Doctor</span>
            </div>
            <span className="text-[9px] bg-cyan-950 border border-cyan-800 text-cyan-400 px-1.5 py-0.2 rounded font-mono font-black scale-90">GEMINI</span>
          </button>

          <button
            onClick={() => setActiveTab("repair")}
            className={`flex items-center gap-2.5 px-3 py-2 text-xs font-bold rounded-xl transition cursor-pointer ${
              activeTab === "repair"
                ? "bg-cyan-950/50 border border-cyan-900/50 text-cyan-400"
                : "text-slate-400 hover:bg-slate-900 hover:text-slate-200 border border-transparent"
            }`}
          >
            <Wrench className="w-4 h-4" />
            <span>Pusat Reparasi Otomatis</span>
          </button>

          <button
            onClick={() => setActiveTab("logs")}
            className={`flex items-center gap-2.5 px-3 py-2 text-xs font-bold rounded-xl transition cursor-pointer ${
              activeTab === "logs"
                ? "bg-cyan-950/50 border border-cyan-900/50 text-cyan-400"
                : "text-slate-400 hover:bg-slate-900 hover:text-slate-200 border border-transparent"
            }`}
          >
            <Terminal className="w-4 h-4" />
            <span>Log Aktivitas Sistem</span>
          </button>

          <div className="mt-auto pt-8 border-t border-slate-900 text-[10px] text-slate-500 font-mono space-y-1 px-3">
            <p>OS: Windows 11 x64</p>
            <p>API: WMI/DeviceIoControl</p>
            <p>Engine: Rust/NodeJS</p>
          </div>
        </aside>

        {/* Content Panel */}
        <main className="flex-1 p-4 lg:p-8 overflow-y-auto max-w-full">
          {!agentConnected && (
            <div className="mb-6 p-4 bg-red-950/30 border border-red-900/50 rounded-xl flex items-start gap-3">
              <ShieldAlert className="w-5 h-5 text-red-500 shrink-0 mt-0.5 animate-pulse" />
              <div>
                <p className="text-sm font-semibold text-red-400">Desktop Agent Windows Terputus!</p>
                <p className="text-xs text-slate-300 mt-1">
                  Sebagian besar modul memerlukan agen pendamping Windows di latar belakang untuk menanyakan status firmware dan chip pengontrol di PC Anda. Sambungkan agen kembali di pojok kanan atas untuk memicu simulasi drive real-time.
                </p>
              </div>
            </div>
          )}

          {activeTab === "dashboard" && (
            <div className="flex flex-col gap-6">
              
              {/* Stat Bento Grids */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="p-4 bg-slate-900 border border-slate-800 rounded-2xl shadow-md flex items-center gap-4">
                  <div className="p-3 bg-cyan-950/50 text-cyan-400 rounded-xl border border-cyan-900/30">
                    <Database className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-[10px] text-slate-500 uppercase tracking-wider font-semibold">Total Media Dimonitor</p>
                    <p className="text-lg font-extrabold text-slate-200 mt-0.5">3.2 Terabytes</p>
                  </div>
                </div>

                <div className="p-4 bg-slate-900 border border-slate-800 rounded-2xl shadow-md flex items-center gap-4">
                  <div className="p-3 bg-emerald-950/50 text-emerald-400 rounded-xl border border-emerald-900/30">
                    <ShieldCheck className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-[10px] text-slate-500 uppercase tracking-wider font-semibold">Rata-rata Kesehatan Disk</p>
                    <p className="text-lg font-extrabold text-slate-200 mt-0.5">76.0%</p>
                  </div>
                </div>

                <div className="p-4 bg-slate-900 border border-slate-800 rounded-2xl shadow-md flex items-center gap-4">
                  <div className="p-3 bg-amber-950/50 text-amber-400 rounded-xl border border-amber-900/30">
                    <AlertTriangle className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-[10px] text-slate-500 uppercase tracking-wider font-semibold">Abnormalitas Aktif</p>
                    <p className="text-lg font-extrabold text-slate-200 mt-0.5">3 Drive Butuh Resep</p>
                  </div>
                </div>
              </div>

              {/* Connected Drives list layout */}
              <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
                
                {/* Drives Selectable List */}
                <div className="xl:col-span-2 flex flex-col gap-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h2 className="text-md font-bold text-slate-300">Daftar Perangkat Terdeteksi</h2>
                      <p className="text-xs text-slate-500 mt-0.5">Pilih salah satu drive untuk memeriksa diagnosa dan parameter kesehatannya.</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {devices.map((dev) => {
                      const isSelected = dev.id === selectedDeviceId;
                      
                      let healthColor = "text-emerald-400";
                      let healthBg = "bg-emerald-950/20";
                      let statusBadgeColor = "bg-emerald-950 text-emerald-400 border border-emerald-800/40";
                      
                      if (dev.status === "Peringatan") {
                        healthColor = "text-amber-400";
                        healthBg = "bg-amber-950/20";
                        statusBadgeColor = "bg-amber-950 text-amber-400 border border-amber-800/40";
                      } else if (dev.status === "Kritis" || dev.status === "RAW") {
                        healthColor = "text-red-400";
                        healthBg = "bg-red-950/20";
                        statusBadgeColor = "bg-red-950 text-red-400 border border-red-800/40";
                      }

                      return (
                        <div
                          key={dev.id}
                          onClick={() => {
                            setSelectedDeviceId(dev.id);
                            addLog(`Mengubah perangkat aktif ke: ${dev.name}`);
                          }}
                          className={`p-4 bg-slate-900 hover:bg-slate-850/80 rounded-2xl border transition-all duration-200 cursor-pointer flex flex-col justify-between min-h-[160px] relative overflow-hidden group ${
                            isSelected 
                              ? "border-cyan-500/80 ring-1 ring-cyan-500/30 shadow-[0_0_15px_rgba(6,182,212,0.1)]" 
                              : "border-slate-800/80 hover:border-slate-700"
                          }`}
                        >
                          {/* Selected glowing highlight edge */}
                          {isSelected && (
                            <div className="absolute top-0 left-0 right-0 h-[3px] bg-gradient-to-r from-cyan-400 to-blue-500" />
                          )}

                          <div className="flex items-start justify-between gap-2">
                            <div className="flex items-center gap-2.5">
                              <div className="p-2 bg-slate-950 rounded-lg text-slate-400 border border-slate-800">
                                <HardDrive className="w-4 h-4" />
                              </div>
                              <div>
                                <h3 className="text-xs font-bold text-slate-200 group-hover:text-cyan-400 transition truncate max-w-[150px]">{dev.name}</h3>
                                <p className="text-[10px] text-slate-500">{dev.type}</p>
                              </div>
                            </div>
                            
                            <span className={`text-[9px] font-mono font-bold px-2 py-0.5 rounded ${statusBadgeColor}`}>
                              {dev.status}
                            </span>
                          </div>

                          <div className="my-3 flex items-center justify-between text-xs border-y border-slate-800/40 py-2 font-mono">
                            <div>
                              <p className="text-[9px] text-slate-500">File System</p>
                              <p className="text-slate-300 font-semibold mt-0.5">{dev.fileSystem}</p>
                            </div>
                            <div className="text-right">
                              <p className="text-[9px] text-slate-500">Kapasitas</p>
                              <p className="text-slate-300 font-bold mt-0.5">{dev.capacity}</p>
                            </div>
                          </div>

                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-1">
                              <span className="text-[10px] text-slate-500">SMART Health:</span>
                              <span className={`text-[10px] font-bold ${healthColor}`}>{dev.health}%</span>
                            </div>
                            
                            <div className="flex items-center gap-2">
                              {dev.badSectors > 0 && (
                                <span className="text-[9px] text-red-400 font-bold bg-red-950/40 px-1.5 py-0.5 rounded border border-red-800/30">
                                  {dev.badSectors} Bad Sectors
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Selected Device Deep Parameters Sidebar Detail */}
                <div className="flex flex-col gap-4">
                  <h2 className="text-md font-bold text-slate-300">Spesifikasi Controller &amp; Chipset</h2>
                  
                  {selectedDevice ? (
                    <div className="p-5 bg-slate-900 border border-slate-800 rounded-2xl flex flex-col gap-4">
                      <div className="flex items-center gap-3">
                        <div className="p-2 bg-slate-950 rounded-lg border border-slate-800 text-cyan-400">
                          <Cpu className="w-4 h-4" />
                        </div>
                        <div>
                          <p className="text-xs font-bold text-slate-200">{selectedDevice.name}</p>
                          <p className="text-[10px] text-slate-500">Firmware: {selectedDevice.firmware}</p>
                        </div>
                      </div>

                      <div className="bg-slate-950/80 border border-slate-850 rounded-xl p-4 space-y-2.5 text-xs font-mono">
                        <div className="flex justify-between border-b border-slate-900 pb-1.5">
                          <span className="text-slate-500">VID / PID:</span>
                          <span className="text-cyan-400 font-bold">{selectedDevice.vidPid}</span>
                        </div>
                        <div className="flex justify-between border-b border-slate-900 pb-1.5">
                          <span className="text-slate-500">Chip Controller:</span>
                          <span className="text-slate-300">{selectedDevice.controllerChip}</span>
                        </div>
                        <div className="flex justify-between border-b border-slate-900 pb-1.5">
                          <span className="text-slate-500">Flash NAND Type:</span>
                          <span className="text-slate-300 truncate max-w-[150px]">{selectedDevice.flashMemoryType}</span>
                        </div>
                        <div className="flex justify-between border-b border-slate-900 pb-1.5">
                          <span className="text-slate-500">Serial Number:</span>
                          <span className="text-slate-400 text-[10px] select-all truncate max-w-[140px]">{selectedDevice.serialNumber}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-500">Suhu Kerja:</span>
                          <span className="text-slate-300 flex items-center gap-1">
                            <Thermometer className="w-3.5 h-3.5 text-orange-400" />
                            {selectedDevice.temperature}°C
                          </span>
                        </div>
                      </div>

                      {/* Action Navigation Shortcut */}
                      <button
                        onClick={() => setActiveTab("ai")}
                        className="w-full py-2 bg-slate-950 hover:bg-slate-800 border border-slate-800 hover:border-slate-700 text-slate-300 text-xs font-semibold rounded-xl flex items-center justify-center gap-2 transition cursor-pointer"
                      >
                        <Sparkles className="w-3.5 h-3.5 text-cyan-400" /> Diagnosis Instan via AI Doctor
                      </button>
                    </div>
                  ) : (
                    <div className="p-6 bg-slate-900 border border-slate-800 rounded-2xl text-slate-500 text-center text-xs">
                      Silakan pilih perangkat terlebih dahulu.
                    </div>
                  )}
                </div>
              </div>

              {/* Dynamic Storage Speed Performance graph */}
              <div className="p-6 bg-slate-900 border border-slate-800 rounded-2xl">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h3 className="text-sm font-bold text-slate-200">Aktivitas IO Real-time Pendeteksi Agen</h3>
                    <p className="text-[11px] text-slate-500">Grafik pergerakan bandwidth dari write/read latar belakang sistem Windows.</p>
                  </div>
                  <div className="flex items-center gap-4 text-xs font-mono text-slate-500">
                    <div className="flex items-center gap-1.5">
                      <div className="w-2.5 h-2.5 bg-cyan-500 rounded-full" />
                      <span>Read (31.4 MB/s)</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <div className="w-2.5 h-2.5 bg-pink-500 rounded-full" />
                      <span>Write (12.8 MB/s)</span>
                    </div>
                  </div>
                </div>

                {/* Clean Custom CSS animated bar waves mimicking performance activity */}
                <div className="h-28 bg-slate-950 border border-slate-850 rounded-xl flex items-end p-4 gap-2 overflow-hidden relative">
                  {/* Glowing overlay */}
                  <div className="absolute inset-0 bg-gradient-to-t from-cyan-950/10 to-transparent pointer-events-none" />
                  
                  {/* Draw simulated histogram bars */}
                  {Array.from({ length: 48 }).map((_, i) => {
                    const hFactor = Math.sin((i / 5) + (new Date().getSeconds() / 3)) * 30 + 40 + Math.random() * 20;
                    const isRead = i % 2 === 0;

                    return (
                      <div
                        key={i}
                        className={`flex-1 rounded-t-sm transition-all duration-300 ${
                          isRead ? "bg-cyan-500/30 group-hover:bg-cyan-400" : "bg-pink-500/30 group-hover:bg-pink-400"
                        }`}
                        style={{ height: `${Math.max(10, Math.min(100, hFactor))}%` }}
                      />
                    );
                  })}
                </div>
              </div>

            </div>
          )}

          {activeTab === "smart" && (
            <div className="flex flex-col gap-6">
              <div>
                <h2 className="text-lg font-bold text-slate-200">Metrik Atribut SMART (Self-Monitoring Analyzer)</h2>
                <p className="text-xs text-slate-400 mt-0.5">Membaca register internal disk menggunakan pengontrol WMI Windows langsung untuk deteksi kegagalan mekanis dini.</p>
              </div>

              {selectedDevice ? (
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  
                  {/* Gauge indicator and info */}
                  <div className="p-6 bg-slate-900 border border-slate-800 rounded-2xl flex flex-col items-center justify-center text-center">
                    <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Skor Umur Sel Penyimpanan</p>
                    
                    <div className="relative w-40 h-40 flex items-center justify-center my-6">
                      <div className="absolute inset-0 flex flex-col items-center justify-center">
                        <span className="text-4xl font-black tracking-tight text-slate-100">{selectedDevice.health}%</span>
                        <span className="text-[10px] text-slate-500 uppercase tracking-widest font-semibold mt-1">Sisa Usia</span>
                      </div>
                      
                      <svg className="w-full h-full -rotate-90">
                        <circle
                          cx="80"
                          cy="80"
                          r="68"
                          stroke="#1e293b"
                          strokeWidth="8"
                          fill="transparent"
                        />
                        <circle
                          cx="80"
                          cy="80"
                          r="68"
                          stroke={selectedDevice.health > 75 ? "#10b981" : selectedDevice.health > 40 ? "#f59e0b" : "#ef4444"}
                          strokeWidth="8"
                          fill="transparent"
                          strokeDasharray="427"
                          strokeDashoffset={427 - (selectedDevice.health / 100) * 427}
                          strokeLinecap="round"
                        />
                      </svg>
                    </div>

                    <div className="bg-slate-950 rounded-xl p-4 border border-slate-850 w-full text-xs font-mono text-slate-300">
                      <p className="flex justify-between border-b border-slate-900 pb-1.5 mb-1.5">
                        <span>Suhu Sensor:</span>
                        <span className="text-slate-100">{selectedDevice.temperature}°C</span>
                      </p>
                      <p className="flex justify-between">
                        <span>Pemeriksaan Bad Sector:</span>
                        <span className={selectedDevice.badSectors > 0 ? "text-red-400 font-bold" : "text-emerald-400"}>
                          {selectedDevice.badSectors > 0 ? `${selectedDevice.badSectors} Sektor` : "0 (Lolos)"}
                        </span>
                      </p>
                    </div>
                  </div>

                  {/* Attributes table */}
                  <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-2xl p-6">
                    <h3 className="text-sm font-bold text-slate-300 mb-4">Register SMART Atribut Disk</h3>
                    
                    <div className="overflow-x-auto">
                      <table className="w-full text-xs text-left font-mono border-collapse">
                        <thead>
                          <tr className="border-b border-slate-800 text-slate-500 font-bold uppercase tracking-wider text-[10px] pb-3">
                            <th className="py-2.5">ID</th>
                            <th className="py-2.5">Nama Atribut</th>
                            <th className="py-2.5 text-right">Value</th>
                            <th className="py-2.5 text-right">Worst</th>
                            <th className="py-2.5 text-right">Thresh</th>
                            <th className="py-2.5 text-right">Raw Data</th>
                            <th className="py-2.5 text-right">Status</th>
                          </tr>
                        </thead>
                        <tbody>
                          {getSMARTAttributes().map((attr) => (
                            <tr key={attr.id} className="border-b border-slate-800/40 hover:bg-slate-950/20 transition">
                              <td className="py-3 text-slate-500">{attr.id}</td>
                              <td className="py-3 font-semibold text-slate-300">{attr.name}</td>
                              <td className="py-3 text-right text-slate-300">{attr.value}</td>
                              <td className="py-3 text-right text-slate-500">{attr.worst}</td>
                              <td className="py-3 text-right text-slate-500">{attr.threshold}</td>
                              <td className="py-3 text-right text-cyan-400 font-mono text-[11px]">{attr.raw}</td>
                              <td className="py-3 text-right">
                                <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                                  attr.status === "OK" 
                                    ? "bg-emerald-950/40 text-emerald-400 border border-emerald-900/30" 
                                    : attr.status === "Warning"
                                      ? "bg-amber-950/40 text-amber-400 border border-amber-900/30"
                                      : "bg-red-950/40 text-red-400 border border-red-900/30 animate-pulse"
                                }`}>
                                  {attr.status}
                                </span>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>

                </div>
              ) : (
                <div className="p-8 bg-slate-900 border border-slate-800 rounded-2xl text-center text-slate-400 text-xs">
                  Silakan pilih perangkat terlebih dahulu untuk memeriksa metrik SMART.
                </div>
              )}
            </div>
          )}

          {activeTab === "surface" && (
            <SurfaceTest selectedDevice={selectedDevice} addLog={addLog} />
          )}

          {activeTab === "benchmark" && (
            <SpeedBenchmark selectedDevice={selectedDevice} addLog={addLog} />
          )}

          {activeTab === "fake" && (
            <FakeCapacity selectedDevice={selectedDevice} addLog={addLog} />
          )}

          {activeTab === "ai" && (
            <AIDoctor 
              devices={devices} 
              selectedDevice={selectedDevice} 
              addLog={addLog} 
              exportDiagnosticReport={exportDiagnosticReport} 
            />
          )}

          {activeTab === "repair" && (
            <RepairCenter 
              selectedDevice={selectedDevice} 
              addLog={addLog} 
              onRepairCompleted={handleRepairCompleted} 
            />
          )}

          {activeTab === "logs" && (
            <div className="p-6 bg-slate-900 border border-slate-800 rounded-2xl shadow-xl flex flex-col gap-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className="text-lg font-semibold text-slate-200">Log Aktivitas Diagnostik &amp; Reparasi</h2>
                  <p className="text-xs text-slate-400">Rekaman kronologis mendalam dari seluruh komunikasi platform dan Windows Desktop Agent.</p>
                </div>
                <div>
                  <button
                    onClick={downloadSystemLogs}
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg text-xs font-semibold transition border border-slate-700 hover:border-slate-600 cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" /> Unduh Seluruh Log (.TXT)
                  </button>
                </div>
              </div>

              {/* Terminal Logs Display Container */}
              <div className="bg-slate-950 p-5 rounded-xl border border-slate-800 font-mono text-[11px] leading-relaxed text-slate-300 min-h-[350px] max-h-[500px] overflow-y-auto space-y-2 select-text shadow-inner">
                {logs.length === 0 ? (
                  <p className="text-slate-600 italic">Belum ada log yang tersimpan.</p>
                ) : (
                  logs.map((log, idx) => (
                    <div key={idx} className="hover:bg-slate-900/30 p-1 rounded transition-colors duration-150">
                      {log}
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

        </main>
      </div>

      {/* Footer */}
      <footer className="border-t border-slate-900/60 bg-slate-950 py-4 px-6 text-center text-xs text-slate-500 font-mono flex flex-col sm:flex-row justify-between items-center gap-4">
        <p>© 2026 USB-Doctor Hardware Storage Diagnostics. All rights reserved.</p>
        <p className="text-cyan-500/80">Windows Kernel Driver Engine v1.4.2 (Rust/NodeJS)</p>
      </footer>

    </div>
  );
}
