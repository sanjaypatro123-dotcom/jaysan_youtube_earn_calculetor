import { Loader2, X } from 'lucide-react';

export interface ConfirmDialogProps {
  open: boolean;
  title: string;
  description: string;
  details?: Array<{ label: string; value: string }>;
  confirmLabel: string;
  isSubmitting?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmSaveModal({
  open,
  title,
  description,
  details,
  confirmLabel,
  isSubmitting = false,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#031A47]/60 backdrop-blur-xs"
    >
      <div className="w-full max-w-md bg-white rounded-3xl border border-[#E2E6ED] shadow-[0_24px_60px_-18px_rgba(5,43,113,0.45)] overflow-hidden">
        <div className="px-6 pt-6 pb-4 flex items-start justify-between gap-4 border-b border-[#E7EBF1]">
          <div>
            <h3
              id="confirm-modal-title"
              className="text-lg font-semibold text-[#052B71]"
            >
              {title}
            </h3>
            <p className="text-sm text-[#4A5568] mt-1 leading-relaxed">
              {description}
            </p>
          </div>
          <button
            type="button"
            disabled={isSubmitting}
            onClick={onCancel}
            aria-label="Close confirmation dialog"
            className="min-h-[40px] min-w-[40px] -mr-2 -mt-1 rounded-xl flex items-center justify-center text-[#4A5568] hover:text-[#052B71] hover:bg-[#F5F5F5] transition-colors cursor-pointer disabled:opacity-50"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {details && details.length > 0 && (
          <div className="px-6 py-4 bg-[#F5F5F5]/70 space-y-2.5 border-b border-[#E7EBF1]">
            {details.map((item) => (
              <div
                key={item.label}
                className="flex items-baseline justify-between gap-4 text-sm"
              >
                <span className="text-[#4A5568] shrink-0">{item.label}</span>
                <span className="font-mono-num font-semibold text-[#052B71] text-right break-all">
                  {item.value}
                </span>
              </div>
            ))}
          </div>
        )}

        <div className="px-6 py-4 flex items-center justify-end gap-2.5">
          <button
            type="button"
            disabled={isSubmitting}
            onClick={onCancel}
            className="min-h-[44px] px-4 rounded-xl text-sm font-semibold text-[#4A5568] bg-[#F5F5F5] hover:bg-[#E8ECF4] transition-colors cursor-pointer disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={isSubmitting}
            onClick={onConfirm}
            className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 rounded-xl text-sm font-semibold text-[#052B71] bg-[#EEA40C] hover:bg-[#F5B52B] transition-colors cursor-pointer disabled:opacity-60"
          >
            {isSubmitting && <Loader2 className="w-4 h-4 animate-spin" />}
            <span>{confirmLabel}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
