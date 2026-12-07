import { forwardRef } from 'react';
import * as LabelPrimitive from '@radix-ui/react-label';
import { cn } from '../../lib/utils';

const Label = forwardRef(function Label({ className, ...props }, ref) {
  return (
    <LabelPrimitive.Root
      ref={ref}
      className={cn('mb-1.5 block text-sm font-medium leading-snug text-ink', className)}
      {...props}
    />
  );
});

export { Label };
