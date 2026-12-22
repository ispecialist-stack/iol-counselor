// Lens data for the IOL counselor.
//
// WHERE THE NUMBERS COME FROM
// - `curve` values are binocular defocus curves (logMAR, lower is sharper) read by eye from
//   the figures in FDA Summaries of Safety and Effectiveness (about +/-0.02 logMAR):
//     PureSee and its monofocal control (TECNIS DCB00): P980040/S176, Figure 9
//     PanOptix (original AcrySof IQ PanOptix TFNT00):   P040020/S087, Figure 9
//   Clareon PanOptix Pro has no FDA-published clinical data of its own, so the trifocal
//   module uses the original PanOptix trial.
// - `facts` are "X out of 100" figures from the same FDA documents. Each lens is compared
//   with the monofocal control arm of ITS OWN trial. Do not compare lenses across trials.
// - Everything marked AUTHORED is an illustrative estimate chosen for this prototype, not a
//   measured value: the range offsets, the dim-light penalties, the contrast veil, the
//   halo shapes and sizes, and the astigmatism smear length.

export const SHOW_BRANDS = true; // false = lens categories only in the patient view

// Defocus steps for the curves below: 0 D = far, -1.5 D = 66 cm, -2.5 D = 40 cm.
export const DEFOCUS = [0, -0.5, -1.0, -1.5, -2.0, -2.5];

export const LENSES = {
  mono: {
    name: 'Standard monofocal',
    brand: '',
    short: 'Monofocal',
    cost: 'No upgrade charge: this is the standard lens', // practice fee schedule, December 2026
    curve: [-0.12, -0.06, 0.06, 0.19, 0.29, 0.39],
    dimPenalty: 0.08,                    // AUTHORED
    veil: 0,                             // AUTHORED contrast loss
    halo: { glow: 0.55, rings: 0, star: 0.35 }, // AUTHORED
    oneLine: 'Sharp distance vision. Most people use glasses for intermediate and near.',
    facts: [
      { n: 65, text: 'wore near glasses most or all of the time' },
      { n: 32, text: 'noticed halos at least rarely' },
    ],
    source: 'FDA summary P980040/S176: monofocal control arm, 6 months',
  },
  toric: {
    name: 'Toric (astigmatism-correcting)',
    brand: '',
    short: 'Toric',
    cost: 'Upgrade: $2,000 per eye, paid to this practice, not covered by insurance', // practice fee schedule, December 2026
    curve: [-0.12, -0.06, 0.06, 0.19, 0.29, 0.39],
    dimPenalty: 0.08,
    veil: 0,
    halo: { glow: 0.55, rings: 0, star: 0.35 },
    oneLine: 'A monofocal that also corrects astigmatism. Distance vision is sharper without glasses; reading glasses are still expected.',
    facts: [
      { n: 72, c: 50, text: 'ended within 0.50 D of the astigmatism target', cLabel: 'without a toric lens' },
      { n: 44, c: 24, text: 'saw 20/20 or better at distance without glasses', cLabel: 'without a toric lens' },
    ],
    source: 'TECNIS Toric study, reproduced in FDA labeling P980040/S176',
  },
  edof: {
    name: 'Extended depth of focus',
    brand: 'e.g. TECNIS PureSee',
    short: 'Extended focus',
    cost: 'Upgrade: $3,800 per eye, paid to this practice, not covered by insurance', // practice fee schedule, December 2026
    curve: [-0.07, -0.02, 0.03, 0.10, 0.17, 0.28],
    dimPenalty: 0.10,
    veil: 0.02,
    halo: { glow: 0.65, rings: 0, star: 0.45 },
    oneLine: 'Distance vision close to a monofocal, with clearer intermediate vision. Small print usually still needs readers.',
    facts: [
      { n: 41, c: 65, text: 'wore near glasses most or all of the time', cLabel: 'with a monofocal' },
      { n: 27, c: 32, text: 'noticed halos at least rarely', cLabel: 'with a monofocal' },
      { n: 45, c: 35, text: 'noticed poor vision in low light at least rarely', cLabel: 'with a monofocal' },
    ],
    source: 'FDA summary P980040/S176 (TECNIS PureSee), 6 months',
  },
  tri: {
    name: 'Trifocal',
    brand: 'e.g. Clareon PanOptix Pro',
    short: 'Trifocal',
    cost: 'Upgrade: $3,800 per eye, paid to this practice, not covered by insurance', // practice fee schedule, December 2026
    curve: [-0.07, 0.03, 0.10, 0.03, 0.00, 0.03],
    dimPenalty: 0.12,
    veil: 0.07,
    halo: { glow: 0.8, rings: 1, star: 0.85 },
    oneLine: 'Distance, intermediate and near vision, usually without glasses. Rings and starbursts around lights at night are common.',
    facts: [
      { n: 81, c: 8, text: 'said they never needed glasses', cLabel: 'with a monofocal' },
      { n: 43, c: 9, text: 'rated starbursts moderate or severe', cLabel: 'with a monofocal' },
      { n: 5, c: 1, text: 'were bothered \u201cvery much\u201d by starbursts', cLabel: 'with a monofocal' },
    ],
    source: 'FDA summary P040020/S087 (original PanOptix; the Pro has no separate FDA trial data), 6 months',
  },
};

export const LENS_ORDER = ['mono', 'toric', 'edof', 'tri'];

// AUTHORED: how far the "better than typical" and "less favourable" views sit from the
// trial average. The FDA summaries give no standard deviations for these curves.
export const RANGES = {
  better:  { label: 'Better than typical', shift: -0.08, halo: 0.55, cyl: 0.0 },
  typical: { label: 'Typical',             shift: 0.0,   halo: 1.0,  cyl: 0.25 },
  less:    { label: 'Less favourable',     shift: 0.12,  halo: 1.7,  cyl: 0.75 },
};
export const RANGE_ORDER = ['better', 'typical', 'less'];

// Example eye for the toric module.
export const EXAMPLE_ASTIGMATISM_D = 1.5;

export function lensLabel(id) {
  const l = LENSES[id];
  return SHOW_BRANDS && l.brand ? `${l.name} (${l.brand})` : l.name;
}

// logMAR for a lens at a viewing distance in metres.
export function curveAt(lensId, distM) {
  const d = Math.max(-2.5, Math.min(0, -1 / distM));
  const c = LENSES[lensId].curve;
  for (let i = 0; i < DEFOCUS.length - 1; i++) {
    if (d <= DEFOCUS[i] && d >= DEFOCUS[i + 1]) {
      const t = (DEFOCUS[i] - d) / (DEFOCUS[i] - DEFOCUS[i + 1]);
      return c[i] + t * (c[i + 1] - c[i]);
    }
  }
  return c[c.length - 1];
}

// AUTHORED mapping from acuity to rendered blur. A letter at the acuity limit is five
// times the minimum angle of resolution tall; a Gaussian blur of about a quarter of that
// height makes it hard to read. Zero blur at roughly 20/17.
export function blurArcmin(logmar) {
  const mar = Math.pow(10, logmar);
  return Math.max(0, 1.3 * (mar - 0.85));
}

export function snellen(logmar) {
  return '20/' + Math.round(20 * Math.pow(10, logmar) / 1) ;
}

// Residual astigmatism (dioptres) shown for the current state.
// Rule of thumb: each degree of rotation loses about 3.3% of the correction.
export function residualCyl(state) {
  if (state.lens !== 'toric') return 0;
  if (!state.toricOn) return EXAMPLE_ASTIGMATISM_D;
  const rot = 2 * EXAMPLE_ASTIGMATISM_D * Math.sin((state.rot * Math.PI) / 180);
  return Math.min(EXAMPLE_ASTIGMATISM_D * 2, rot + RANGES[state.range].cyl);
}
export const SMEAR_ARCMIN_PER_D = 4; // AUTHORED
