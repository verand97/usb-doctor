import React, { useState } from "react";
import { Brain, Stethoscope, ShieldAlert, CheckCircle, Download, FileText, Send, Sparkles, Activity, RefreshCw } from "lucide-react";
import { Device, AIDiagnosisResult } from "../types";

interface AIDoctorProps {
  devices: Device[];
  selectedDevice: Device | null;
  addLog: (text: string) => void;
  exportDiagnosticReport: (result: AIDiagnosisResult) => void;
}

export default function AIDoctor({ devices, selectedDevice, addLog, exportDiagnosticReport }: AIDoctorProps) {
  const [activeDevice, setActiveDevice] = useState<Device | null>(selectedDevice);
  const [selectedSymptoms, setSelectedSymptoms] = useState<string[]>([]);
  const [customDesc, setCustomDesc] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [diagnosisResult, setDiagnosisResult] = useState<AIDiagnosisResult | null>(null);

  // Available symptoms to choose
  const symptomOptions = [
    "RAW File System / Minta Format",
    "Perangkat Tidak Terdeteksi",
    "CRC Error (Cyclic Redundancy Check)",
    "Bad Sector Terdeteksi",
    "Gagal Menyalin File (I/O Device Error)",
    "Partisi Hilang atau Terhapus",
    "Write Protected (Tidak Bisa Tulis/Hapus)",
    "Kecepatan Sangat Lambat (Drop ke 0)",
    "Kegagalan Controller Chip"
  ];

  // Set selected symptoms based on current selected device
  React.useEffect(() => {
    setActiveDevice(selectedDevice);
    if (selectedDevice) {
      setSelectedSymptoms(selectedDevice.symptoms || []);
    } else {
      setSelectedSymptoms([]);
    }
    setDiagnosisResult(null);
  }, [selectedDevice]);

  const toggleSymptom = (symptom: string) => {
    setSelectedSymptoms((prev) =>
      prev.includes(symptom)
        ? prev.filter((s) => s !== symptom)
        : [...prev, symptom]
    );
  };

  const handleDiagnose = async () => {
    if (!activeDevice) return;
    setIsLoading(true);
    setDiagnosisResult(null);
    addLog(`[AI Doctor] Menghubungi laboratorium diagnosa AI untuk mengevaluasi ${activeDevice.name}...`);

    try {
      const response = await fetch("/api/diagnose", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          deviceName: activeDevice.name,
          capacity: activeDevice.capacity,
          fileSystem: activeDevice.fileSystem,
          vidPid: activeDevice.vidPid,
          serialNumber: activeDevice.serialNumber,
          symptoms: selectedSymptoms,
          description: customDesc
        }),
      });

      const data = await response.json();
      setDiagnosisResult(data);
      addLog(`[AI Doctor] Diagnosis medis penyimpanan selesai menggunakan engine: ${data.api === "gemini" ? "Gemini Pro API" : "Sistem Pakar Lokal USB-Doctor"}`);
    } catch (err) {
      addLog(`[AI Doctor] ERROR: Gagal menghubungi modul analisis kecerdasan buatan.`);
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const getSeverityBadgeColor = (severity: string) => {
    switch (severity) {
      case "Ringan": return "bg-emerald-950/40 text-emerald-400 border border-emerald-800/50";
      case "Sedang": return "bg-yellow-950/40 text-yellow-400 border border-yellow-800/50";
      case "Berat": return "bg-red-950/40 text-red-400 border border-red-800/50";
      default: return "bg-slate-950/40 text-slate-400 border border-slate-800";
    }
  };

  return (
    <div id="ai-doctor-card" className="p-6 bg-slate-900 border border-slate-800 rounded-2xl shadow-xl flex flex-col gap-6">
      <div className="flex items-center gap-3">
        <div className="p-2.5 bg-gradient-to-br from-cyan-500 to-blue-600 rounded-xl text-white shadow-[0_0_15px_rgba(6,182,212,0.4)]">
          <Stethoscope className="w-5 h-5 animate-pulse" />
        </div>
        <div>
          <h2 className="text-lg font-semibold text-slate-200">AI Diagnosis &amp; Konsultasi Medis Storage</h2>
          <p className="text-xs text-slate-400">Hubungkan gejala penyimpanan dengan kecerdasan buatan Gemini untuk resep tindakan dan analisis instan.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-5 gap-6">
        {/* Setup Parameters Panel */}
        <div className="xl:col-span-2 flex flex-col gap-5 bg-slate-950/40 p-4 border border-slate-800/60 rounded-xl">
          {/* Select Target Device */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-400">Pilih Perangkat Target</label>
            <select
              value={activeDevice?.id || ""}
              onChange={(e) => {
                const found = devices.find((d) => d.id === parseInt(e.target.value));
                if (found) {
                  setActiveDevice(found);
                  setSelectedSymptoms(found.symptoms || []);
                  setDiagnosisResult(null);
                }
              }}
              className="w-full text-xs bg-slate-900 border border-slate-800 rounded-lg p-2.5 text-slate-200 focus:outline-none focus:ring-1 focus:ring-cyan-500 cursor-pointer"
            >
              <option value="" disabled>-- Pilih Perangkat Storage --</option>
              {devices.map((dev) => (
                <option key={dev.id} value={dev.id}>
                  {dev.name} ({dev.capacity} - {dev.fileSystem})
                </option>
              ))}
            </select>
          </div>

          {/* Checklist Symptoms */}
          <div className="space-y-2">
            <label className="text-xs font-semibold text-slate-400 flex items-center justify-between">
              <span>Pilih Gejala Kerusakan</span>
              <span className="text-[10px] text-slate-500">{selectedSymptoms.length} Terpilih</span>
            </label>
            
            <div className="grid grid-cols-1 gap-2 max-h-56 overflow-y-auto pr-1">
              {symptomOptions.map((symptom) => {
                const isChecked = selectedSymptoms.includes(symptom);
                return (
                  <button
                    key={symptom}
                    onClick={() => toggleSymptom(symptom)}
                    disabled={!activeDevice}
                    className={`text-left text-[11px] px-3 py-2 rounded-lg border transition-all duration-200 cursor-pointer ${
                      isChecked
                        ? "bg-cyan-950/50 border-cyan-800 text-cyan-300"
                        : "bg-slate-900 border-slate-800 text-slate-400 hover:border-slate-700"
                    } disabled:opacity-50 disabled:cursor-not-allowed`}
                  >
                    {symptom}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Custom user comments */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-400">Deskripsi Catatan Pengguna (Opsional)</label>
            <textarea
              value={customDesc}
              onChange={(e) => setCustomDesc(e.target.value)}
              disabled={!activeDevice}
              placeholder="Contoh: Perangkat berbunyi klik samar, atau terdeteksi di Device Manager tapi Disk Management kosong..."
              className="w-full text-xs bg-slate-900 border border-slate-800 rounded-lg p-2.5 text-slate-200 h-20 resize-none focus:outline-none focus:ring-1 focus:ring-cyan-500 focus:border-transparent placeholder:text-slate-600 disabled:opacity-50"
            />
          </div>

          {/* Diagnose Button */}
          <button
            onClick={handleDiagnose}
            disabled={isLoading || !activeDevice || selectedSymptoms.length === 0}
            className="w-full flex items-center justify-center gap-2 py-2.5 bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 disabled:from-slate-800 disabled:to-slate-850 disabled:text-slate-600 text-white rounded-lg text-xs font-bold transition shadow-md shadow-cyan-950/30 cursor-pointer"
          >
            {isLoading ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin" /> Mendiagnosis Kerusakan...
              </>
            ) : (
              <>
                <Brain className="w-4 h-4" /> Mulai AI Diagnosis
              </>
            )}
          </button>
        </div>

        {/* Diagnosis Results Display Receipt */}
        <div className="xl:col-span-3 flex flex-col">
          {isLoading ? (
            <div className="flex-1 min-h-[300px] bg-slate-950 border border-slate-800 rounded-xl flex flex-col items-center justify-center text-center p-8">
              <Activity className="w-12 h-12 text-cyan-500 animate-pulse mb-3" />
              <p className="text-sm font-semibold text-slate-300">Menyinkronkan Riwayat Diagnostik Sektor...</p>
              <p className="text-xs text-slate-500 mt-1 max-w-sm">
                Kecerdasan buatan sedang mengumpulkan log firmware, SMART, dan penanda CRC untuk merumuskan analisis kegagalan.
              </p>
            </div>
          ) : diagnosisResult ? (
            <div className="flex-1 bg-slate-950/80 border border-slate-850 rounded-xl p-5 flex flex-col gap-5 max-h-[580px] overflow-y-auto">
              
              {/* Header result */}
              <div className="flex items-center justify-between gap-4 pb-4 border-b border-slate-850">
                <div className="flex items-center gap-2">
                  <span className={`text-[10px] font-mono px-2 py-0.5 rounded-full ${
                    diagnosisResult.api === "gemini" 
                      ? "bg-cyan-950/80 text-cyan-400 border border-cyan-800/40" 
                      : "bg-slate-850 text-slate-400 border border-slate-700"
                  }`}>
                    {diagnosisResult.api === "gemini" ? "⚡ GEMINI AI 3.5 ACTIVE" : "💻 LOCAL RULE SYSTEM"}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => exportDiagnosticReport(diagnosisResult)}
                    className="flex items-center gap-1 text-[10px] bg-slate-900 hover:bg-slate-800 border border-slate-800 hover:border-slate-700 text-slate-300 px-2 py-1 rounded transition cursor-pointer"
                  >
                    <Download className="w-3 h-3" /> Export (.TXT)
                  </button>
                </div>
              </div>

              {/* Diagnosis Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <p className="text-[10px] text-slate-500 uppercase tracking-wider font-semibold">Tingkat Kerusakan</p>
                  <span className={`inline-block mt-1 px-3 py-1 text-xs font-bold rounded-lg ${getSeverityBadgeColor(diagnosisResult.severity)}`}>
                    {diagnosisResult.severity}
                  </span>
                </div>
                <div>
                  <p className="text-[10px] text-slate-500 uppercase tracking-wider font-semibold">Peluang Penyelamatan Data</p>
                  <div className="flex items-center gap-2 mt-1">
                    <div className="flex-1 h-2 bg-slate-800 rounded-full overflow-hidden max-w-[120px]">
                      <div 
                        className={`h-full rounded-full ${
                          diagnosisResult.recoveryLikelihood > 75 
                            ? "bg-emerald-500" 
                            : diagnosisResult.recoveryLikelihood > 40 
                              ? "bg-yellow-500" 
                              : "bg-red-500"
                        }`}
                        style={{ width: `${diagnosisResult.recoveryLikelihood}%` }}
                      />
                    </div>
                    <span className="text-xs font-bold text-slate-300">{diagnosisResult.recoveryLikelihood}%</span>
                  </div>
                </div>
              </div>

              {/* Details card content */}
              <div className="space-y-4">
                <div>
                  <p className="text-[10px] text-slate-500 uppercase tracking-wider font-semibold">Kesimpulan Diagnosis</p>
                  <p className="text-xs font-bold text-cyan-300 mt-1">{diagnosisResult.diagnosisSummary}</p>
                </div>

                <div>
                  <p className="text-[10px] text-slate-500 uppercase tracking-wider font-semibold font-mono">Analisis Patologi Kerusakan</p>
                  <p className="text-xs text-slate-400 leading-relaxed mt-1">{diagnosisResult.failureAnalysis}</p>
                </div>

                <div>
                  <p className="text-[10px] text-slate-500 uppercase tracking-wider font-semibold font-mono">Saran Penyelamatan File</p>
                  <p className="text-xs text-slate-400 leading-relaxed mt-1">{diagnosisResult.recoveryStrategy}</p>
                </div>

                {/* Steps Recipes */}
                <div>
                  <p className="text-[10px] text-slate-500 uppercase tracking-wider font-semibold">Resep Tindakan Perbaikan (Repair Guide)</p>
                  <ul className="list-decimal list-inside space-y-1.5 mt-2 text-xs text-slate-300 leading-relaxed">
                    {diagnosisResult.repairSteps.map((step, idx) => (
                      <li key={idx}>{step}</li>
                    ))}
                  </ul>
                </div>

                {/* Command Lines recipes */}
                {Array.isArray(diagnosisResult.cliCommands) && diagnosisResult.cliCommands.length > 0 && (
                  <div>
                    <p className="text-[10px] text-slate-500 uppercase tracking-wider font-semibold font-mono">Perintah Utilitas Windows Recomended</p>
                    <div className="mt-2 space-y-1">
                      {diagnosisResult.cliCommands.map((cmd, idx) => (
                        <div key={idx} className="bg-slate-900 border border-slate-800 p-2 rounded-lg text-xs font-mono text-cyan-400 shadow-sm">
                          {cmd}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <div className="p-3 bg-cyan-950/10 border border-cyan-950 rounded-lg">
                  <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Rekomendasi Utama:</p>
                  <p className="text-xs text-cyan-400 mt-1 italic font-medium">"{diagnosisResult.recommendation}"</p>
                </div>
              </div>
            </div>
          ) : (
            <div className="flex-1 min-h-[300px] bg-slate-950/40 border border-slate-800/80 border-dashed rounded-xl flex flex-col items-center justify-center text-center p-8 text-slate-500">
              <Brain className="w-10 h-10 text-slate-700 mb-3 animate-pulse" />
              <p className="text-xs font-semibold">Hasil AI Diagnosis Akan Muncul Di Sini</p>
              <p className="text-[10px] text-slate-600 mt-1 max-w-xs">
                Pilih perangkat target, checklist gejala abnormalitas yang dirasakan, lalu klik "Mulai AI Diagnosis" untuk meluncurkan diagnosis.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
