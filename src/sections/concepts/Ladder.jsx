import { useEffect, useState } from 'react'
import { Section, Demo, Tabs } from '../../components/ui.jsx'
import FlowDiagram from '../../components/FlowDiagram.jsx'
import { AGENT_EDGES, AGENT_NODES, AGENT_VIEWBOX, STAGES } from '../../data/agent.js'

export default function Ladder() {
  const [stage, setStage] = useState(0)
  const [auto, setAuto] = useState(false)
  const info = STAGES[stage]

  useEffect(() => {
    if (!auto) return
    const timer = setInterval(() => {
      setStage((s) => {
        if (s >= STAGES.length - 1) {
          setAuto(false)
          return s
        }
        return s + 1
      })
    }, 2600)
    return () => clearInterval(timer)
  }, [auto])

  const play = () => {
    if (stage >= STAGES.length - 1) setStage(0)
    setAuto((a) => !a)
  }

  return (
    <Section
      id="ladder" num={3} step="Part 3 · The conversion" title="How generative AI becomes an agent"
      intro="Nothing about the model changes. You wrap it with four additions, and each one unlocks a new ability and adds a new risk. Move through the stages and watch the diagram grow."
    >
      <Demo title="Build an agent, one capability at a time">
        <div className="ladder-controls">
          <Tabs label="Stage" value={String(stage)} onChange={(v) => (setAuto(false), setStage(Number(v)))} items={STAGES.map((s, i) => [String(i), s.title])} />
          <button className="btn ghost" onClick={play}>{auto ? '❚❚ Pause' : '▶ Auto-play'}</button>
        </div>
        <input className="scrub" type="range" min="0" max={STAGES.length - 1} step="1" value={stage} onChange={(e) => (setAuto(false), setStage(Number(e.target.value)))} aria-label="Stage" />
        <FlowDiagram viewBox={AGENT_VIEWBOX} nodes={AGENT_NODES} edges={AGENT_EDGES} stage={stage} label="Agent diagram that gains parts at each stage" />
        <div className="stage-panel" key={stage}>
          <div className="stage-title"><span className="tag">{info.badge}</span><h3>{info.title}</h3></div>
          <p className="lead small">{info.change}</p>
          <div className="triple">
            <div className="mini good"><b>Now it can</b><span>{info.can}</span></div>
            <div className="mini"><b>Still cannot</b><span>{info.cannot}</span></div>
            <div className="mini bad"><b>New risk</b><span>{info.risk}</span></div>
          </div>
        </div>
      </Demo>
    </Section>
  )
}
