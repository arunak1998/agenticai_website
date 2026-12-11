import { useEffect, useState } from 'react'
import { CodeBlock } from '../components/ui.jsx'
import { CHEVY_CHAT, HOW_TO, INSTAGRAM, LAYERS, REAL_PROJECT, TOTAL_ITEMS, WHY, itemId } from '../data/security.js'

const STORAGE_KEY = 'ai-security-checklist-v1'

// Instagram's in-app browser can block storage, so every access is wrapped: the page works without it.
function loadTicks() {
  try {
    return new Set(JSON.parse(window.localStorage.getItem(STORAGE_KEY) || '[]'))
  } catch {
    return new Set()
  }
}

function saveTicks(ticks) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify([...ticks]))
  } catch {
    /* storage unavailable: ticks last for this visit only */
  }
}

function checklistAsText(ticks) {
  const lines = ['AI Production Security Checklist', 'Check these before your AI goes live.', '']
  LAYERS.forEach((layer, n) => {
    lines.push(`${n + 1}. ${layer.name}`)
    layer.checklist.forEach((item, i) => lines.push(`[${ticks.has(itemId(layer.id, i)) ? 'x' : ' '}] ${item}`))
    lines.push('')
  })
  lines.push(`Ship-ready score: ${ticks.size} / ${TOTAL_ITEMS}`, `By Arunkumar Ravichandran (${INSTAGRAM.handle})`)
  return lines.join('\n')
}

async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    // Fallback for in-app browsers without the Clipboard API.
    const area = document.createElement('textarea')
    area.value = text
    area.setAttribute('readonly', '')
    area.style.cssText = 'position:fixed;top:0;left:0;opacity:0'
    document.body.appendChild(area)
    area.select()
    const ok = document.execCommand('copy')
    area.remove()
    return ok
  }
}

function CopyButton({ ticks, className = '' }) {
  const [status, setStatus] = useState('idle')
  const onClick = async () => {
    setStatus((await copyText(checklistAsText(ticks))) ? 'copied' : 'failed')
    setTimeout(() => setStatus('idle'), 2000)
  }
  const label = { idle: 'Copy checklist', copied: 'Copied ✓', failed: 'Copy blocked' }[status]
  return <button type="button" className={`sec-btn ${className}`} onClick={onClick}>{label}</button>
}

function ScoreBar({ ticks }) {
  const done = ticks.size
  const pct = Math.round((done / TOTAL_ITEMS) * 100)
  return (
    <div className="sec-score" role="status" aria-live="polite">
      <div className="sec-score-text">
        <span>Ship-ready score</span>
        <b>{done} / {TOTAL_ITEMS}</b>
      </div>
      <div className="sec-score-track"><i style={{ width: `${pct}%` }} className={done === TOTAL_ITEMS ? 'full' : ''} /></div>
    </div>
  )
}

function Layer({ layer, number, ticks, onToggle }) {
  return (
    <section id={`layer-${layer.id}`} className="sec-layer">
      <header className="sec-layer-head">
        <span className="sec-layer-num">{String(number).padStart(2, '0')}</span>
        <div>
          <div className="kicker">{layer.tagline}</div>
          <h2>{layer.name}</h2>
        </div>
      </header>

      <p className="sec-what">{layer.what}</p>
      <p className="sec-why-line"><b>Why it matters:</b> {layer.why}</p>
      <p className="sec-chevy"><span>In the Chevy story</span>{layer.chevy}</p>

      <h3>Checklist</h3>
      <ul className="sec-list">
        {layer.checklist.map((item, i) => {
          const id = itemId(layer.id, i)
          const on = ticks.has(id)
          return (
            <li key={id}>
              <label className={`sec-item ${on ? 'on' : ''}`}>
                <input type="checkbox" checked={on} onChange={() => onToggle(id)} />
                <span className="sec-box" aria-hidden="true" />
                <span>{item}</span>
              </label>
            </li>
          )
        })}
      </ul>

      <p className="sec-mistake"><span>Common mistake</span>{layer.mistake}</p>

      <h3>Tools to know</h3>
      <dl className="sec-tools">
        {layer.tools.map(([name, purpose]) => (
          <div key={name}><dt>{name}</dt><dd>{purpose}</dd></div>
        ))}
      </dl>
    </section>
  )
}

function RealProject() {
  const p = REAL_PROJECT
  return (
    <section id="real-project" className="sec-real">
      <div className="kicker">In a real project</div>
      <h2>We added <span className="grad">tracing + human-in-the-loop</span> to {p.name}</h2>
      <p className="sec-what">{p.intro}</p>
      <p className="sec-chevy"><span>Where the human decides</span>{p.moment}</p>

      <ol className="sec-flow" aria-label="How a chat answer flows now">
        {p.flow.map((step, i) => (
          <li key={step.title} className={step.human ? 'human' : ''}>
            <span className="sec-flow-num">{i + 1}</span>
            <b>{step.title}</b>
            <p>{step.text}</p>
          </li>
        ))}
      </ol>

      <div className="sec-shots">
        {p.shots.map((shot) => (
          <figure key={shot.src}>
            <img src={shot.src} alt={shot.alt} loading="lazy" />
            <figcaption>{shot.caption}</figcaption>
          </figure>
        ))}
      </div>
      <p className="sec-note">{p.shotNote}</p>

      <h3>The two decorators</h3>
      <CodeBlock code={p.code} title="agents/chat.py" />
      <CodeBlock code={p.wiring} title="web/app.py" />

      <h3>What we checked</h3>
      <ul className="sec-checked">
        {p.verified.map((line) => <li key={line}>{line}</li>)}
      </ul>

      <h3>Files</h3>
      <dl className="sec-tools">
        {p.files.map(([file, purpose]) => (
          <div key={file}><dt><code>{file}</code></dt><dd>{purpose}</dd></div>
        ))}
      </dl>
      <a className="sec-repo" href={p.repo} target="_blank" rel="noreferrer">The project on GitHub →</a>

      <h3 id="how-to">How to add it, project by project</h3>
      <div className="sec-howto">
        {HOW_TO.map((item) => (
          <article key={item.project} className="sec-card">
            <header><b>{item.project}</b><span className={`sec-status ${item.status.toLowerCase()}`}>{item.status}</span></header>
            <ol>{item.steps.map((step) => <li key={step}>{step}</li>)}</ol>
          </article>
        ))}
      </div>
    </section>
  )
}

export function SecurityCredit() {
  return (
    <footer className="sec-credit">
      <p>Made by <span className="grad author">Arunkumar Ravichandran</span></p>
      <a className="sec-ig" href={INSTAGRAM.url} target="_blank" rel="noreferrer">{INSTAGRAM.handle}</a>
      <p className="muted">Follow for more production AI content</p>
    </footer>
  )
}

export default function SecurityPage() {
  // The server renders every box unticked; saved ticks load after hydration.
  const [ticks, setTicks] = useState(() => new Set())
  useEffect(() => setTicks(loadTicks()), [])

  const update = (next) => {
    setTicks(next)
    saveTicks(next)
  }
  const toggle = (id) => {
    const next = new Set(ticks)
    if (next.has(id)) next.delete(id)
    else next.add(id)
    update(next)
  }

  return (
    <div className="sec">
      <header className="sec-hero">
        <div className="kicker">You commented SECURITY · here is the checklist</div>
        <h1>AI Production <span className="grad">Security Checklist</span></h1>
        <p className="lead">Check these before your AI goes live.</p>

        <div className="sec-chat" aria-label="The $1 Chevy Tahoe chat">
          <div className="sec-chat-head">Chevrolet dealer website · ChatGPT-powered assistant</div>
          {CHEVY_CHAT.map((m, i) => (
            <div key={i} className={`sec-bubble ${m.from}`}>{m.text}</div>
          ))}
        </div>
        <p className="sec-chat-note">
          December 2023. One message changed the bot’s rules. No car was actually sold for $1, but the screenshots went
          viral and the chatbot was removed from the dealer’s site. Nothing in the app stopped it.
        </p>
      </header>

      <ScoreBar ticks={ticks} />

      <section className="sec-why">
        <h2>Why AI security matters</h2>
        <div className="sec-why-grid">
          {WHY.map((w) => (
            <div key={w.title} className="sec-card"><b>{w.title}</b><p>{w.text}</p></div>
          ))}
        </div>
        <h3>Five layers to check</h3>
        <nav className="sec-layers-nav" aria-label="Layers">
          {LAYERS.map((layer, i) => (
            <a key={layer.id} href={`#layer-${layer.id}`}>
              <span>{String(i + 1).padStart(2, '0')}</span>
              <b>{layer.name}</b>
              <em>{layer.tagline}</em>
            </a>
          ))}
        </nav>
        <a className="sec-real-link" href="#real-project">
          <b>See it in a real project</b>
          <em>Tracing and human-in-the-loop, added to MCP CSV Intelligence</em>
        </a>
        <div className="sec-actions"><CopyButton ticks={ticks} /></div>
      </section>

      {LAYERS.map((layer, i) => (
        <Layer key={layer.id} layer={layer} number={i + 1} ticks={ticks} onToggle={toggle} />
      ))}

      <div className="sec-actions end">
        <CopyButton ticks={ticks} />
        <button type="button" className="sec-btn ghost" onClick={() => update(new Set())} disabled={ticks.size === 0}>Reset ticks</button>
      </div>

      <RealProject />
    </div>
  )
}
