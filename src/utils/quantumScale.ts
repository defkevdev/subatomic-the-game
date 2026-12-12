export interface QuantumZone {
  /** Shrink orders from 1 km (10^3 m). 0 = 1 km, 3 = 1 m, 6 = 1 mm, 9 = 1 µm, 12 = 1 nm, 13+ = < 0.1 nm */
  minOrders: number;
  unitTag: string;
  nameEn: string;
  nameTh: string;
  nameZh: string;
  comparisonEn: string;
  comparisonTh: string;
  comparisonZh: string;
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
    nameZh: '千米 (km)',
    comparisonEn: 'City-scale distance',
    comparisonTh: 'ระยะทางระดับเมือง',
    comparisonZh: '城市尺度距离',
    rangeLabel: '≥ 1,000 m',
    accentHex: '#38BDF8',
  },
  {
    minOrders: 0.001,
    unitTag: 'hm',
    nameEn: 'Hectometer (hm)',
    nameTh: 'เฮกโตเมตร (Hectometer)',
    nameZh: '百米 (hm)',
    comparisonEn: 'Length of a football field',
    comparisonTh: 'ความยาวประมาณสนามฟุตบอล',
    comparisonZh: '约足球场长度',
    rangeLabel: '100 – 999 m',
    accentHex: '#38BDF8',
  },
  {
    minOrders: 1.001,
    unitTag: 'dam',
    nameEn: 'Decameter (dam)',
    nameTh: 'เดคาเมตร (Decameter)',
    nameZh: '十米 (dam)',
    comparisonEn: 'Height of a 3-story building',
    comparisonTh: 'ความสูงประมาณตึก 3 ชั้น',
    comparisonZh: '约三层建筑高度',
    rangeLabel: '10 – 99 m',
    accentHex: '#22D3EE',
  },
  {
    minOrders: 2.001,
    unitTag: 'm',
    nameEn: 'Meter (m)',
    nameTh: 'เมตร (Meter)',
    nameZh: '米 (m)',
    comparisonEn: 'Height of a door handle / counter',
    comparisonTh: 'ความสูงประมาณลูกบิดประตู / เคาน์เตอร์',
    comparisonZh: '约门把手 / 吧台高度',
    rangeLabel: '1 – 9.9 m',
    accentHex: '#2DD4BF',
  },
  {
    minOrders: 3.001,
    unitTag: 'dm',
    nameEn: 'Decimeter (dm)',
    nameTh: 'เดซิเมตร (Decimeter)',
    nameZh: '分米 (dm)',
    comparisonEn: 'Width of a human palm',
    comparisonTh: 'ความกว้างประมาณฝ่ามือ',
    comparisonZh: '约手掌宽度',
    rangeLabel: '0.1 – 0.99 m',
    accentHex: '#10B981',
  },
  {
    minOrders: 4.001,
    unitTag: 'cm',
    nameEn: 'Centimeter (cm)',
    nameTh: 'เซนติเมตร (Centimeter)',
    nameZh: '厘米 (cm)',
    comparisonEn: 'Width of a fingernail',
    comparisonTh: 'ความกว้างประมาณเล็บมือ',
    comparisonZh: '约指甲盖宽度',
    rangeLabel: '1 – 9.9 cm',
    accentHex: '#34D399',
  },
  {
    minOrders: 5.001,
    unitTag: 'mm',
    nameEn: 'Millimeter (mm)',
    nameTh: 'มิลลิเมตร (Millimeter)',
    nameZh: '毫米 (mm)',
    comparisonEn: 'Thickness of a credit card or coin',
    comparisonTh: 'ความหนาประมาณบัตรเครดิตหรือเหรียญ',
    comparisonZh: '约信用卡或硬币厚度',
    rangeLabel: '1 – 9.9 mm',
    accentHex: '#818CF8',
  },
  {
    minOrders: 6.001,
    unitTag: 'µm',
    nameEn: 'Micrometer (µm)',
    nameTh: 'ไมโครเมตร (Micrometer)',
    nameZh: '微米 (µm)',
    comparisonEn: 'Microscopic cell & bacteria scale',
    comparisonTh: 'ขนาดระดับเซลล์และจุลทรรศน์',
    comparisonZh: '微观细胞与细菌尺度',
    rangeLabel: '1 – 999 µm',
    accentHex: '#A78BFA',
  },
  {
    minOrders: 9.001,
    unitTag: 'nm',
    nameEn: 'Nanometer (nm)',
    nameTh: 'นาโนเมตร (Nanometer)',
    nameZh: '纳米 (nm)',
    comparisonEn: 'Molecular & atomic scale',
    comparisonTh: 'ขนาดระดับโมเลกุลและอะตอม',
    comparisonZh: '分子与原子尺度',
    rangeLabel: '0.1 – 999 nm',
    accentHex: '#F472B6',
  },
  {
    minOrders: 13.001,
    unitTag: 'pm',
    nameEn: 'Quantum / Sub-nm',
    nameTh: 'ระดับอนุภาคควอนตัม (< 0.1 nm)',
    nameZh: '亚纳米 / 量子级 (< 0.1 nm)',
    comparisonEn: 'Subatomic quantum & nuclear particle scale',
    comparisonTh: 'ขนาดระดับอนุภาคควอนตัมและนิวเคลียส',
    comparisonZh: '亚原子量子与原子核粒子尺度',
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
  /** e.g. "4.5 毫米 (mm)" */
  fullTextZh: string;
  /** e.g. "4.5 mm" */
  shortText: string;
  /** Numeric value string */
  valueText: string;
  /** Unit short symbol */
  unit: string;
  /** Full unit name e.g. "Millimeter" */
  unitFull: string;
  unitFullZh: string;
  comparisonEn: string;
  comparisonTh: string;
  comparisonZh: string;
  /** Immediate intuitive base-unit conversion + proportional real-world comparison */
  intuitiveEn: string;
  intuitiveTh: string;
  intuitiveZh: string;
}

function buildIntuitiveScaleTexts(meters: number, unit: string): {
  intuitiveEn: string;
  intuitiveTh: string;
  intuitiveZh: string;
} {
  if (unit === 'km') {
    const mInt = Math.round(meters);
    const fields = Math.max(1, Math.round(meters / 105));
    return {
      intuitiveTh: `${mInt.toLocaleString()} เมตร · ยาวราว ${fields.toLocaleString()} สนามฟุตบอล`,
      intuitiveEn: `${mInt.toLocaleString()} m · ~${fields.toLocaleString()} football fields`,
      intuitiveZh: `${mInt.toLocaleString()} 米 · 约 ${fields.toLocaleString()} 个足球场长`,
    };
  }

  if (unit === 'hm') {
    const mInt = Math.round(meters);
    const fieldsRaw = meters / 105;
    const fieldsText = fieldsRaw >= 2 ? Math.round(fieldsRaw).toString() : fieldsRaw.toFixed(1);
    return {
      intuitiveTh: `${mInt.toLocaleString()} เมตร · ยาวราว ${fieldsText} สนามฟุตบอล`,
      intuitiveEn: `${mInt.toLocaleString()} m · ~${fieldsText} football fields`,
      intuitiveZh: `${mInt.toLocaleString()} 米 · 约 ${fieldsText} 个足球场长`,
    };
  }

  if (unit === 'dam') {
    const mText = formatNumberClean(meters);
    const stories = Math.max(1, Math.round(meters / 3.2));
    return {
      intuitiveTh: `${mText} เมตร · สูงราวตึก ${stories} ชั้น`,
      intuitiveEn: `${mText} m · ~${stories}-story building`,
      intuitiveZh: `${mText} 米 · 约 ${stories} 层楼高`,
    };
  }

  if (unit === 'm') {
    const cmVal = Math.round(meters * 100);
    if (meters >= 3.5) {
      const cars = Number((meters / 4.5).toFixed(1));
      return {
        intuitiveTh: `${cmVal.toLocaleString()} ซม. · ยาวราว ${cars} เท่าของรถยนต์`,
        intuitiveEn: `${cmVal.toLocaleString()} cm · ~${cars}× car length`,
        intuitiveZh: `${cmVal.toLocaleString()} 厘米 · 约 ${cars} 辆汽车长`,
      };
    }
    if (meters >= 1.5) {
      const persons = Number((meters / 1.7).toFixed(1));
      return {
        intuitiveTh: `${cmVal.toLocaleString()} ซม. · สูงราว ${persons} เท่าของคน`,
        intuitiveEn: `${cmVal.toLocaleString()} cm · ~${persons}× human height`,
        intuitiveZh: `${cmVal.toLocaleString()} 厘米 · 约 ${persons} 倍成人身高`,
      };
    }
    return {
      intuitiveTh: `${cmVal.toLocaleString()} ซม. · สูงราวระดับเอวถึงไหล่`,
      intuitiveEn: `${cmVal.toLocaleString()} cm · Waist-to-shoulder height`,
      intuitiveZh: `${cmVal.toLocaleString()} 厘米 · 约齐腰至齐肩高度`,
    };
  }

  if (unit === 'dm') {
    const cmVal = Math.round(meters * 100);
    if (cmVal >= 45) {
      return {
        intuitiveTh: `${cmVal} เซนติเมตร · ยาวราว 1 ช่วงแขน`,
        intuitiveEn: `${cmVal} cm · ~1 forearm length`,
        intuitiveZh: `${cmVal} 厘米 · 约一小臂长度`,
      };
    }
    if (cmVal >= 25) {
      return {
        intuitiveTh: `${cmVal} เซนติเมตร · ยาวราวไม้บรรทัด 1 ฟุต`,
        intuitiveEn: `${cmVal} cm · ~1 standard 30 cm ruler`,
        intuitiveZh: `${cmVal} 厘米 · 约一把 30 厘米直尺`,
      };
    }
    return {
      intuitiveTh: `${cmVal} เซนติเมตร · กว้างราวฝ่ามือถึงสมาร์ทโฟน`,
      intuitiveEn: `${cmVal} cm · Hand-span to phone size`,
      intuitiveZh: `${cmVal} 厘米 · 约手掌至手机大小`,
    };
  }

  if (unit === 'cm') {
    const mmVal = Math.round(meters * 1000);
    if (meters >= 0.05) {
      return {
        intuitiveTh: `${mmVal} มิลลิเมตร · กว้างราวบัตรเครดิตหรือไข่ไก่`,
        intuitiveEn: `${mmVal} mm · Credit card to egg width`,
        intuitiveZh: `${mmVal} 毫米 · 约银行卡或鸡蛋宽度`,
      };
    }
    if (meters >= 0.02) {
      return {
        intuitiveTh: `${mmVal} มิลลิเมตร · กว้างราวเหรียญ 10 บาท`,
        intuitiveEn: `${mmVal} mm · Coin diameter`,
        intuitiveZh: `${mmVal} 毫米 · 约硬币直径`,
      };
    }
    return {
      intuitiveTh: `${mmVal} มิลลิเมตร · กว้างราวเล็บมือ`,
      intuitiveEn: `${mmVal} mm · Fingernail width`,
      intuitiveZh: `${mmVal} 毫米 · 约指甲盖宽度`,
    };
  }

  if (unit === 'mm') {
    const cmVal = Number((meters * 100).toFixed(2)).toString();
    if (meters >= 0.004) {
      return {
        intuitiveTh: `${cmVal} ซม. · ขนาดราวเมล็ดข้าวหรือมด`,
        intuitiveEn: `${cmVal} cm · Grain of rice or ant`,
        intuitiveZh: `${cmVal} 厘米 · 约米粒或蚂蚁大小`,
      };
    }
    if (meters >= 0.0015) {
      return {
        intuitiveTh: `${cmVal} ซม. · หนาราวเหรียญ 1–2 ใบซ้อน`,
        intuitiveEn: `${cmVal} cm · ~1–2 stacked coins thick`,
        intuitiveZh: `${cmVal} 厘米 · 约 1–2 枚硬币叠厚`,
      };
    }
    return {
      intuitiveTh: `${cmVal} ซม. · ขนาดราวหัวเข็มหมุด`,
      intuitiveEn: `${cmVal} cm · Pinhead size`,
      intuitiveZh: `${cmVal} 厘米 · 约大头针针尖大小`,
    };
  }

  if (unit === 'µm') {
    const mmVal = Number((meters * 1000).toFixed(3)).toString();
    if (meters >= 100e-6) {
      return {
        intuitiveTh: `${mmVal} มม. · หนาราวกระดาษ 1 แผ่น / เม็ดฝุ่น`,
        intuitiveEn: `${mmVal} mm · Paper thickness / fine dust`,
        intuitiveZh: `${mmVal} 毫米 · 约纸张厚度或微尘`,
      };
    }
    if (meters >= 20e-6) {
      return {
        intuitiveTh: `${mmVal} มม. · หนาราวเส้นผมมนุษย์`,
        intuitiveEn: `${mmVal} mm · Human hair thickness`,
        intuitiveZh: `${mmVal} 毫米 · 约人类发丝粗细`,
      };
    }
    if (meters >= 5e-6) {
      return {
        intuitiveTh: `${mmVal} มม. · ขนาดราวเม็ดเลือดแดง`,
        intuitiveEn: `${mmVal} mm · Red blood cell size`,
        intuitiveZh: `${mmVal} 毫米 · 约红细胞大小`,
      };
    }
    return {
      intuitiveTh: `${mmVal} มม. · ขนาดราวแบคทีเรียใต้กล้องจุลทรรศน์`,
      intuitiveEn: `${mmVal} mm · Microscopic bacteria scale`,
      intuitiveZh: `${mmVal} 毫米 · 约显微镜下细菌大小`,
    };
  }

  if (unit === 'nm') {
    const umVal = Number((meters * 1e6).toFixed(4)).toString();
    if (meters >= 50e-9) {
      return {
        intuitiveTh: `${umVal} µm · ขนาดราวอนุภาคไวรัส`,
        intuitiveEn: `${umVal} µm · Virus particle scale`,
        intuitiveZh: `${umVal} 微米 · 约病毒颗粒大小`,
      };
    }
    if (meters >= 2e-9) {
      return {
        intuitiveTh: `${umVal} µm · กว้างราวสายเกลียว DNA`,
        intuitiveEn: `${umVal} µm · DNA double-helix width`,
        intuitiveZh: `${umVal} 微米 · 约 DNA 双螺旋宽度`,
      };
    }
    return {
      intuitiveTh: 'ระดับนาโนตอนปลาย · ขนาดราวอะตอมและโมเลกุลเดี่ยว',
      intuitiveEn: 'Sub-nanometer · Single atom & molecule scale',
      intuitiveZh: '亚纳米临界 · 约单个原子与分子大小',
    };
  }

  if (unit === 'pm') {
    const nmVal = Number((meters * 1e9).toFixed(4)).toString();
    return {
      intuitiveTh: `${nmVal} nm · เล็กกว่าอะตอม ~3–10 เท่า`,
      intuitiveEn: `${nmVal} nm · ~3–10× smaller than an atom`,
      intuitiveZh: `${nmVal} 纳米 · 比原子小约 3–10 倍`,
    };
  }

  if (unit === 'fm') {
    return {
      intuitiveTh: 'เล็กกว่าอะตอม ~100,000 เท่า · ระดับนิวเคลียสและโปรตอน',
      intuitiveEn: '~100,000× smaller than an atom · Proton & nucleus scale',
      intuitiveZh: '比原子小约 10 万倍 · 原子核与质子尺度',
    };
  }

  return {
    intuitiveTh: 'ระดับควอนตัมลึกสุด · ขอบเขตของควาร์กและเลปตอน',
    intuitiveEn: 'Deep quantum limit · Quark & lepton scale',
    intuitiveZh: '极深量子极限 · 夸克与轻子尺度',
  };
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
  let unitFullZh = '千米';
  let comparisonEn = 'City-scale distance';
  let comparisonTh = 'ระยะทางระดับเมือง';
  let comparisonZh = '城市尺度距离';

  if (meters >= 999.5) {
    value = meters / 1000;
    unit = 'km';
    unitFull = 'Kilometer';
    unitFullZh = '千米';
    comparisonEn = 'City-scale distance';
    comparisonTh = 'ระยะทางระดับเมือง';
    comparisonZh = '城市尺度距离';
  } else if (meters >= 99.5) {
    value = meters / 100;
    unit = 'hm';
    unitFull = 'Hectometer';
    unitFullZh = '百米';
    comparisonEn = 'Length of a football field';
    comparisonTh = 'ความยาวประมาณสนามฟุตบอล';
    comparisonZh = '约足球场长度';
  } else if (meters >= 9.95) {
    value = meters / 10;
    unit = 'dam';
    unitFull = 'Decameter';
    unitFullZh = '十米';
    comparisonEn = 'Height of a 3-story building';
    comparisonTh = 'ความสูงประมาณตึก 3 ชั้น';
    comparisonZh = '约三层建筑高度';
  } else if (meters >= 0.995) {
    value = meters;
    unit = 'm';
    unitFull = 'Meter';
    unitFullZh = '米';
    comparisonEn = 'Height of a door handle / counter';
    comparisonTh = 'ความสูงประมาณลูกบิดประตู / เคาน์เตอร์';
    comparisonZh = '约门把手 / 吧台高度';
  } else if (meters >= 0.0995) {
    value = meters * 10;
    unit = 'dm';
    unitFull = 'Decimeter';
    unitFullZh = '分米';
    comparisonEn = 'Width of a human palm';
    comparisonTh = 'ความกว้างประมาณฝ่ามือ';
    comparisonZh = '约手掌宽度';
  } else if (meters >= 0.00995) {
    value = meters * 100;
    unit = 'cm';
    unitFull = 'Centimeter';
    unitFullZh = '厘米';
    comparisonEn = 'Width of a fingernail';
    comparisonTh = 'ความกว้างประมาณเล็บมือ';
    comparisonZh = '约指甲盖宽度';
  } else if (meters >= 0.000995) {
    value = meters * 1000;
    unit = 'mm';
    unitFull = 'Millimeter';
    unitFullZh = '毫米';
    comparisonEn = 'Thickness of a credit card or coin';
    comparisonTh = 'ความหนาประมาณบัตรเครดิตหรือเหรียญ';
    comparisonZh = '约信用卡或硬币厚度';
  } else if (meters >= 0.995e-6) {
    value = meters * 1e6;
    unit = 'µm';
    unitFull = 'Micrometer';
    unitFullZh = '微米';
    comparisonEn = 'Microscopic cell & bacteria scale';
    comparisonTh = 'ขนาดระดับเซลล์และจุลทรรศน์';
    comparisonZh = '微观细胞与细菌尺度';
  } else if (meters >= 0.995e-10) {
    value = meters * 1e9;
    unit = 'nm';
    unitFull = 'Nanometer';
    unitFullZh = '纳米';
    comparisonEn = 'Molecular & atomic scale';
    comparisonTh = 'ขนาดระดับโมเลกุลและอะตอม';
    comparisonZh = '分子与原子尺度';
  } else if (meters >= 0.995e-12) {
    value = meters * 1e12;
    unit = 'pm';
    unitFull = 'Picometer';
    unitFullZh = '皮米';
    comparisonEn = 'Subatomic quantum & nuclear particle scale';
    comparisonTh = 'ขนาดระดับอนุภาคควอนตัมและนิวเคลียส';
    comparisonZh = '亚原子量子与原子核粒子尺度';
  } else if (meters >= 0.995e-15) {
    value = meters * 1e15;
    unit = 'fm';
    unitFull = 'Femtometer';
    unitFullZh = '飞米';
    comparisonEn = 'Proton & quark core scale';
    comparisonTh = 'ขนาดระดับแกนโปรตอนและควาร์ก';
    comparisonZh = '质子与夸克核心尺度';
  } else {
    value = meters * 1e18;
    unit = 'am';
    unitFull = 'Attometer';
    unitFullZh = '阿米';
    comparisonEn = 'Deep subatomic quark & lepton scale';
    comparisonTh = 'ขนาดระดับอนุภาคมูลฐานและควาร์ก';
    comparisonZh = '深层亚原子夸克与轻子尺度';
  }

  const valueText = formatNumberClean(value);
  const intuitive = buildIntuitiveScaleTexts(meters, unit);
  return {
    fullText: `${valueText} ${unitFull} (${unit})`,
    fullTextZh: `${valueText} ${unitFullZh} (${unit})`,
    shortText: `${valueText} ${unit}`,
    valueText,
    unit,
    unitFull,
    unitFullZh,
    comparisonEn,
    comparisonTh,
    comparisonZh,
    ...intuitive,
  };
}

/**
 * Formats a compact ring/tick label for a given shrinkOrders value from 1 km.
 */
export function formatMetricTick(shrinkOrders: number): string {
  return formatQuantumScale(shrinkOrders).shortText;
}

/**
 * Formats per-round shrinkage as human-readable magnification reduction (e.g. "÷100×" / "เล็กลง 100×" / "缩小 100×").
 */
export function formatOrdersDelta(orders: number, lang: 'th' | 'en' | 'zh' = 'en'): string {
  if (orders <= 0.001) {
    if (lang === 'th') return 'ไม่หดตัว (+0)';
    if (lang === 'zh') return '未收缩 (+0)';
    return 'No shrink (+0)';
  }
  const factor = Math.pow(10, orders);
  const rounded =
    factor >= 10 ? Math.round(factor).toLocaleString() : Number(factor.toFixed(1)).toString();
  if (lang === 'th') return `เล็กลง ${rounded}×`;
  if (lang === 'zh') return `缩小 ${rounded}×`;
  return `${rounded}× smaller`;
}
