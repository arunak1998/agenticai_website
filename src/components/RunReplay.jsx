import { useClock } from '../hooks.js'

const SPEEDS = [1, 2, 4]
const fmt = (n) => n.toLocaleString('en-US')

/**
 * Replays a recorded run on a timeline: swim lanes with timed segments plus an event log.
 * run: {duration, lanes:[{id,label,segments:[{start,end,label,kind}]}], events:[{t,label,detail,kind}], summary:[{label,value}]}
 */
export default function RunReplay({ run }) {
  const clock = useClock(run.duration)
  const pct = (t) => `${(t / run.duration) * 100}%`
  const finished = clock.time >= run.duration

  return (
    <div className="replay">
      <div className="replay-controls">
        <button className="btn" onClick={clock.toggle}>{clock.playing ? '❚❚ Pause' : finished ? '↺ Replay' : '▶ Play'}</button>
        <button className="btn ghost" onClick={clock.reset} aria-label="Reset">Reset</button>
        <div className="speed" role="group" aria-label="Speed">
          {SPEEDS.map((s) => (
            <button key={s} className={clock.speed === s ? 'on' : ''} onClick={() => clock.setSpeed(s)}>{s}x</button>
          ))}
        </div>
        <span className="replay-clock">{clock.time.toFixed(1)}s / {run.duration.toFixed(1)}s</span>
      </div>

      <input
        className="scrub"
        type="range" min="0" max={run.duration} step="0.1" value={clock.time}
        onChange={(e) => clock.seek(Number(e.target.value))}
        aria-label="Timeline position"
      />

      <div className="lanes">
        {run.lanes.map((lane) => (
          <div className="lane" key={lane.id}>
            <span className="lane-label">{lane.label}</span>
            <div className="lane-track">
              {lane.segments.map((seg, i) => {
                const progress = Math.min(Math.max((clock.time - seg.start) / (seg.end - seg.start), 0), 1)
                return (
                  <div
                    key={i}
                    className={`seg kind-${seg.kind} ${progress >= 1 ? 'done' : progress > 0 ? 'running' : ''}`}
                    style={{ left: pct(seg.start), width: `max(${pct(seg.end - seg.start)}, 6px)` }}
                    title={`${seg.label} (${seg.start}s to ${seg.end}s)`}
                  >
                    <i style={{ width: `${progress * 100}%` }} />
                    <span>{seg.label}</span>
                  </div>
                )
              })}
              <div className="cursor" style={{ left: pct(clock.time) }} />
            </div>
          </div>
        ))}
      </div>

      <ol className="events">
        {run.events.map((event, i) => {
          const reached = clock.time >= event.t
          return (
            <li key={i} className={`event kind-${event.kind} ${reached ? 'reached' : ''}`}>
              <span className="event-t">{event.t.toFixed(1)}s</span>
              <div>
                <b>{event.label}</b>
                {event.detail && <p>{event.detail}</p>}
              </div>
            </li>
          )
        })}
      </ol>

      <div className={`summary ${finished ? 'show' : ''}`}>
        {run.summary.map((s) => (
          <div key={s.label}><b>{typeof s.value === 'number' ? fmt(s.value) : s.value}</b><span>{s.label}</span></div>
        ))}
      </div>
    </div>
  )
}
