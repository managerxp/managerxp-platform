// During the build-time prerender effects never run, so <Seo> records the
// page's metadata here and scripts/prerender.mjs writes it into the HTML.
let head = null;
export const recordHead = (h) => { head = h; };
export const takeHead = () => { const h = head; head = null; return h; };
