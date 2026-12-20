import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type ButtonHTMLAttributes,
  type ReactNode,
} from 'react'
import { createPortal } from 'react-dom'
import { X } from 'lucide-react'

export function cn(...parts: Array<string | false | null | undefined>): string {
  return parts.filter(Boolean).join(' ')
}

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger'
type Size = 'sm' | 'md' | 'lg'

const VARIANTS: Record<Variant, string> = {
  primary:
    'bg-[#0f172a] text-white hover:bg-[#1e293b] active:bg-black disabled:bg-[#cbd5e1] disabled:text-white shadow-sm',
  secondary:
    'bg-white text-[#0f172a] border border-[#e2e8f0] hover:border-[#cbd5e1] hover:bg-[#f8fafc] disabled:text-[#64748b]',
  ghost: 'bg-transparent text-[#475569] hover:bg-[#0f172a]/[0.05] disabled:text-[#cbd5e1]',
  danger: 'bg-transparent text-[#dc2626] hover:bg-[#fef2f2] border border-transparent hover:border-[#fecaca]',
}

const SIZES: Record<Size, string> = {
  sm: 'h-8 px-3 text-[12px] rounded-lg gap-1.5',
  md: 'h-10 px-4 text-[13px] rounded-[10px] gap-2',
  lg: 'h-12 px-5 text-[14px] rounded-xl gap-2',
}

export function Button({
  variant = 'secondary',
  size = 'md',
  className,
  children,
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant; size?: Size }) {
  return (
    <button
      {...rest}
      className={cn(
        'inline-flex select-none items-center justify-center font-medium transition-[background-color,border-color,color,box-shadow] duration-150 disabled:cursor-not-allowed',
        VARIANTS[variant],
        SIZES[size],
        className,
      )}
    >
      {children}
    </button>
  )
}

export function IconButton({
  label,
  active,
  className,
  children,
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & { label: string; active?: boolean }) {
  return (
    <button
      {...rest}
      aria-label={label}
      title={label}
      className={cn(
        'inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[#475569] transition-colors duration-150',
        'hover:bg-[#0f172a]/[0.06] hover:text-[#0f172a] disabled:pointer-events-none disabled:text-[#cbd5e1]',
        active && 'bg-[#0f172a] text-white hover:bg-[#0f172a] hover:text-white',
        className,
      )}
    >
      {children}
    </button>
  )
}

export function Label({ children, className, htmlFor }: { children: ReactNode; className?: string; htmlFor?: string }) {
  return (
    <label
      htmlFor={htmlFor}
      className={cn('mb-1.5 block text-[10.5px] font-semibold uppercase tracking-[0.09em] text-[#64748b]', className)}
    >
      {children}
    </label>
  )
}

export function TextField({
  value,
  onChange,
  placeholder,
  id,
  maxLength,
  className,
  onBlur,
  autoFocus,
  ariaLabel,
}: {
  value: string
  onChange: (v: string) => void
  placeholder?: string
  id?: string
  maxLength?: number
  className?: string
  onBlur?: () => void
  autoFocus?: boolean
  ariaLabel?: string
}) {
  return (
    <input
      id={id}
      aria-label={ariaLabel}
      autoFocus={autoFocus}
      value={value}
      maxLength={maxLength}
      onBlur={onBlur}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      className={cn(
        'h-10 w-full rounded-[10px] border border-[#e2e8f0] bg-white px-3 text-[13px] text-[#0f172a]',
        'placeholder:text-[#64748b] focus:border-[#3b82f6] focus:outline-none focus:ring-2 focus:ring-[#3b82f6]/25',
        className,
      )}
    />
  )
}

export function TextArea({
  value,
  onChange,
  placeholder,
  rows = 3,
  id,
  maxLength,
  ariaLabel,
}: {
  value: string
  onChange: (v: string) => void
  placeholder?: string
  rows?: number
  id?: string
  maxLength?: number
  ariaLabel?: string
}) {
  return (
    <textarea
      id={id}
      aria-label={ariaLabel}
      value={value}
      rows={rows}
      maxLength={maxLength}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      className={cn(
        'w-full resize-none rounded-[10px] border border-[#e2e8f0] bg-white px-3 py-2.5 text-[13px] leading-[1.5] text-[#0f172a]',
        'placeholder:text-[#64748b] focus:border-[#3b82f6] focus:outline-none focus:ring-2 focus:ring-[#3b82f6]/25',
      )}
    />
  )
}

export function Segmented<T extends string>({
  options,
  value,
  onChange,
  size = 'md',
  ariaLabel,
}: {
  options: Array<{ value: T; label: string; icon?: ReactNode }>
  value: T
  onChange: (v: T) => void
  size?: 'sm' | 'md'
  ariaLabel?: string
}) {
  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className={cn('inline-flex items-center gap-1 rounded-[10px] bg-[#eef1f5] p-1', size === 'sm' ? 'h-8' : 'h-9')}
    >
      {options.map((o) => {
        const selected = o.value === value
        return (
          <button
            key={o.value}
            role="tab"
            aria-selected={selected}
            onClick={() => onChange(o.value)}
            className={cn(
              'inline-flex flex-1 items-center justify-center gap-1.5 rounded-[7px] px-2.5 text-[12px] font-medium transition-all duration-150',
              size === 'sm' ? 'h-6' : 'h-7',
              selected ? 'bg-white text-[#0f172a] shadow-[0_1px_2px_rgba(15,23,42,0.10)]' : 'text-[#64748b] hover:text-[#0f172a]',
            )}
          >
            {o.icon}
            {o.label}
          </button>
        )
      })}
    </div>
  )
}

export function Switch({
  checked,
  onChange,
  label,
}: {
  checked: boolean
  onChange: (v: boolean) => void
  label: string
}) {
  return (
    <button
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={cn(
        'relative h-[22px] w-[38px] shrink-0 rounded-full transition-colors duration-200',
        checked ? 'bg-[#2563eb]' : 'bg-[#cbd5e1]',
      )}
    >
      <span
        className={cn(
          'absolute left-0 top-[2px] h-[18px] w-[18px] rounded-full bg-white shadow-sm transition-transform duration-200',
          checked ? 'translate-x-[18px]' : 'translate-x-[2px]',
        )}
      />
    </button>
  )
}

export function Spinner({ className }: { className?: string }) {
  return (
    <span
      className={cn('inline-block h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent', className)}
      aria-hidden
    />
  )
}

export function Skeleton({ className }: { className?: string }) {
  return <div className={cn('relative overflow-hidden rounded-md bg-[#e6eaf0] shimmer', className)} aria-hidden />
}

/* ---------------------------------- toasts --------------------------------- */

interface ToastItem {
  id: number
  message: string
  kind: 'default' | 'error' | 'success'
}

const ToastCtx = createContext<{ push: (message: string, kind?: ToastItem['kind']) => void } | null>(null)

export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([])
  const counter = useRef(0)

  const push = useCallback((message: string, kind: ToastItem['kind'] = 'default') => {
    counter.current += 1
    const id = counter.current
    setItems((list) => [...list.slice(-2), { id, message, kind }])
    window.setTimeout(() => setItems((list) => list.filter((t) => t.id !== id)), 3800)
  }, [])

  const value = useMemo(() => ({ push }), [push])

  return (
    <ToastCtx.Provider value={value}>
      {children}
      <div className="pointer-events-none fixed inset-x-0 bottom-20 z-[80] flex flex-col items-center gap-2 px-4 sm:bottom-6">
        {items.map((t) => (
          <div
            key={t.id}
            role="status"
            aria-live="polite"
            className={cn(
              'rise pointer-events-auto max-w-[420px] rounded-xl px-3.5 py-2.5 text-[12.5px] font-medium shadow-[0_12px_32px_-12px_rgba(15,23,42,0.45)]',
              t.kind === 'error'
                ? 'bg-[#7f1d1d] text-white'
                : t.kind === 'success'
                  ? 'bg-[#14532d] text-white'
                  : 'bg-[#0f172a] text-white',
            )}
          >
            {t.message}
          </div>
        ))}
      </div>
    </ToastCtx.Provider>
  )
}

export function useToast() {
  const ctx = useContext(ToastCtx)
  if (!ctx) throw new Error('useToast outside provider')
  return ctx.push
}

/* --------------------------------- dialogs --------------------------------- */

export function Dialog({
  open,
  onClose,
  title,
  description,
  children,
  footer,
  width = 'max-w-[520px]',
}: {
  open: boolean
  onClose: () => void
  title: string
  description?: string
  children: ReactNode
  footer?: ReactNode
  width?: string
}) {
  const ref = useRef<HTMLDivElement>(null)
  const titleId = useId()

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', onKey)
    const previous = document.activeElement as HTMLElement | null
    window.setTimeout(() => {
      const first = ref.current?.querySelector<HTMLElement>('button, [href], input, textarea, [tabindex]:not([tabindex="-1"])')
      first?.focus()
    }, 30)
    return () => {
      document.removeEventListener('keydown', onKey)
      previous?.focus?.()
    }
  }, [open, onClose])

  if (!open) return null

  return createPortal(
    <div className="fixed inset-0 z-[70] flex items-end justify-center bg-[#0f172a]/35 p-0 backdrop-blur-[2px] sm:items-center sm:p-6">
      <div
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className={cn(
          'rise flex max-h-[92dvh] w-full flex-col overflow-hidden rounded-t-2xl bg-white shadow-[0_30px_80px_-24px_rgba(15,23,42,0.5)] sm:rounded-2xl',
          width,
        )}
      >
        <div className="flex items-start justify-between gap-4 border-b border-[#eef1f5] px-5 py-4">
          <div>
            <h2 id={titleId} className="text-[15px] font-semibold text-[#0f172a]">
              {title}
            </h2>
            {description ? <p className="mt-1 text-[12.5px] leading-[1.5] text-[#64748b]">{description}</p> : null}
          </div>
          <IconButton label="Close" onClick={onClose} className="-mr-1 -mt-1">
            <X size={15} />
          </IconButton>
        </div>
        <div className="thin-scroll min-h-0 flex-1 overflow-y-auto px-5 py-4">{children}</div>
        {footer ? <div className="border-t border-[#eef1f5] px-5 py-3.5">{footer}</div> : null}
      </div>
    </div>,
    document.body,
  )
}
