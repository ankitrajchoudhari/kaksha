/** Set on <html> once the strip is closed; globals.css hides the strip when it is there. */
const ATTRIBUTE = "data-offer-closed";
const KEY = "kaksha.offer.closed";

/** Runs in <head> before the page paints, so a closed strip never flashes up on the next page load. */
export const STRIP_SCRIPT = `(function(){try{if(sessionStorage.getItem("${KEY}"))document.documentElement.setAttribute("${ATTRIBUTE}","")}catch(e){}})();`;

export function closeStrip() {
  document.documentElement.setAttribute(ATTRIBUTE, "");
  try {
    sessionStorage.setItem(KEY, "1");
  } catch {
    // Storage is blocked: it stays closed until the page is reloaded.
  }
}
