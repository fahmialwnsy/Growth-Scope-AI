import * as React from "react"

import { cn } from "@/lib/utils"

const Input = React.forwardRef<HTMLInputElement, React.ComponentProps<"input">>(
  ({ className, type, ...props }, ref) => {
    return (
      <input
        type={type}
        className={cn(
          "flex h-10 w-full rounded-md bg-white px-3 py-2 text-base placeholder:text-muted-foreground focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50 md:text-sm transition-shadow",
          className
        )}
        style={{
          border: '1px solid rgba(17,24,39,.12)',
          boxShadow: '0 0 0 0px rgba(26,115,232,0)',
        }}
        onFocus={e => {
          e.currentTarget.style.borderColor = 'rgba(26,115,232,.35)';
          e.currentTarget.style.boxShadow = '0 0 0 3px rgba(26,115,232,.08)';
        }}
        onBlur={e => {
          e.currentTarget.style.borderColor = 'rgba(17,24,39,.12)';
          e.currentTarget.style.boxShadow = '0 0 0 0px rgba(26,115,232,0)';
        }}
        ref={ref}
        {...props}
      />
    )
  }
)
Input.displayName = "Input"

export { Input }
