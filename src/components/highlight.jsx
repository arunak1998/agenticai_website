// A tiny Python/JS-ish tokenizer: enough to colour keywords, strings, comments and numbers without a library.
const KEYWORDS = new Set(
  ('def class return if elif else for while in not and or is None True False try except finally raise with as import from ' +
    'yield async await lambda pass break continue global const let var function export default new this').split(' '),
)
const TOKEN = /(#.*$|\/\/.*$)|("""[\s\S]*?"""|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*')|(\b\d[\d_.,]*\b)|(@\w+)|([A-Za-z_]\w*)(?=\()|([A-Za-z_]\w*)/gm

export function highlight(code) {
  const out = []
  let last = 0
  let key = 0
  for (const m of code.matchAll(TOKEN)) {
    if (m.index > last) out.push(code.slice(last, m.index))
    const [text, comment, string, number, decorator, call, word] = m
    let cls = null
    if (comment) cls = 'tk-c'
    else if (string) cls = 'tk-s'
    else if (number) cls = 'tk-n'
    else if (decorator) cls = 'tk-d'
    else if (call) cls = KEYWORDS.has(text) ? 'tk-k' : 'tk-f'
    else if (word && KEYWORDS.has(word)) cls = 'tk-k'
    out.push(cls ? <span key={key++} className={cls}>{text}</span> : text)
    last = m.index + text.length
  }
  if (last < code.length) out.push(code.slice(last))
  return out
}
