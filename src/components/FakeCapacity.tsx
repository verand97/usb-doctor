import React, { useState, useEffect, useRef } from "react";
import { AlertCircle, AlertTriangle, CheckCircle, RefreshCw, Server, HelpCircle } from "lucide-react";
import { Device } from "../types";

interface FakeCapacityProps {
  selectedDevice: Device | null;
  addLog: (text: string) => void;
}

export default function FakeCapacity({ selectedDevice, addLog }: FakeCapacityProps) {
  const [phase, setPhase] = useState<"idle" | "writing" | "verifying" | "completed">("idle");
  const [currentBlock, setCurrentBlock] = useState(0);
  const [writeSpeed, setWriteSpeed] = useState(0);
  const [verifySpeed, setVerifySpeed] = useState(0);
  const [errorCount, setErrorCount] = useState(0);
  const [blocks, setBlocks] = useState<("idle" | "written" | "verified" | "corrupt")[]>([]);
  
  const totalBlocks = 100;
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    resetTest();
  }, [selectedDevice]);

  const resetTest = () => {
    if (timerRef.current) clearInterval(timerRef.current);
    setPhase("idle");
    setCurrentBlock(0);
    setWriteSpeed(0);
    setVerifySpeed(0);
    setErrorCount(0);
    setBlocks(Array(totalBlocks).fill("idle"));
  };

  const startTest = () => {
    if (!selectedDevice) return;
    resetTest();
    setPhase("writing");
    addLog(`[Fake Capacity Test] Memulai uji Write-Verify H2testw untuk: ${selectedDevice.name}`);
    addLog(`[Fake Capacity Test] Tahap 1: Mengisi dummy sector block dengan pola biner data terenkripsi...`);

    let currentIdx = 0;
    
    // Simulate writing
    timerRef.current = setInterval(() => {
      setBlocks((prevBlocks) => {
        if (currentIdx >= totalBlocks) {
          if (timerRef.current) clearInterval(timerRef.current);
          startVerifying();
          return prevBlocks;
        }

        const nextBlocks = [...prevBlocks];
        nextBlocks[currentIdx] = "written";
        setCurrentBlock(currentIdx + 1);
        
        // Realistic write speed
        const baseW = selectedDevice.id === 3 ? 80 : selectedDevice.id === 2 ? 65 : selectedDevice.id === 1 ? 30 : 8;
        setWriteSpeed(parseFloat((baseW + (Math.random() - 0.5) * 4).toFixed(1)));
        
        currentIdx++;
        return nextBlocks;
      });
    }, 40);
  };

  const startVerifying = () => {
    setPhase("verifying");
    addLog(`[Fake Capacity Test] Tahap 2: Membaca kembali biner data dan mencocokkan signature checksum CRC32...`);
    
    let currentIdx = 0;
    let localErrors = 0;

    timerRef.current = setInterval(() => {
      setBlocks((prevBlocks) => {
        if (currentIdx >= totalBlocks) {
          if (timerRef.current) clearInterval(timerRef.current);
          setPhase("completed");
          addLog(`[Fake Capacity Test] Pengujian kapasitas palsu selesai. Hasil dicatat.`);
          return prevBlocks;
        }

        const nextBlocks = [...prevBlocks];
        let isCorrupt = false;

        // Generic device (id: 4) is fake capacity. It has actual capacity of 16GB out of 2000GB (~0.8% of capacity).
        // Let's make it fail after block 5 (which is 5% of test).
        if (selectedDevice?.id === 4 && currentIdx >= 8) {
          isCorrupt = true;
          localErrors++;
          setErrorCount(localErrors);
        }

        nextBlocks[currentIdx] = isCorrupt ? "corrupt" : "verified";
        setCurrentBlock(currentIdx + 1);

        // Realistic verify speeds
        const baseR = selectedDevice?.id === 3 ? 94 : selectedDevice?.id === 2 ? 80 : selectedDevice?.id === 1 ? 110 : 15;
        setVerifySpeed(parseFloat((baseR + (Math.random() - 0.5) * 5).toFixed(1)));

        if (isCorrupt && localErrors === 1) {
          addLog(`[Fake Capacity Test] ERROR: Signature checksum mismatch di sektor offset 0x${(currentIdx * 20).toString(16).toUpperCase()}000! Terdeteksi manipulasi sector wrap-around.`);
        }

        currentIdx++;
        return nextBlocks;
      });
    }, 45);
  };

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  const progress = Math.round((currentBlock / totalBlocks) * 100);

  if (!selectedDevice) {
    return (
      <div className="flex flex-col items-center justify-center p-8 text-slate-400 bg-slate-900/50 rounded-xl border border-slate-800 h-64">
        <Server className="w-12 h-12 text-slate-600 mb-2 animate-pulse" />
        <p className="text-sm">Silakan pilih perangkat terlebih dahulu di Dashboard.</p>
      </div>
    );
  }

  return (
    <div id="fake-capacity-card" className="p-6 bg-slate-900 border border-slate-800 rounded-2xl shadow-xl flex flex-col gap-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-semibold text-slate-200">Uji Kapasitas Palsu (Fake Capacity Shield)</h2>
          <p className="text-xs text-slate-400">
            Menguji kejujuran firmware controller dengan metode fill-read-verify sector (seperti H2testw) untuk mendeteksi penipuan flashdisk/kartu SD.
          </p>
        </div>
        <div>
          <button
            onClick={startTest}
            disabled={phase !== "idle" && phase !== "completed"}
            className="flex items-center gap-1.5 px-4 py-2 bg-pink-600 hover:bg-pink-500 disabled:bg-slate-800 disabled:text-slate-600 text-white rounded-lg text-xs font-semibold transition cursor-pointer"
          >
            <RefreshCw className={`w-4 h-4 ${phase === "writing" || phase === "verifying" ? "animate-spin" : ""}`} /> 
            {phase === "writing" || phase === "verifying" ? "Menguji..." : "Mulai Uji Kapasitas"}
          </button>
        </div>
      </div>

      {/* Progress & Speed indicators */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="p-4 bg-slate-950 rounded-xl border border-slate-800">
          <p className="text-[10px] text-slate-500 uppercase tracking-wider font-semibold">Fase Pengujian</p>
          <p className="text-lg font-bold text-slate-200 mt-1">
            {phase === "idle" && "Standby"}
            {phase === "writing" && `Menulis Data (${progress}%)`}
            {phase === "verifying" && `Memverifikasi Data (${progress}%)`}
            {phase === "completed" && "Selesai"}
          </p>
        </div>
        <div className="p-4 bg-slate-950 rounded-xl border border-slate-800">
          <p className="text-[10px] text-slate-500 uppercase tracking-wider font-semibold">Kecepatan Tulis (Write)</p>
          <p className="text-lg font-bold text-slate-200 mt-1">
            {phase === "writing" ? `${writeSpeed} MB/s` : "---"}
          </p>
        </div>
        <div className="p-4 bg-slate-950 rounded-xl border border-slate-800">
          <p className="text-[10px] text-slate-500 uppercase tracking-wider font-semibold">Kecepatan Verifikasi (Verify)</p>
          <p className="text-lg font-bold text-slate-200 mt-1">
            {phase === "verifying" ? `${verifySpeed} MB/s` : "---"}
          </p>
        </div>
      </div>

      {/* Sector Blocks Visualization */}
      <div className="flex flex-col gap-2">
        <div className="grid grid-cols-10 sm:grid-cols-20 gap-1.5 p-4 bg-slate-950 rounded-xl border border-slate-800">
          {blocks.map((bState, i) => {
            let col = "bg-slate-800 border-slate-700/50";
            if (bState === "written") col = "bg-cyan-600 border-cyan-500 animate-pulse";
            if (bState === "verified") col = "bg-emerald-600 border-emerald-500";
            if (bState === "corrupt") col = "bg-red-500 border-red-400 animate-bounce";
            
            return (
              <div 
                key={i} 
                className={`aspect-square w-full rounded-sm border ${col} transition-all duration-150`}
                title={`Kapasitas Block ${i + 1}%`}
              />
            );
          })}
        </div>

        {/* Legend */}
        <div className="flex flex-wrap items-center justify-center gap-6 mt-1 text-xs text-slate-400">
          <div className="flex items-center gap-1.5">
            <div className="w-3 h-3 bg-slate-800 border border-slate-700 rounded-sm" />
            <span>Kosong / Belum Diisi</span>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="w-3 h-3 bg-cyan-600 border border-cyan-500 rounded-sm" />
            <span>Dummy Terisi (Writing)</span>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="w-3 h-3 bg-emerald-600 border border-emerald-500 rounded-sm" />
            <span>Integritas Valid (Verified)</span>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="w-3 h-3 bg-red-500 border border-red-400 rounded-sm" />
            <span>Sektor Korup / Overwrite Loop (Corrupt)</span>
          </div>
        </div>
      </div>

      {/* Report results */}
      {phase === "completed" && (
        <div className="p-5 rounded-xl border flex flex-col sm:flex-row items-start gap-4 transition-all duration-300 bg-slate-950/80 border-slate-800">
          {errorCount > 0 ? (
            <>
              <div className="p-3 bg-red-950/50 border border-red-800/60 rounded-xl text-red-500">
                <AlertTriangle className="w-7 h-7" />
              </div>
              <div className="flex-1">
                <h3 className="text-md font-bold text-red-400">TERDETEKSI FLASHDISK PALSU (FAKE CAPACITY)!</h3>
                <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                  USB Doctor menemukan pola penimpaan biner (wrap-around data overwriting). Perangkat ini menggunakan mikrokontroler firmware yang dimodifikasi untuk melaporkan ukuran **{selectedDevice.capacity}**, namun chip memori flash fisik (NAND) aslinya hanya berukuran **16 GB**!
                </p>
                <div className="bg-red-950/20 border border-red-900/30 rounded-lg p-3 mt-3 text-[11px] font-mono text-red-300">
                  <p>[HASIL ANALISIS]</p>
                  <p>- Kapasitas yang Dilaporkan: {selectedDevice.capacity}</p>
                  <p>- Kapasitas Fisik Sebenarnya: ~16.0 GB (16,231,148,421 Bytes)</p>
                  <p>- Integritas Data: {totalBlocks - errorCount}% OK, {errorCount}% Corrupt / Lost</p>
                  <p>- Catatan: Menulis file lebih dari 16 GB akan menghapus file yang ditulis sebelumnya secara otomatis di tingkat firmware.</p>
                </div>
              </div>
            </>
          ) : (
            <>
              <div className="p-3 bg-emerald-950/50 border border-emerald-800/60 rounded-xl text-emerald-400">
                <CheckCircle className="w-7 h-7" />
              </div>
              <div className="flex-1">
                <h3 className="text-md font-bold text-emerald-400">INTEGRITAS KAPASITAS VALID (100% ASLI)</h3>
                <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                  Selamat, seluruh block data ditulis dan dibaca kembali dengan sempurna. Tidak ditemukan indikasi manipulasi register boot sector ataupun wrap-around firmware. Kapasitas penyimpanan **{selectedDevice.capacity}** pada perangkat **{selectedDevice.name}** adalah asli dan aman digunakan.
                </p>
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}
