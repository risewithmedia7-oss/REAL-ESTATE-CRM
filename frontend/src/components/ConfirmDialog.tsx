import { useEffect, useRef } from 'react';
import { AlertTriangle, X } from 'lucide-react';

interface ConfirmDialogProps {
  open?: boolean;
  isOpen?: boolean;
  title: string;
  message?: string;
  description?: string;
  confirmLabel?: string;
  confirmText?: string;
  onConfirm: () => void;
  onCancel?: () => void;
  onClose?: () => void;
  variant?: 'danger' | 'default';
}

export default function ConfirmDialog({
  open,
  isOpen,
  title,
  message,
  description,
  confirmLabel = 'Confirm',
  confirmText,
  onConfirm,
  onCancel,
  onClose,
  variant = 'danger',
}: ConfirmDialogProps) {
  const cancelRef = useRef<HTMLButtonElement>(null);
  const visible = open ?? isOpen ?? false;
  const handleCancel = onCancel ?? onClose ?? (() => undefined);
  const body = message ?? description ?? '';
  const actionLabel = confirmText ?? confirmLabel;

  useEffect(() => {
    if (visible) cancelRef.current?.focus();
  }, [visible]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') handleCancel();
    };
    if (visible) document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [visible, handleCancel]);

  if (!visible) return null;

  return (
    <div className="fixed inset-0 z-[2100] flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-black/40 backdrop-blur-sm"
        onClick={handleCancel}
      />
      <div className="relative z-10 w-full max-w-sm rounded-[24px] bg-card border border-border p-6 shadow-xl">
        <div className="flex items-start gap-4">
          <div className={`flex-shrink-0 h-9 w-9 rounded-full flex items-center justify-center ${
            variant === 'danger' ? 'bg-red-50' : 'bg-muted'
          }`}>
            <AlertTriangle className={`h-5 w-5 ${
              variant === 'danger' ? 'text-red-500' : 'text-foreground'
            }`} />
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="text-base font-semibold text-foreground mb-1">{title}</h3>
            <p className="text-sm text-muted-foreground">{body}</p>
          </div>
          <button
            onClick={handleCancel}
            className="flex-shrink-0 p-1 rounded-md text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex gap-2 mt-5 justify-end">
          <button
            ref={cancelRef}
            onClick={handleCancel}
            className="btn-outline px-4 py-2 text-sm rounded-lg border border-border bg-transparent text-foreground hover:bg-muted transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            className={`px-4 py-2 text-sm rounded-lg font-medium text-white transition-colors ${
              variant === 'danger'
                ? 'bg-red-600 hover:bg-red-700'
                : 'bg-primary hover:brightness-110'
            }`}
            style={variant !== 'danger' ? { background: 'hsl(var(--primary))' } : undefined}
          >
            {actionLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
