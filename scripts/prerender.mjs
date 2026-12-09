// Pre-renders every page into its own HTML file so crawlers and link previews can read it,
// and so /concepts/<slug> works when opened directly or refreshed:
//   /                  -> dist/index.html
//   /concepts          -> dist/concepts.html
//   /concepts/rag      -> dist/concepts/rag.html
//   (unknown paths)    -> dist/404.html
// vercel.json sets cleanUrls, so Vercel serves concepts/rag.html at /concepts/rag (vite preview does the same).
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import { dirname, resolve } from 'node:path'

const { render, PAGE_PATHS, pageMeta } = await import(pathToFileURL(resolve('dist-server/entry-server.js')).href)
const template = readFileSync(resolve('dist/index.html'), 'utf8')

const escapeAttr = (text) => text.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

function setTag(html, pattern, replacement) {
  if (!pattern.test(html)) throw new Error(`index.html is missing ${pattern}`)
  return html.replace(pattern, replacement)
}

function withMeta(html, meta) {
  if (!meta) return html
  const title = escapeAttr(meta.title)
  const description = escapeAttr(meta.description)
  html = setTag(html, /<title>[^<]*<\/title>/, `<title>${title}</title>`)
  html = setTag(html, /<meta name="description" content="[^"]*" \/>/, `<meta name="description" content="${description}" />`)
  html = setTag(html, /<meta property="og:title" content="[^"]*" \/>/, `<meta property="og:title" content="${title}" />`)
  html = setTag(html, /<meta property="og:description" content="[^"]*" \/>/, `<meta property="og:description" content="${description}" />`)
  return html
}

function writePage(path, file) {
  const html = withMeta(template, pageMeta(path)).replace('<div id="root"></div>', `<div id="root">${render(path)}</div>`)
  const out = resolve('dist', file)
  mkdirSync(dirname(out), { recursive: true })
  writeFileSync(out, html)
}

for (const path of PAGE_PATHS) writePage(path, path === '/' ? 'index.html' : `${path.slice(1)}.html`)
writePage('/concepts/not-found', '404.html')
console.log(`Pre-rendered ${PAGE_PATHS.length} pages and 404.html`)
