import React, { useEffect, useState } from 'react'
import { GraduationCap, Sparkles, X } from 'lucide-react'
import { HOSTELS, type StudentProfile } from '@/data/campusData'

interface AuthModalProps {
  open: boolean
  defaultHostelId?: string
  pendingOrderCheckout?: boolean
  onClose: () => void
  onSubmit: (profile: StudentProfile) => Promise<void>
}

export const AuthModal: React.FC<AuthModalProps> = ({
  open,
  defaultHostelId = 'H7',
  pendingOrderCheckout = false,
  onClose,
  onSubmit,
}) => {
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [hostel, setHostel] = useState(defaultHostelId)
  const [room, setRoom] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (open) {
      setHostel(defaultHostelId)
      setError('')
    }
  }, [open, defaultHostelId])

  if (!open) return null

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!name.trim() || !phone.trim() || !room.trim()) {
      setError('Please enter your name, phone/email, and room number.')
      return
    }
    setError('')
    setSubmitting(true)
    try {
      await onSubmit({
        name: name.trim(),
        phone: phone.trim(),
        hostel,
        room: room.trim().toUpperCase(),
      })
    } finally {
      setSubmitting(false)
    }
  }

  const handleQuickDemo = async () => {
    const demo: StudentProfile = {
      name: 'Aarav Sharma',
      phone: '9876543210',
      hostel: defaultHostelId || 'H7',
      room: 'B-204',
    }
    setName(demo.name)
    setPhone(demo.phone)
    setHostel(demo.hostel)
    setRoom(demo.room)
    setError('')
    setSubmitting(true)
    try {
      await onSubmit(demo)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-black/80 backdrop-blur-sm"
        onClick={onClose}
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Student Login"
        className="relative w-full max-w-md rounded-2xl bg-[#0C0D10] border border-white/[0.12] p-7 sm:p-8 shadow-2xl space-y-6"
      >
        <div className="flex items-start justify-between gap-4">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#C6F432]/10 border border-[#C6F432]/30 font-mono-data text-[10px] uppercase tracking-widest text-[#C6F432]">
              <GraduationCap className="w-3.5 h-3.5" strokeWidth={1.75} />
              <span>Campus Student Login</span>
            </div>
            <h3 className="font-serif-editorial text-3xl text-[#F5F5F0]">
              {pendingOrderCheckout ? 'Sign in to Lock Batch' : 'Welcome to CampusDrop'}
            </h3>
            <p className="text-xs text-[#7A7E87]">
              Separate from Swiggy Live Data (OTP) — links your hostel gate & room to your QR pass.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close login modal"
            className="p-2 rounded-full bg-[#131418] border border-white/[0.08] text-[#7A7E87] hover:text-[#F5F5F0]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* 1-Click Quick Demo Login */}
        <button
          type="button"
          onClick={() => void handleQuickDemo()}
          disabled={submitting}
          className="w-full py-3 rounded-xl bg-[#C6F432]/12 border border-[#C6F432]/40 hover:bg-[#C6F432]/20 text-[#C6F432] font-mono-data text-xs font-medium inline-flex items-center justify-center gap-2 transition-all disabled:opacity-60"
        >
          <Sparkles className="w-3.5 h-3.5" strokeWidth={2} />
          <span>Quick Demo Student Login (Aarav · {defaultHostelId} · B-204)</span>
        </button>

        <div className="flex items-center gap-3 text-[10px] font-mono-data uppercase tracking-widest text-[#7A7E87]">
          <div className="flex-1 h-[1px] bg-white/[0.08]" />
          <span>or enter details</span>
          <div className="flex-1 h-[1px] bg-white/[0.08]" />
        </div>

        <form onSubmit={(e) => void handleFormSubmit(e)} className="space-y-4">
          <div className="space-y-1.5">
            <label className="block font-mono-data text-[10px] uppercase tracking-widest text-[#7A7E87]">
              Full Name
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., Aarav Sharma"
              className="w-full px-4 py-2.5 rounded-xl bg-[#131418] border border-white/[0.1] focus:border-[#C6F432]/60 focus:outline-none text-sm text-[#F5F5F0] placeholder:text-[#7A7E87]"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block font-mono-data text-[10px] uppercase tracking-widest text-[#7A7E87]">
              Phone / College Email
            </label>
            <input
              type="text"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="e.g., 9876543210 or name@college.edu"
              className="w-full px-4 py-2.5 rounded-xl bg-[#131418] border border-white/[0.1] focus:border-[#C6F432]/60 focus:outline-none text-sm text-[#F5F5F0] placeholder:text-[#7A7E87]"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="block font-mono-data text-[10px] uppercase tracking-widest text-[#7A7E87]">
                Default Hostel
              </label>
              <select
                value={hostel}
                onChange={(e) => setHostel(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#131418] border border-white/[0.1] focus:border-[#C6F432]/60 focus:outline-none text-sm text-[#F5F5F0]"
              >
                {HOSTELS.map((h) => (
                  <option key={h.id} value={h.id} className="bg-[#0C0D10]">
                    {h.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="block font-mono-data text-[10px] uppercase tracking-widest text-[#7A7E87]">
                Room Number
              </label>
              <input
                type="text"
                value={room}
                onChange={(e) => setRoom(e.target.value)}
                placeholder="e.g., B-204"
                className="w-full px-4 py-2.5 rounded-xl bg-[#131418] border border-white/[0.1] focus:border-[#C6F432]/60 focus:outline-none text-sm text-[#F5F5F0] placeholder:text-[#7A7E87]"
              />
            </div>
          </div>

          {error && (
            <p className="font-mono-data text-[11px] text-[#fb7185]">{error}</p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3.5 rounded-full bg-[#C6F432] text-[#060608] text-sm font-medium hover:brightness-105 transition-all disabled:opacity-60"
          >
            {submitting
              ? 'Signing in...'
              : pendingOrderCheckout
                ? 'Continue & Place Order →'
                : 'Save Student Profile'}
          </button>
        </form>
      </div>
    </div>
  )
}
