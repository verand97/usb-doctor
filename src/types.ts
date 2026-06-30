export interface Device {
  id: number;
  name: string;
  type: "Flashdisk" | "HDD Eksternal" | "SSD" | "Kartu Memori";
  capacity: string;
  capacityBytes: number;
  fileSystem: "FAT32" | "NTFS" | "exFAT" | "RAW" | "Unknown";
  vidPid: string;
  serialNumber: string;
  firmware: string;
  controllerChip: string;
  flashMemoryType: string;
  temperature: number;
  health: number; // percentage (0 - 100)
  status: "Sehat" | "Peringatan" | "Kritis" | "RAW";
  badSectors: number;
  readSpeed: number; // MB/s real-time
  writeSpeed: number; // MB/s real-time
  perfHistory: { r: number[]; w: number[] };
  symptoms: string[];
}

export interface SMARTAttribute {
  id: string;
  name: string;
  value: number;
  worst: number;
  threshold: number;
  raw: string;
  status: "OK" | "Warning" | "Critical";
}

export interface AIDiagnosisResult {
  status: string;
  api: "gemini" | "fallback";
  device: string;
  diagnosisSummary: string;
  severity: "Ringan" | "Sedang" | "Berat";
  failureAnalysis: string;
  recoveryLikelihood: number;
  recoveryStrategy: string;
  repairSteps: string[];
  cliCommands: string[];
  recommendation: string;
}
