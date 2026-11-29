import React, { useEffect } from 'react';
import { X } from 'lucide-react';

interface ModalProps {
  open: boolean;
  onClose: () => void;
  title?: string;
  subtitle?: string;
  maxWidth?: string;
  children: React.ReactNode;
}

export function Modal({
  open,
  onClose,
  title,
  subtitle,
  maxWidth = 'max-w-lg',
  children,
}: ModalProps) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto"
      style={{ backgroundColor: 'var(--mv-scrim)', backdropFilter: 'blur(6px)' }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      role="dialog"
      aria-modal="true"
    >
      <div
        className={`w-full ${maxWidth} rounded-2xl border p-6 md:p-8 shadow-2xl my-8 relative`}
        style={{
          backgroundColor: 'var(--mv-card)',
          borderColor: 'var(--mv-border)',
          color: 'var(--mv-ink)',
        }}
      >
        <div className="flex items-start justify-between gap-4 mb-5">
          <div>
            {subtitle && <p className="mv-eyebrow mb-1">{subtitle}</p>}
            {title && (
              <h2 className="font-serif-display text-2xl md:text-3xl font-medium leading-tight">
                {title}
              </h2>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="w-10 h-10 rounded-full border flex items-center justify-center shrink-0 transition-opacity hover:opacity-75 cursor-pointer"
            style={{ borderColor: 'var(--mv-border)', color: 'var(--mv-ink)' }}
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
