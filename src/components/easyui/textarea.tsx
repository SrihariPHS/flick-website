'use client';
// easyui.site/components/form, the textarea

import React, { forwardRef } from 'react';
import { cn } from '../../lib/utils';

export interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  error?: string | boolean;
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className, error, disabled, ...props }, ref) => {
    return (
      <textarea
        ref={ref}
        disabled={disabled}
        className={cn(
          'w-full min-h-[90px] p-3 text-xs text-text-primary placeholder:text-text-subtle bg-surface-raised rounded-lg border transition-all duration-150 resize-y',
          'border-border hover:border-border-hover',
          'focus:bg-surface-raised focus:border-border-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--indicator-active)] focus-ring leading-relaxed',
          error && 'border-rose-500/50 focus:border-rose-500',
          disabled && 'opacity-30 cursor-not-allowed bg-surface',
          className
        )}
        {...props}
      />
    );
  }
);
Textarea.displayName = 'Textarea';
