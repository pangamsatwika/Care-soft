import { AlertTriangle, CheckCircle2, Info, XCircle } from 'lucide-react';

const MODAL_ICONS = {
  success: { Icon: CheckCircle2, color: '#16a34a', bg: '#dcfce7' },
  error: { Icon: XCircle, color: '#dc2626', bg: '#fee2e2' },
  warning: { Icon: AlertTriangle, color: '#ea580c', bg: '#ffedd5' },
  info: { Icon: Info, color: '#0284c7', bg: '#e0f2fe' },
};

export default function FeedbackModal({
  open,
  type = 'success',
  title,
  message,
  primaryLabel = 'Continue',
  onPrimary,
  secondaryLabel,
  onSecondary,
}) {
  if (!open) return null;
  const config = MODAL_ICONS[type] || MODAL_ICONS.info;
  const Icon = config.Icon;

  return (
    <div className="cs-modal-backdrop" role="dialog" aria-modal="true">
      <div className="cs-modal-card">
        <div
          className="mx-auto mb-3 d-inline-flex align-items-center justify-content-center rounded-circle"
          style={{ width: 68, height: 68, background: config.bg, color: config.color }}
        >
          <Icon size={34} />
        </div>
        <h4 className="fw-bold mb-2">{title}</h4>
        <p className="text-secondary mb-4" style={{ lineHeight: 1.55 }}>
          {message}
        </p>
        <div className="d-flex flex-column flex-sm-row gap-2 justify-content-center">
          {secondaryLabel && (
            <button type="button" className="btn btn-cs-outline" onClick={onSecondary}>
              {secondaryLabel}
            </button>
          )}
          <button type="button" className="btn btn-cs-primary" onClick={onPrimary}>
            {primaryLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
