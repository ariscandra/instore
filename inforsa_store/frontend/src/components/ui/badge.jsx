import { cva } from 'class-variance-authority';
import { cn } from '../../lib/utils';

const badgeVariants = cva(
  'inline-flex min-h-6 items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[0.6875rem] font-medium leading-tight whitespace-nowrap',
  {
    variants: {
      variant: {
        neutral: 'border-hairline bg-canvas text-muted',
        outline: 'border-hairline bg-transparent text-ink',
        solid: 'border-transparent bg-ink text-canvas',
        quiet: 'border-hairline bg-backing text-quiet',
      },
    },
    defaultVariants: { variant: 'neutral' },
  },
);

function Badge({ className, variant, dot = false, children, ...props }) {
  return (
    <span className={cn(badgeVariants({ variant }), className)} {...props}>
      {dot ? (
        <span
          className={cn(
            'h-1.5 w-1.5 shrink-0 rounded-full',
            variant === 'solid' ? 'bg-canvas' : 'bg-current',
          )}
          aria-hidden="true"
        />
      ) : null}
      {children}
    </span>
  );
}

export { Badge };
