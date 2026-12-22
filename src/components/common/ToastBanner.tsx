import React from 'react'
import { CheckCircle2, Info, X } from 'lucide-react'

export interface ToastMessage {
  id: string
  text: string
  tone?: 'lime' | 'neutral'
}

interface ToastBannerProps {
  toast: ToastMessage | null
  onDismiss: () => void
}

export const ToastBanner: React.FC<ToastBannerProps> = ({ toast, onDismiss }) => {
  if (!toast) return null

  const isLime = (toast.tone || 'lime') === 'lime'

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-24 right-5 z-50 max-w-sm rounded-2xl bg-[#0C0D10]/95 backdrop-blur-xl border border-[#C6F432]/40 px-4 py-3 shadow-2xl flex items-center gap-3 animate-meteor-land"
    >
      {isLime ? (
        <CheckCircle2 className="w-4 h-4 text-[#C6F432] shrink-0" strokeWidth={2} />
      ) : (
        <Info className="w-4 h-4 text-[#7A7E87] shrink-0" strokeWidth={1.75} />
      )}
      <span className="font-mono-data text-xs text-[#F5F5F0] leading-snug">
        {toast.text}
      </span>
      <button
        type="button"
        onClick={onDismiss}
        aria-label="Dismiss notification"
        className="text-[#7A7E87] hover:text-[#F5F5F0] shrink-0"
      >
        <X className="w-3.5 h-3.5" />
      </button>
    </div>
  )
}
