import { Device } from "./types";

export const initialDevices: Device[] = [
  {
    id: 1,
    name: "Kingston DataTraveler 3.0",
    type: "Flashdisk",
    capacity: "64 GB",
    capacityBytes: 64 * 1024 * 1024 * 1024,
    fileSystem: "RAW",
    vidPid: "0951:1666",
    serialNumber: "00148577F923C321C9462215",
    firmware: "PM01.12",
    controllerChip: "Phison PS2251-07",
    flashMemoryType: "Toshiba 15nm TLC",
    temperature: 36,
    health: 78,
    status: "RAW",
    badSectors: 0,
    readSpeed: 0,
    writeSpeed: 0,
    perfHistory: { r: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0], w: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0] },
    symptoms: ["File System RAW", "Minta Format Saat Dihubungkan"]
  },
  {
    id: 2,
    name: "Seagate Expansion Portable HDD",
    type: "HDD Eksternal",
    capacity: "1 TB",
    capacityBytes: 1000 * 1024 * 1024 * 1024,
    fileSystem: "NTFS",
    vidPid: "0BC2:231A",
    serialNumber: "NA8K9W2L",
    firmware: "0002",
    controllerChip: "JMicron JMS578",
    flashMemoryType: "Magnetic Platter PMR",
    temperature: 48,
    health: 42,
    status: "Kritis",
    badSectors: 15,
    readSpeed: 12,
    writeSpeed: 2.4,
    perfHistory: { r: [95, 80, 45, 12, 18, 5, 12, 10, 15, 12], w: [60, 45, 20, 2.4, 5, 1, 2.4, 2, 4, 2.4] },
    symptoms: ["Bad Sector Terdeteksi", "CRC Error (Cyclic Redundancy Check)", "Kecepatan Menurun Drastis"]
  },
  {
    id: 3,
    name: "Samsung EVO Plus MicroSD",
    type: "Kartu Memori",
    capacity: "128 GB",
    capacityBytes: 128 * 1024 * 1024 * 1024,
    fileSystem: "exFAT",
    vidPid: "1B96:F170",
    serialNumber: "SS2023110900384",
    firmware: "SM2.4",
    controllerChip: "Samsung Sentinel Controller",
    flashMemoryType: "Samsung 3D V-NAND TLC",
    temperature: 31,
    health: 99,
    status: "Sehat",
    badSectors: 0,
    readSpeed: 95,
    writeSpeed: 82,
    perfHistory: { r: [92, 94, 95, 93, 95, 96, 94, 95, 95, 95], w: [78, 80, 82, 81, 82, 83, 82, 82, 82, 82] },
    symptoms: []
  },
  {
    id: 4,
    name: "Generic Flash Drive (Fake 2TB)",
    type: "Flashdisk",
    capacity: "2 TB (Fake)",
    capacityBytes: 2000 * 1024 * 1024 * 1024,
    fileSystem: "exFAT",
    vidPid: "058F:6387",
    serialNumber: "FE00281A6672323B2211AA",
    firmware: "AL08.52",
    controllerChip: "Alcor Micro AU6989",
    flashMemoryType: "Spectek Cheap NAND Grade C (Actual 16GB)",
    temperature: 42,
    health: 85,
    status: "Peringatan",
    badSectors: 0,
    readSpeed: 18,
    writeSpeed: 8,
    perfHistory: { r: [18, 17, 18, 16, 18, 18, 15, 18, 18, 18], w: [8, 7, 8, 8, 5, 8, 4, 8, 8, 8] },
    symptoms: ["Gagal Menyalin File", "File Corrupt Setelah Diisi > 16GB"]
  }
];

export const smartAttributesData: Record<number, any[]> = {
  1: [
    { id: "01", name: "Read Error Rate", value: 100, worst: 100, threshold: 50, raw: "000000000000", status: "OK" },
    { id: "05", name: "Reallocated Sectors Count", value: 100, worst: 100, threshold: 10, raw: "000000000000", status: "OK" },
    { id: "09", name: "Power-On Hours", value: 92, worst: 92, threshold: 0, raw: "000000000E52", status: "OK" },
    { id: "0C", name: "Power Cycle Count", value: 98, worst: 98, threshold: 0, raw: "00000000010F", status: "OK" },
    { id: "A0", name: "Uncorrectable Sector Count", value: 100, worst: 100, threshold: 0, raw: "000000000000", status: "OK" },
    { id: "C0", name: "Unexpected Power Loss Count", value: 95, worst: 95, threshold: 0, raw: "00000000001B", status: "OK" }
  ],
  2: [
    { id: "01", name: "Raw Read Error Rate", value: 68, worst: 52, threshold: 6, raw: "00000F83C152", status: "Warning" },
    { id: "03", name: "Spin-Up Time", value: 95, worst: 95, threshold: 0, raw: "000000000000", status: "OK" },
    { id: "05", name: "Reallocated Sectors Count", value: 42, worst: 42, threshold: 36, raw: "00000000000F", status: "Critical" }, // 15 bad sectors
    { id: "07", name: "Seek Error Rate", value: 80, worst: 60, threshold: 30, raw: "0000003FE4A1", status: "OK" },
    { id: "09", name: "Power-On Hours Count", value: 74, worst: 74, threshold: 0, raw: "000000002A1E", status: "OK" }, // ~10k hours
    { id: "0A", name: "Spin Retry Count", value: 100, worst: 100, threshold: 97, raw: "000000000000", status: "OK" },
    { id: "0C", name: "Power Cycle Count", value: 85, worst: 85, threshold: 0, raw: "000000000B2A", status: "OK" },
    { id: "BB", name: "Reported Uncorrectable Errors", value: 1, worst: 1, threshold: 0, raw: "00000000000F", status: "Critical" },
    { id: "C2", name: "Airflow Temperature", value: 52, worst: 42, threshold: 45, raw: "000000000030", status: "Warning" } // 48C
  ],
  3: [
    { id: "01", name: "Read Error Rate", value: 100, worst: 100, threshold: 50, raw: "000000000000", status: "OK" },
    { id: "05", name: "Reallocated Blocks Count", value: 100, worst: 100, threshold: 10, raw: "000000000000", status: "OK" },
    { id: "09", name: "Power-On Hours", value: 99, worst: 99, threshold: 0, raw: "0000000001C8", status: "OK" },
    { id: "0C", name: "Power Cycle Count", value: 99, worst: 99, threshold: 0, raw: "0000000002A5", status: "OK" },
    { id: "E7", name: "SSD Life Remaining", value: 99, worst: 99, threshold: 10, raw: "000000000063", status: "OK" }
  ],
  4: [
    { id: "01", name: "Read Error Rate", value: 98, worst: 95, threshold: 50, raw: "00000000000A", status: "OK" },
    { id: "05", name: "Reallocated Sectors Count", value: 100, worst: 100, threshold: 10, raw: "000000000000", status: "OK" },
    { id: "09", name: "Power-On Hours", value: 99, worst: 99, threshold: 0, raw: "00000000005C", status: "OK" },
    { id: "0C", name: "Power Cycle Count", value: 96, worst: 96, threshold: 0, raw: "0000000000A2", status: "OK" },
    { id: "A5", name: "Flash Wear Level Count", value: 85, worst: 85, threshold: 0, raw: "00000000012A", status: "OK" }
  ]
};
