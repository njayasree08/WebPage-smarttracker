import React from 'react'

/**
 * variant: 'primary' | 'secondary' | 'ghost' | 'danger'
 * size:    'sm' | 'md' | 'lg'
 */
export default function Button({
  variant  = 'primary',
  size     = 'md',
  loading  = false,
  className = '',
  children,
  disabled,
  ...props
}) {
  const sizes = {
    sm: 'px-3 py-1.5 text-xs rounded-lg',
    md: 'px-4 py-2.5 text-sm rounded-xl',
    lg: 'px-6 py-3   text-sm rounded-xl',
  }

  const variants = {
    primary: {
      style: { background: 'linear-gradient(135deg,#06b6d4,#8b5cf6)', boxShadow: '0 6px 20px rgba(6,182,212,0.22)' },
      className: 'text-white hover:brightness-110 active:scale-[0.98]',
    },
    secondary: {
      style: { background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)' },
      className: 'text-slate-200 hover:bg-white/10',
    },
    ghost: {
      style: {},
      className: 'text-slate-400 hover:text-slate-200 hover:bg-white/5',
    },
    danger: {
      style: { background: 'rgba(239,68,68,0.12)', border: '1px solid rgba(239,68,68,0.25)' },
      className: 'text-red-400 hover:bg-red-500/20',
    },
  }

  const v = variants[variant] ?? variants.primary

  return (
    <button
      {...props}
      disabled={disabled || loading}
      style={v.style}
      className={`
        inline-flex items-center justify-center gap-2 font-semibold transition-all
        disabled:opacity-50 disabled:cursor-not-allowed
        ${sizes[size] ?? sizes.md}
        ${v.className}
        ${className}
      `}
    >
      {loading && <span className="spinner" />}
      {children}
    </button>
  )
}
