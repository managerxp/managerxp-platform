// Build-time only: renders one route to HTML for scripts/prerender.mjs.
import { prerenderToNodeStream } from 'react-dom/static'
import { StaticRouter } from 'react-router'
import { AppTree } from './App.jsx'
import { takeHead } from './lib/seoHead.js'

const once = async (url) => {
  const { prelude } = await prerenderToNodeStream(
    <StaticRouter location={url}><AppTree /></StaticRouter>,
    // Never split a finished page out into a hidden block; crawlers read it inline.
    { progressiveChunkSize: Number.POSITIVE_INFINITY },
  )
  let html = ''
  for await (const chunk of prelude) html += chunk
  return html
}

// The first pass loads the route's lazy chunk; the second renders it inline,
// so the page's text sits in the HTML itself rather than in a hidden block a
// script swaps in later.
export async function render(url) {
  await once(url)
  takeHead()
  const html = await once(url)
  return { html, head: takeHead() }
}
export { faqs } from './lib/faqs.js'
