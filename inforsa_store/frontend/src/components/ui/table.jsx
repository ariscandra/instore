import { cn } from '../../lib/utils';

function Table({ className, ...props }) {
  return (
    <div className="w-full overflow-x-auto rounded-2xl border border-hairline">
      <table className={cn('w-full caption-bottom border-collapse text-sm', className)} {...props} />
    </div>
  );
}

function TableHeader({ className, ...props }) {
  return <thead className={cn('bg-backing', className)} {...props} />;
}

function TableBody({ className, ...props }) {
  return <tbody className={cn('[&_tr:last-child]:border-0', className)} {...props} />;
}

function TableRow({ className, ...props }) {
  return (
    <tr
      className={cn('border-b border-hairline transition hover:bg-ink/[0.03]', className)}
      {...props}
    />
  );
}

function TableHead({ className, ...props }) {
  return (
    <th
      className={cn(
        'h-11 px-3 text-left align-middle text-xs font-medium uppercase tracking-wide text-muted',
        className,
      )}
      {...props}
    />
  );
}

function TableCell({ className, ...props }) {
  return <td className={cn('px-3 py-3 align-middle text-ink', className)} {...props} />;
}

function TableCaption({ className, ...props }) {
  return <caption className={cn('mt-3 text-sm text-muted', className)} {...props} />;
}

export { Table, TableHeader, TableBody, TableRow, TableHead, TableCell, TableCaption };
