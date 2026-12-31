import React from 'react';
import { cva } from 'class-variance-authority';
import { cn } from '@/lib/utils';

const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-xl font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary disabled:pointer-events-none disabled:opacity-50',
  {
    variants: {
      variant: {
        default: 'bg-primary text-primary-foreground hover:opacity-90 shadow-sm',
        ai: 'bg-ai text-ai-foreground hover:opacity-90 shadow-sm',
        outline: 'border border-border bg-card text-main hover:bg-muted',
        ghost: 'text-main hover:bg-muted',
        subtle: 'bg-muted text-main hover:bg-border/70',
        correct: 'bg-correct/15 text-correct hover:bg-correct/25 border border-correct/30',
        adjust: 'bg-adjust/15 text-adjust hover:bg-adjust/25 border border-adjust/30',
        unsafe: 'bg-unsafe text-white hover:opacity-90',
      },
      size: {
        sm: 'h-9 px-3.5 text-sm',
        default: 'h-11 px-5 text-sm',
        lg: 'h-12 px-6 text-base',
        icon: 'h-11 w-11',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  }
);

export const Button = React.forwardRef(
  ({ className, variant, size, type = 'button', ...props }, ref) => (
    <button
      ref={ref}
      type={type}
      className={cn(buttonVariants({ variant, size }), className)}
      {...props}
    />
  )
);
Button.displayName = 'Button';
