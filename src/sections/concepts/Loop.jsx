import { useEffect, useRef, useState } from 'react'
import { Section, Demo } from '../../components/ui.jsx'
import { CAPTURED } from '../../data/captured.js'

const fmt = (n) => n.toLocaleString('en-US')
const calls = CAPTURED.callTokens
const ITERATIONS = [
  { tool: 'get_files_list()', result: 'data/sample_sales.csv' },
  { tool: 'get_schema("data/sample_sales.csv")', result: `${CAPTURED.columns.length} columns: ${CAPTURED.columns.map(([n]) => n).join(', ')}` },
  { tool: 'execute_polars_sql(query)', code: CAPTURED.sql, result: 'West 43,569 · North 42,753 · South 41,348 · East 35,437' },
]

const STEPS = [
  ...ITERATIONS.flatMap((it, i) => [
    { phase: 'decide', call: i, title: `LLM call ${i + 1}: decide`, text: `The model reads ${fmt(calls[i])} tokens of context and picks the next tool.` },
    { phase: 'act', call: i, title: 'Act', text: it.tool, code: it.code },
    { phase: 'observe', call: i, title: 'Observe', text: it.result },
  ]),
  { phase: 'decide', call: 3, title: 'LLM call 4: answer', text: `With ${fmt(calls[3])} tokens of context the model needs no more tools, so it writes the answer and the loop ends.`, final: true },
]

const DECIDE_AT = calls.map((_, i) => STEPS.findIndex((s) => s.phase === 'decide' && s.call === i))
const WHEEL = { decide: [150, 40], act: [255, 190], observe: [45, 190] }
const LABELS = { decide: 'Decide', act: 'Act', observe: 'Observe' }

export default function Loop() {
  const [step, setStep] = useState(0)
  const [auto, setAuto] = useState(false)
  const current = STEPS[step]
  const maxCall = Math.max(...calls)
  const traceRef = useRef(null)

  useEffect(() => {
    // keep the newest step visible inside the scrolling trace list
    const list = traceRef.current
    if (list) list.scrollTop = list.scrollHeight
  }, [step])

  useEffect(() => {
    if (!auto) return
    const timer = setInterval(() => {
      setStep((s) => {
        if (s >= STEPS.length - 1) {
          setAuto(false)
          return s
        }
        return s + 1
      })
    }, 1500)
    return () => clearInterval(timer)
  }, [auto])

  return (
    <Section
      id="loop" num={5} step="Part 5 · The engine" title="The agent loop: decide, act, observe"
      intro="This is a real run of my CSV analyst, step by step. Notice that the model never sees the file. It decides, a tool acts, the result comes back, and the model decides again."
    >
      <Demo title="Step through a recorded run">
        <div className="ladder-controls">
          <button className="btn" onClick={() => (setAuto(false), setStep((s) => Math.max(s - 1, 0)))} disabled={step === 0}>← Back</button>
          <button className="btn" onClick={() => (setAuto(false), setStep((s) => Math.min(s + 1, STEPS.length - 1)))} disabled={step === STEPS.length - 1}>Next →</button>
          <button className="btn ghost" onClick={() => (step >= STEPS.length - 1 && setStep(0), setAuto((a) => !a))}>{auto ? '❚❚ Pause' : '▶ Auto-play'}</button>
          <span className="muted">Step {step + 1} of {STEPS.length}</span>
        </div>

        <div className="loop-grid">
          <svg viewBox="0 0 300 250" className="wheel" role="img" aria-label="Decide, act, observe cycle">
            <circle cx="150" cy="125" r="82" className="wheel-ring" />
            {Object.entries(WHEEL).map(([phase, [x, y]]) => (
              <g key={phase} className={`wheel-node ${current.phase === phase ? 'on' : ''}`}>
                <circle cx={x} cy={y} r="34" />
                <text x={x} y={y + 5} textAnchor="middle">{LABELS[phase]}</text>
              </g>
            ))}
            <text x="150" y="122" textAnchor="middle" className="wheel-center">{current.final ? 'done' : 'repeat'}</text>
            <text x="150" y="140" textAnchor="middle" className="wheel-sub">until goal met</text>
          </svg>

          <div>
            <ol className="trace" ref={traceRef}>
              {STEPS.slice(0, step + 1).map((s, i) => (
                <li key={i} className={`phase-${s.phase} ${i === step ? 'current' : ''}`}>
                  <span className="tag">{s.phase}</span>
                  <div>
                    <b>{s.title}</b>
                    {s.code ? <pre className="sql">{s.text}{'\n'}{s.code}</pre> : <p>{s.text}</p>}
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>

        <div className="ctx">
          <div className="muted">Context sent to the LLM on each call (input tokens). It grows because every tool result is added.</div>
          <div className="ctx-bars">
            {calls.map((tokens, i) => (
              <div key={i} className={`ctx-bar ${step >= DECIDE_AT[i] ? 'on' : ''}`}>
                <div className="ctx-fill" style={{ height: `${(tokens / maxCall) * 100}%` }} />
                <b>{fmt(tokens)}</b><em>{i > 0 ? `+${fmt(tokens - calls[i - 1])}` : ''}</em><span>call {i + 1}</span>
              </div>
            ))}
          </div>
        </div>
      </Demo>
    </Section>
  )
}
