import { forwardRef } from 'react';
import { cn } from '../../lib/utils';

const Select = forwardRef(function Select({ className, children, ...props }, ref) {
  return (
    <select
      ref={ref}
      className={cn(
        'h-11 w-full rounded-xl border border-hairline bg-canvas px-3 pr-9 text-base text-ink transition',
        'hover:border-ink/25 focus:border-ink/40 focus:outline-none focus:ring-2 focus:ring-ink/20',
        'aria-[invalid=true]:border-ink/60 disabled:opacity-50',
        className,
      )}
      {...props}
    >
      {children}
    </select>
  );
});

export { Select };
