// Rows of a product's specification table: the same list in the static page (scripts/prerender.mjs)
// and on the live page (ProductDetailPage.jsx).

// Datasheet abbreviations, written out for buyers and for search.
const LABELS = {
  'Supply': 'Supply voltage',
  'Temp': 'Temperature range',
  'Vds': 'Drain-source voltage (Vds)',
  'Id': 'Drain current (Id)',
  'Rds(on)': 'On-resistance (RDS(on))',
  'Vgs': 'Gate-source voltage (Vgs)',
  'Vgs(th)': 'Gate threshold voltage (Vgs(th))',
  'Qg': 'Total gate charge (Qg)',
  'Pd': 'Power dissipation (Pd)',
  'Eas': 'Avalanche energy (Eas)',
  'Vce': 'Collector-emitter voltage (Vce)',
  'VCEO': 'Collector-emitter voltage (VCEO)',
  'Vce(sat)': 'Saturation voltage (Vce(sat))',
  'VCE(sat)': 'Saturation voltage (VCE(sat))',
  'Ic': 'Collector current (Ic)',
  'Ic max': 'Collector current (Ic max)',
  'IF max': 'LED forward current (IF max)',
  'hFE': 'Current gain (hFE)',
  'fT': 'Transition frequency (fT)',
  'CTR': 'Current transfer ratio (CTR)',
  'Vdrm / Vrrm': 'Peak off-state voltage (Vdrm / Vrrm)',
  'Vdrm': 'Peak off-state voltage (Vdrm)',
  'Vrrm': 'Peak reverse voltage (Vrrm)',
  'PIV': 'Peak inverse voltage (PIV)',
  'It(RMS)': 'RMS on-state current (It(RMS))',
  'It(AV)': 'Average on-state current (It(AV))',
  'If(AV)': 'Average forward current (If(AV))',
  'Itsm': 'Surge current (Itsm)',
  'Vtm': 'On-state voltage (Vtm)',
  'Von': 'On-state voltage (Von)',
  'Igt': 'Gate trigger current (Igt)',
  'IGT': 'Gate trigger current (IGT)',
  'Vgt': 'Gate trigger voltage (Vgt)',
  'Ih': 'Holding current (Ih)',
  'Rth(j-c)': 'Thermal resistance, junction to case (Rth(j-c))',
  'Trr': 'Reverse recovery time (trr)',
  'GBW': 'Gain-bandwidth product (GBW)',
  'Slew': 'Slew rate',
  'Offset': 'Input offset voltage',
  'Bias': 'Input bias current',
  'Propagation': 'Propagation delay',
};

const plain = (v) => String(v).replace(/[\s,]/g, '').replace(/\u2212/g, '-').toLowerCase();
const isSet = (v) => Boolean(v) && v !== '—';

// Resistors, capacitors, connectors and similar parts are listed under our own name: we supply them,
// and the maker is confirmed with the quote.
export const isOwnListing = (product) => /^Mirai Technologies$/i.test(String(product.brand || '').trim());

// "Various makers": the same number comes from several makers, so there is no one brand to report.
export const isManyMakers = (product) => /^various\b/i.test(String(product.brand || '').trim());

export function specRows(product) {
  const specs = product.specs || {};
  const names = Object.keys(specs);
  const listed = Object.entries(specs).map(([k, v]) => plain(`${k} ${v}`));
  // "200V Vds" says nothing new next to a "Vds: 200V" row, and it is not a supply voltage either.
  const known = (v) => {
    const value = plain(v).match(/[\d.]+(?:[mkµ]?[vaw])?/)?.[0];
    return Boolean(value) && listed.some((row) => row.includes(value));
  };
  const rows = [['Part number', product.partNumber]];
  if (isOwnListing(product)) rows.push(['Supplier', 'Mirai Technologies (the maker is confirmed with your quote)']);
  else if (product.brand) rows.push(['Manufacturer', isManyMakers(product) ? `${product.brand} (confirmed with your quote)` : product.brand]);
  const packageKeys = names.filter((k) => /^package( in stock)?$/i.test(k));
  const pins = isSet(product.pins) && !names.some((k) => /^(pins|pin count)$/i.test(k)) ? [['Pins', String(product.pins)]] : [];
  if (!packageKeys.length) {
    if (isSet(product.package)) rows.push(['Package', product.package]);
    rows.push(...pins);
  }
  if (isSet(product.supplyVoltage) && !names.some((k) => /^supply/i.test(k)) && !known(product.supplyVoltage)) {
    const inputListed = names.some((k) => /^input voltage$/i.test(k));
    rows.push([product.category !== 'voltage-regulator' ? 'Supply voltage' : inputListed ? 'Input voltage range' : 'Input voltage', product.supplyVoltage]);
  }
  if (isSet(product.currentOutput) && !known(product.currentOutput)) rows.push(['Current / output', product.currentOutput]);
  for (const [key, value] of Object.entries(specs)) {
    rows.push([LABELS[key] || key, String(value)]);
    if (key === packageKeys[packageKeys.length - 1]) rows.push(...pins); // the pin count belongs next to the package
  }
  return rows;
}

// The first facts a buyer checks, for the short table next to the quote button.
export const keySpecRows = (product, count = 6) => specRows(product).slice(1, 1 + count);
