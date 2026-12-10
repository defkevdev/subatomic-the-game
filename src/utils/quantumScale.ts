export interface QuantumZone {
  /** Shrink orders from 1 km (10^3 m). 0 = 1 km, 3 = 1 m, 6 = 1 mm, 9 = 1 µm, 12 = 1 nm, 13+ = < 0.1 nm */
  minOrders: number;
  unitTag: string;
  nameEn: string;
  nameTh: string;
  comparisonEn: string;
  comparisonTh: string;
  rangeLabel: string;
  accentHex: string;
}

/**
 * 10 Metric Scale Bands starting from 1 Kilometer (10^3 m) down to Sub-Nanometer / Picometer.
 * Formula: 50 points = 1 Order of Magnitude smaller (10^-1 m).
 *   0 orders -> 1 km (10^3 m)
 *   3 orders -> 1 m  (10^0 m)
 *   6 orders -> 1 mm (10^-3 m)
 *   9 orders -> 1 µm (10^-6 m)
 *  12 orders -> 1 nm (10^-9 m)
 *  14 orders -> 10 pm / < 0.1 nm (700 pts max in Classic)
 */
export const METRIC_SCALE_BANDS: QuantumZone[] = [
  {
    minOrders: 0,
    unitTag: 'km',
    nameEn: 'Kilometer (km)',
    nameTh: 'กิโลเมตร (Kilometer)',
    comparisonEn: 'City-scale distance',
    comparisonTh: 'ระยะทางระดับเมือง',
    rangeLabel: '≥ 1,000 m',
    accentHex: '#38BDF8',
  },
  {
    minOrders: 0.001,
    unitTag: 'hm',
    nameEn: 'Hectometer (hm)',
    nameTh: 'เฮกโตเมตร (Hectometer)',
    comparisonEn: 'Length of a football field',
    comparisonTh: 'ความยาวประมาณสนามฟุตบอล',
    rangeLabel: '100 – 999 m',
    accentHex: '#38BDF8',
  },
  {
    minOrders: 1.001,
    unitTag: 'dam',
    nameEn: 'Decameter (dam)',
    nameTh: 'เดคาเมตร (Decameter)',
    comparisonEn: 'Height of a 3-story building',
    comparisonTh: 'ความสูงประมาณตึก 3 ชั้น',
    rangeLabel: '10 – 99 m',
    accentHex: '#22D3EE',
  },
  {
    minOrders: 2.001,
    unitTag: 'm',
    nameEn: 'Meter (m)',
    nameTh: 'เมตร (Meter)',
    comparisonEn: 'Height of a door handle / counter',
    comparisonTh: 'ความสูงประมาณลูกบิดประตู / เคาน์เตอร์',
    rangeLabel: '1 – 9.9 m',
    accentHex: '#2DD4BF',
  },
  {
    minOrders: 3.001,
    unitTag: 'dm',
    nameEn: 'Decimeter (dm)',
    nameTh: 'เดซิเมตร (Decimeter)',
    comparisonEn: 'Width of a human palm',
    comparisonTh: 'ความกว้างประมาณฝ่ามือ',
    rangeLabel: '0.1 – 0.99 m',
    accentHex: '#10B981',
  },
  {
    minOrders: 4.001,
    unitTag: 'cm',
    nameEn: 'Centimeter (cm)',
    nameTh: 'เซนติเมตร (Centimeter)',
    comparisonEn: 'Width of a fingernail',
    comparisonTh: 'ความกว้างประมาณเล็บมือ',
    rangeLabel: '1 – 9.9 cm',
    accentHex: '#34D399',
  },
  {
    minOrders: 5.001,
    unitTag: 'mm',
    nameEn: 'Millimeter (mm)',
    nameTh: 'มิลลิเมตร (Millimeter)',
    comparisonEn: 'Thickness of a credit card or coin',
    comparisonTh: 'ความหนาประมาณบัตรเครดิตหรือเหรียญ',
    rangeLabel: '1 – 9.9 mm',
    accentHex: '#818CF8',
  },
  {
    minOrders: 6.001,
    unitTag: 'µm',
    nameEn: 'Micrometer (µm)',
    nameTh: 'ไมโครเมตร (Micrometer)',
    comparisonEn: 'Microscopic cell & bacteria scale',
    comparisonTh: 'ขนาดระดับเซลล์และจุลทรรศน์',
    rangeLabel: '1 – 999 µm',
    accentHex: '#A78BFA',
  },
  {
    minOrders: 9.001,
    unitTag: 'nm',
    nameEn: 'Nanometer (nm)',
    nameTh: 'นาโนเมตร (Nanometer)',
    comparisonEn: 'Molecular & atomic scale',
    comparisonTh: 'ขนาดระดับโมเลกุลและอะตอม',
    rangeLabel: '0.1 – 999 nm',
    accentHex: '#F472B6',
  },
  {
    minOrders: 13.001,
    unitTag: 'pm',
    nameEn: 'Quantum / Sub-nm',
    nameTh: 'ระดับอนุภาคควอนตัม (< 0.1 nm)',
    comparisonEn: 'Subatomic quantum & nuclear particle scale',
    comparisonTh: 'ขนาดระดับอนุภาคควอนตัมและนิวเคลียส',
    rangeLabel: '< 0.1 nm',
    accentHex: '#FACC15',
  },
];

export const QUANTUM_ZONES = METRIC_SCALE_BANDS;

export function getQuantumZone(shrinkOrders: number): QuantumZone {
  const safe = Math.max(0, shrinkOrders);
  let current = METRIC_SCALE_BANDS[0];
  for (const band of METRIC_SCALE_BANDS) {
    if (safe >= band.minOrders - 1e-6) {
      current = band;
    }
  }
  return current;
}

function formatNumberClean(val: number): string {
  if (val >= 100) return Math.round(val).toString();
  if (val >= 10) return Number(val.toFixed(1)).toString();
  if (val >= 1) return Number(val.toFixed(1)).toString();
  if (val >= 0.1) return Number(val.toFixed(2)).toString();
  return Number(val.toFixed(3)).toString();
}

export interface FormattedMetricScale {
  /** e.g. "4.5 Millimeter (mm)" */
  fullText: string;
  /** e.g. "4.5 mm" */
  shortText: string;
  /** Numeric value string */
  valueText: string;
  /** Unit short symbol */
  unit: string;
  /** Full unit name e.g. "Millimeter" */
  unitFull: string;
  comparisonEn: string;
  comparisonTh: string;
}

/**
 * Converts cumulative shrinkOrders (starting at 0 = 1 km = 10^3 m)
 * into friendly Metric Units with real-world size comparisons.
 */
export function formatQuantumScale(shrinkOrders: number): FormattedMetricScale {
  const safeOrders = Math.max(0, shrinkOrders);
  // meters = 10^(3 - safeOrders)
  const meters = Math.pow(10, 3 - safeOrders);

  let value = 1;
  let unit = 'km';
  let unitFull = 'Kilometer';
  let comparisonEn = 'City-scale distance';
  let comparisonTh = 'ระยะทางระดับเมือง';

  if (meters >= 999.5) {
    value = meters / 1000;
    unit = 'km';
    unitFull = 'Kilometer';
    comparisonEn = 'City-scale distance';
    comparisonTh = 'ระยะทางระดับเมือง';
  } else if (meters >= 99.5) {
    value = meters / 100;
    unit = 'hm';
    unitFull = 'Hectometer';
    comparisonEn = 'Length of a football field';
    comparisonTh = 'ความยาวประมาณสนามฟุตบอล';
  } else if (meters >= 9.95) {
    value = meters / 10;
    unit = 'dam';
    unitFull = 'Decameter';
    comparisonEn = 'Height of a 3-story building';
    comparisonTh = 'ความสูงประมาณตึก 3 ชั้น';
  } else if (meters >= 0.995) {
    value = meters;
    unit = 'm';
    unitFull = 'Meter';
    comparisonEn = 'Height of a door handle / counter';
    comparisonTh = 'ความสูงประมาณลูกบิดประตู / เคาน์เตอร์';
  } else if (meters >= 0.0995) {
    value = meters * 10;
    unit = 'dm';
    unitFull = 'Decimeter';
    comparisonEn = 'Width of a human palm';
    comparisonTh = 'ความกว้างประมาณฝ่ามือ';
  } else if (meters >= 0.00995) {
    value = meters * 100;
    unit = 'cm';
    unitFull = 'Centimeter';
    comparisonEn = 'Width of a fingernail';
    comparisonTh = 'ความกว้างประมาณเล็บมือ';
  } else if (meters >= 0.000995) {
    value = meters * 1000;
    unit = 'mm';
    unitFull = 'Millimeter';
    comparisonEn = 'Thickness of a credit card or coin';
    comparisonTh = 'ความหนาประมาณบัตรเครดิตหรือเหรียญ';
  } else if (meters >= 0.995e-6) {
    value = meters * 1e6;
    unit = 'µm';
    unitFull = 'Micrometer';
    comparisonEn = 'Microscopic cell & bacteria scale';
    comparisonTh = 'ขนาดระดับเซลล์และจุลทรรศน์';
  } else if (meters >= 0.995e-10) {
    value = meters * 1e9;
    unit = 'nm';
    unitFull = 'Nanometer';
    comparisonEn = 'Molecular & atomic scale';
    comparisonTh = 'ขนาดระดับโมเลกุลและอะตอม';
  } else if (meters >= 0.995e-12) {
    value = meters * 1e12;
    unit = 'pm';
    unitFull = 'Picometer';
    comparisonEn = 'Subatomic quantum & nuclear particle scale';
    comparisonTh = 'ขนาดระดับอนุภาคควอนตัมและนิวเคลียส';
  } else if (meters >= 0.995e-15) {
    value = meters * 1e15;
    unit = 'fm';
    unitFull = 'Femtometer';
    comparisonEn = 'Proton & quark core scale';
    comparisonTh = 'ขนาดระดับแกนโปรตอนและควาร์ก';
  } else {
    value = meters * 1e18;
    unit = 'am';
    unitFull = 'Attometer';
    comparisonEn = 'Deep subatomic quark & lepton scale';
    comparisonTh = 'ขนาดระดับอนุภาคมูลฐานและควาร์ก';
  }

  const valueText = formatNumberClean(value);
  return {
    fullText: `${valueText} ${unitFull} (${unit})`,
    shortText: `${valueText} ${unit}`,
    valueText,
    unit,
    unitFull,
    comparisonEn,
    comparisonTh,
  };
}

/**
 * Formats a compact ring/tick label for a given shrinkOrders value from 1 km.
 */
export function formatMetricTick(shrinkOrders: number): string {
  return formatQuantumScale(shrinkOrders).shortText;
}

/**
 * Formats per-round shrinkage as human-readable magnification reduction (e.g. "÷100×" / "เล็กลง 100×").
 */
export function formatOrdersDelta(orders: number, lang: 'th' | 'en' = 'en'): string {
  if (orders <= 0.001) return lang === 'th' ? 'ไม่หดตัว (+0)' : 'No shrink (+0)';
  const factor = Math.pow(10, orders);
  const rounded =
    factor >= 10 ? Math.round(factor).toLocaleString() : Number(factor.toFixed(1)).toString();
  return lang === 'th' ? `เล็กลง ${rounded}×` : `${rounded}× smaller`;
}
