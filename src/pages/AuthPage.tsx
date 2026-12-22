import React, { useState } from 'react'
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  Eye,
  EyeOff,
  GraduationCap,
  Hash,
  KeyRound,
  Layers,
  Loader2,
  Mail,
  ShieldCheck,
  Sparkles,
  User,
  X,
  Zap,
} from 'lucide-react'
import { HOSTELS } from '@/data/campusData'
import {
  SAMPLE_SIGNUP_DEFAULTS,
  SEEDED_DEMO_STUDENT,
  authenticateStudent,
  registerStudent,
  type StudentUser,
} from '@/data/studentAuth'
import { LayerLiftCard } from '@/components/common/LayerLiftCard'

type AuthMode = 'login' | 'signup'

interface AuthPageProps {
  variant?: 'fullscreen' | 'modal'
  initialMode?: AuthMode
  onAuthenticated: (student: StudentUser, isNewSignup: boolean) => void
  onDismiss: () => void
}

export const AuthPage: React.FC<AuthPageProps> = ({
  variant = 'fullscreen',
  initialMode = 'login',
  onAuthenticated,
  onDismiss,
}) => {
  const [mode, setMode] = useState<AuthMode>(initialMode)
  const [showPassword, setShowPassword] = useState(false)
  const [status, setStatus] = useState<'idle' | 'verifying' | 'success'>('idle')
  const [error, setError] = useState<string | null>(null)

  // Login fields
  const [loginEmail, setLoginEmail] = useState('')
  const [loginPassword, setLoginPassword] = useState('')

  // Sign Up fields
  const [fullName, setFullName] = useState('')
  const [signupEmail, setSignupEmail] = useState('')
  const [rollNo, setRollNo] = useState('')
  const [hostelId, setHostelId] = useState('H7')
  const [roomNo, setRoomNo] = useState('')
  const [signupPassword, setSignupPassword] = useState('')

  const switchMode = (next: AuthMode) => {
    setMode(next)
    setError(null)
    setStatus('idle')
  }

  const handleQuickFillDemo = () => {
    setError(null)
    if (mode === 'login') {
      setLoginEmail(SEEDED_DEMO_STUDENT.email)
      setLoginPassword(SEEDED_DEMO_STUDENT.password)
    } else {
      setFullName(SAMPLE_SIGNUP_DEFAULTS.name)
      setSignupEmail(SAMPLE_SIGNUP_DEFAULTS.email)
      setRollNo(SAMPLE_SIGNUP_DEFAULTS.rollNo)
      setHostelId(SAMPLE_SIGNUP_DEFAULTS.hostelId)
      setRoomNo(SAMPLE_SIGNUP_DEFAULTS.roomNo)
      setSignupPassword(SAMPLE_SIGNUP_DEFAULTS.password)
    }
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (status !== 'idle') return
    setError(null)

    const result =
      mode === 'login'
        ? authenticateStudent(loginEmail, loginPassword)
        : registerStudent({
            name: fullName,
            email: signupEmail,
            rollNo,
            hostelId,
            roomNo,
            password: signupPassword,
          })

    if (!result.ok || !result.student) {
      setError(result.error || 'Could not verify student credentials.')
      return
    }

    const verifiedStudent = result.student
    const isNewSignup = mode === 'signup'
    setStatus('verifying')

    window.setTimeout(() => {
      setStatus('success')
      window.setTimeout(() => {
        onAuthenticated(verifiedStudent, isNewSignup)
      }, 360)
    }, 480)
  }

  const isModal = variant === 'modal'

  const authCard = (
    <div className="w-full max-w-[500px] mx-auto">
      <LayerLiftCard active plateLabel="STUDENT ID">
        <div className="p-7 sm:p-9 space-y-6">
          {/* Card Header + Mode Switcher */}
          <div className="space-y-5">
            <div className="flex items-start justify-between gap-4">
              <div className="space-y-1">
                <p className="font-mono-data text-[10px] uppercase tracking-[0.22em] text-[#C6F432] inline-flex items-center gap-1.5">
                  <GraduationCap className="w-3.5 h-3.5" strokeWidth={1.75} />
                  <span>BIT Mesra Student · Demo Mode</span>
                </p>
                <h2 className="font-serif-editorial text-3xl sm:text-4xl font-normal text-[#F5F5F0] leading-tight">
                  {mode === 'login' ? 'Sign in to batch' : 'Create campus pass'}
                </h2>
              </div>

              {isModal && (
                <button
                  type="button"
                  onClick={onDismiss}
                  aria-label="Close student sign in"
                  className="p-2 rounded-full bg-[#131418] border border-white/[0.08] text-[#7A7E87] hover:text-[#F5F5F0] transition-colors"
                >
                  <X className="w-4 h-4" strokeWidth={1.75} />
                </button>
              )}
            </div>

            {/* Segmented Login / Sign Up Switcher */}
            <div
              role="tablist"
              aria-label="Student authentication mode"
              className="relative grid grid-cols-2 p-1 rounded-full bg-[#060608] border border-white/[0.08]"
            >
              <div
                aria-hidden="true"
                className="absolute top-1 bottom-1 w-[calc(50%-4px)] rounded-full bg-[#C6F432] transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
                style={{
                  transform: mode === 'login' ? 'translateX(0)' : 'translateX(calc(100% + 0px))',
                  left: '4px',
                }}
              />
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'login'}
                onClick={() => switchMode('login')}
                className={`relative z-10 py-2 rounded-full text-xs font-medium tracking-wide transition-colors ${
                  mode === 'login' ? 'text-[#060608]' : 'text-[#7A7E87] hover:text-[#F5F5F0]'
                }`}
              >
                Student Login
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'signup'}
                onClick={() => switchMode('signup')}
                className={`relative z-10 py-2 rounded-full text-xs font-medium tracking-wide transition-colors ${
                  mode === 'signup' ? 'text-[#060608]' : 'text-[#7A7E87] hover:text-[#F5F5F0]'
                }`}
              >
                Sign Up
              </button>
            </div>

            {/* Quick-Fill Demo Helper */}
            <div className="flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl bg-[#131418]/90 border border-white/[0.07]">
              <div className="min-w-0">
                <p className="font-mono-data text-[10px] text-[#7A7E87] truncate">
                  {mode === 'login'
                    ? `${SEEDED_DEMO_STUDENT.email} · ${SEEDED_DEMO_STUDENT.password}`
                    : 'No DB · Saves locally for demo recording'}
                </p>
              </div>
              <button
                type="button"
                onClick={handleQuickFillDemo}
                className="shrink-0 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#C6F432]/12 border border-[#C6F432]/35 text-[#C6F432] font-mono-data text-[10px] hover:bg-[#C6F432]/20 transition-colors"
              >
                <Sparkles className="w-3 h-3" strokeWidth={2} />
                <span>Quick Fill</span>
              </button>
            </div>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === 'login' ? (
              <>
                <div className="space-y-1.5">
                  <label
                    htmlFor="student-login-email"
                    className="block font-mono-data text-[10px] uppercase tracking-[0.18em] text-[#7A7E87]"
                  >
                    Campus Email
                  </label>
                  <div className="relative">
                    <Mail
                      className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#7A7E87]"
                      strokeWidth={1.6}
                    />
                    <input
                      id="student-login-email"
                      type="email"
                      value={loginEmail}
                      onChange={(e) => setLoginEmail(e.target.value)}
                      placeholder="btech10247.23@bitmesra.ac.in"
                      autoComplete="email"
                      className="w-full pl-10 pr-4 py-3 rounded-xl bg-[#131418] border border-white/[0.08] focus:border-[#C6F432]/60 focus:outline-none text-xs sm:text-sm text-[#F5F5F0] placeholder:text-[#7A7E87]/70 font-mono-data transition-colors"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="student-login-password"
                    className="block font-mono-data text-[10px] uppercase tracking-[0.18em] text-[#7A7E87]"
                  >
                    Password
                  </label>
                  <div className="relative">
                    <KeyRound
                      className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#7A7E87]"
                      strokeWidth={1.6}
                    />
                    <input
                      id="student-login-password"
                      type={showPassword ? 'text' : 'password'}
                      value={loginPassword}
                      onChange={(e) => setLoginPassword(e.target.value)}
                      placeholder="Enter password (min 4 chars)"
                      autoComplete="current-password"
                      className="w-full pl-10 pr-11 py-3 rounded-xl bg-[#131418] border border-white/[0.08] focus:border-[#C6F432]/60 focus:outline-none text-xs sm:text-sm text-[#F5F5F0] placeholder:text-[#7A7E87]/70 font-mono-data transition-colors"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#7A7E87] hover:text-[#F5F5F0] transition-colors"
                    >
                      {showPassword ? (
                        <EyeOff className="w-4 h-4" strokeWidth={1.6} />
                      ) : (
                        <Eye className="w-4 h-4" strokeWidth={1.6} />
                      )}
                    </button>
                  </div>
                </div>
              </>
            ) : (
              <>
                <div className="space-y-1.5">
                  <label
                    htmlFor="student-signup-name"
                    className="block font-mono-data text-[10px] uppercase tracking-[0.18em] text-[#7A7E87]"
                  >
                    Full Name
                  </label>
                  <div className="relative">
                    <User
                      className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#7A7E87]"
                      strokeWidth={1.6}
                    />
                    <input
                      id="student-signup-name"
                      type="text"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Priya Nair"
                      autoComplete="name"
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#131418] border border-white/[0.08] focus:border-[#C6F432]/60 focus:outline-none text-xs sm:text-sm text-[#F5F5F0] placeholder:text-[#7A7E87]/70 font-mono-data transition-colors"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <label
                      htmlFor="student-signup-email"
                      className="block font-mono-data text-[10px] uppercase tracking-[0.18em] text-[#7A7E87]"
                    >
                      Campus Email
                    </label>
                    <div className="relative">
                      <Mail
                        className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-[#7A7E87]"
                        strokeWidth={1.6}
                      />
                      <input
                        id="student-signup-email"
                        type="email"
                        value={signupEmail}
                        onChange={(e) => setSignupEmail(e.target.value)}
                        placeholder="you@bitmesra.ac.in"
                        autoComplete="email"
                        className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-[#131418] border border-white/[0.08] focus:border-[#C6F432]/60 focus:outline-none text-xs text-[#F5F5F0] placeholder:text-[#7A7E87]/70 font-mono-data transition-colors"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="student-signup-roll"
                      className="block font-mono-data text-[10px] uppercase tracking-[0.18em] text-[#7A7E87]"
                    >
                      Roll / ID No.
                    </label>
                    <div className="relative">
                      <Hash
                        className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-[#7A7E87]"
                        strokeWidth={1.6}
                      />
                      <input
                        id="student-signup-roll"
                        type="text"
                        value={rollNo}
                        onChange={(e) => setRollNo(e.target.value)}
                        placeholder="BTECH/10428/23"
                        className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-[#131418] border border-white/[0.08] focus:border-[#C6F432]/60 focus:outline-none text-xs text-[#F5F5F0] placeholder:text-[#7A7E87]/70 font-mono-data transition-colors"
                      />
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <label
                      htmlFor="student-signup-hostel"
                      className="block font-mono-data text-[10px] uppercase tracking-[0.18em] text-[#7A7E87]"
                    >
                      Hostel (1 – 13)
                    </label>
                    <div className="relative">
                      <Building2
                        className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-[#7A7E87]"
                        strokeWidth={1.6}
                      />
                      <select
                        id="student-signup-hostel"
                        value={hostelId}
                        onChange={(e) => setHostelId(e.target.value)}
                        className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-[#131418] border border-white/[0.08] focus:border-[#C6F432]/60 focus:outline-none text-xs text-[#F5F5F0] font-mono-data transition-colors appearance-none cursor-pointer"
                      >
                        {HOSTELS.map((h) => (
                          <option key={h.id} value={h.id} className="bg-[#0C0D10] text-[#F5F5F0]">
                            {h.name} ({h.id}){h.type ? ` · ${h.type}` : ''}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="student-signup-room"
                      className="block font-mono-data text-[10px] uppercase tracking-[0.18em] text-[#7A7E87]"
                    >
                      Room No.
                    </label>
                    <input
                      id="student-signup-room"
                      type="text"
                      value={roomNo}
                      onChange={(e) => setRoomNo(e.target.value)}
                      placeholder="C-208"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#131418] border border-white/[0.08] focus:border-[#C6F432]/60 focus:outline-none text-xs text-[#F5F5F0] placeholder:text-[#7A7E87]/70 font-mono-data transition-colors"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="student-signup-password"
                    className="block font-mono-data text-[10px] uppercase tracking-[0.18em] text-[#7A7E87]"
                  >
                    Create Password
                  </label>
                  <div className="relative">
                    <KeyRound
                      className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#7A7E87]"
                      strokeWidth={1.6}
                    />
                    <input
                      id="student-signup-password"
                      type={showPassword ? 'text' : 'password'}
                      value={signupPassword}
                      onChange={(e) => setSignupPassword(e.target.value)}
                      placeholder="Min 4 characters (dummy local auth)"
                      autoComplete="new-password"
                      className="w-full pl-10 pr-11 py-2.5 rounded-xl bg-[#131418] border border-white/[0.08] focus:border-[#C6F432]/60 focus:outline-none text-xs sm:text-sm text-[#F5F5F0] placeholder:text-[#7A7E87]/70 font-mono-data transition-colors"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#7A7E87] hover:text-[#F5F5F0] transition-colors"
                    >
                      {showPassword ? (
                        <EyeOff className="w-4 h-4" strokeWidth={1.6} />
                      ) : (
                        <Eye className="w-4 h-4" strokeWidth={1.6} />
                      )}
                    </button>
                  </div>
                </div>
              </>
            )}

            {error && (
              <p
                role="alert"
                className="font-mono-data text-[11px] text-[#ff7a7a] bg-[#ff4d4d]/10 border border-[#ff4d4d]/25 rounded-xl px-3.5 py-2.5"
              >
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={status !== 'idle'}
              className="w-full py-3.5 rounded-full bg-[#C6F432] text-[#060608] text-xs sm:text-sm font-medium tracking-wide hover:brightness-105 disabled:opacity-90 transition-all inline-flex items-center justify-center gap-2.5 mt-1"
            >
              {status === 'verifying' ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" strokeWidth={2.2} />
                  <span>Verifying Student ID...</span>
                </>
              ) : status === 'success' ? (
                <>
                  <CheckCircle2 className="w-4 h-4" strokeWidth={2.2} />
                  <span>Campus Pass Verified</span>
                </>
              ) : (
                <>
                  <span>
                    {mode === 'login' ? 'Sign In & Enter CampusDrop' : 'Verify & Join Hostel Batch'}
                  </span>
                  <ArrowRight className="w-4 h-4" strokeWidth={2} />
                </>
              )}
            </button>
          </form>

          {/* Footer helper */}
          <div className="pt-4 border-t border-white/[0.07] flex items-center justify-between gap-3">
            <span className="font-mono-data text-[10px] text-[#7A7E87] inline-flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-[#C6F432]" strokeWidth={1.75} />
              <span>Local demo session only</span>
            </span>

            {!isModal && (
              <button
                type="button"
                onClick={onDismiss}
                className="font-mono-data text-[11px] text-[#7A7E87] hover:text-[#C6F432] transition-colors"
              >
                Continue as Guest →
              </button>
            )}
          </div>
        </div>
      </LayerLiftCard>
    </div>
  )

  if (isModal) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 overflow-y-auto">
        <div
          className="fixed inset-0 bg-black/80 backdrop-blur-md"
          onClick={onDismiss}
        />
        <div className="relative z-10 w-full max-w-[460px] my-auto tab-enter-right">
          {authCard}
        </div>
      </div>
    )
  }

  return (
    <div className="relative min-h-screen bg-[#060608] bg-arch-grid overflow-hidden flex flex-col justify-between">
      {/* Ambient Radial Lime Glow */}
      <div
        className="pointer-events-none fixed -top-44 left-1/2 -translate-x-1/2 w-[820px] h-[520px] rounded-full opacity-[0.14] blur-[140px]"
        style={{ background: 'radial-gradient(circle, #C6F432 0%, transparent 70%)' }}
      />

      {/* Minimal Top Brand Strip */}
      <header className="relative z-10 max-w-6xl w-full mx-auto px-6 sm:px-10 h-20 flex items-center justify-between">
        <div className="flex items-baseline gap-2.5">
          <span className="font-serif-editorial text-2xl sm:text-[28px] font-medium tracking-tight text-[#F5F5F0]">
            CampusDrop
          </span>
          <span className="font-mono-data text-[10px] uppercase tracking-[0.2em] text-[#C6F432]">
            Swiggy MCP
          </span>
        </div>

        <button
          type="button"
          onClick={onDismiss}
          className="font-mono-data text-[11px] px-4 py-2 rounded-full bg-[#0C0D10]/90 border border-white/[0.08] text-[#7A7E87] hover:text-[#F5F5F0] hover:border-[#C6F432]/40 transition-all"
        >
          Skip to Demo →
        </button>
      </header>

      {/* Main Centered Split Layout */}
      <main className="relative z-10 flex-1 max-w-6xl w-full mx-auto px-6 sm:px-10 py-10 sm:py-16 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-14 items-center">
        {/* Left: Editorial Welcome */}
        <div className="lg:col-span-6 space-y-7 text-center lg:text-left">
          <div
            className="animate-meteor-land inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full bg-[#0C0D10]/90 border border-white/[0.08]"
            style={{ animationDelay: '40ms' }}
          >
            <span className="w-1.5 h-1.5 rounded-full bg-[#C6F432] animate-pulse" />
            <span className="font-mono-data text-[11px] uppercase tracking-[0.18em] text-[#7A7E87]">
              BIT Mesra, Ranchi · 835215
            </span>
          </div>

          <div className="space-y-1.5">
            <h1
              className="animate-meteor-land font-serif-editorial text-5xl sm:text-7xl font-normal tracking-tight leading-[1.03] text-[#F5F5F0]"
              style={{ animationDelay: '130ms' }}
            >
              Late-night cravings,
            </h1>
            <p
              className="animate-meteor-land font-serif-editorial italic text-5xl sm:text-7xl font-normal tracking-tight leading-[1.05] text-[#C6F432]"
              style={{ animationDelay: '220ms' }}
            >
              pooled by hostel.
            </p>
          </div>

          <p
            className="animate-meteor-land max-w-md mx-auto lg:mx-0 text-sm sm:text-base font-light text-[#7A7E87] leading-relaxed"
            style={{ animationDelay: '310ms' }}
          >
            Sign in with your dummy student account to unlock your hostel&apos;s live batch slot, zero-fee gate drops, and personalized QR pickup pass.
          </p>

          <div
            className="animate-meteor-land flex flex-wrap justify-center lg:justify-start gap-3 pt-1"
            style={{ animationDelay: '400ms' }}
          >
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#0C0D10]/90 border border-white/[0.08] font-mono-data text-[11px] text-[#F5F5F0]">
              <Layers className="w-3.5 h-3.5 text-[#C6F432]" strokeWidth={1.75} />
              <span>Hostels 1 – 13 Live</span>
            </div>
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#0C0D10]/90 border border-white/[0.08] font-mono-data text-[11px] text-[#F5F5F0]">
              <Zap className="w-3.5 h-3.5 text-[#C6F432]" strokeWidth={1.75} />
              <span>₹0 Delivery Fee</span>
            </div>
          </div>
        </div>

        {/* Right: Student Login / Sign Up Card */}
        <div
          className="lg:col-span-6 animate-meteor-land"
          style={{ animationDelay: '180ms' }}
        >
          {authCard}
        </div>
      </main>

      {/* Subtle Bottom Strip */}
      <footer className="relative z-10 max-w-6xl w-full mx-auto px-6 sm:px-10 py-6 flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.06] font-mono-data text-[10px] uppercase tracking-[0.18em] text-[#7A7E87]">
        <span>CampusDrop · BIT Mesra, Ranchi · Jharkhand</span>
        <span>Swiggy MCP Builders · Zero-DB Demo Auth</span>
      </footer>
    </div>
  )
}
