import { Component, Suspense, useEffect, useMemo, useRef, useState, type ReactNode, type RefObject } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { Html, Line, useTexture } from '@react-three/drei'
import gsap from 'gsap'
import { Color, Group, Mesh, ShaderMaterial, SRGBColorSpace, Vector3 } from 'three'
import { BufferGeometry } from 'three'
import { AnimatePresence, motion } from 'motion/react'
import type { Aim } from './Interaction'

export type Entrance = (timeline: gsap.core.Timeline) => void
type Activation = { orbit: number; markers: number }

const tau = Math.PI * 2
const samples = Array.from({ length: 97 }, (_, i) => i / 96 * tau)
const latitudes = [-60, -40, -20, 0, 20, 40, 60]
const meridians = Array.from({ length: 8 }, (_, i) => i * Math.PI / 8)
const radius = 1.48
function sphere(lat: number, lon: number, r = radius) {
  return new Vector3(r * Math.cos(lat) * Math.cos(lon), r * Math.sin(lat), r * Math.cos(lat) * Math.sin(lon))
}
const markers = [[.65, 1], [.34, 1.43], [.13, 2.12], [.78, 1.8], [-.36, 1.55], [.45, .46], [-.26, 2.72]].map(([a, b]) => sphere(a, b, 1.5))
const links = [[0, 1], [0, 3], [1, 2], [1, 4], [2, 6], [1, 5]].map(([a, b]) => Array.from({length: 33}, (_, i) => {
  const t = i / 32
  return markers[a].clone().lerp(markers[b], t).normalize().multiplyScalar(1.5 + Math.sin(t * Math.PI) * .19)
}))
const particles = new Float32Array(Array.from({length: 127}, (_, i) => {
  const angle = i * 2.399963
  const distance = 1.85 + (i % 29) / 21
  return [Math.cos(angle) * distance, Math.sin(angle) * distance * .76, Math.sin(i * 4.17) * .85]
}).flat())

function SatelliteOrbit({ tilt, phase, activation }: { tilt: number; phase: number; activation: Activation }) {
  const satellite = useRef<Group>(null!)
  const geometry = useMemo(() => new BufferGeometry().setFromPoints(samples.slice(1).flatMap((t, i) => [samples[i], t].map(angle => new Vector3(Math.cos(angle) * 2.2, Math.sin(angle) * 1.98, 0)))), [])
  useEffect(() => () => geometry.dispose(), [geometry])
  useFrame(({ clock }) => {
    const angle = clock.elapsedTime * .49 + phase
    geometry.setDrawRange(0, Math.floor(activation.orbit * (samples.length - 1)) * 2)
    satellite.current.visible = activation.orbit > .52
    satellite.current.position.set(Math.cos(angle) * 2.2, Math.sin(angle) * 1.98, 0)
    satellite.current.rotation.z = angle + Math.PI / 2
  })
  return <group rotation={[1.15, .12, tilt, 'ZXY']}>
    <lineSegments geometry={geometry}><lineBasicMaterial color="#91d8a6" transparent opacity={.46}/></lineSegments>
    <group ref={satellite}>
      <mesh><boxGeometry args={[.066, .055, .06]}/><meshBasicMaterial color="#e3ffbc"/></mesh>
      <mesh position={[-.075, 0, 0]}><boxGeometry args={[.07, .035, .045]}/><meshBasicMaterial color="#77bc9e"/></mesh>
      <mesh position={[.075, 0, 0]}><boxGeometry args={[.07, .035, .045]}/><meshBasicMaterial color="#77bc9e"/></mesh>
      <mesh><sphereGeometry args={[.105, 12, 12]}/><meshBasicMaterial color="#a6ee81" transparent opacity={.17} depthWrite={false}/></mesh>
    </group>
  </group>
}

const markerInfo = [
  ['Satellite Coverage', 'Orbital imagery for observing agricultural landscapes.'],
  ['Crop Monitoring', 'Vegetation imagery for comparing crop conditions over time.'],
  ['Climate Observation', 'Weather patterns and environmental conditions around fields.'],
  ['Field Intelligence', 'Geospatial context for understanding individual fields.'],
] as const

function GeoMarker({ position, index, globe, activation }: { position: Vector3; index: number; globe: RefObject<Mesh>; activation: Activation }) {
  const indicator = useRef<Group>(null!)
  const [hidden, setHidden] = useState(false)
  const [hovered, setHovered] = useState(false)
  const [focused, setFocused] = useState(false)
  const [pinned, setPinned] = useState(false)
  const [dismissed, setDismissed] = useState(false)
  const open = !hidden && !dismissed && (hovered || focused || pinned)
  const info = markerInfo[index]
  useFrame(({ clock }, delta) => {
    const target = (open ? 1.85 : 1 + Math.sin(clock.elapsedTime * 2.3 + index) * .19) * activation.markers
    indicator.current.scale.setScalar(indicator.current.scale.x + (target - indicator.current.scale.x) * (1 - Math.exp(-12 * delta)))
  })
  return <group position={position}>
    <group ref={indicator}>
      <mesh><sphereGeometry args={[.024, 10, 10]}/><meshBasicMaterial color="#dcff9f"/></mesh>
      <mesh><sphereGeometry args={[.064, 12, 12]}/><meshBasicMaterial color="#bcf987" transparent opacity={open ? .42 : .22} depthWrite={false}/></mesh>
    </group>
    {info && <Html center occlude={[globe]} zIndexRange={[16, 1]} onOcclude={value => { setHidden(value); if (value) { setHovered(false); setFocused(false); setPinned(false) } }}>
      <div className="relative">
        <button type="button" data-geo-marker aria-label={info[0]} aria-expanded={open} aria-controls={open ? `geo-info-${index}` : undefined} tabIndex={hidden ? -1 : 0}
          className={`grid size-11 cursor-pointer place-items-center rounded-full text-[#d8ffa9] ${hidden ? 'invisible' : ''}`}
          onPointerEnter={() => { setHovered(true); setDismissed(false) }} onPointerLeave={() => setHovered(false)}
          onFocus={() => { setFocused(true); setDismissed(false) }} onBlur={() => { setFocused(false); setPinned(false) }}
          onClick={() => { setDismissed(false); setPinned(!pinned) }} onKeyDown={event => { if (event.key === 'Escape') { setPinned(false); setDismissed(true) } }}>
          <motion.span aria-hidden="true" className="size-3 rounded-full border border-current" animate={{ scale: open ? 1.65 : 1, opacity: open ? 1 : .6 }} transition={{ type: 'spring', stiffness: 300, damping: 24 }}/>
        </button>
        <AnimatePresence>{open && <motion.div id={`geo-info-${index}`} initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 5 }} transition={{ duration: .17 }}
          className={`pointer-events-none absolute top-10 w-44 rounded-md border border-[#6ca47e] bg-[#071b16] p-3 text-[#f4f3e9] shadow-xl ${index === 2 || index === 3 ? 'right-0' : 'left-0'}`}>
          <p className="text-sm font-bold text-[#d8ffa9]">{info[0]}</p><p className="mt-1 text-sm leading-snug">{info[1]}</p>
        </motion.div>}</AnimatePresence>
      </div>
    </Html>}
  </group>
}

function RadarSweep() {
  const shader = useRef<ShaderMaterial>(null!)
  const uniforms = useMemo(() => ({ time: { value: 0 } }), [])
  useFrame(({ clock }) => { shader.current.uniforms.time.value = clock.elapsedTime })
  return <mesh rotation={[1.11, .1, -.22]}>
    <planeGeometry args={[4.35, 4.35]}/>
    <shaderMaterial ref={shader} uniforms={uniforms} transparent depthWrite={false} side={2}
      vertexShader="varying vec2 p; void main(){p=uv*2.-1.; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}"
      fragmentShader="varying vec2 p; uniform float time; void main(){float r=length(p); float a=mod(time*.9-atan(p.y,p.x)+6.283,6.283); float shape=smoothstep(.69,.74,r)*(1.-smoothstep(.97,1.,r)); float trail=exp(-a*4.8); float edge=1.-smoothstep(.0,.035,a); gl_FragColor=vec4(.58,1.,.69,shape*(trail*.16+edge*.43));}"/>
  </mesh>
}

function EarthScene({ aim, entrance }: { aim: Aim; entrance: Entrance }) {
  const map = useTexture('/earth.jpg')
  map.colorSpace = SRGBColorSpace
  const system = useRef<Group>(null!)
  const earth = useRef<Group>(null!)
  const globe = useRef<Mesh>(null!)
  const atmosphere = useRef<ShaderMaterial>(null!)
  const dust = useRef<Group>(null!)
  const activation = useRef({ orbit: 0, markers: 0 }).current
  const rim = useMemo(() => ({ tint: { value: new Color('#78dfae') }, strength: { value: 0 } }), [])
  useEffect(() => {
    const context = gsap.context(() => {
      const timeline = gsap.timeline({ defaults: { ease: 'power2.out' } })
        .fromTo(system.current.scale, { x: .84, y: .84, z: .84 }, { x: 1, y: 1, z: 1, duration: .9 }, .1)
        .fromTo(atmosphere.current.uniforms.strength, { value: 0 }, { value: .78, duration: .62 }, .27)
        .fromTo(activation, { orbit: 0 }, { orbit: 1, duration: .83 }, .44)
        .fromTo(activation, { markers: 0 }, { markers: 1, duration: .55 }, .68)
      entrance(timeline)
    })
    return () => context.revert()
  }, [activation, entrance])
  useFrame(({ camera }) => {
    const x = aim.x.get()
    const y = aim.y.get()
    earth.current.rotation.set(.1 + y * .31, .39 + x * .62, -.11 + x * .045)
    camera.position.x = x * .23
    camera.position.y = -y * .16
    camera.lookAt(0, 0, 0)
    dust.current.position.set(x * -.20, y * .13, 0)
  })
  return <group ref={system}>
    <ambientLight intensity={.73} color="#8fd6b6"/>
    <directionalLight position={[-3, 4, 5]} color="#c9ffd5" intensity={2.6}/>
    <group ref={earth} rotation={[.1, .39, -.11]}>
      <mesh ref={globe}><sphereGeometry args={[radius, 64, 40]}/><meshStandardMaterial map={map} color="#81c399" roughness={.92} metalness={.11}/></mesh>
      {latitudes.map(deg => <Line key={deg} points={samples.map(t => sphere(deg * Math.PI / 180, t, 1.487))} color="#a9e9bc" transparent opacity={.19} lineWidth={.75}/>)}
      {meridians.map(lon => <Line key={lon} points={samples.map(t => sphere(t, lon, 1.487))} color="#a9e9bc" transparent opacity={.19} lineWidth={.75}/>)}
      {links.map((points, i) => <Line key={i} points={points} color="#bcf987" transparent opacity={.54} lineWidth={1}/>)}
      {markers.map((position, index) => <GeoMarker key={index} {...{ position, index, globe, activation }}/>)}
    </group>
    <mesh><sphereGeometry args={[1.515, 64, 40]}/><shaderMaterial ref={atmosphere} transparent depthWrite={false} uniforms={rim} vertexShader="varying vec3 n; varying vec3 v; void main(){vec4 p=modelViewMatrix*vec4(position,1.); n=normalize(normalMatrix*normal); v=normalize(-p.xyz); gl_Position=projectionMatrix*p;}" fragmentShader="uniform vec3 tint; uniform float strength; varying vec3 n; varying vec3 v; void main(){float rim=pow(1.-max(dot(normalize(n),normalize(v)),0.),3.5);gl_FragColor=vec4(tint,rim*strength);}"/></mesh>
    <SatelliteOrbit tilt={-.4} phase={.4} activation={activation}/><SatelliteOrbit tilt={.58} phase={3.3} activation={activation}/>
    <RadarSweep/>
    <group ref={dust}><points><bufferGeometry><bufferAttribute attach="attributes-position" args={[particles, 3]}/></bufferGeometry><pointsMaterial color="#b3efbf" size={.013} transparent opacity={.55} depthWrite={false}/></points></group>
  </group>
}

function GlobePoster() {
  return <svg viewBox="0 0 600 440" className="h-full w-full" aria-hidden="true">
    <defs>
      <clipPath id="planet-disc"><circle cx="300" cy="218" r="157"/></clipPath>
      <radialGradient id="planet-light" cx=".35" cy=".32"><stop stopColor="#173924" stopOpacity=".02"/><stop offset=".73" stopColor="#0c2e21" stopOpacity=".27"/><stop offset="1" stopColor="#071b16" stopOpacity=".87"/></radialGradient>
    </defs>
    <circle cx="300" cy="218" r="157" fill="#214b38"/>
    <g clipPath="url(#planet-disc)"><image href="/earth.jpg" x="35" y="53" width="535" height="332" preserveAspectRatio="none" opacity=".78" style={{filter: 'grayscale(.64) sepia(.35) hue-rotate(76deg)'}}/><circle cx="300" cy="218" r="157" fill="url(#planet-light)"/>
      <g fill="none" stroke="#b0efba" opacity=".37">{[43, 90, 135, 156].map(r => <ellipse key={r} cx="300" cy="218" rx={r} ry="156"/>)}{[66, 134, 211, 285, 352].map(y => <path key={y} d={`M140 ${y} Q300 ${y + 38} 460 ${y}`}/>)}</g>
    </g>
    <circle cx="300" cy="218" r="157" fill="none" stroke="#80cba3"/>
    <g fill="none" stroke="#99d7af" opacity=".48"><ellipse cx="300" cy="218" rx="232" ry="76" transform="rotate(-24 300 218)"/><ellipse cx="300" cy="218" rx="225" ry="89" transform="rotate(25 300 218)"/><path d="M218 184Q280 121 346 168Q398 188 376 251M346 168Q318 204 289 252"/></g>
    <g fill="#ccfa91">{[[218,184],[346,168],[376,251],[289,252],[106,300],[499,132]].map(([x,y]) => <g key={x}><circle cx={x} cy={y} r="8" opacity=".23"/><circle cx={x} cy={y} r="3"/></g>)}</g>
  </svg>
}

class SceneBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() { return { failed: true } }
  render() { return this.state.failed ? <GlobePoster/> : this.props.children }
}

export default function ImmersiveGlobe({ aim, entrance }: { aim: Aim; entrance: Entrance }) {
  const [enabled, setEnabled] = useState(false)
  useEffect(() => {
    const media = window.matchMedia('(min-width: 1024px) and (prefers-reduced-motion: no-preference)')
    const update = () => {
      if (!media.matches || (navigator.hardwareConcurrency > 0 && navigator.hardwareConcurrency < 4)) { setEnabled(false); return }
      try {
        const context = document.createElement('canvas').getContext('webgl2')
        setEnabled(!!context)
      } catch { setEnabled(false) }
    }
    update()
    media.addEventListener('change', update)
    return () => media.removeEventListener('change', update)
  }, [])
  return <div className="absolute inset-0">
    {enabled ? <SceneBoundary><Canvas fallback={<GlobePoster/>} camera={{ position: [0, 0, 6.4], fov: 36 }} dpr={[1, 1.4]} gl={{ alpha: true, antialias: true, powerPreference: 'low-power' }}><Suspense fallback={null}><EarthScene {...{ aim, entrance }}/></Suspense></Canvas></SceneBoundary> : <GlobePoster/>}
  </div>
}
