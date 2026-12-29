import { useEffect } from 'react';
import { AlertTriangle, Bell, CheckCircle2, Info, X, XCircle } from 'lucide-react';
import { useApp } from '../context/AppContext';

const STYLE_MAP = {
  success: { Icon: CheckCircle2, color: '#16a34a', bg: '#dcfce7' },
  danger: { Icon: XCircle, color: '#dc2626', bg: '#fee2e2' },
  warning: { Icon: AlertTriangle, color: '#ea580c', bg: '#ffedd5' },
  info: { Icon: Info, color: '#0284c7', bg: '#e0f2fe' },
};

function ToastItem({ toast, onDismiss }) {
  useEffect(() => {
    const timer = setTimeout(() => {
      onDismiss(toast.id);
    }, toast.duration || 6000);
    return () => clearTimeout(timer);
  }, [toast.id, toast.duration, onDismiss]);

  const style = STYLE_MAP[toast.type] || { Icon: Bell, color: '#0d9488', bg: '#e6f7f5' };
  const Icon = style.Icon;

  return (
    <div className={`cs-toast-item toast-${toast.type || 'info'}`} role="alert" aria-live="assertive">
      <div className="d-flex align-items-start gap-2">
        <div
          className="rounded-3 d-inline-flex align-items-center justify-content-center flex-shrink-0"
          style={{ width: 34, height: 34, background: style.bg, color: style.color }}
        >
          <Icon size={18} />
        </div>
        <div className="flex-grow-1 min-w-0">
          <div className="fw-bold small" style={{ color: '#0b2545' }}>
            {toast.title}
          </div>
          <div className="text-secondary mt-1" style={{ fontSize: '0.84rem', lineHeight: 1.45 }}>
            {toast.message}
          </div>
        </div>
        <button
          type="button"
          className="btn btn-sm p-1 text-muted flex-shrink-0"
          onClick={() => onDismiss(toast.id)}
          aria-label="Close notification"
        >
          <X size={16} />
        </button>
      </div>
    </div>
  );
}

export default function NotificationToast() {
  const { activeToasts, dismissToast } = useApp();

  if (activeToasts.length === 0) return null;

  return (
    <div className="cs-toast-stack">
      {activeToasts.map((toast) => (
        <ToastItem key={toast.id} toast={toast} onDismiss={dismissToast} />
      ))}
    </div>
  );
}
