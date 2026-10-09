import { useState } from 'react'
import { highlight } from './highlight.jsx'

export function Section({ id, num, step, title, intro, children }) {
  return (
    <section id={id} className="section">
      <header className="section-head">
        <div className="section-num">{String(num).padStart(2, '0')}</div>
        <div>
          <div className="kicker">{step}</div>
          <h2>{title}</h2>
        </div>
      </header>
      {intro && <p className="lead">{intro}</p>}
      {children}
    </section>
  )
}

export function Callout({ kind = 'tip', title, children }) {
  return (
    <div className={`callout ${kind}`}>
      {title && <strong>{title}</strong>}
      <div>{children}</div>
    </div>
  )
}

export function CodeBlock({ code, lang = 'python', title }) {
  const [copied, setCopied] = useState(false)
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code)
      setCopied(true)
      setTimeout(() => setCopied(false), 1500)
    } catch {
      /* clipboard unavailable */
    }
  }
  return (
    <div className="code">
      <div className="code-head">
        <span>{title ?? lang}</span>
        <button onClick={copy}>{copied ? 'Copied ✓' : 'Copy'}</button>
      </div>
      <pre><code>{highlight(code)}</code></pre>
    </div>
  )
}

export function Demo({ title, children }) {
  return (
    <div className="demo">
      <div className="demo-title">⚡ Live demo · {title}</div>
      {children}
    </div>
  )
}

export function Table({ head, rows }) {
  return (
    <div className="table-wrap">
      <table>
        <thead><tr>{head.map((h, i) => <th key={i}>{h}</th>)}</tr></thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i}>{r.map((c, j) => <td key={j}>{c}</td>)}</tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export function Steps({ items }) {
  return (
    <ol className="steps">
      {items.map((s, i) => (
        <li key={i}><b>{s.title}</b><span>{s.text}</span></li>
      ))}
    </ol>
  )
}

/** Accessible pill tabs. `value`/`onChange` are controlled by the parent. */
export function Tabs({ items, value, onChange, label }) {
  return (
    <div className="tabs" role="tablist" aria-label={label}>
      {items.map(([id, text]) => (
        <button key={id} role="tab" aria-selected={value === id} className={value === id ? 'active' : ''} onClick={() => onChange(id)}>
          {text}
        </button>
      ))}
    </div>
  )
}

/** A two-state switch, e.g. "Plain LLM" vs "Agent". */
export function Switch({ left, right, value, onChange }) {
  return (
    <div className="switch" role="group">
      <button className={value === 'left' ? 'on' : ''} aria-pressed={value === 'left'} onClick={() => onChange('left')}>{left}</button>
      <button className={value === 'right' ? 'on' : ''} aria-pressed={value === 'right'} onClick={() => onChange('right')}>{right}</button>
      <span className={`switch-thumb ${value}`} aria-hidden="true" />
    </div>
  )
}

export function Stat({ value, label }) {
  return (
    <div className="stat"><b>{value}</b><span>{label}</span></div>
  )
}
