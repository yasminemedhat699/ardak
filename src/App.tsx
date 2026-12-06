import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react'
import { ArrowDownRight, Globe2, Leaf, LockKeyhole, Mail, ScanLine, ShieldCheck } from 'lucide-react'
import { MotionConfig, motion, useReducedMotion } from 'motion/react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Toaster, toast } from 'sonner'
import { MagneticSubmit, PointerHalo, useInteractiveDesktop, useMediaMatch, useParallax } from './Interaction'
import type { Entrance } from './Globe'
import { AuthField, authLink } from './AuthField'
import { RegisterForm } from './RegisterForm'
import { authFieldsClass, authFormClass } from './AuthLayout'

const ImmersiveGlobe = lazy(() => import('./Globe'))

function BrandLogo() {
  return <div className="flex items-center gap-3"><span className="grid size-10 place-items-center rounded-xl bg-[#b7f36b] text-[#071b16]"><Leaf size={22} strokeWidth={2.4}/></span><span className="text-[23px] font-bold tracking-[.13em]">ARDAK</span><span className="h-5 w-px bg-current opacity-25"/><span lang="ar" className="font-arabic text-xl font-semibold">أرضك</span></div>
}

const schema = z.object({
  email: z.string().trim().min(1, 'Enter your email address.').email('Enter a valid email address.'),
  password: z.string().min(1, 'Enter your password.'),
  remember: z.boolean(),
})

function LoginForm({ interactive }: { interactive: boolean }) {
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<z.infer<typeof schema>>({ resolver: zodResolver(schema), defaultValues: { email: '', password: '', remember: false } })
  const submit = handleSubmit(async () => {
    // Phase 01 validates locally only. Submit credentials here once the real API exists.
    await new Promise(resolve => setTimeout(resolve, 450))
    toast.success('Form validated', { description: 'Sign-in is not connected in this preview. No credentials were sent.' })
  }, () => toast.error('Check the highlighted fields.'))
  return <form onSubmit={submit} noValidate className={authFormClass}>
    <div className={authFieldsClass}>
      <AuthField compact registration={register('email')} label="Email Address" placeholder="Enter your email address" icon={Mail} type="email" autoComplete="username" error={errors.email?.message}/>
      <AuthField compact registration={register('password')} label="Password" placeholder="Enter your password" icon={LockKeyhole} type="password" autoComplete="current-password" error={errors.password?.message}/>
    </div>
    <div className="flex flex-wrap items-center justify-between gap-x-3 text-sm">
      <label className="flex min-h-11 cursor-pointer items-center gap-2.5"><input type="checkbox" {...register('remember')} className="size-4 accent-[#234d38]"/>Remember me</label>
      <button type="button" className="min-h-11 font-semibold text-[#245139] hover:underline" onClick={() => toast.info('Password reset will be available when authentication is connected.')}>Forgot password?</button>
    </div>
    <MagneticSubmit enabled={interactive} busy={isSubmitting}/>
    <p className="text-center text-sm text-[#48584c]">New to ARDAK? <a href="#register" className={authLink}>Create an account</a></p>
  </form>
}

export default function App() {
  const [registering, setRegistering] = useState(() => location.hash === '#register')
  const heading = useRef<HTMLHeadingElement>(null)
  const panel = useRef<HTMLElement>(null)
  const reduced = useReducedMotion()
  useEffect(() => {
    const onNavigate = () => setRegistering(location.hash === '#register')
    window.addEventListener('hashchange', onNavigate)
    return () => window.removeEventListener('hashchange', onNavigate)
  }, [])
  const previous = useRef(registering)
  useEffect(() => {
    document.title = registering ? 'Create Your Account | ARDAK' : 'Sign In | ARDAK'
    if (previous.current !== registering) {
      window.scrollTo({ top: 0, behavior: 'instant' })
      panel.current?.scrollTo({ top: 0, behavior: 'instant' })
      heading.current?.focus({ preventScroll: true })
      previous.current = registering
    }
  }, [registering])
  const interactive = useInteractiveDesktop()
  const tablet = useMediaMatch('(min-width: 640px)')
  const parallax = useParallax(interactive)
  const root = useRef<HTMLElement>(null)
  const entrance = useCallback<Entrance>(timeline => {
    const visual = root.current?.querySelectorAll('[data-reveal="visual"]')
    const brand = root.current?.querySelectorAll('[data-reveal="brand"]')
    const login = root.current?.querySelector('[data-reveal="login"]')
    if (visual?.length) timeline.from(visual, { opacity: .25, duration: .58 }, 0)
    if (brand?.length) timeline.from(brand, { opacity: .42, y: 12, duration: .55, stagger: .08 }, .78)
    if (login && !login.contains(document.activeElement)) timeline.from(login, { opacity: .65, y: 10, duration: .42 }, 1)
  }, [])
  return <MotionConfig reducedMotion="user"><main ref={root} className="grid min-h-svh sm:max-lg:grid-cols-[32%_68%] lg:h-svh lg:grid-cols-[56%_44%] lg:grid-rows-[minmax(0,1fr)]">
    <section onPointerMove={parallax.onPointerMove} onPointerLeave={parallax.onPointerLeave} className="relative isolate hidden min-h-[760px] overflow-hidden bg-[#071b16] text-[#f4f3e9] sm:flex sm:flex-col lg:min-h-0">
      <div data-reveal="visual" className="pointer-events-none absolute inset-0 -z-10">
        <motion.div style={parallax.light} className="absolute -inset-10 bg-[radial-gradient(ellipse_at_52%_43%,#173e2e,transparent_67%)]"/>
        <motion.div style={parallax.grid} className="absolute -inset-5 opacity-20 [background-image:linear-gradient(#56876944_1px,transparent_1px),linear-gradient(90deg,#56876944_1px,transparent_1px)] [background-size:44px_44px]"/>
      </div>
      <header data-reveal="brand" className="relative z-10 flex flex-wrap items-center justify-between gap-3 px-[6%] pt-9"><BrandLogo/><span className="flex items-center gap-2 font-mono text-xs tracking-[.12em] text-[#cde8c1]"><span className="size-1.5 rounded-full bg-[#b7f36b]"/> GLOBAL FIELD INTELLIGENCE</span></header>
      <div className="relative flex min-h-[260px] flex-1 items-center justify-center lg:min-h-0">
        {tablet && <Suspense fallback={null}><ImmersiveGlobe aim={parallax.aim} entrance={entrance}/></Suspense>}
        <motion.div style={parallax.labels} className="pointer-events-none absolute inset-x-[7%] inset-y-[12%] hidden font-mono text-xs tracking-wider text-[#cde8c1] lg:block">
          <span className="absolute left-0 top-[12%] flex items-center gap-2"><ScanLine size={15}/> SATELLITE OBSERVATION</span>
          <span className="absolute right-0 top-[30%] border-l border-[#b7f36b] bg-[#071b16]/85 px-2 py-1">CLIMATE MONITORING</span>
          <span className="absolute bottom-[18%] left-0 border-l border-[#b7f36b] bg-[#071b16]/85 px-2 py-1">CROP HEALTH ANALYSIS</span>
          <span className="absolute bottom-[4%] right-0 flex items-center gap-2">AGRICULTURAL RISK INTELLIGENCE <ArrowDownRight size={15}/></span>
        </motion.div>
      </div>
      <div data-reveal="brand" className="relative px-[6%] pb-7">
        <p className="mb-3 flex items-center gap-3 font-mono text-xs tracking-[.2em] text-[#b7f36b]"><span className="h-px w-7 bg-current"/> EARTH OBSERVATION SYSTEM</p>
        <p className="text-[clamp(30px,4.5vw,44px)] leading-[.98] font-semibold tracking-[-.065em] lg:text-[clamp(44px,5vw,84px)]">See Beyond<br/>the <span className="text-[#b7f36b]">Field.</span></p>
        <p className="mt-4 text-base text-[#cde8c1]">Understand agricultural risks before they become irreversible.</p>
        <div className="mt-7 flex flex-wrap items-center justify-between gap-2 border-t border-[#456253] pt-4 text-[#cde8c1]"><span className="flex items-center gap-2 font-mono text-xs tracking-wide"><Globe2 size={14}/> GLOBAL AGRICULTURAL INTELLIGENCE</span><span className="text-sm">Understand Your Land. Protect Your Future.</span></div>
      </div>
    </section>
    <section ref={panel} className="flex min-h-svh flex-col bg-[#f4f3e9] px-6 text-[#101816] sm:px-8 lg:min-h-0 lg:overflow-y-auto lg:[scrollbar-gutter:stable] xl:px-12">
      <header className="mx-auto flex w-full max-w-[480px] shrink-0 flex-wrap items-center justify-between gap-3 pt-6"><BrandLogo/><span className="rounded-full border border-[#ccd4c4] px-3 py-1.5 font-mono text-xs tracking-wide text-[#34503e]">WORKSPACE ACCESS</span></header>
      <div data-reveal="login" className="mx-auto w-full max-w-[480px] flex-1 shrink-0 pt-6 pb-5 lg:pt-[clamp(24px,6vh,64px)]">
        <motion.div key={String(registering)} initial={{ opacity: reduced ? 1 : .72 }} animate={{ opacity: 1 }} transition={{ duration: reduced ? 0 : .2 }}>
          <p className="mb-2 flex items-center gap-2 font-mono text-xs tracking-[.18em] text-[#34513e]"><span className="size-1.5 rounded-full bg-[#477650]"/> INTELLIGENCE WORKSPACE</p>
          <div className="grid text-[clamp(32px,3.3vw,52px)] leading-none font-semibold tracking-[-.065em]">
            <span aria-hidden="true" className="invisible [grid-area:1/1]">Create Your Account</span>
            <h1 ref={heading} tabIndex={-1} className="[grid-area:1/1] self-start">{registering ? 'Create Your Account' : 'Welcome Back'}</h1>
          </div>
          <div className="mt-3 grid text-base text-[#48584c]">
            <span aria-hidden="true" className="invisible [grid-area:1/1]">Join ARDAK and start your agricultural intelligence journey.</span>
            <p className="[grid-area:1/1]">{registering ? 'Join ARDAK and start your agricultural intelligence journey.' : 'Access your agricultural intelligence workspace.'}</p>
          </div>
          {registering ? <RegisterForm interactive={interactive}/> : <LoginForm interactive={interactive}/>}
        </motion.div>
      </div>
      <footer className="mx-auto flex w-full max-w-[480px] shrink-0 flex-wrap items-center justify-between gap-2 border-t border-[#cdd5c7] py-3 text-sm text-[#45574a]"><span className="flex items-center gap-2"><ShieldCheck size={16}/> Frontend preview</span><span>Turning agricultural data into intelligent decisions.</span></footer>
    </section>
    <Toaster position="bottom-right" richColors/>
    {interactive && <PointerHalo/>}
  </main></MotionConfig>
}
