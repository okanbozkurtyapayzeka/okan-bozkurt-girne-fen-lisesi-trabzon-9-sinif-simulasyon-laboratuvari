// Pure scientific & mathematical calculation engines (decoupled from UI for unit testing)

export interface LinearParams {
  a: number;
  r: number;
  k: number;
  mode: 'linear' | 'abs' | 'quadratic';
}

export function evaluateTransformedFunction(x: number, params: LinearParams): number {
  const shiftedX = x - params.r;
  if (params.mode === 'linear') {
    return params.a * shiftedX + params.k;
  }
  if (params.mode === 'abs') {
    return params.a * Math.abs(shiftedX) + params.k;
  }
  return params.a * shiftedX * shiftedX + params.k;
}

export function describeFunctionTransformation(params: LinearParams): string[] {
  const reasons: string[] = [];
  if (params.r > 0) {
    reasons.push(`r = +${params.r} olduğu için grafik x ekseni boyunca ${params.r} birim sağa ötelendi.`);
  } else if (params.r < 0) {
    reasons.push(`r = ${params.r} olduğu için grafik x ekseni boyunca ${Math.abs(params.r)} birim sola ötelendi.`);
  } else {
    reasons.push('r = 0 olduğu için yatay öteleme yoktur.');
  }

  if (params.k > 0) {
    reasons.push(`k = +${params.k} olduğundan grafik y ekseni boyunca ${params.k} birim yukarı taşındı.`);
  } else if (params.k < 0) {
    reasons.push(`k = ${params.k} olduğundan grafik y ekseni boyunca ${Math.abs(params.k)} birim aşağı taşındı.`);
  } else {
    reasons.push('k = 0 olduğundan dikey öteleme yoktur.');
  }

  if (params.a < 0) {
    reasons.push(`a = ${params.a} < 0 olduğu için grafik x eksenine göre yansıdı ve dikey ölçek |${params.a}| katına çıktı.`);
  } else if (params.a !== 1) {
    reasons.push(`a = ${params.a} katsayısı eğimi / kolların açıklığını ${params.a} kat ölçekledi.`);
  }
  return reasons;
}

export interface StatsSummary {
  count: number;
  min: number;
  max: number;
  mean: number;
  median: number;
  modes: number[];
  range: number;
  stdDev: number;
}

export function computeStatistics(values: number[]): StatsSummary {
  if (values.length === 0) {
    return { count: 0, min: 0, max: 0, mean: 0, median: 0, modes: [], range: 0, stdDev: 0 };
  }
  const sorted = [...values].sort((a, b) => a - b);
  const count = sorted.length;
  const min = sorted[0];
  const max = sorted[count - 1];
  const sum = sorted.reduce((acc, v) => acc + v, 0);
  const mean = sum / count;
  const mid = Math.floor(count / 2);
  const median = count % 2 === 0 ? (sorted[mid - 1] + sorted[mid]) / 2 : sorted[mid];

  const freq = new Map<number, number>();
  let maxFreq = 0;
  for (const v of sorted) {
    const f = (freq.get(v) ?? 0) + 1;
    freq.set(v, f);
    if (f > maxFreq) maxFreq = f;
  }
  const modes = maxFreq > 1 ? [...freq.entries()].filter(([, f]) => f === maxFreq).map(([v]) => v) : [];

  const variance = sorted.reduce((acc, v) => acc + (v - mean) ** 2, 0) / count;
  return {
    count,
    min,
    max,
    mean: Number(mean.toFixed(2)),
    median: Number(median.toFixed(2)),
    modes,
    range: Number((max - min).toFixed(2)),
    stdDev: Number(Math.sqrt(variance).toFixed(2)),
  };
}

export interface KinematicsPoint {
  t: number;
  x: number;
  v: number;
  a: number;
}

export function computeKinematicsSeries(v0: number, a: number, duration: number, step = 0.5): KinematicsPoint[] {
  const points: KinematicsPoint[] = [];
  const safeDuration = Math.max(0.5, duration);
  for (let t = 0; t <= safeDuration + 1e-9; t += step) {
    const roundedT = Number(t.toFixed(2));
    const v = Number((v0 + a * roundedT).toFixed(2));
    const x = Number((v0 * roundedT + 0.5 * a * roundedT * roundedT).toFixed(2));
    points.push({ t: roundedT, x, v, a });
  }
  return points;
}

export function computeBuoyancyState(
  objectVolumeCm3: number,
  objectDensityGcm3: number,
  liquidDensityGcm3: number,
  gravity = 10,
) {
  const massKg = (objectVolumeCm3 * objectDensityGcm3) / 1000;
  const weightN = Number((massKg * gravity).toFixed(2));
  const submergedRatio = Math.min(1, objectDensityGcm3 / liquidDensityGcm3);
  const submergedVolumeCm3 = Number((objectVolumeCm3 * submergedRatio).toFixed(2));
  const maxBuoyantForceN = Number((((objectVolumeCm3 * liquidDensityGcm3) / 1000) * gravity).toFixed(2));
  const buoyantForceN = Number((((submergedVolumeCm3 * liquidDensityGcm3) / 1000) * gravity).toFixed(2));
  const status: 'Yüzüyor' | 'Askıda Kalıyor' | 'Batıyor' =
    objectDensityGcm3 < liquidDensityGcm3 - 0.01
      ? 'Yüzüyor'
      : objectDensityGcm3 > liquidDensityGcm3 + 0.01
        ? 'Batıyor'
        : 'Askıda Kalıyor';

  return {
    massKg: Number(massKg.toFixed(3)),
    weightN,
    buoyantForceN,
    maxBuoyantForceN,
    submergedRatio: Number(submergedRatio.toFixed(3)),
    submergedVolumeCm3,
    status,
  };
}

export interface AtomDescriptor {
  protons: number;
  neutrons: number;
  electrons: number;
  symbol: string;
  nameTr: string;
  massNumber: number;
  netCharge: number;
  electronConfig: string;
  shells: number[];
  stabilityNote: string;
  ionType: 'Nötr Atom' | 'Katyon (+)' | 'Anyon (-)';
}

const ELEMENT_LIST: Array<{ z: number; symbol: string; nameTr: string; stableN: number[] }> = [
  { z: 1, symbol: 'H', nameTr: 'Hidrojen', stableN: [0, 1] },
  { z: 2, symbol: 'He', nameTr: 'Helyum', stableN: [1, 2] },
  { z: 3, symbol: 'Li', nameTr: 'Lityum', stableN: [3, 4] },
  { z: 4, symbol: 'Be', nameTr: 'Berilyum', stableN: [5] },
  { z: 5, symbol: 'B', nameTr: 'Bor', stableN: [5, 6] },
  { z: 6, symbol: 'C', nameTr: 'Karbon', stableN: [6, 7] },
  { z: 7, symbol: 'N', nameTr: 'Azot', stableN: [7, 8] },
  { z: 8, symbol: 'O', nameTr: 'Oksijen', stableN: [8, 9, 10] },
  { z: 9, symbol: 'F', nameTr: 'Flor', stableN: [10] },
  { z: 10, symbol: 'Ne', nameTr: 'Neon', stableN: [10, 11, 12] },
  { z: 11, symbol: 'Na', nameTr: 'Sodyum', stableN: [12] },
  { z: 12, symbol: 'Mg', nameTr: 'Magnezyum', stableN: [12, 13, 14] },
  { z: 13, symbol: 'Al', nameTr: 'Alüminyum', stableN: [14] },
  { z: 14, symbol: 'Si', nameTr: 'Silisyum', stableN: [14, 15, 16] },
  { z: 15, symbol: 'P', nameTr: 'Fosfor', stableN: [16] },
  { z: 16, symbol: 'S', nameTr: 'Kükürt', stableN: [16, 17, 18, 20] },
  { z: 17, symbol: 'Cl', nameTr: 'Klor', stableN: [18, 20] },
  { z: 18, symbol: 'Ar', nameTr: 'Argon', stableN: [18, 20, 22] },
  { z: 19, symbol: 'K', nameTr: 'Potasyum', stableN: [20, 22] },
  { z: 20, symbol: 'Ca', nameTr: 'Kalsiyum', stableN: [20, 22, 23, 24] },
];

const AUFBAU_SUBSHELLS: Array<{ label: string; cap: number; shell: number }> = [
  { label: '1s', cap: 2, shell: 0 },
  { label: '2s', cap: 2, shell: 1 },
  { label: '2p', cap: 6, shell: 1 },
  { label: '3s', cap: 2, shell: 2 },
  { label: '3p', cap: 6, shell: 2 },
  { label: '4s', cap: 2, shell: 3 },
  { label: '3d', cap: 10, shell: 2 },
  { label: '4p', cap: 6, shell: 3 },
];

const SUPERSCRIPTS: Record<string, string> = {
  '0': '⁰',
  '1': '¹',
  '2': '²',
  '3': '³',
  '4': '⁴',
  '5': '⁵',
  '6': '⁶',
  '7': '⁷',
  '8': '⁸',
  '9': '⁹',
};

function toSuperscript(n: number): string {
  return String(n)
    .split('')
    .map((ch) => SUPERSCRIPTS[ch] ?? ch)
    .join('');
}

export function buildAtomDescriptor(protons: number, neutrons: number, electrons: number): AtomDescriptor {
  const p = Math.max(1, Math.min(20, Math.round(protons)));
  const n = Math.max(0, Math.min(26, Math.round(neutrons)));
  const e = Math.max(0, Math.min(24, Math.round(electrons)));
  const elem = ELEMENT_LIST[p - 1];
  const netCharge = p - e;
  const massNumber = p + n;

  let remaining = e;
  const shells = [0, 0, 0, 0];
  const configParts: string[] = [];
  for (const sub of AUFBAU_SUBSHELLS) {
    if (remaining <= 0) break;
    const fill = Math.min(remaining, sub.cap);
    configParts.push(`${sub.label}${toSuperscript(fill)}`);
    shells[sub.shell] += fill;
    remaining -= fill;
  }

  const isStable = elem.stableN.includes(n);
  const stabilityNote = isStable
    ? `${elem.nameTr}-${massNumber} izotopu kararlı çekirdek yapısına sahiptir.`
    : `${elem.nameTr}-${massNumber} izotopu nötron/proton oranı nedeniyle kararsız (radyoaktif) eğilim gösterir.`;

  const ionType: AtomDescriptor['ionType'] =
    netCharge === 0 ? 'Nötr Atom' : netCharge > 0 ? 'Katyon (+)' : 'Anyon (-)';

  return {
    protons: p,
    neutrons: n,
    electrons: e,
    symbol: elem.symbol,
    nameTr: elem.nameTr,
    massNumber,
    netCharge,
    electronConfig: configParts.length ? configParts.join(' ') : '0 elektron',
    shells: shells.filter((count, idx) => count > 0 || idx === 0),
    stabilityNote,
    ionType,
  };
}

export interface MoleculeValidationResult {
  valid: boolean;
  formula: string;
  nameTr: string;
  bondType: string;
  polarity: string;
  explanation: string;
}

const KNOWN_MOLECULES: Record<string, Omit<MoleculeValidationResult, 'valid'>> = {
  'H:2,O:1': {
    formula: 'H₂O',
    nameTr: 'Su',
    bondType: 'Polar Kovalent Bağ (2 tekli bağ, oksijen üzerinde 2 ortaklanmamış elektron çifti)',
    polarity: 'Polar Molekül (Kırık doğru / VSEPR ~104.5°)',
    explanation: 'Oksijen (6 değerlik e⁻) iki Hidrojen atomuyla (1 değerlik e⁻) elektron ortaklaşması yaparak oktetini, Hidrojenler dubletini tamamlar.',
  },
  'C:1,O:2': {
    formula: 'CO₂',
    nameTr: 'Karbondioksit',
    bondType: 'Polar Kovalent Bağlar (O=C=O çift bağları)',
    polarity: 'Apolar Molekül (Doğrusal simetri nedeniyle dipoller birbirini sıfırlar)',
    explanation: 'Karbon 4 bağ yaparak iki Oksijen atomu ile ikili kovalent bağ kurar. Simetrik doğrusal geometri molekülün apolar olmasını sağlar.',
  },
  'C:1,H:4': {
    formula: 'CH₄',
    nameTr: 'Metan',
    bondType: 'Polar Kovalent Bağlar (4 tekli C–H bağı)',
    polarity: 'Apolar Molekül (Düzgün dörtyüzlü simetri)',
    explanation: 'Karbon 4 değerlik elektronunu 4 Hidrojen ile ortaklaşa kullanarak oktete ulaşır; simetrik yapısı nedeniyle molekül apolardır.',
  },
  'H:3,N:1': {
    formula: 'NH₃',
    nameTr: 'Amonyak',
    bondType: 'Polar Kovalent Bağlar (3 tekli N–H bağı + 1 ortaklanmamış çift)',
    polarity: 'Polar Molekül (Üçgen piramit geometri)',
    explanation: 'Azot 5 değerlik elektronunun 3’ünü Hidrojenlerle paylaşır; kalan 1 ortaklanmamış elektron çifti moleküle polar özellik kazandırır.',
  },
  'Cl:1,Na:1': {
    formula: 'NaCl',
    nameTr: 'Sodyum Klorür (Yemek Tuzu)',
    bondType: 'İyonik Bağ (Na⁺ ve Cl⁻ elektrostatik çekimi)',
    polarity: 'İyonik Kristal Örgü Yapısı',
    explanation: 'Sodyum (1A) 1 elektron vererek Na⁺ katyonuna, Klor (7A) 1 elektron alarak Cl⁻ anyonuna dönüşür ve zıt yükler iyonik bağ oluşturur.',
  },
  'O:2': {
    formula: 'O₂',
    nameTr: 'Oksijen Gazı',
    bondType: 'Apolar Kovalent Bağ (O=O ikili bağ)',
    polarity: 'Apolar Molekül',
    explanation: 'İki özdeş Oksijen atomu ikişer elektronunu ortaklaşa kullanarak ikili apolar kovalent bağ oluşturur.',
  },
  'N:2': {
    formula: 'N₂',
    nameTr: 'Azot Gazı',
    bondType: 'Apolar Kovalent Bağ (N≡N üçlü bağ)',
    polarity: 'Apolar Molekül',
    explanation: 'İki Azot atomu üçer elektronunu paylaşarak çok güçlü üçlü apolar kovalent bağ oluşturur.',
  },
  'Cl:1,H:1': {
    formula: 'HCl',
    nameTr: 'Hidrojen Klorür',
    bondType: 'Polar Kovalent Bağ (H–Cl)',
    polarity: 'Polar Molekül',
    explanation: 'Elektronegatifliği yüksek olan Klor ortaklaşılan elektronları kendine daha çok çeker ve kısmi negatif (δ⁻) yüklenir.',
  },
  'H:2': {
    formula: 'H₂',
    nameTr: 'Hidrojen Gazı',
    bondType: 'Apolar Kovalent Bağ (H–H tekli bağ)',
    polarity: 'Apolar Molekül',
    explanation: 'İki Hidrojen atomu birer elektronlarını paylaşarak dublet kuralına uyar.',
  },
};

export function validateMoleculeComposition(atomCounts: Record<string, number>): MoleculeValidationResult {
  const entries = Object.entries(atomCounts)
    .filter(([, count]) => count > 0)
    .sort(([a], [b]) => a.localeCompare(b));

  if (entries.length === 0) {
    return {
      valid: false,
      formula: '—',
      nameTr: 'Atom seçilmedi',
      bondType: '—',
      polarity: '—',
      explanation: 'Molekül oluşturmak için çalışma alanına atom ekleyin.',
    };
  }

  const key = entries.map(([sym, count]) => `${sym}:${count}`).join(',');
  const known = KNOWN_MOLECULES[key];
  if (known) {
    return { valid: true, ...known };
  }

  const formula = entries.map(([sym, count]) => (count === 1 ? sym : `${sym}${count}`)).join('');
  return {
    valid: false,
    formula,
    nameTr: 'Kararsız / Değerlik Uyumsuz Yapı',
    bondType: 'Oktet / Dublet Kuralı Tamamlanmadı',
    polarity: 'Tanımsız',
    explanation: `${formula} birleşimi 9. sınıf değerlik elektronu ve oktet/dublet kurallarına göre kararlı bir tek molekül/iyonik çift oluşturmuyor. Önerilen kararlı yapılar: H₂O, CO₂, CH₄, NH₃, NaCl, HCl, O₂, N₂.`,
  };
}
