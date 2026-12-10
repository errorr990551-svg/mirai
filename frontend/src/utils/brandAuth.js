// Makers Mirai Technologies is an authorized distributor for (the owner's list: Texas Instruments,
// STMicroelectronics, Microchip/Atmel, onsemi/Fairchild). A product brand counts as authorized
// only when every maker named in it is on the list, so "ON Semiconductor / Vishay" or
// "HLF / TI" does not. Shared by the build (build_products.mjs) and the product page.
const AUTHORIZED = /^(texas instruments|ti|national semiconductor|stmicroelectronics|stmicro|st|microchip(?: technology)?|atmel|onsemi|on ?semi(?:conductor)?|fairchild(?: semiconductor)?)$/i;

export function isAuthorizedBrand(brand) {
  const parts = String(brand || '').split(/\s*[/,&]\s*/).map(s => s.trim()).filter(Boolean);
  return parts.length > 0 && parts.every(p => AUTHORIZED.test(p));
}
