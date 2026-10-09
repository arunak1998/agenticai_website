import { useId } from 'react'
import { usePrefersReducedMotion } from '../hooks.js'

/**
 * Interactive SVG flow diagram.
 * nodes: {id,x,y,w,h,title,sub[],tone,show,hide}   edges: {id,from:[x,y],to:[x,y],bend,label,show,hide}
 * `stage` reveals nodes/edges progressively; `hot` limits the animated packets to the given edge ids.
 */
export default function FlowDiagram({ viewBox, nodes, edges, stage = 99, activeId, onSelect, hot, label }) {
  const reduce = usePrefersReducedMotion()
  const uid = useId().replace(/:/g, '')
  const visible = (item) => (item.show ?? 0) <= stage && stage < (item.hide ?? 100)

  return (
    <div className="fd-wrap">
    <svg className="fd" viewBox={viewBox} role="group" aria-label={label}>
      <defs>
        <marker id={`${uid}-arrow`} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
          <path d="M0 0 L10 5 L0 10 z" className="fd-arrow" />
        </marker>
      </defs>

      {edges.map((edge) => {
        const [x1, y1] = edge.from
        const [x2, y2] = edge.to
        const dx = x2 - x1
        const dy = y2 - y1
        const length = Math.hypot(dx, dy) || 1
        const bend = edge.bend ?? 0
        const cx = (x1 + x2) / 2 + (-dy / length) * bend
        const cy = (y1 + y2) / 2 + (dx / length) * bend
        const d = `M${x1} ${y1} Q${cx} ${cy} ${x2} ${y2}`
        const lx = 0.25 * x1 + 0.5 * cx + 0.25 * x2
        const ly = 0.25 * y1 + 0.5 * cy + 0.25 * y2
        const on = visible(edge)
        const isHot = hot ? hot.includes(edge.id) : true
        return (
          <g key={edge.id} className={`fd-edge ${on ? 'on' : ''} ${isHot ? 'hot' : 'dim'}`}>
            <path d={d} markerEnd={`url(#${uid}-arrow)`} />
            {on && isHot && !reduce && (
              <circle r="3.8" className="fd-packet">
                <animateMotion dur="2.2s" repeatCount="indefinite" path={d} begin={`${(edge.id.length % 5) * 0.3}s`} />
              </circle>
            )}
            {edge.label && (
              <text x={lx} y={ly - 6} textAnchor="middle" className="fd-edge-label">{edge.label}</text>
            )}
          </g>
        )
      })}

      {nodes.map((node) => {
        const interactive = Boolean(onSelect)
        return (
          <g
            key={node.id}
            className={`fd-node tone-${node.tone ?? 'violet'} ${visible(node) ? 'on' : ''} ${activeId === node.id ? 'active' : ''} ${interactive ? 'clickable' : ''}`}
            transform={`translate(${node.x} ${node.y})`}
            tabIndex={interactive && visible(node) ? 0 : -1}
            role={interactive ? 'button' : undefined}
            aria-label={interactive ? `${node.title}: show details` : undefined}
            onClick={interactive ? () => onSelect(node.id) : undefined}
            onKeyDown={interactive ? (e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), onSelect(node.id)) : undefined}
          >
            <rect width={node.w} height={node.h} rx="16" />
            <text x={node.w / 2} y={node.sub?.length ? node.h / 2 - 8 * node.sub.length + 2 : node.h / 2 + 5} textAnchor="middle" className="fd-title">{node.title}</text>
            {node.sub?.map((line, i) => (
              <text key={i} x={node.w / 2} y={node.h / 2 + 12 + i * 15 - (node.sub.length - 1) * 7} textAnchor="middle" className="fd-sub">{line}</text>
            ))}
          </g>
        )
      })}
    </svg>
    </div>
  )
}
