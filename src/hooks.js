import { useCallback, useEffect, useRef, useState } from 'react'

/** Keeps one string value in sync with a URL query parameter (SSR-safe: the server renders the fallback). */
export function useQueryParam(name, fallback, allowed) {
  const [value, setValue] = useState(fallback)

  useEffect(() => {
    const read = () => {
      const v = new URLSearchParams(window.location.search).get(name)
      setValue(allowed.includes(v) ? v : fallback)
    }
    read()
    window.addEventListener('popstate', read)
    return () => window.removeEventListener('popstate', read)
  }, [name, fallback, allowed])

  const update = useCallback(
    (next) => {
      const url = new URL(window.location.href)
      if (next === fallback) url.searchParams.delete(name)
      else url.searchParams.set(name, next)
      window.history.pushState({}, '', url)
      setValue(next)
    },
    [name, fallback],
  )
  return [value, update]
}

/** Returns the id of the section currently under the reading line. */
export function useActiveSection(ids, resetKey) {
  const [active, setActive] = useState(ids[0])
  useEffect(() => {
    setActive(ids[0])
    const observer = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(e.target.id)),
      { rootMargin: '-20% 0px -70% 0px' },
    )
    ids.forEach((id) => {
      const el = document.getElementById(id)
      if (el) observer.observe(el)
    })
    return () => observer.disconnect()
  }, [ids, resetKey])
  return active
}

export function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(false)
  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)')
    setReduced(query.matches)
    const onChange = (e) => setReduced(e.matches)
    query.addEventListener('change', onChange)
    return () => query.removeEventListener('change', onChange)
  }, [])
  return reduced
}

/** True once the element has scrolled into view (used to start animations). */
export function useInView(threshold = 0.1) {
  const ref = useRef(null)
  const [seen, setSeen] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const observer = new IntersectionObserver(
      ([entry]) => entry.isIntersecting && (setSeen(true), observer.disconnect()),
      { threshold },
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [threshold])
  return [ref, seen]
}

/** A playable clock from 0 to `duration` seconds: play/pause, scrub, speed. */
export function useClock(duration) {
  const [time, setTime] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [speed, setSpeed] = useState(1)
  const last = useRef(0)

  useEffect(() => {
    if (!playing) return
    let frame
    last.current = performance.now()
    const tick = (now) => {
      const delta = ((now - last.current) / 1000) * speed
      last.current = now
      setTime((t) => {
        const next = Math.min(t + delta, duration)
        if (next >= duration) setPlaying(false)
        return next
      })
      frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [playing, speed, duration])

  const toggle = () => {
    if (time >= duration) setTime(0)
    setPlaying((p) => !p)
  }
  const reset = () => (setPlaying(false), setTime(0))
  const seek = (t) => (setPlaying(false), setTime(t))
  return { time, playing, speed, setSpeed, toggle, reset, seek }
}
