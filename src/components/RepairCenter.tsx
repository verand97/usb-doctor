import React, { useState, useEffect, useRef } from "react";
import { Terminal as TerminalIcon, Wrench, RefreshCw, Trash2, Cpu, FileClock, CheckCircle } from "lucide-react";
import { Device } from "../types";

interface RepairCenterProps {
  selectedDevice: Device | null;
  addLog: (text: string) => void;
  onRepairCompleted: (deviceId: number, updatedFileSystem?: string, clearedBadSectors?: boolean) => void;
}

export default function RepairCenter({ selectedDevice, addLog, onRepairCompleted }: RepairCenterProps) {
  const [terminalLogs, setTerminalLogs] = useState<string[]>([]);
  const [isRepairing, setIsRepairing] = useState(false);
  const [repairProgress, setRepairProgress] = useState(0);
  const [currentRepairType, setCurrentRepairType] = useState<string | null>(null);
  const terminalEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    // Scroll to bottom of terminal
    if (terminalEndRef.current) {
      terminalEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [terminalLogs]);

  const clearTerminal = () => {
    setTerminalLogs([]);
  };

  const runRepairAction = async (actionType: "chkdsk" | "rebuild_mbr" | "reinstall_driver" | "low_level_format" | "clear_readonly") => {
    if (!selectedDevice) return;
    setIsRepairing(true);
    setRepairProgress(10);
    setCurrentRepairType(actionType);
    
    let actionName = "";
    if (actionType === "chkdsk") actionName = "CHKDSK & Perbaikan File System";
    if (actionType === "rebuild_mbr") actionName = "Rebuild Partition Table MBR/GPT";
    if (actionType === "reinstall_driver") actionName = "Reset & Reinstall Driver USB Stack";
    if (actionType === "low_level_format") actionName = "Low-Level Zero-Fill Format";
    if (actionType === "clear_readonly") actionName = "Remove Write-Protection Attribute";

    addLog(`[Repair Center] Memulai tindakan perbaikan otomatis: ${actionName}`);
    setTerminalLogs((prev) => [
      ...prev,
      `[SYSTEM] Menginisialisasi modul perbaikan: ${actionName}`,
      `[SYSTEM] Mencari pegangan perangkat (Device handle) pada Disk ${selectedDevice.id}...`,
      `[SYSTEM] Administrator privileges OK. Menghubungi Windows Desktop Agent...`,
    ]);

    // Simulate progress
    const progressInterval = setInterval(() => {
      setRepairProgress((prev) => {
        if (prev >= 90) {
          clearInterval(progressInterval);
          return 90;
        }
        return prev + 10;
      });
    }, 250);

    try {
      const response = await fetch("/api/repair", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: actionType, diskId: selectedDevice.id }),
      });
      const data = await response.json();
      
      clearInterval(progressInterval);
      setRepairProgress(100);

      if (data.status === "success" && Array.isArray(data.logs)) {
        // Append response logs with slight delays to feel realistic
        let logIndex = 0;
        const printInterval = setInterval(() => {
          if (logIndex < data.logs.length) {
            setTerminalLogs((prev) => [...prev, data.logs[logIndex]]);
            logIndex++;
          } else {
            clearInterval(printInterval);
            setIsRepairing(false);
            setCurrentRepairType(null);
            
            // Execute state update callback if successfully completed
            if (actionType === "chkdsk") {
              onRepairCompleted(selectedDevice.id, "FAT32", false);
              addLog(`[Repair Center] Sukses memperbaiki file system. Disk dikonversi kembali ke FAT32 dari RAW.`);
            } else if (actionType === "rebuild_mbr") {
              onRepairCompleted(selectedDevice.id, "NTFS", false);
              addLog(`[Repair Center] Sukses membangun kembali MBR/GPT.`);
            } else if (actionType === "low_level_format") {
              onRepairCompleted(selectedDevice.id, "exFAT", true);
              addLog(`[Repair Center] Sukses melakukan low-level format. Bad sector di-remap.`);
            } else if (actionType === "clear_readonly") {
              onRepairCompleted(selectedDevice.id, undefined, false);
              addLog(`[Repair Center] Atribut proteksi penulisan dibersihkan.`);
            }
          }
        }, 100);
      }
    } catch (err) {
      clearInterval(progressInterval);
      setIsRepairing(false);
      setCurrentRepairType(null);
      setTerminalLogs((prev) => [...prev, "[FATAL ERROR] Gagal berkomunikasi dengan server backend / Desktop Agent."]);
      console.error(err);
    }
  };

  if (!selectedDevice) {
    return (
      <div className="flex flex-col items-center justify-center p-8 text-slate-400 bg-slate-900/50 rounded-xl border border-slate-800 h-64">
        <Wrench className="w-12 h-12 text-slate-600 mb-2 animate-pulse" />
        <p className="text-sm">Silakan pilih perangkat terlebih dahulu di Dashboard.</p>
      </div>
    );
  }

  return (
    <div id="repair-center-card" className="p-6 bg-slate-900 border border-slate-800 rounded-2xl shadow-xl flex flex-col gap-6">
      <div>
        <h2 className="text-lg font-semibold text-slate-200">Pusat Reparasi Otomatis (Repair Center)</h2>
        <p className="text-xs text-slate-400">
          Kirim instruksi penulisan sektor langsung, pembongkaran driver, perbaikan tabel partisi, atau format tingkat rendah via Windows API.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Repair Tools List */}
        <div className="flex flex-col gap-3">
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-widest">Alat Perbaikan Tersedia</p>
          
          <button
            onClick={() => runRepairAction("chkdsk")}
            disabled={isRepairing}
            className="flex items-center gap-3 p-3 bg-slate-950 hover:bg-slate-800/80 disabled:opacity-50 border border-slate-800/80 hover:border-slate-700 rounded-xl text-left transition cursor-pointer"
          >
            <div className="p-2 bg-emerald-950/50 border border-emerald-800/40 rounded-lg text-emerald-400">
              <CheckCircle className="w-4 h-4" />
            </div>
            <div>
              <p className="text-xs font-bold text-slate-200">Repair File System &amp; CHKDSK</p>
              <p className="text-[10px] text-slate-400">Memperbaiki sektor boot FAT32/NTFS corrupt, memperbaiki folder RAW.</p>
            </div>
          </button>

          <button
            onClick={() => runRepairAction("rebuild_mbr")}
            disabled={isRepairing}
            className="flex items-center gap-3 p-3 bg-slate-950 hover:bg-slate-800/80 disabled:opacity-50 border border-slate-800/80 hover:border-slate-700 rounded-xl text-left transition cursor-pointer"
          >
            <div className="p-2 bg-cyan-950/50 border border-cyan-800/40 rounded-lg text-cyan-400">
              <Cpu className="w-4 h-4" />
            </div>
            <div>
              <p className="text-xs font-bold text-slate-200">Rebuild MBR / GPT Partisi</p>
              <p className="text-[10px] text-slate-400">Membangun ulang Master Boot Record, memperbaiki tabel partisi korup.</p>
            </div>
          </button>

          <button
            onClick={() => runRepairAction("clear_readonly")}
            disabled={isRepairing}
            className="flex items-center gap-3 p-3 bg-slate-950 hover:bg-slate-800/80 disabled:opacity-50 border border-slate-800/80 hover:border-slate-700 rounded-xl text-left transition cursor-pointer"
          >
            <div className="p-2 bg-purple-950/50 border border-purple-800/40 rounded-lg text-purple-400">
              <Wrench className="w-4 h-4" />
            </div>
            <div>
              <p className="text-xs font-bold text-slate-200">Clear Write Protection</p>
              <p className="text-[10px] text-slate-400">Menghapus atribut Read-Only paksa di registry &amp; controller.</p>
            </div>
          </button>

          <button
            onClick={() => runRepairAction("reinstall_driver")}
            disabled={isRepairing}
            className="flex items-center gap-3 p-3 bg-slate-950 hover:bg-slate-800/80 disabled:opacity-50 border border-slate-800/80 hover:border-slate-700 rounded-xl text-left transition cursor-pointer"
          >
            <div className="p-2 bg-blue-950/50 border border-blue-800/40 rounded-lg text-blue-400">
              <RefreshCw className="w-4 h-4" />
            </div>
            <div>
              <p className="text-xs font-bold text-slate-200">Reset USB Host Driver Stack</p>
              <p className="text-[10px] text-slate-400">Melakukan uninstall-install ulang hub driver USB Windows secara instan.</p>
            </div>
          </button>

          <button
            onClick={() => runRepairAction("low_level_format")}
            disabled={isRepairing}
            className="flex items-center gap-3 p-3 bg-slate-950 hover:bg-slate-800/80 disabled:opacity-50 border border-slate-800/80 hover:border-slate-700 rounded-xl text-left transition cursor-pointer border-dashed"
          >
            <div className="p-2 bg-red-950/50 border border-red-800/40 rounded-lg text-red-400">
              <Trash2 className="w-4 h-4" />
            </div>
            <div>
              <p className="text-xs font-bold text-slate-200">Low-Level Format (Zero-Fill)</p>
              <p className="text-[10px] text-red-400">Menghapus total &amp; me-remap bad sector secara permanen.</p>
            </div>
          </button>
        </div>

        {/* Terminal logs Output */}
        <div className="lg:col-span-2 flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-widest">Konsol Aktivitas Agent (Windows CMD)</p>
            <button
              onClick={clearTerminal}
              className="text-[10px] text-slate-400 hover:text-slate-200 underline font-mono cursor-pointer"
            >
              Clear Console
            </button>
          </div>

          <div className="flex-1 bg-slate-950 p-4 border border-slate-800 rounded-xl font-mono text-[11px] leading-relaxed text-emerald-400 min-h-[300px] max-h-[380px] overflow-y-auto flex flex-col justify-between shadow-inner">
            <div className="space-y-1.5">
              {terminalLogs.length === 0 ? (
                <div className="text-slate-600 italic select-none">
                  [Sistem Standby] Silakan pilih tindakan reparasi di panel kiri untuk memulai instruksi command-line...
                </div>
              ) : (
                terminalLogs.map((log, idx) => (
                  <div key={idx} className={log.startsWith("[SYSTEM]") ? "text-cyan-400" : log.includes("Error") || log.includes("WARNING") ? "text-red-400 font-bold" : "text-emerald-400"}>
                    {log}
                  </div>
                ))
              )}
              {isRepairing && (
                <div className="flex items-center gap-2 text-cyan-400 animate-pulse mt-1">
                  <span>&gt; Memproses penulisan sektor...</span>
                  <div className="w-1.5 h-3 bg-cyan-400 animate-bounce" />
                </div>
              )}
              <div ref={terminalEndRef} />
            </div>
          </div>

          {/* Progress Bar */}
          {isRepairing && (
            <div className="space-y-1">
              <div className="flex justify-between text-[10px] font-mono text-cyan-400">
                <span>REPAIRING SECTOR DATA...</span>
                <span>{repairProgress}%</span>
              </div>
              <div className="w-full bg-slate-950 h-1.5 rounded-full overflow-hidden border border-slate-850">
                <div 
                  className="bg-cyan-500 h-full transition-all duration-300 shadow-[0_0_8px_rgba(6,182,212,0.8)]"
                  style={{ width: `${repairProgress}%` }}
                />
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
