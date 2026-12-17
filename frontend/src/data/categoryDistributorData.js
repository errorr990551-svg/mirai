// Data store for the category distributor pages (/mosfet-distributor, /ic-distributor, ...).
// Each page lives in its own module under ./distributor/. The app (CategoryDistributorPage.jsx)
// and the prerender script (scripts/prerender.mjs) both read this object, so titles, meta
// descriptions and body text stay identical in the static HTML and after JavaScript loads.
// Explicit .js extensions keep the imports resolvable by Node as well as Vite.
import mosfet from './distributor/mosfet.js';
import transistor from './distributor/transistor.js';
import microcontroller from './distributor/microcontroller.js';
import voltageRegulator from './distributor/voltage-regulator.js';
import diodeRectifier from './distributor/diode-rectifier.js';
import optocoupler from './distributor/optocoupler.js';
import igbt from './distributor/igbt.js';
import ic from './distributor/ic.js';

export const categoryDistributorData = Object.fromEntries(
  [mosfet, transistor, microcontroller, voltageRegulator, diodeRectifier, optocoupler, igbt, ic]
    .map((page) => [page.slug, page])
);
