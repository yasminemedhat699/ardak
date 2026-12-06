import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { LockKeyhole, Mail } from 'lucide-react'
import { toast } from 'sonner'
import { AuthField, authLink } from './AuthField'
import { MagneticSubmit } from './Interaction'
import { authFieldsClass, authFormClass } from './AuthLayout'

const schema = z.object({
  email: z.string().trim().min(1, 'Enter your email address.').email('Enter a valid email address.'),
  password: z.string().min(1, 'Enter your password.'),
  remember: z.boolean(),
})

export function LoginForm({ interactive }: { interactive: boolean }) {
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<z.infer<typeof schema>>({
    resolver: zodResolver(schema),
    defaultValues: { email: '', password: '', remember: false },
  })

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
