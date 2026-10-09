import { useState } from 'react'
import { Section, Callout, CodeBlock, Steps, Stat, Tabs } from '../../components/ui.jsx'
import FlowDiagram from '../../components/FlowDiagram.jsx'
import RunReplay from '../../components/RunReplay.jsx'

function Overview({ project }) {
  return (
    <Section id="p-overview" num={0} step={project.kind} title={project.name} intro={project.tagline}>
      <div className="stats-row">
        {project.stats.map((s) => <Stat key={s.label} {...s} />)}
      </div>
      <div className="chips">
        {project.stack.map((t) => <span className="chip" key={t}>{t}</span>)}
      </div>
      <div className="hero-cta left">
        <a className="btn big" href={project.repo} target="_blank" rel="noreferrer">View on GitHub ↗</a>
        <a className="btn ghost big" href="#p-replay">Watch a real run</a>
      </div>
    </Section>
  )
}

function AsAgent({ project }) {
  return (
    <Section
      id="p-agent" num={1} step="Part 1" title="How it works as an agent"
      intro="Every agent does five things. Here is what each one means in this project."
    >
      <div className="loop5">
        {project.agentMap.map(([name, text], i) => (
          <div className="loop5-step" key={name} style={{ '--i': i }}>
            <span className="loop5-num">{i + 1}</span>
            <b>{name}</b>
            <p>{text}</p>
          </div>
        ))}
      </div>
    </Section>
  )
}

function Architecture({ project }) {
  const first = Object.keys(project.details)[0]
  const [active, setActive] = useState(first)
  const [title, body] = project.details[active]
  return (
    <Section
      id="p-arch" num={2} step="Part 2" title="Architecture"
      intro="Click any box. The moving dots show the flow of one request."
    >
      <div className="demo">
        <div className="anatomy stack">
          <FlowDiagram viewBox={project.viewBox} nodes={project.nodes} edges={project.edges} activeId={active} onSelect={setActive} label={`${project.name} architecture`} />
          <aside className="detail" key={active}>
            <div className="kicker">Selected</div>
            <h3>{title}</h3>
            <p>{body}</p>
          </aside>
        </div>
      </div>
    </Section>
  )
}

function Replay({ project }) {
  const [id, setId] = useState(project.replays[0][0])
  const [, , run, note] = project.replays.find(([rid]) => rid === id)
  return (
    <Section
      id="p-replay" num={3} step="Part 3" title="Replay a real run"
      intro="These timelines were recorded from real runs of the project, not mocked up. Press play, or drag the slider."
    >
      <div className="demo">
        <div className="demo-title">⚡ Recorded run</div>
        {project.replays.length > 1 && (
          <Tabs label="Run" value={id} onChange={setId} items={project.replays.map(([rid, label]) => [rid, label])} />
        )}
        <p className="muted replay-note">{note}</p>
        <RunReplay key={id} run={run} />
      </div>
    </Section>
  )
}

function Decisions({ project }) {
  return (
    <Section id="p-decisions" num={4} step="Part 4" title="Design decisions" intro="The choices that shaped it, and why. Several come from bugs I hit and fixed.">
      <div className="cards wide">
        {project.decisions.map((d, i) => (
          <div className="card" key={d.title}>
            <span className="card-num">{String(i + 1).padStart(2, '0')}</span>
            <b>{d.title}</b>
            <p>{d.body}</p>
          </div>
        ))}
      </div>
    </Section>
  )
}

function Code({ project }) {
  const [id, setId] = useState(project.code[0].id)
  const snippet = project.code.find((c) => c.id === id)
  return (
    <Section id="p-code" num={5} step="Part 5" title="The code that matters" intro="Excerpts copied straight from the repository. Pick one.">
      <Tabs label="Snippet" value={id} onChange={setId} items={project.code.map((c) => [c.id, c.title])} />
      <CodeBlock code={snippet.code} lang={snippet.lang} title={snippet.file} />
    </Section>
  )
}

function Run({ project }) {
  return (
    <Section id="p-run" num={6} step="Part 6" title="Run it yourself" intro="Python 3.11+ and one LLM API key. The base URL is optional.">
      <Steps items={project.run} />
      <CodeBlock code={project.commands} lang="bash" title="terminal" />
      <h3>Project layout</h3>
      <div className="code"><div className="code-head"><span>structure</span></div><pre><code>{project.tree}</code></pre></div>
    </Section>
  )
}

function Lessons({ project }) {
  return (
    <Section id="p-lessons" num={7} step="Part 7" title="What I learned" intro="Takeaways that apply to any agent you build.">
      <ul className="lessons">
        {project.lessons.map((l) => <li key={l}>{l}</li>)}
      </ul>
      <Callout kind="note" title="See the code">
        Everything above is in the open: <a href={project.repo} target="_blank" rel="noreferrer">{project.repo.replace('https://', '')}</a>
      </Callout>
    </Section>
  )
}

export default function ProjectView({ project }) {
  return (
    <>
      <Overview project={project} />
      <AsAgent project={project} />
      <Architecture project={project} />
      <Replay project={project} />
      <Decisions project={project} />
      <Code project={project} />
      <Run project={project} />
      <Lessons project={project} />
    </>
  )
}
