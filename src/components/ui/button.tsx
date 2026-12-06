import { Slot } from '@radix-ui/react-slot'
import type { ComponentProps } from 'react'

// Local shadcn-style Button primitive, with slot composition.
export function Button({ asChild, className = '', ...props }: ComponentProps<'button'> & { asChild?: boolean }) {
  const Component = asChild ? Slot : 'button'
  return <Component className={`relative inline-flex h-13 w-full items-center justify-center rounded-[9px] bg-[#0d2921] px-10 text-sm font-semibold text-[#f4f3e9] transition-colors hover:bg-[#214936] disabled:cursor-wait disabled:bg-[#40564b] ${className}`} {...props}/>
}
