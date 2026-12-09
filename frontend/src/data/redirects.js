import { citySlugs } from './citySlugs';
import { icRedirects } from './icFamilies';
import legacyRedirects from './legacyRedirects.json';

// Active city slugs dictionary for ultra-fast lookup
const activeCitySlugs = new Set(citySlugs.map(slug => slug.toLowerCase()));

// Explicit redirects for legacy variations/aliases & PHP legacy URLs.
// The same JSON feeds the server-side 301 rules in public/.htaccess (scripts/build_redirects.mjs).
export const redirectsMap = legacyRedirects;

// Default fallback redirect for unknown city pages
export const defaultCityFallback = "/market-area";

export function getRedirectTarget(pathname) {
  if (!pathname) return null;
  const cleanPath = pathname.toLowerCase().replace(/\/+$/, "");
  if (cleanPath === "") return null;
  
  // 1. If explicit redirect mapping exists (and differs from current path), redirect to mapped target
  if (redirectsMap[cleanPath] && redirectsMap[cleanPath] !== cleanPath) {
    return redirectsMap[cleanPath];
  }

  // 1b. Old single-part pages folded into an IC family page
  if (icRedirects[cleanPath] && icRedirects[cleanPath] !== cleanPath) {
    return icRedirects[cleanPath];
  }

  // 2. Dynamic redirect for /electronic-components-supplier-{city} -> /electronic-component-distributor-in-{city}
  if (cleanPath.startsWith("/electronic-components-supplier-")) {
    const city = cleanPath.replace("/electronic-components-supplier-", "");
    const targetDistributorPath = `/electronic-component-distributor-in-${city}`;
    if (activeCitySlugs.has(targetDistributorPath)) {
      return targetDistributorPath;
    }
  }

  // 3. Dynamic redirect for product category slug drift: /product/integrated-circuits/{part} -> /product/integrated-circuit/{part}
  if (cleanPath.startsWith("/product/integrated-circuits/")) {
    return cleanPath.replace("/product/integrated-circuits/", "/product/integrated-circuit/");
  }

  // 4. If path is an active registered city page, DO NOT REDIRECT!
  if (activeCitySlugs.has(cleanPath)) {
    return null;
  }
  
  // 5. Fallback for un-matched old distributor paths
  if (cleanPath.startsWith("/electronic-component-distributor-in-")) {
    return defaultCityFallback;
  }

  return null;
}

