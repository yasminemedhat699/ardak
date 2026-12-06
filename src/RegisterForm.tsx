import { useEffect, useRef, useState } from 'react'
import { BadgeCheck, Globe2, LockKeyhole, Mail, UserRound, UsersRound } from 'lucide-react'
import { motion, useReducedMotion } from 'motion/react'
import { useForm, useWatch } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { AuthField, FieldError, authLink } from './AuthField'
import { MagneticSubmit } from './Interaction'
import { authFieldsClass, authFormClass } from './AuthLayout'

const accountTypes = ['Farmer', 'Agricultural Consultant', 'Agricultural Organization', 'Researcher', 'Other'].map(value => ({ value, label: value }))
const regionCodes = 'AD AE AF AG AI AL AM AO AQ AR AS AT AU AW AX AZ BA BB BD BE BF BG BH BI BJ BL BM BN BO BQ BR BS BT BV BW BY BZ CA CC CD CF CG CH CI CK CL CM CN CO CR CU CV CW CX CY CZ DE DJ DK DM DO DZ EC EE EG EH ER ES ET FI FJ FK FM FO FR GA GB GD GE GF GG GH GI GL GM GN GP GQ GR GS GT GU GW GY HK HM HN HR HT HU ID IE IL IM IN IO IQ IR IS IT JE JM JO JP KE KG KH KI KM KN KP KR KW KY KZ LA LB LC LI LK LR LS LT LU LV LY MA MC MD ME MF MG MH MK ML MM MN MO MP MQ MR MS MT MU MV MW MX MY MZ NA NC NE NF NG NI NL NO NP NR NU NZ OM PA PE PF PG PH PK PL PM PN PR PS PT PW PY QA RE RO RS RU RW SA SB SC SD SE SG SH SI SJ SK SL SM SN SO SR SS ST SV SX SY SZ TC TD TF TG TH TJ TK TL TM TN TO TR TT TV TW TZ UA UG UM US UY UZ VA VC VE VG VI VN VU WF WS YE YT ZA ZM ZW'
const regionNames = new Intl.DisplayNames(['en'], { type: 'region' })
const countries = regionCodes.split(' ').map(value => ({ value, label: regionNames.of(value) ?? value })).sort((a, b) => a.label.localeCompare(b.label, 'en'))
const strong = (password: string) => password.length >= 12 || (password.length >= 8 && [/[a-z]/, /[A-Z]/, /\d/, /[^a-zA-Z\d\s]/].filter(rule => rule.test(password)).length >= 3)

const schema = z.object({
  fullName: z.string().trim().min(1, 'Enter your full name.'),
  email: z.string().trim().min(1, 'Enter your email address.').email('Enter a valid email address.'),
  password: z.string().min(8, 'Use at least 8 characters.').refine(value => value.length < 8 || strong(value), 'Use 12 characters or mix at least three character types.'),
  confirmation: z.string().min(1, 'Confirm your password.'),
  country: z.string().refine(value => countries.some(option => option.value === value), 'Select your country.'),
  accountType: z.string().refine(value => accountTypes.some(option => option.value === value), 'Select your account type.'),
  terms: z.boolean().refine(Boolean, 'Agree to the terms to continue.'),
}).refine(values => !values.confirmation || values.confirmation === values.password, { path: ['confirmation'], message: 'Passwords do not match.' })

export function RegisterForm({ interactive }: { interactive: boolean }) {
  const [complete, setComplete] = useState(false)
  const success = useRef<HTMLHeadingElement>(null)
  const reduced = useReducedMotion()
  const { register, control, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<z.infer<typeof schema>>({
    resolver: zodResolver(schema),
    defaultValues: { fullName: '', email: '', password: '', confirmation: '', country: '', accountType: '', terms: false },
  })
  const password = useWatch({ control, name: 'password' })
  const strength = strong(password)
  useEffect(() => { if (complete) success.current?.focus() }, [complete])

  if (complete) return <motion.div initial={{ opacity: 0, y: reduced ? 0 : 6 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: reduced ? 0 : .22 }} className="mt-7 rounded-[9px] border border-[#ccd4c4] bg-[#fafaf4] p-5">
    <BadgeCheck aria-hidden size={26} className="mb-3 text-[#245139]"/>
    <h3 ref={success} tabIndex={-1} className="text-lg font-bold">Registration form complete</h3>
    <p className="mt-2 text-sm leading-relaxed text-[#48584c]">Your details passed validation. This prototype did not create an account or send or store your information.</p>
    <a href="#sign-in" className={`${authLink} mt-2`}>Back to Sign In</a>
  </motion.div>

  return <form noValidate onSubmit={handleSubmit(async () => {
    await new Promise(resolve => setTimeout(resolve, 450))
    reset()
    setComplete(true)
  })} className={authFormClass}>
    <div className={authFieldsClass}>
      <AuthField compact registration={register('fullName')} label="Full Name" placeholder="Enter your full name" icon={UserRound} autoComplete="name" error={errors.fullName?.message}/>
      <AuthField compact registration={register('email')} label="Email Address" placeholder="Enter your email address" icon={Mail} type="email" autoComplete="email" error={errors.email?.message}/>
      <AuthField compact registration={register('password')} label="Password" placeholder="Create a strong password" icon={LockKeyhole} type="password" autoComplete="new-password" error={errors.password?.message} hint={<div className="mt-2 text-sm leading-snug text-[#48584c]">
        <div className="flex gap-1" aria-hidden="true">{[0, 1, 2].map(index => <span key={index} className={`h-1 flex-1 rounded-full motion-safe:transition-colors ${password && strength ? 'bg-[#477650]' : password && index === 0 ? 'bg-[#a05c36]' : 'bg-[#d4d9cc]'}`}/>)}</div>
        <p className="mt-1" aria-live="polite">{password && strength ? 'Strong password' : <>{password && 'Weak password. '}Use 12+ characters, or 8+ with three character types.</>}</p>
      </div>}/>
      <AuthField compact registration={register('confirmation')} label="Confirm Password" placeholder="Confirm your password" icon={LockKeyhole} type="password" autoComplete="new-password" error={errors.confirmation?.message}/>
      <AuthField compact registration={register('country')} label="Country" placeholder="Select your country" icon={Globe2} autoComplete="country" options={countries} error={errors.country?.message}/>
      <AuthField compact registration={register('accountType')} label="Account Type" placeholder="Select account type" icon={UsersRound} options={accountTypes} error={errors.accountType?.message}/>
    </div>
    <div>
      <label className="flex min-h-11 cursor-pointer items-center gap-2.5 text-sm"><input type="checkbox" {...register('terms')} required aria-invalid={!!errors.terms} aria-describedby={errors.terms ? 'terms-error' : undefined} className="size-4 shrink-0 accent-[#234d38]"/>I agree to the Terms and Conditions.</label>
      <FieldError id="terms-error" error={errors.terms?.message}/>
    </div>
    <MagneticSubmit enabled={interactive} busy={isSubmitting} label="Create Account"/>
    <p className="text-center text-sm text-[#48584c]">Already have an account? <a href="#sign-in" className={authLink}>Sign In</a></p>
  </form>
}
