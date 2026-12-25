// Indicative Indian state statutory Stamp Duty & Registration calculator helper

const STATE_RATES = {
  Maharashtra: { male: 6.0, female: 5.0, joint: 5.5, regPercent: 1.0, regCap: 30000, note: '1% women concession; registration capped at INR 30,000 above INR 30 Lakh.' },
  Karnataka: { male: 5.0, female: 5.0, joint: 5.0, regPercent: 1.0, regCap: null, note: '5% stamp duty (above INR 45L) plus 1% registration fee across ownership categories.' },
  Telangana: { male: 5.5, female: 5.5, joint: 5.5, regPercent: 0.5, regCap: null, note: 'Includes 4% stamp duty + 1.5% transfer duty + 0.5% registration charge (7.5% total with 1.5% surcharge variants).' },
  'Andhra Pradesh': { male: 5.0, female: 5.0, joint: 5.0, regPercent: 1.0, regCap: null, note: '5% stamp duty + 1% registration fee + municipal transfer duties.' },
  Delhi: { male: 6.0, female: 4.0, joint: 5.0, regPercent: 1.0, regCap: null, note: '2% concession for women buyers; joint Male+Female assessed at 5%.' },
  'Tamil Nadu': { male: 7.0, female: 7.0, joint: 7.0, regPercent: 2.0, regCap: null, note: '7% stamp duty plus 2% registration charge under TN Registration norms.' },
  Gujarat: { male: 4.9, female: 4.9, joint: 4.9, regPercent: 1.0, regCap: null, note: '4.9% stamp duty + 1% registration (registration fee waived for sole women buyers in several brackets).' },
  Haryana: { male: 7.0, female: 5.0, joint: 6.0, regPercent: 0.5, regCap: 50000, note: 'Urban Haryana 7% male / 5% female stamp duty + slab-capped registration.' },
  'Uttar Pradesh': { male: 7.0, female: 6.0, joint: 6.5, regPercent: 1.0, regCap: null, note: '1% women buyer rebate (up to INR 10L cap in notified brackets) + 1% registration.' },
  'West Bengal': { male: 6.0, female: 6.0, joint: 6.0, regPercent: 1.0, regCap: null, note: 'Urban municipal area 6% stamp duty above INR 1 Cr + 1% registration.' },
  Goa: { male: 4.5, female: 4.5, joint: 4.5, regPercent: 2.5, regCap: null, note: 'Slab-based 3.5%-5% stamp duty + 2%-3% registration fee.' },
  Chandigarh: { male: 6.0, female: 4.0, joint: 5.0, regPercent: 1.0, regCap: null, note: '2% stamp duty rebate for female buyers + 1% registration.' },
  Rajasthan: { male: 6.0, female: 5.0, joint: 5.5, regPercent: 1.0, regCap: null, note: 'Women buyer concession + 1% registration charge.' }
};

export const SUPPORTED_STATES = Object.keys(STATE_RATES);

export function formatINR(amount) {
  const num = Number(amount) || 0;
  if (num >= 10000000) return `INR ${(num / 10000000).toFixed(2)} Cr`;
  if (num >= 100000) return `INR ${(num / 100000).toFixed(2)} L`;
  return `INR ${Math.round(num).toLocaleString('en-IN')}`;
}

export function calculateClosingCosts({
  propertyPrice = 0,
  state = 'Maharashtra',
  buyerType = 'male',
  constructionStage = 'ready',
  propertyType = 'Apartment',
  legalAndMiscFee = 35000
}) {
  const price = Math.max(0, Number(propertyPrice) || 0);
  const config = STATE_RATES[state] || {
    male: 6.0,
    female: 5.0,
    joint: 5.5,
    regPercent: 1.0,
    regCap: null,
    note: 'Standard indicative state stamp duty (6%) & registration (1%) benchmark.'
  };

  const stampDutyRate = config[buyerType] ?? config.male;
  const stampDutyAmount = Math.round((price * stampDutyRate) / 100);

  let registrationAmount = Math.round((price * config.regPercent) / 100);
  if (config.regCap && price > 3000000) {
    registrationAmount = Math.min(registrationAmount, config.regCap);
  }

  const isPlot = (propertyType || '').toLowerCase().includes('plot');
  let gstRate = 0;
  if (!isPlot && constructionStage === 'under_construction') {
    gstRate = price <= 4500000 ? 1.0 : 5.0;
  } else if (!isPlot && constructionStage === 'affordable_uc') {
    gstRate = 1.0;
  }
  const gstAmount = Math.round((price * gstRate) / 100);

  const miscAmount = Math.max(0, Number(legalAndMiscFee) || 0);
  const totalStatutoryAndClosing = stampDutyAmount + registrationAmount + gstAmount + miscAmount;
  const allInclusiveCost = price + totalStatutoryAndClosing;
  const overheadPercent = price > 0 ? Number(((totalStatutoryAndClosing / price) * 100).toFixed(2)) : 0;

  return {
    state: STATE_RATES[state] ? state : `${state || 'Standard'} (Benchmark)`,
    buyerType,
    constructionStage,
    basePrice: price,
    stampDutyRate,
    stampDutyAmount,
    regRate: config.regPercent,
    regCapped: Boolean(config.regCap && price > 3000000),
    registrationAmount,
    gstRate,
    gstAmount,
    legalAndMiscFee: miscAmount,
    totalStatutoryAndClosing,
    allInclusiveCost,
    overheadPercent,
    stateNote: config.note
  };
}
