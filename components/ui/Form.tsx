'use client';

import { useId, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes, type TextareaHTMLAttributes } from 'react';
import { Search, Star } from 'lucide-react';
import { cn } from '@/lib/utils';

export function Field({
  label,
  error,
  hint,
  required,
  children,
  className,
  htmlFor,
}: {
  label: string;
  error?: string;
  hint?: string;
  required?: boolean;
  children: ReactNode;
  className?: string;
  htmlFor?: string;
}) {
  return (
    <div className={className}>
      <label className="label" htmlFor={htmlFor}>
        {label}
        {required && <span className="ml-0.5 text-brand-600" aria-hidden>*</span>}
      </label>
      {children}
      {error ? (
        <p className="mt-1 text-xs font-medium text-brand-700" role="alert">
          {error}
        </p>
      ) : hint ? (
        <p className="mt-1 text-xs text-ink-400">{hint}</p>
      ) : null}
    </div>
  );
}

type Common = { label: string; error?: string; hint?: string; wrapperClassName?: string };

export function TextInput({ label, error, hint, wrapperClassName, className, required, id, ...rest }: Common & InputHTMLAttributes<HTMLInputElement>) {
  const auto = useId();
  const inputId = id ?? auto;
  return (
    <Field label={label} error={error} hint={hint} required={required} className={wrapperClassName} htmlFor={inputId}>
      <input id={inputId} className={cn('input', error && 'input-error', className)} aria-invalid={!!error || undefined} required={required} {...rest} />
    </Field>
  );
}

export function TextArea({ label, error, hint, wrapperClassName, className, required, id, ...rest }: Common & TextareaHTMLAttributes<HTMLTextAreaElement>) {
  const auto = useId();
  const inputId = id ?? auto;
  return (
    <Field label={label} error={error} hint={hint} required={required} className={wrapperClassName} htmlFor={inputId}>
      <textarea id={inputId} rows={4} className={cn('input resize-y', error && 'input-error', className)} aria-invalid={!!error || undefined} required={required} {...rest} />
    </Field>
  );
}

export function SelectInput({
  label,
  error,
  hint,
  wrapperClassName,
  className,
  options,
  placeholder,
  required,
  id,
  ...rest
}: Common & SelectHTMLAttributes<HTMLSelectElement> & { options: { value: string; label: string; disabled?: boolean }[]; placeholder?: string }) {
  const auto = useId();
  const inputId = id ?? auto;
  return (
    <Field label={label} error={error} hint={hint} required={required} className={wrapperClassName} htmlFor={inputId}>
      <select id={inputId} className={cn('input pr-8', error && 'input-error', className)} aria-invalid={!!error || undefined} required={required} {...rest}>
        {placeholder !== undefined && <option value="">{placeholder}</option>}
        {options.map((o) => (
          <option key={o.value} value={o.value} disabled={o.disabled}>
            {o.label}
          </option>
        ))}
      </select>
    </Field>
  );
}

/** Compact select used in filter bars. */
export function FilterSelect({
  value,
  onChange,
  options,
  label,
  className,
}: {
  value: string;
  onChange: (v: string) => void;
  options: { value: string; label: string }[];
  label: string;
  className?: string;
}) {
  return (
    <select aria-label={label} value={value} onChange={(e) => onChange(e.target.value)} className={cn('input h-9 w-auto py-1.5 pr-8 text-sm', className)}>
      {options.map((o) => (
        <option key={o.value} value={o.value}>
          {o.label}
        </option>
      ))}
    </select>
  );
}

export function StarRating({ value, onChange, label, size = 'md' }: { value: number; onChange?: (v: number) => void; label: string; size?: 'sm' | 'md' }) {
  const s = size === 'sm' ? 'h-3.5 w-3.5' : 'h-6 w-6';
  if (!onChange) {
    return (
      <span className="inline-flex items-center gap-0.5" aria-label={`${label}: ${value.toFixed(1)} of 5`}>
        {[1, 2, 3, 4, 5].map((n) => (
          <Star key={n} className={cn(s, n <= Math.round(value) ? 'fill-marigold-500 text-marigold-500' : 'text-paper-300')} aria-hidden />
        ))}
      </span>
    );
  }
  return (
    <div role="radiogroup" aria-label={label} className="inline-flex items-center gap-1">
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          type="button"
          role="radio"
          aria-checked={value === n}
          aria-label={`${n} star${n > 1 ? 's' : ''}`}
          onClick={() => onChange(n)}
          className="rounded p-0.5 transition-transform hover:scale-110"
        >
          <Star className={cn(s, n <= value ? 'fill-marigold-500 text-marigold-500' : 'text-paper-300 hover:text-marigold-300')} aria-hidden />
        </button>
      ))}
    </div>
  );
}

export function SearchInput({ value, onChange, placeholder = 'Search…', className }: { value: string; onChange: (v: string) => void; placeholder?: string; className?: string }) {
  return (
    <div className={cn('relative', className)}>
      <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-300" aria-hidden />
      <input type="search" value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} aria-label={placeholder} className="input h-9 pl-9" />
    </div>
  );
}
