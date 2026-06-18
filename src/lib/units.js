const STORAGE_UNIT_SPECS = [
  { value: "B", label: "B", decimalMultiplier: 1, binaryMultiplier: 1, prefixIndex: 0 },
  { value: "KB", label: "KB", decimalMultiplier: 1000 ** 1, binaryMultiplier: 1024 ** 1, prefixIndex: 1 },
  { value: "KiB", label: "KiB", decimalMultiplier: 1000 ** 1, binaryMultiplier: 1024 ** 1, prefixIndex: 1 },
  { value: "MB", label: "MB", decimalMultiplier: 1000 ** 2, binaryMultiplier: 1024 ** 2, prefixIndex: 2 },
  { value: "MiB", label: "MiB", decimalMultiplier: 1000 ** 2, binaryMultiplier: 1024 ** 2, prefixIndex: 2 },
  { value: "GB", label: "GB", decimalMultiplier: 1000 ** 3, binaryMultiplier: 1024 ** 3, prefixIndex: 3 },
  { value: "GiB", label: "GiB", decimalMultiplier: 1000 ** 3, binaryMultiplier: 1024 ** 3, prefixIndex: 3 },
  { value: "TB", label: "TB", decimalMultiplier: 1000 ** 4, binaryMultiplier: 1024 ** 4, prefixIndex: 4 },
  { value: "TiB", label: "TiB", decimalMultiplier: 1000 ** 4, binaryMultiplier: 1024 ** 4, prefixIndex: 4 },
  { value: "PB", label: "PB", decimalMultiplier: 1000 ** 5, binaryMultiplier: 1024 ** 5, prefixIndex: 5 },
  { value: "PiB", label: "PiB", decimalMultiplier: 1000 ** 5, binaryMultiplier: 1024 ** 5, prefixIndex: 5 },
];

const STORAGE_PREFIXES = ["", "K", "M", "G", "T", "P"];
const STORAGE_BINARY_PREFIXES = ["", "Ki", "Mi", "Gi", "Ti", "Pi"];

export const STORAGE_UNIT_OPTIONS = [
  { value: "B", label: "B" },
  { value: "KB", label: "KB" },
  { value: "KiB", label: "KiB" },
  { value: "MB", label: "MB" },
  { value: "MiB", label: "MiB" },
  { value: "GB", label: "GB" },
  { value: "GiB", label: "GiB" },
  { value: "TB", label: "TB" },
  { value: "TiB", label: "TiB" },
  { value: "PB", label: "PB" },
  { value: "PiB", label: "PiB" },
];

export const STORAGE_PRESETS = [
  { label: "256GB", value: 256, unit: "GB" },
  { label: "512GB", value: 512, unit: "GB" },
  { label: "1TB", value: 1, unit: "TB" },
  { label: "2TB", value: 2, unit: "TB" },
  { label: "4TB", value: 4, unit: "TB" },
  { label: "8TB", value: 8, unit: "TB" },
  { label: "12TB", value: 12, unit: "TB" },
  { label: "16TB", value: 16, unit: "TB" },
  { label: "20TB", value: 20, unit: "TB" },
  { label: "22TB", value: 22, unit: "TB" },
];

export const STORAGE_SCENARIOS = [
  { value: "drive", label: "硬盘 / SSD 厂商标称" },
  { value: "os", label: "操作系统显示" },
  { value: "memory", label: "内存容量" },
  { value: "file", label: "文件大小" },
];

export const NETWORK_UNIT_OPTIONS = [
  { value: "Kbps", label: "Kbps" },
  { value: "Mbps", label: "Mbps" },
  { value: "Gbps", label: "Gbps" },
  { value: "KB/s", label: "KB/s" },
  { value: "MB/s", label: "MB/s" },
  { value: "MiB/s", label: "MiB/s" },
  { value: "GB/s", label: "GB/s" },
];

export const NETWORK_SIZE_OPTIONS = [
  { value: "MB", label: "MB" },
  { value: "MiB", label: "MiB" },
  { value: "GB", label: "GB" },
  { value: "GiB", label: "GiB" },
  { value: "TB", label: "TB" },
  { value: "TiB", label: "TiB" },
];

export const NETWORK_SCENARIOS = [
  { value: "wired-lan", label: "有线局域网", efficiency: 95 },
  { value: "wifi", label: "Wi‑Fi", efficiency: 90 },
  { value: "public", label: "公网下载", efficiency: 80 },
  { value: "vps", label: "VPS / 良好公网", efficiency: 80 },
  { value: "vpn", label: "VPN / Tailscale", efficiency: 70 },
  { value: "crossborder", label: "跨境 / 晚高峰", efficiency: 50 },
  { value: "custom", label: "自定义", efficiency: 85 },
];

export const POWER_CURRENCY_OPTIONS = [
  { value: "CNY", label: "CNY / 元" },
  { value: "USD", label: "USD / 美元" },
  { value: "EUR", label: "EUR / 欧元" },
];

export const POWER_PRESETS = [
  { label: "5W", watt: 5 },
  { label: "30W", watt: 30 },
  { label: "100W", watt: 100 },
  { label: "300W", watt: 300 },
];

export function getStorageSpec(unit) {
  return STORAGE_UNIT_SPECS.find((spec) => spec.value === unit) ?? STORAGE_UNIT_SPECS[0];
}

export function storageMultiplier(unit) {
  const spec = getStorageSpec(unit);
  return spec.value.includes("i") ? spec.binaryMultiplier : spec.decimalMultiplier;
}

export function formatNumber(value, digits = 2) {
  const safeValue = Number.isFinite(value) ? value : 0;
  return new Intl.NumberFormat("zh-CN", {
    maximumFractionDigits: digits,
  }).format(safeValue);
}

export function formatInteger(value) {
  return formatNumber(Math.round(value), 0);
}

export function formatBytes(bytes) {
  return new Intl.NumberFormat("zh-CN", {
    maximumFractionDigits: 0,
  }).format(Math.round(bytes));
}

export function formatCompactSize(bytes, digits = 2) {
  if (!Number.isFinite(bytes) || bytes < 0) return `0 B`;
  if (bytes < 1024) return `${formatNumber(bytes, 0)} B`;

  const units = [
    { suffix: "B", multiplier: 1 },
    { suffix: "KiB", multiplier: 1024 ** 1 },
    { suffix: "MiB", multiplier: 1024 ** 2 },
    { suffix: "GiB", multiplier: 1024 ** 3 },
    { suffix: "TiB", multiplier: 1024 ** 4 },
    { suffix: "PiB", multiplier: 1024 ** 5 },
  ];

  let chosen = units[0];
  for (const unit of units) {
    if (bytes >= unit.multiplier) chosen = unit;
  }

  return `${formatNumber(bytes / chosen.multiplier, digits)} ${chosen.suffix}`;
}

export function formatDecimalSize(bytes, digits = 2) {
  if (!Number.isFinite(bytes) || bytes < 0) return `0 B`;
  if (bytes < 1000) return `${formatNumber(bytes, 0)} B`;

  const units = [
    { suffix: "B", multiplier: 1 },
    { suffix: "KB", multiplier: 1000 ** 1 },
    { suffix: "MB", multiplier: 1000 ** 2 },
    { suffix: "GB", multiplier: 1000 ** 3 },
    { suffix: "TB", multiplier: 1000 ** 4 },
    { suffix: "PB", multiplier: 1000 ** 5 },
  ];

  let chosen = units[0];
  for (const unit of units) {
    if (bytes >= unit.multiplier) chosen = unit;
  }

  return `${formatNumber(bytes / chosen.multiplier, digits)} ${chosen.suffix}`;
}

export function formatCurrencyAmount(value, currency) {
  const labelMap = {
    CNY: "元",
    USD: "美元",
    EUR: "欧元",
  };
  return `${formatNumber(value, 2)} ${labelMap[currency] ?? currency}`;
}

export function formatDuration(seconds) {
  const total = Math.max(0, Math.round(seconds));
  const hours = Math.floor(total / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  const secs = total % 60;

  const parts = [];
  if (hours > 0) parts.push(`${hours} 小时`);
  if (hours > 0 || minutes > 0) parts.push(`${minutes} 分钟`);
  if (hours === 0 && minutes === 0) parts.push(`${secs} 秒`);

  return `约 ${parts.join(" ")}`;
}

export function formatPercent(value) {
  return `${formatNumber(value, 2)}%`;
}

export function storageBytesFor(value, unit) {
  return value * storageMultiplier(unit);
}

export function storageBinaryBytesFor(value, unit) {
  const spec = getStorageSpec(unit);
  return value * spec.binaryMultiplier;
}

export function calculateStorage(value, unit) {
  const safeValue = Number.isFinite(value) ? value : 0;
  const spec = getStorageSpec(unit);
  const exactBytes = safeValue * storageMultiplier(unit);
  const binaryDisplay = formatCompactSize(exactBytes, 2);
  const decimalBytes = safeValue * spec.decimalMultiplier;
  const binaryEquivalentBytes = safeValue * spec.binaryMultiplier;
  const differencePercent = decimalBytes === 0
    ? 0
    : Math.abs((binaryEquivalentBytes - decimalBytes) / decimalBytes) * 100;

  return {
    exactBytes,
    directAnswer: `${formatNumber(safeValue, 6)} ${spec.value} = ${formatBytes(exactBytes)} bytes`,
    binaryDisplay,
    decimalBytes,
    binaryEquivalentBytes,
    differencePercent,
    decimalDisplay: `${formatNumber(safeValue, 6)} ${spec.value}`,
    formula: `bytes = 数值 × ${spec.value} 的换算系数`,
    unitExplanation: spec.value.includes("i")
      ? `你选的是二进制单位 ${spec.value}，操作系统和一些工具通常用它来显示容量。`
      : `你选的是十进制单位 ${spec.value}，厂商标称容量通常按这套规则。`,
    realityNote:
      "TB / GB 这类单位按十进制计量，TiB / GiB 这类单位按二进制计量；看起来少掉的容量，通常只是单位规则不同。",
    scenarioLabel: STORAGE_SCENARIOS.find((item) => item.value === "drive")?.label ?? "硬盘 / SSD 厂商标称",
  };
}

function bandwidthMultiplier(unit) {
  const map = {
    Kbps: 1000,
    Mbps: 1000 ** 2,
    Gbps: 1000 ** 3,
    "KB/s": 1000 * 8,
    "MB/s": 1000 ** 2 * 8,
    "MiB/s": 1024 ** 2 * 8,
    "GB/s": 1000 ** 3 * 8,
  };
  return map[unit] ?? map.Mbps;
}

function sizeMultiplier(unit) {
  return storageMultiplier(unit);
}

export function calculateNetwork({
  bandwidthValue,
  bandwidthUnit,
  sizeValue,
  sizeUnit,
  efficiency,
  scenario,
}) {
  const safeBandwidthValue = Number.isFinite(bandwidthValue) ? bandwidthValue : 0;
  const safeSizeValue = Number.isFinite(sizeValue) ? sizeValue : 0;
  const safeEfficiency = Number.isFinite(efficiency) ? efficiency : 100;
  const bps = safeBandwidthValue * bandwidthMultiplier(bandwidthUnit);
  const bytesPerSecond = bps / 8;
  const theoreticalMBps = bytesPerSecond / 1000 ** 2;
  const theoreticalMiBps = bytesPerSecond / 1024 ** 2;
  const sizeBytes = safeSizeValue * sizeMultiplier(sizeUnit);
  const theoreticalSeconds = bps > 0 ? (sizeBytes * 8) / bps : 0;
  const effectiveSeconds = safeEfficiency > 0 ? theoreticalSeconds / (safeEfficiency / 100) : 0;
  const scenarioMeta = NETWORK_SCENARIOS.find((item) => item.value === scenario) ?? NETWORK_SCENARIOS[2];

  return {
    bandwidthBps: bps,
    bytesPerSecond,
    theoreticalMBps,
    theoreticalMiBps,
    sizeBytes,
    theoreticalSeconds,
    effectiveSeconds,
    theoryLine: `${formatNumber(safeBandwidthValue, 6)} ${bandwidthUnit} = ${formatNumber(theoreticalMBps, 2)} MB/s ≈ ${formatNumber(theoreticalMiBps, 2)} MiB/s`,
    theoreticalTimeLine: formatDuration(theoreticalSeconds),
    effectiveTimeLine: formatDuration(effectiveSeconds),
    formula: `time = 文件大小 × 8 ÷ 带宽 ÷ 有效吞吐`,
    realityNote: `${scenarioMeta.label} 通常不是理论 100%：协议开销、磁盘速度、Wi‑Fi、VPN、服务端限速和链路拥塞都会拉低实际速度。`,
    scenarioLabel: scenarioMeta.label,
    efficiency: safeEfficiency,
  };
}

export function calculatePower({ watt, hoursPerDay, daysPerYear, price }) {
  const safeWatt = Number.isFinite(watt) ? watt : 0;
  const safeHours = Number.isFinite(hoursPerDay) ? hoursPerDay : 0;
  const safeDays = Number.isFinite(daysPerYear) ? daysPerYear : 0;
  const safePrice = Number.isFinite(price) ? price : 0;

  const dailyKWh = (safeWatt * safeHours) / 1000;
  const monthlyKWh = dailyKWh * 30;
  const annualKWh = dailyKWh * safeDays;
  const dailyCost = dailyKWh * safePrice;
  const monthlyCost = monthlyKWh * safePrice;
  const annualCost = annualKWh * safePrice;

  return {
    dailyKWh,
    monthlyKWh,
    annualKWh,
    dailyCost,
    monthlyCost,
    annualCost,
    formula: `kWh = W ÷ 1000 × 每天小时数 × 天数`,
    directAnswer: `${formatNumber(safeWatt, 6)}W × ${formatNumber(safeHours, 6)}h × ${formatNumber(safeDays, 6)} 天`,
    realityNote:
      "W 是功率，kWh 是电量。电费按 kWh 计，不是按 W 计；月度这里按 30 天粗算。",
  };
}

export function clampNumber(value, fallback = 0) {
  return Number.isFinite(value) ? value : fallback;
}

export function toPositiveNumber(value, fallback = 0) {
  const number = Number(value);
  return Number.isFinite(number) && number >= 0 ? number : fallback;
}

export function storagePrefixLabel(prefixIndex) {
  return STORAGE_PREFIXES[prefixIndex] ?? "";
}

export function storageBinaryPrefixLabel(prefixIndex) {
  return STORAGE_BINARY_PREFIXES[prefixIndex] ?? "";
}
