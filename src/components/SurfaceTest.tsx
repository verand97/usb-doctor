import React, { useState, useEffect, useRef } from "react";
import { Play, Pause, RotateCcw, AlertTriangle, CheckCircle, ShieldAlert } from "lucide-react";
import { Device } from "../types";

interface SurfaceTestProps {
  selectedDevice: Device | null;
  addLog: (text: string) => void;
}

export default function SurfaceTest({ selectedDevice, addLog }: SurfaceTestProps) {
  const [blocks, setBlocks] = useState<("idle" | "good" | "slow" | "bad")[]>([]);
  const [status, setStatus] = useState<"idle" | "scanning" | "paused" | "completed">("idle");
  const [currentBlockIndex, setCurrentBlockIndex] = useState(0);
  const [stats, setStats] = useState({ good: 0, slow: 0, bad: 0 });
  const scanIntervalRef = useRef<NodeJS.Timeout | null>(null);

  const totalBlocks = 180;

  // Initialize blocks when device changes
  useEffect(() => {
    resetScan();
  }, [selectedDevice]);

  const resetScan = () => {
    if (scanIntervalRef.current) {
      clearInterval(scanIntervalRef.current);
    }
    setBlocks(Array(totalBlocks).fill("idle"));
    setStatus("idle");
    setCurrentBlockIndex(0);
    setStats({ good: 0, slow: 0, bad: 0 });
  };

  const startScan = () => {
    if (!selectedDevice) return;
    setStatus("scanning");
    addLog(`[Surface Test] Memulai scanning permukaan sektor untuk: ${selectedDevice.name}`);

    // If we're starting from scratch or completed
    let startIndex = currentBlockIndex >= totalBlocks ? 0 : currentBlockIndex;
    if (startIndex === 0) {
      setBlocks(Array(totalBlocks).fill("idle"));
      setStats({ good: 0, slow: 0, bad: 0 });
    }

    scanIntervalRef.current = setInterval(() => {
      setBlocks((prevBlocks) => {
        if (startIndex >= totalBlocks) {
          if (scanIntervalRef.current) clearInterval(scanIntervalRef.current);
          setStatus("completed");
          addLog(`[Surface Test] Scan selesai untuk ${selectedDevice.name}. Sektor Rusak (Bad Sector): ${stats.bad + (selectedDevice.id === 2 ? 8 : 0)}`);
          return prevBlocks;
        }

        const nextBlocks = [...prevBlocks];
        let blockStatus: "good" | "slow" | "bad" = "good";

        // Simulate realistic characteristics based on device type
        if (selectedDevice.id === 2) {
          // Seagate HDD has bad sectors & slow sectors
          const r = Math.random();
          if (startIndex > 30 && startIndex < 45 && r < 0.4) {
            blockStatus = "bad";
          } else if (startIndex > 80 && startIndex < 95 && r < 0.5) {
            blockStatus = "slow";
          } else if (Math.random() < 0.04) {
            blockStatus = "slow";
          }
        } else if (selectedDevice.id === 1) {
          // Kingston RAW is just logical, no bad sectors, maybe a slow one
          if (Math.random() < 0.02) blockStatus = "slow";
        } else if (selectedDevice.id === 4) {
          // Fake capacity drive might drop and show errors towards the end
          if (startIndex > 120 && Math.random() < 0.15) {
            blockStatus = "bad";
          }
        }

        nextBlocks[startIndex] = blockStatus;

        setStats((prevStats) => ({
          ...prevStats,
          good: prevStats.good + (blockStatus === "good" ? 1 : 0),
          slow: prevStats.slow + (blockStatus === "slow" ? 1 : 0),
          bad: prevStats.bad + (blockStatus === "bad" ? 1 : 0),
        }));

        setCurrentBlockIndex(startIndex + 1);
        startIndex++;
        return nextBlocks;
      });
    }, 45); // fast scan
  };

  const pauseScan = () => {
    if (scanIntervalRef.current) {
      clearInterval(scanIntervalRef.current);
    }
    setStatus("paused");
    addLog(`[Surface Test] Scan permukaan dihentikan sementara (paused) pada sektor ${currentBlockIndex}`);
  };

  useEffect(() => {
    return () => {
      if (scanIntervalRef.current) clearInterval(scanIntervalRef.current);
    };
  }, []);

  const progress = Math.round((currentBlockIndex / totalBlocks) * 100);

  if (!selectedDevice) {
    return (
      <div className="flex flex-col items-center justify-center p-8 text-slate-400 bg-slate-900/50 rounded-xl border border-slate-800 h-64">
        <ShieldAlert className="w-12 h-12 text-slate-600 mb-2 animate-pulse" />
        <p className="text-sm">Silakan pilih perangkat terlebih dahulu di Dashboard.</p>
      </div>
    );
  }

  return (
    <div id="surface-test-card" className="p-6 bg-slate-900 border border-slate-800 rounded-2xl shadow-xl flex flex-col gap-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-semibold text-slate-200">Uji Permukaan Sektor (Surface Test)</h2>
          <p className="text-xs text-slate-400">Memindai bad sector magnetik atau kegagalan block tulis-baca NAND flash secara real-time.</p>
        </div>
        <div className="flex items-center gap-2">
          {status === "scanning" ? (
            <button
              onClick={pauseScan}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-yellow-600 hover:bg-yellow-500 text-white rounded-lg text-xs font-medium transition cursor-pointer"
            >
              <Pause className="w-3.5 h-3.5" /> Pause
            </button>
          ) : (
            <button
              onClick={startScan}
              disabled={status === "completed"}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 disabled:bg-slate-800 disabled:text-slate-600 text-white rounded-lg text-xs font-medium transition cursor-pointer"
            >
              <Play className="w-3.5 h-3.5" /> {status === "paused" ? "Lanjutkan" : "Mulai Scan"}
            </button>
          )}
          <button
            onClick={resetScan}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg text-xs font-medium transition cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Reset
          </button>
        </div>
      </div>

      {/* Stats display */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 p-4 bg-slate-950 rounded-xl border border-slate-800/80">
        <div>
          <p className="text-[10px] text-slate-500 uppercase tracking-wider font-semibold">Progres Scan</p>
          <p className="text-xl font-bold text-slate-200">{progress}%</p>
          <p className="text-[10px] text-slate-400 mt-0.5">{currentBlockIndex} / {totalBlocks} Blok</p>
        </div>
        <div>
          <p className="text-[10px] text-emerald-500 uppercase tracking-wider font-semibold">Blok Sehat</p>
          <p className="text-xl font-bold text-emerald-400">{stats.good}</p>
          <p className="text-[10px] text-slate-400 mt-0.5">Respons cepat (&lt;50ms)</p>
        </div>
        <div>
          <p className="text-[10px] text-yellow-500 uppercase tracking-wider font-semibold">Blok Lambat</p>
          <p className="text-xl font-bold text-yellow-400">{stats.slow}</p>
          <p className="text-[10px] text-slate-400 mt-0.5">Respons tertunda (&gt;150ms)</p>
        </div>
        <div>
          <p className="text-[10px] text-red-500 uppercase tracking-wider font-semibold">Bad Sector</p>
          <p className="text-xl font-bold text-red-400">{stats.bad}</p>
          <p className="text-[10px] text-slate-400 mt-0.5">Sektor rusak / IO error</p>
        </div>
      </div>

      {/* Graphical Grid */}
      <div className="flex flex-col gap-2">
        <div className="grid grid-cols-10 sm:grid-cols-15 md:grid-cols-20 gap-1 p-4 bg-slate-950 rounded-xl border border-slate-800 max-h-60 overflow-y-auto">
          {blocks.map((block, idx) => {
            let colorClass = "bg-slate-800 border-slate-700/50";
            if (block === "good") colorClass = "bg-emerald-500 border-emerald-400 animate-pulse";
            if (block === "slow") colorClass = "bg-yellow-500 border-yellow-400";
            if (block === "bad") colorClass = "bg-red-500 border-red-400 animate-bounce";

            // highlighted cursor scanning
            const isScanningNow = status === "scanning" && idx === currentBlockIndex;

            return (
              <div
                key={idx}
                className={`aspect-square w-full rounded-[3px] border ${colorClass} ${
                  isScanningNow ? "ring-2 ring-white ring-offset-2 ring-offset-slate-950 scale-110" : ""
                } transition-all duration-200`}
                title={`Blok Sektor ${idx + 1}`}
              />
            );
          })}
        </div>

        {/* Legend */}
        <div className="flex flex-wrap items-center justify-center gap-6 mt-2 text-xs text-slate-400">
          <div className="flex items-center gap-1.5">
            <div className="w-3 h-3 bg-slate-800 border border-slate-700 rounded-[2px]" />
            <span>Belum Diuji</span>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="w-3 h-3 bg-emerald-500 border border-emerald-400 rounded-[2px]" />
            <span>Sektor Sehat</span>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="w-3 h-3 bg-yellow-500 border border-yellow-400 rounded-[2px]" />
            <span>Sektor Lemah (Delay)</span>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="w-3 h-3 bg-red-500 border border-red-400 rounded-[2px]" />
            <span>Bad Sector (Error)</span>
          </div>
        </div>
      </div>

      {/* Dynamic Summary */}
      {status === "completed" && (
        <div className="flex items-start gap-3 p-4 bg-slate-950 border border-slate-800 rounded-xl">
          {stats.bad > 0 ? (
            <>
              <AlertTriangle className="w-5 h-5 text-red-500 shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-semibold text-red-400">Ditemukan ${stats.bad} Bad Sector!</p>
                <p className="text-xs text-slate-400 mt-1">
                  Uji permukaan menemukan sektor rusak fisik atau penulisan I/O error. Segera selamatkan file penting Anda di tab **AI Doctor** dan jalankan Low-Level Zero-Fill di **Repair Center** untuk mencoba me-remap sektor ini.
                </p>
              </div>
            </>
          ) : (
            <>
              <CheckCircle className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-semibold text-emerald-400">Seluruh Sektor Selesai Diuji: OK</p>
                <p className="text-xs text-slate-400 mt-1">
                  Tidak ditemukan bad sector fisik pada perangkat ini. Respons pembacaan sektor stabil dan berada dalam batas aman.
                </p>
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}
