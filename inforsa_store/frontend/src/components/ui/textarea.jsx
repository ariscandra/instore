import { forwardRef } from 'react';
import { cn } from '../../lib/utils';

const Textarea = forwardRef(function Textarea({ className, rows = 3, ...props }, ref) {
  return (
    <textarea
      ref={ref}
      rows={rows}
      className={cn(
        'w-full resize-y rounded-xl border border-hairline bg-canvas px-3 py-3 text-base leading-relaxed text-ink transition',
        'placeholder:text-muted/70 hover:border-ink/25 focus:border-ink/40 focus:outline-none focus:ring-2 focus:ring-ink/20',
        'aria-[invalid=true]:border-ink/60 disabled:opacity-50',
        className,
      )}
      {...props}
    />
  );
});

export { Textarea };
