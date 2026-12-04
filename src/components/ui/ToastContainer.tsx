import { X } from 'lucide-react';
import { useOdesk } from '../../context/OdeskContext';

const DOT_BY_TONE = {
  success: '#16A34A',
  error: '#DC2626',
  info: '#1D35B3',
} as const;

export function ToastContainer() {
  const { toasts, dismissToast } = useOdesk();

  if (toasts.length === 0) return null;

  return (
    <div
      className="fixed bottom-4 right-4 z-50 flex flex-col gap-2 max-w-sm w-[calc(100vw-2rem)]"
      aria-live="polite"
    >
      {toasts.map((toast) => (
        <div
          key={toast.id}
          role="status"
          className="odesk-toast-enter flex items-center justify-between gap-3 rounded-lg bg-white border border-black/[0.1] px-4 py-3 text-sm text-[#171717] shadow-[0_8px_24px_rgba(0,0,0,0.06)]"
        >
          <span className="flex items-center gap-2.5 min-w-0">
            <span
              className="w-1.5 h-1.5 rounded-full shrink-0"
              style={{ backgroundColor: DOT_BY_TONE[toast.tone] }}
              aria-hidden="true"
            />
            <span className="truncate">{toast.message}</span>
          </span>
          <button
            type="button"
            onClick={() => dismissToast(toast.id)}
            aria-label="Fechar aviso"
            className="text-[#737373] hover:text-[#171717] transition-colors duration-150 shrink-0"
          >
            <X size={14} strokeWidth={1.5} />
          </button>
        </div>
      ))}
    </div>
  );
}
