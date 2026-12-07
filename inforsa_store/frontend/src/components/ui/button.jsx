import * as React from 'react';
import { Slot } from '@radix-ui/react-slot';
import { cva } from 'class-variance-authority';
import { cn } from '../../lib/utils';

const buttonVariants = cva(
  'inline-flex h-11 items-center justify-center gap-2 whitespace-nowrap rounded-xl px-5 text-sm font-medium transition-[transform,background-color,border-color,color] duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink disabled:pointer-events-none disabled:opacity-55 active:scale-[0.97] [&_svg]:pointer-events-none [&_svg]:shrink-0',
  {
    variants: {
      variant: {
        specular:
          'border border-hairline bg-surface text-ink shadow-[inset_0_1px_0_rgba(255,255,255,0.18)] hover:bg-backing',
        outline:
          'border border-hairline bg-transparent text-ink hover:border-ink/30 hover:bg-ink/5',
        ghost: 'border border-transparent bg-transparent text-muted hover:bg-ink/5 hover:text-ink',
        destructive:
          'border border-transparent bg-red-600 text-white hover:bg-red-700 focus-visible:outline-red-600',
      },
      size: {
        sm: 'h-10 px-4 text-sm',
        md: 'h-11 px-5',
        lg: 'h-12 px-7 text-base',
        icon: 'h-11 w-11 px-0',
      },
    },
    defaultVariants: {
      variant: 'specular',
      size: 'md',
    },
  },
);

const Button = React.forwardRef(
  ({ className, variant, size, asChild = false, type = 'button', ...props }, ref) => {
    const Comp = asChild ? Slot : 'button';
    return (
      <Comp
        ref={ref}
        type={asChild ? undefined : type}
        className={cn(buttonVariants({ variant, size }), className)}
        {...props}
      />
    );
  },
);
Button.displayName = 'Button';

export { Button };
