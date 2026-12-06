import { useEffect, useState, type PointerEvent } from 'react'
import { motion, useMotionValue, useSpring, useTransform, type MotionValue } from 'motion/react'
import { ArrowRight, LoaderCircle } from 'lucide-react'
import { Button } from './components/ui/button'

export type Aim = { x: MotionValue<number>; y: MotionValue<number> }
const spring = { stiffness: 185, damping: 25, mass: .65 }
const desktopQuery = '(min-width: 1024px) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)'

export function useMediaMatch(query: string) {
  const [enabled, setEnabled] = useState(false)
  useEffect(() => {
    const media = matchMedia(query)
    const update = () => setEnabled(media.matches)
    update()
    media.addEventListener('change', update)
    return () => media.removeEventListener('change', update)
  }, [query])
  return enabled
}

export function useInteractiveDesktop() {
  return useMediaMatch(desktopQuery)
}

function coordinates(event: PointerEvent<HTMLElement>) {
  const bounds = event.currentTarget.getBoundingClientRect()
  return {
    x: Math.max(-1, Math.min(1, (event.clientX - bounds.left) / bounds.width * 2 - 1)),
    y: Math.max(-1, Math.min(1, (event.clientY - bounds.top) / bounds.height * 2 - 1)),
  }
}

export function useParallax(enabled: boolean) {
  const targetX = useMotionValue(0)
  const targetY = useMotionValue(0)
  const x = useSpring(targetX, spring)
  const y = useSpring(targetY, spring)
  const light = { x: useTransform(x, v => v * 30), y: useTransform(y, v => v * 21) }
  const grid = { x: useTransform(x, v => v * 11), y: useTransform(y, v => v * 8) }
  const labels = { x: useTransform(x, v => v * -13), y: useTransform(y, v => v * -9) }
  const reset = () => { targetX.set(0); targetY.set(0) }
  useEffect(() => { if (!enabled) { targetX.jump(0); targetY.jump(0); x.jump(0); y.jump(0) } }, [enabled, targetX, targetY, x, y])
  return {
    aim: { x, y }, light, grid, labels,
    onPointerLeave: reset,
    onPointerMove(event: PointerEvent<HTMLElement>) {
      if (!enabled || event.pointerType !== 'mouse' || (event.target instanceof Element && event.target.closest('[data-geo-marker]'))) return
      const point = coordinates(event)
      targetX.set(point.x); targetY.set(point.y)
    },
  }
}

export function PointerHalo() {
  const x = useMotionValue(0)
  const y = useMotionValue(0)
  const opacity = useMotionValue(0)
  const scale = useSpring(1, spring)
  const trailX = useSpring(x, { stiffness: 260, damping: 27 })
  const trailY = useSpring(y, { stiffness: 260, damping: 27 })
  const [mode, setMode] = useState<'default' | 'control' | 'marker'>('default')
  useEffect(() => {
    function move(event: globalThis.PointerEvent) {
      if (event.pointerType !== 'mouse') { hide(); return }
      const target = event.target instanceof Element ? event.target : null
      const next = target?.closest('[data-geo-marker]') ? 'marker' : target?.closest('button:not(:disabled),a,input,label') ? 'control' : 'default'
      if (!opacity.get()) { trailX.jump(event.clientX); trailY.jump(event.clientY) }
      x.set(event.clientX); y.set(event.clientY)
      opacity.set(1)
      scale.set(next === 'marker' ? 1.85 : next === 'control' ? 1.45 : 1)
      setMode(previous => previous === next ? previous : next)
    }
    function hide() { opacity.set(0) }
    function leave(event: globalThis.PointerEvent) { if (!event.relatedTarget) hide() }
    window.addEventListener('pointermove', move, { passive: true })
    window.addEventListener('pointerout', leave)
    window.addEventListener('blur', hide)
    return () => {
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerout', leave)
      window.removeEventListener('blur', hide)
    }
  }, [x, y, opacity, scale, trailX, trailY])
  return <motion.div aria-hidden="true" className="pointer-events-none fixed inset-0 z-40" style={{ opacity }}>
    <motion.div className="absolute left-0 top-0" style={{ x: trailX, y: trailY }}>
      <motion.div className={`-ml-3 -mt-3 size-6 rounded-full border ${mode === 'control' ? 'border-[#56885a]' : 'border-[#b7f36b]'} ${mode === 'marker' ? 'shadow-[0_0_16px_#b7f36988]' : ''}`} style={{ scale }}/>
    </motion.div>
    <motion.div className="absolute left-0 top-0" style={{ x, y }}><div className={`-ml-[3px] -mt-[3px] size-1.5 rounded-full ${mode === 'control' ? 'bg-[#245139]' : 'bg-[#d5ffa0]'} shadow-[0_0_9px_#b7f36b]`}/></motion.div>
  </motion.div>
}

export function MagneticSubmit({ enabled, busy, label = 'Sign In to ARDAK' }: { enabled: boolean; busy: boolean; label?: string }) {
  const x = useSpring(0, spring)
  const y = useSpring(0, spring)
  const strength = useSpring(0, spring)
  const glowX = useMotionValue(0)
  const glowY = useMotionValue(0)
  function reset() { x.set(0); y.set(0); strength.set(0) }
  useEffect(() => { if (busy || !enabled) { x.jump(0); y.jump(0); strength.jump(0) } }, [busy, enabled, x, y, strength])
  return <motion.div onPointerLeave={reset} onPointerMove={event => {
    if (!enabled || busy || event.pointerType !== 'mouse') return
    const point = coordinates(event)
    x.set(point.x * 4); y.set(point.y * 3)
    const bounds = event.currentTarget.getBoundingClientRect()
    glowX.set(event.clientX - bounds.left); glowY.set(event.clientY - bounds.top); strength.set(1)
  }}>
    <motion.div style={{ x, y }} whileTap={busy ? undefined : { scale: .99 }}>
      <Button type="submit" disabled={busy} aria-busy={busy} className="isolate overflow-hidden">
        <motion.span aria-hidden="true" className="pointer-events-none absolute left-0 top-0 -z-10" style={{ x: glowX, y: glowY, opacity: strength }}>
          <span className="block h-36 w-64 -translate-x-1/2 -translate-y-1/2 bg-[radial-gradient(ellipse,#b7f36b40,transparent_70%)]"/>
        </motion.span>
        {busy ? 'Validating…' : label}
        {busy ? <LoaderCircle aria-hidden size={18} className="absolute right-4 motion-safe:animate-spin"/> : <ArrowRight aria-hidden size={18} className="absolute right-4"/>}
      </Button>
    </motion.div>
  </motion.div>
}
