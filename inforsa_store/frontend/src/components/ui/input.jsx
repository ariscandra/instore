import { forwardRef } from 'react';
import { cn } from '../../lib/utils';

const Input = forwardRef(function Input({ className, type = 'text', ...props }, ref) {
  return (
    <input
      ref={ref}
      type={type}
      className={cn(
        'h-11 w-full rounded-xl border border-hairline bg-canvas px-3 text-base text-ink transition',
        'placeholder:text-muted/70 hover:border-ink/25 focus:border-ink/40 focus:outline-none focus:ring-2 focus:ring-ink/20',
        'aria-[invalid=true]:border-ink/60 disabled:opacity-50',
        className,
      )}
      {...props}
    />
  );
});

export { Input };
