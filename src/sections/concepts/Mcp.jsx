import { useState } from 'react'
import { Section, Demo, Tabs, CodeBlock } from '../../components/ui.jsx'
import FlowDiagram from '../../components/FlowDiagram.jsx'
import { CAPTURED } from '../../data/captured.js'

const NODES = [
  { id: 'client', x: 10, y: 60, w: 190, h: 90, title: 'Agent', sub: ['MCP client', 'in my Python app'], tone: 'violet' },
  { id: 'server', x: 330, y: 60, w: 190, h: 90, title: 'MCP server', sub: [`“${CAPTURED.server.name}”`, 'FastMCP · 3 tools'], tone: 'cyan' },
  { id: 'data', x: 650, y: 60, w: 160, h: 90, title: 'sales.csv', sub: ['Polars SQL'], tone: 'amber' },
]
const EDGES = [
  { id: 'req', from: [200, 90], to: [330, 90], label: 'request' },
  { id: 'res', from: [330, 125], to: [200, 125], label: 'response' },
  { id: 'sql', from: [520, 90], to: [650, 90], label: 'run SQL' },
  { id: 'rows', from: [650, 125], to: [520, 125], label: 'rows' },
]

const j = (o) => JSON.stringify(o, null, 2)
const tools = CAPTURED.tools.map((t) => ({ name: t.name, description: t.description, inputs: t.params }))
const STEPS = [
  { id: 'init', label: '1. initialize', hot: ['req', 'res'], note: 'The client and server agree on a protocol version and capabilities.',
    req: j({ jsonrpc: '2.0', id: 1, method: 'initialize', params: { protocolVersion: CAPTURED.server.protocol, clientInfo: { name: 'csv-agent' } } }),
    res: j({ jsonrpc: '2.0', id: 1, result: { protocolVersion: CAPTURED.server.protocol, serverInfo: { name: CAPTURED.server.name }, capabilities: { tools: {} } } }) },
  { id: 'list', label: '2. tools/list', hot: ['req', 'res'], note: 'The agent asks what the server can do. These descriptions are what the LLM reads to choose a tool.',
    req: j({ jsonrpc: '2.0', id: 2, method: 'tools/list' }),
    res: j({ jsonrpc: '2.0', id: 2, result: { tools } }) },
  { id: 'schema', label: '3. tools/call get_schema', hot: ['req', 'res', 'sql', 'rows'], note: 'The LLM asked for a tool call. The client sends it; the server reads the file and returns the columns.',
    req: j({ jsonrpc: '2.0', id: 3, method: 'tools/call', params: { name: 'get_schema', arguments: { file_location: 'data/sample_sales.csv' } } }),
    res: j({ jsonrpc: '2.0', id: 3, result: { content: CAPTURED.columns.slice(0, 3).map(([name, dtype]) => ({ type: 'text', text: j({ name, dtype }) })).concat([{ type: 'text', text: '… 5 more columns' }]) } }) },
  { id: 'sql', label: '4. tools/call execute_polars_sql', hot: ['req', 'res', 'sql', 'rows'], note: 'The same call shape runs real SQL. The rows come back as text content for the LLM to read.',
    req: j({ jsonrpc: '2.0', id: 4, method: 'tools/call', params: { name: 'execute_polars_sql', arguments: { file_locations: ['data/sample_sales.csv'], query: CAPTURED.sql } } }),
    res: j({ jsonrpc: '2.0', id: 4, result: { content: [{ type: 'text', text: '{"region":"West","total_revenue":43569}' }, { type: 'text', text: '{"region":"North","total_revenue":42753}' }, { type: 'text', text: '…' }] } }) },
]

export default function Mcp() {
  const [id, setId] = useState('init')
  const step = STEPS.find((s) => s.id === id)
  return (
    <Section
      id="mcp" num={6} step="Part 6 · The hands" title="Tools and MCP: how an agent reaches the world"
      intro="A tool is a function the model may request. The Model Context Protocol (MCP) is a standard way to publish tools, so any agent can use any server. The messages below are the shape of a real session with my CSV server (abridged)."
    >
      <Demo title="One MCP session, message by message">
        <Tabs label="Message" value={id} onChange={setId} items={STEPS.map((s) => [s.id, s.label])} />
        <FlowDiagram viewBox="0 0 820 210" nodes={NODES} edges={EDGES} hot={step.hot} label="MCP client, server and data" />
        <p className="lead small">{step.note}</p>
        <div className="split">
          <CodeBlock title="client → server" lang="json" code={step.req} />
          <CodeBlock title="server → client" lang="json" code={step.res} />
        </div>
      </Demo>
    </Section>
  )
}
