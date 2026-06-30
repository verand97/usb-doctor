import React, { useState, useEffect, useRef } from "react";
import { Gauge, Play, BarChart3, HelpCircle, HardDrive, Cpu } from "lucide-react";
import { Device } from "../types";

interface SpeedBenchmarkProps {
  selectedDevice: Device | null;
  addLog: (text: string) => void;
}

export default function SpeedBenchmark({ selectedDevice, addLog }: SpeedBenchmarkProps) {
  const [testPhase, setTestPhase] = useState<"idle" | "seqRead" | "seqWrite" | "randRead" | "randWrite" | "completed">("idle");
  const [currentSpeed, setCurrentSpeed] = useState(0);
  const [results, setResults] = useState({
    seqRead: 0,
    seqWrite: 0,
    randRead: 0,
    randWrite: 0,
    iopsRead: 0,
    iopsWrite: 0,
  });
  
  const [chartData, setChartData] = useState<number[]>([]);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    resetBenchmark();
  }, [selectedDevice]);

  const resetBenchmark = () => {
    if (intervalRef.current) clearInterval(intervalRef.current);
    setTestPhase("idle");
    setCurrentSpeed(0);
    setResults({
      seqRead: 0,
      seqWrite: 0,
      randRead: 0,
      randWrite: 0,
      iopsRead: 0,
      iopsWrite: 0,
    });
    setChartData([]);
  };

  const startBenchmark = () => {
    if (!selectedDevice) return;
    resetBenchmark();
    addLog(`[Benchmark] Memulai uji performa baca/tulis real-time untuk: ${selectedDevice.name}`);
    runTestPhase("seqRead");
  };

  const runTestPhase = (phase: "seqRead" | "seqWrite" | "randRead" | "randWrite") => {
    setTestPhase(phase);
    let step = 0;
    const maxSteps = 15;
    const tempChartData: number[] = [];

    // Base target speeds based on device
    let baseSpeed = 40; // Default
    if (selectedDevice?.id === 1) { // Kingston USB 3.0
      baseSpeed = phase.startsWith("seq") ? (phase === "seqRead" ? 130 : 45) : (phase === "randRead" ? 8 : 2);
    } else if (selectedDevice?.id === 2) { // Seagate HDD
      baseSpeed = phase.startsWith("seq") ? (phase === "seqRead" ? 85 : 75) : (phase === "randRead" ? 1.2 : 0.8);
    } else if (selectedDevice?.id === 3) { // Samsung EVO MicroSD
      baseSpeed = phase.startsWith("seq") ? (phase === "seqRead" ? 95 : 82) : (phase === "randRead" ? 12 : 5);
    } else if (selectedDevice?.id === 4) { // Generic Fake 2TB
      baseSpeed = phase.startsWith("seq") ? (phase === "seqRead" ? 18 : 8) : (phase === "randRead" ? 1.5 : 0.4);
    }

    intervalRef.current = setInterval(() => {
      step++;
      // Add realistic speed variance (+/- 10%)
      const variance = (Math.random() - 0.5) * 0.15 * baseSpeed;
      const speed = Math.max(0.1, parseFloat((baseSpeed + variance).toFixed(1)));
      setCurrentSpeed(speed);
      
      setChartData((prev) => {
        const next = [...prev, speed];
        if (next.length > 20) next.shift(); // Keep limit
        return next;
      });

      if (step >= maxSteps) {
        if (intervalRef.current) clearInterval(intervalRef.current);
        
        // Save result of the current phase
        setResults((prev) => {
          const updated = { ...prev };
          if (phase === "seqRead") {
            updated.seqRead = speed;
          } else if (phase === "seqWrite") {
            updated.seqWrite = speed;
          } else if (phase === "randRead") {
            updated.randRead = speed;
            updated.iopsRead = Math.round(speed * 256); // Mock IOPS
          } else if (phase === "randWrite") {
            updated.randWrite = speed;
            updated.iopsWrite = Math.round(speed * 256);
          }
          return updated;
        });

        addLog(`[Benchmark] Selesai ${phase}: ${speed} MB/s`);

        // Move to next phase
        setTimeout(() => {
          if (phase === "seqRead") {
            runTestPhase("seqWrite");
          } else if (phase === "seqWrite") {
            runTestPhase("randRead");
          } else if (phase === "randRead") {
            runTestPhase("randWrite");
          } else {
            setTestPhase("completed");
            setCurrentSpeed(0);
            addLog(`[Benchmark] Pengujian seluruh parameter performa selesai.`);
          }
        }, 600);
      }
    }, 120);
  };

  const getMaxSpeedForChart = () => {
    if (chartData.length === 0) return 100;
    return Math.max(...chartData) * 1.2;
  };

  // Render a responsive custom SVG sparkline/curve graph
  const renderSpeedChart = () => {
    if (chartData.length === 0) {
      return (
        <div className="flex items-center justify-center h-48 bg-slate-950/80 border border-slate-800 rounded-xl text-slate-500 text-xs">
          Grafik kecepatan akan muncul di sini saat uji coba berjalan...
        </div>
      );
    }

    const width = 500;
    const height = 180;
    const padding = 25;
    const maxVal = getMaxSpeedForChart();
    
    // Calculate SVG coordinates
    const points = chartData.map((val, idx) => {
      const x = padding + (idx / (chartData.length - 1 || 1)) * (width - padding * 2);
      const y = height - padding - (val / maxVal) * (height - padding * 2);
      return `${x},${y}`;
    }).join(" ");

    // For linear gradient area
    const areaPoints = `${padding},${height - padding} ` + points + ` ${width - padding},${height - padding}`;

    return (
      <div className="bg-slate-950 p-4 border border-slate-800 rounded-xl relative">
        <p className="text-[10px] text-slate-400 absolute top-2 right-4 font-mono">Max Skala: {maxVal.toFixed(0)} MB/s</p>
        <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-44 overflow-visible">
          {/* Grid lines */}
          <line x1={padding} y1={height - padding} x2={width - padding} y2={height - padding} stroke="#334155" strokeWidth="1" />
          <line x1={padding} y1={padding} x2={width - padding} y2={padding} stroke="#334155" strokeDasharray="3,3" />
          <line x1={padding} y1={(height) / 2} x2={width - padding} y2={(height) / 2} stroke="#1e293b" strokeDasharray="3,3" />

          {/* Area under the line */}
          <polygon
            points={areaPoints}
            fill="url(#benchmarkGradient)"
            opacity="0.25"
          />

          {/* Glowing Line */}
          <polyline
            fill="none"
            stroke={testPhase.includes("Read") ? "#22d3ee" : "#ec4899"}
            strokeWidth="2.5"
            points={points}
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Definitions */}
          <defs>
            <linearGradient id="benchmarkGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={testPhase.includes("Read") ? "#22d3ee" : "#ec4899"} />
              <stop offset="100%" stopColor="transparent" />
            </linearGradient>
          </defs>

          {/* Value circles */}
          {chartData.map((val, idx) => {
            const x = padding + (idx / (chartData.length - 1 || 1)) * (width - padding * 2);
            const y = height - padding - (val / maxVal) * (height - padding * 2);
            
            // Only draw circles for first, middle, last to avoid clutter
            if (idx === chartData.length - 1) {
              return (
                <g key={idx}>
                  <circle cx={x} cy={y} r="6" fill={testPhase.includes("Read") ? "#06b6d4" : "#db2777"} className="animate-ping" />
                  <circle cx={x} cy={y} r="4" fill={testPhase.includes("Read") ? "#22d3ee" : "#ec4899"} />
                </g>
              );
            }
            return null;
          })}
        </svg>
      </div>
    );
  };

  const getPhaseNameInIndo = () => {
    switch (testPhase) {
      case "seqRead": return "Sequential Read (Baca Sekuensial)";
      case "seqWrite": return "Sequential Write (Tulis Sekuensial)";
      case "randRead": return "Random 4K Read (Baca Acak 4K)";
      case "randWrite": return "Random 4K Write (Tulis Acak 4K)";
      case "completed": return "Pengujian Selesai!";
      default: return "Menunggu instruksi...";
    }
  };

  if (!selectedDevice) {
    return (
      <div className="flex flex-col items-center justify-center p-8 text-slate-400 bg-slate-900/50 rounded-xl border border-slate-800 h-64">
        <HardDrive className="w-12 h-12 text-slate-600 mb-2 animate-pulse" />
        <p className="text-sm">Silakan pilih perangkat terlebih dahulu di Dashboard.</p>
      </div>
    );
  }

  return (
    <div id="speed-benchmark-card" className="p-6 bg-slate-900 border border-slate-800 rounded-2xl shadow-xl flex flex-col gap-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-semibold text-slate-200">Uji Kecepatan Penyimpanan (Speed Benchmark)</h2>
          <p className="text-xs text-slate-400">Menjalankan tes bandwidth Sequential &amp; IOPS 4K murni, mengevaluasi standar kelas USB.</p>
        </div>
        <div>
          <button
            onClick={startBenchmark}
            disabled={testPhase !== "idle" && testPhase !== "completed"}
            className="flex items-center gap-1.5 px-4 py-2 bg-cyan-600 hover:bg-cyan-500 disabled:bg-slate-800 disabled:text-slate-600 text-white rounded-lg text-xs font-semibold transition cursor-pointer"
          >
            <Play className="w-4 h-4" /> Mulai Uji Kecepatan
          </button>
        </div>
      </div>

      {/* Speed Dial / Indicator */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="bg-slate-950 p-6 border border-slate-800/80 rounded-xl flex flex-col items-center justify-center text-center">
          <p className="text-[11px] text-slate-500 uppercase tracking-widest font-bold">Kecepatan Saat Ini</p>
          
          <div className="relative flex items-center justify-center my-6">
            <Gauge className="w-32 h-32 text-slate-800" strokeWidth={1} />
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-3xl font-extrabold tracking-tight text-slate-200">{currentSpeed}</span>
              <span className="text-[10px] text-slate-400 font-mono mt-0.5">MB/detik</span>
            </div>
            
            {/* Speed Arc glow */}
            <svg className="absolute w-32 h-32 -rotate-90">
              <circle
                cx="64"
                cy="64"
                r="56"
                stroke={testPhase.includes("Read") ? "#06b6d4" : testPhase.includes("Write") ? "#db2777" : "#1e293b"}
                strokeWidth="4"
                fill="transparent"
                strokeDasharray="351"
                strokeDashoffset={351 - (Math.min(currentSpeed, 150) / 150) * 260} // Map speed up to 150 MBs
                strokeLinecap="round"
                opacity={testPhase !== "idle" && testPhase !== "completed" ? 1 : 0.2}
              />
            </svg>
          </div>

          <p className="text-xs font-medium text-cyan-400 bg-cyan-950/50 px-3 py-1 rounded-full border border-cyan-800/40 truncate w-full max-w-[200px]">
            {getPhaseNameInIndo()}
          </p>
        </div>

        {/* Live chart */}
        <div className="lg:col-span-2 flex flex-col justify-between gap-4">
          {renderSpeedChart()}
        </div>
      </div>

      {/* Grid Results */}
      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4">
        <div className="p-4 bg-slate-950 border border-slate-800 rounded-xl">
          <p className="text-[10px] text-cyan-400 font-semibold uppercase tracking-wider">Seq Read (128KB)</p>
          <p className="text-2xl font-black text-slate-100 mt-1">
            {results.seqRead > 0 ? `${results.seqRead} ` : "--- "}
            <span className="text-xs font-normal text-slate-500">MB/s</span>
          </p>
        </div>
        <div className="p-4 bg-slate-950 border border-slate-800 rounded-xl">
          <p className="text-[10px] text-pink-400 font-semibold uppercase tracking-wider">Seq Write (128KB)</p>
          <p className="text-2xl font-black text-slate-100 mt-1">
            {results.seqWrite > 0 ? `${results.seqWrite} ` : "--- "}
            <span className="text-xs font-normal text-slate-500">MB/s</span>
          </p>
        </div>
        <div className="p-4 bg-slate-950 border border-slate-800 rounded-xl">
          <p className="text-[10px] text-indigo-400 font-semibold uppercase tracking-wider">Random 4K Read</p>
          <p className="text-2xl font-black text-slate-100 mt-1">
            {results.randRead > 0 ? `${results.randRead} ` : "--- "}
            <span className="text-xs font-normal text-slate-500">MB/s</span>
          </p>
          {results.iopsRead > 0 && (
            <p className="text-[10px] text-slate-400 mt-0.5">{results.iopsRead} IOPS</p>
          )}
        </div>
        <div className="p-4 bg-slate-950 border border-slate-800 rounded-xl">
          <p className="text-[10px] text-purple-400 font-semibold uppercase tracking-wider">Random 4K Write</p>
          <p className="text-2xl font-black text-slate-100 mt-1">
            {results.randWrite > 0 ? `${results.randWrite} ` : "--- "}
            <span className="text-xs font-normal text-slate-500">MB/s</span>
          </p>
          {results.iopsWrite > 0 && (
            <p className="text-[10px] text-slate-400 mt-0.5">{results.iopsWrite} IOPS</p>
          )}
        </div>
      </div>

      {/* Standard Classification */}
      {testPhase === "completed" && (
        <div className="p-4 bg-slate-950 border border-cyan-950 rounded-xl flex items-start gap-3">
          <Cpu className="w-5 h-5 text-cyan-400 shrink-0 mt-0.5" />
          <div>
            <p className="text-xs font-bold text-slate-300">Klasifikasi Standar Bus Interface</p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-2">
              <div>
                <p className="text-[10px] text-slate-500">USB 2.0 (High Speed Limit)</p>
                <p className="text-xs font-medium text-slate-400">Maksimal: ~35-40 MB/detik</p>
              </div>
              <div>
                <p className="text-[10px] text-slate-500">USB 3.0+ / UHS-I SD Class</p>
                <p className="text-xs font-medium text-slate-400">Maksimal: &gt;100 MB/detik</p>
              </div>
            </div>
            <p className="text-xs text-cyan-400/80 mt-2 font-medium">
              Hasil analisis: Kecepatan baca {results.seqRead} MB/s menempatkan perangkat ini pada klasifikasi{" "}
              <span className="underline font-bold">
                {results.seqRead > 90 ? "USB 3.0 / High-Performance UHS-I" : results.seqRead > 35 ? "USB 2.0 Optimal" : "USB 2.0 Lambat / Degradasi Sel"}
              </span>.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
