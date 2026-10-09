import { useState } from 'react'
import { Section, Demo, Callout } from '../../components/ui.jsx'
import { useInView } from '../../hooks.js'
import { TOKEN_RUNS } from '../../data/agent.js'

const fmt = (n) => n.toLocaleString('en-US')
const BASE = 2000 // tokens in the instructions and tool descriptions
const RESULT = 500 // tokens each tool result adds to the conversation
const MAX_TOOLS = 8
const MAX_CONTEXT = BASE + MAX_TOOLS * RESULT

/** The size of each LLM call (in tokens read) when the agent makes `n` tool calls. */
const oneAtATime = (n) => Array.from({ length: n + 1 }, (_, k) => BASE + k * RESULT)
const allAtOnce = (n) => [BASE, BASE + n * RESULT]

function Bars({ calls, tone }) {
  return (
    <div className="call-bars" aria-hidden="true">
      {calls.map((tokens, i) => (
        <div className="call-bar" key={i}>
          <i className={`tone-${tone}`} style={{ height: `${(tokens / MAX_CONTEXT) * 100}%` }} />
          <span>{i + 1}</span>
        </div>
      ))}
    </div>
  )
}

function Way({ title, subtitle, calls, tone }) {
  const total = calls.reduce((a, b) => a + b, 0)
  return (
    <div className={`way way-${tone}`}>
      <h4>{title}</h4>
      <p className="muted">{subtitle}</p>
      <div className="way-total"><b>{fmt(total)}</b><span>tokens read in total</span></div>
      <div className="way-calls">{calls.length} LLM calls, one bar each:</div>
      <Bars calls={calls} tone={tone} />
    </div>
  )
}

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
  const slow = oneAtATime(n).reduce((a, b) => a + b, 0)
  const fast = allAtOnce(n).reduce((a, b) => a + b, 0)
  const maxTokens = Math.max(...TOKEN_RUNS.map((r) => r.tokens))

  return (
    <Section
      id="cost" num={8} step="Part 8 · Reality" title="Cost and guardrails"
      intro="You pay for every token the model reads. A token is a small piece of text, about three quarters of a word. An agent loop makes many model calls, and each call re-reads the whole conversation so far. That is why agents cost more than a single prompt."
    >
      <Demo title="See why: the same job, two ways">
        <p className="lead small">
          Imagine the agent needs to use several tools. Drag the slider to change how many. Each bar below is one LLM call, and its height is how much text the model has to read on that call.
        </p>
        <label htmlFor="n">The agent uses <b>{n}</b> {n === 1 ? 'tool' : 'tools'}</label>
        <input id="n" className="scrub" type="range" min="1" max={MAX_TOOLS} value={n} onChange={(e) => setN(Number(e.target.value))} />

        <div className="ways">
          <Way
            title="One tool per turn" tone="pink" calls={oneAtATime(n)}
            subtitle="The model calls a tool, waits, reads the result, then calls the next. Every call re-reads everything so far, so the bars keep growing."
          />
          <Way
            title="All tools in one turn" tone="lime" calls={allAtOnce(n)}
            subtitle="The model asks for every tool at once, then reads all the results in a single final call. Only two calls."
          />
        </div>

        <div className="takeaway">
          One tool per turn reads <b>{(slow / fast).toFixed(1)}x</b> more tokens ({fmt(slow)} vs {fmt(fast)}), and the gap widens with every extra tool.
        </div>
        <p className="muted">
          Example numbers, not a measurement: the instructions take {fmt(BASE)} tokens and each tool result adds {fmt(RESULT)}.
          The measured runs of my travel planner are just below.
        </p>
      </Demo>

      <h3>Measured: tokens used to plan one trip (lower is better)</h3>
      <p className="lead small">These are real runs of my travel planner as I improved its design. The only big change between rows was who ran the searches.</p>
      <div className="bars" ref={ref}>
        {TOKEN_RUNS.map((r) => (
          <div className="bar-row" key={r.label}>
            <div className="bar-label"><b>{r.label}</b><span>{r.note}</span></div>
            <div className="bar big"><i className={`tone-${r.tone}`} style={{ width: seen ? `${(r.tokens / maxTokens) * 100}%` : '0%' }} /></div>
            <div className="bar-val"><b>{fmt(r.tokens)}</b><span>tokens · {r.seconds}s</span></div>
          </div>
        ))}
      </div>
      <Callout kind="note" title="The fix was design, not a better model">
        At first the model ran every search itself, one turn at a time, so each call re-read a growing conversation. Moving the five fixed searches into code that runs them together, and keeping the agent only for filling gaps, cut tokens by about 3x. Trips and budgets varied a little between runs, so read this as a trend.
      </Callout>

      <h3>Guardrails I used</h3>
      <p className="lead small">Guardrails keep an agent cheap, safe and predictable. These are the ones in my two projects.</p>
      <div className="cards">
        {GUARDS.map(([title, text, where]) => (
          <div className="card" key={title}><b>{title}</b><p>{text}</p><span className="tag">{where}</span></div>
        ))}
      </div>
    </Section>
  )
}
