import { useState } from 'react'
import { Section, Demo } from '../../components/ui.jsx'
import FlowDiagram from '../../components/FlowDiagram.jsx'
import { AGENT_EDGES, AGENT_NODES, AGENT_VIEWBOX, PARTS } from '../../data/agent.js'

export default function Anatomy() {
  const [active, setActive] = useState('llm')
  const part = PARTS[active]
  return (
    <Section
      id="anatomy" num={4} step="Part 4 · The parts" title="Anatomy of an agent"
      intro="Click any part to see what it does and where it appears in my two projects. The packets show the flow of one request through the whole system."
    >
      <Demo title="Click a part">
        <div className="anatomy">
          <FlowDiagram viewBox={AGENT_VIEWBOX} nodes={AGENT_NODES} edges={AGENT_EDGES} activeId={active} onSelect={setActive} label="Agent anatomy" />
          <aside className="detail" key={active}>
            <div className="kicker">Selected</div>
            <h3>{part.title}</h3>
            <p>{part.body}</p>
            <div className="example"><b>In my projects</b><p>{part.example}</p></div>
          </aside>
        </div>
      </Demo>
    </Section>
  )
}
