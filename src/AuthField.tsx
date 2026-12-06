import { useState, type ReactNode } from 'react'
import { ChevronDown, Eye, EyeOff, type LucideIcon } from 'lucide-react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import type { UseFormRegisterReturn } from 'react-hook-form'

const control = 'w-full min-w-0 rounded-[9px] border border-[#d4d9cc] bg-[#fafaf4] pr-3 text-sm placeholder:text-[#59665c] hover:border-[#87998b] focus:border-[#386448] focus:outline-2 focus:outline-[#386448]'
export const authLink = 'inline-flex min-h-11 items-center px-1 font-semibold text-[#245139] hover:underline'

export function FieldError({ id, error }: { id: string; error?: string }) {
  const reduced = useReducedMotion()
  return <AnimatePresence initial={false}>{error && <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: reduced ? 0 : .18 }} className="overflow-hidden"><p id={id} className="pt-2 text-sm text-[#9c3028]">{error}</p></motion.div>}</AnimatePresence>
}

export function AuthField({ registration, label, placeholder, icon: Icon, type = 'text', autoComplete, error, options, hint, compact = false }: {
  registration: UseFormRegisterReturn
  label: string
  placeholder: string
  icon: LucideIcon
  type?: 'text' | 'email' | 'password'
  autoComplete?: string
  error?: string
  options?: readonly { value: string; label: string }[]
  hint?: ReactNode
  compact?: boolean
}) {
  const id = registration.name
  const [visible, setVisible] = useState(false)
  const reduced = useReducedMotion()
  const password = type === 'password'
  const describedBy = [error && `${id}-error`, hint && `${id}-hint`].filter(Boolean).join(' ') || undefined
  const common = { id, ...registration, autoComplete, 'aria-invalid': !!error, 'aria-describedby': describedBy, required: true }
  const size = compact ? 'h-12 pl-9' : 'h-13 pl-11'
  return <div className="min-w-0">
    <label htmlFor={id} className={`${compact ? 'mb-1.5' : 'mb-2'} block text-sm font-semibold`}>{label}</label>
    <div className="group relative">
      <Icon aria-hidden="true" size={17} className={`pointer-events-none absolute top-1/2 -translate-y-1/2 text-[#52675a] ${compact ? 'left-3' : 'left-4'}`}/>
      {options ? <>
        <select {...common} className={`${control} ${size} appearance-none truncate pr-8 invalid:text-[#59665c]`}>
          <option value="" disabled>{placeholder}</option>
          {options.map(option => <option key={option.value} value={option.value}>{option.label}</option>)}
        </select>
        <ChevronDown aria-hidden="true" size={16} className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[#52675a]"/>
      </> : <input {...common} type={visible ? 'text' : type} placeholder={placeholder} className={`${control} ${size} ${password ? compact ? 'pr-11' : 'pr-13' : ''}`}/>}
      <span aria-hidden="true" className={`pointer-events-none absolute inset-0 rounded-[9px] ring-2 motion-safe:transition-opacity ${error ? 'ring-[#9c3028]' : 'opacity-0 ring-[#386448]/55 group-focus-within:opacity-100'}`}/>
      {password && <button type="button" aria-label={`${visible ? 'Hide' : 'Show'} ${label.toLowerCase()}`} aria-controls={id} onClick={() => setVisible(!visible)} className={`absolute top-1/2 grid size-11 -translate-y-1/2 place-items-center rounded text-[#52675a] hover:text-[#245139] ${compact ? 'right-0.5' : 'right-1'}`}><AnimatePresence initial={false} mode="wait"><motion.span key={String(visible)} initial={{ opacity: 0, scale: .85 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: .85 }} transition={{ duration: reduced ? 0 : .11 }}>{visible ? <EyeOff size={18}/> : <Eye size={18}/>}</motion.span></AnimatePresence></button>}
    </div>
    {hint && <div id={`${id}-hint`}>{hint}</div>}
    <FieldError id={`${id}-error`} error={error}/>
  </div>
}
