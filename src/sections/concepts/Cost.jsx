import { useState } from 'react'
import { Section, Demo, Callout } from '../../components/ui.jsx'
import { useInView } from '../../hooks.js'
import { TOKEN_RUNS } from '../../data/agent.js'

const fmt = (n) => n.toLocaleString('en-US')
const BASE = 2000 // tokens in the prompt and tool descriptions
const RESULT = 500 // tokens each tool result adds

const GUARDS = [
  ['Step cap', 'A recursion limit stops runaway loops. Hitting it plans from what was found instead of crashing.', 'Travel planner'],
  ['Timeouts', 'A 60 s request timeout turns a stalled model call into a retry.', 'Both'],
  ['Validate outputs', 'The model returns a Pydantic object, and the total cost is computed in code.', 'Travel planner'],
  ['Errors are errors', 'SQL failures arrive as text; a guard rejects non-row results so they never become “data”.', 'CSV analyst'],
  ['Budget check', 'Over budget triggers one revision, never a silent overrun.', 'Travel planner'],
  ['Least access', 'The MCP server listens on localhost only, and the model can only call the tools you expose.', 'CSV analyst'],
]

export default function Cost() {
  const [ref, seen] = useInView()
  const [n, setN] = useState(5)
  const sequential = (n + 1) * BASE + (RESULT * n * (n + 1)) / 2
  const parallel = 2 * BASE + RESULT * n
  const maxTokens = Math.max(...TOKEN_RUNS.map((r) => r.tokens))

  return (
    <Section
      id="cost" num={8} step="Part 8 · Reality" title="Cost and guardrails"
      intro="The loop is what makes agents capable and what makes them expensive. Each turn re-sends the whole conversation, so cost grows faster than the number of tool calls."
    >
      <Demo title="Why sequential tool calls cost more (a simple model)">
        <label htmlFor="n">Tool calls: <b>{n}</b></label>
        <input id="n" className="scrub" type="range" min="1" max="8" value={n} onChange={(e) => setN(Number(e.target.value))} />
        <div className="duel">
          <div className="duel-row"><span>One at a time</span><div className="bar"><i className="tone-pink" style={{ width: `${(sequential / ((9 * BASE) + RESULT * 36)) * 100}%` }} /></div><b>{fmt(sequential)}</b></div>
          <div className="duel-row"><span>In parallel</span><div className="bar"><i className="tone-lime" style={{ width: `${(parallel / ((9 * BASE) + RESULT * 36)) * 100}%` }} /></div><b>{fmt(parallel)}</b></div>
        </div>
        <p className="muted">Input tokens. Assumes a {fmt(BASE)}-token prompt and {RESULT} tokens added by each tool result. It is a model of the effect, not a measurement.</p>
      </Demo>

      <h3>Measured: the travel planner while I was building it</h3>
      <div className="bars" ref={ref}>
        {TOKEN_RUNS.map((r) => (
          <div className="bar-row" key={r.label}>
            <div className="bar-label"><b>{r.label}</b><span>{r.note}</span></div>
            <div className="bar big"><i className={`tone-${r.tone}`} style={{ width: seen ? `${(r.tokens / maxTokens) * 100}%` : '0%' }} /></div>
            <div className="bar-val"><b>{fmt(r.tokens)}</b><span>{r.seconds}s</span></div>
          </div>
        ))}
      </div>
      <Callout kind="note" title="The fix was design, not a better model">
        The first runs let the model orchestrate every search. Moving the five fixed searches into parallel code, and keeping the agent only for gap-filling, cut tokens by about 3x. Trips and budgets varied slightly between runs, so read this as a trend.
      </Callout>

      <h3>Guardrails I used</h3>
      <div className="cards">
        {GUARDS.map(([title, text, where]) => (
          <div className="card" key={title}><b>{title}</b><p>{text}</p><span className="tag">{where}</span></div>
        ))}
      </div>
    </Section>
  )
}
