import React from 'react'
import { Check, Sparkles } from 'lucide-react'
import type { BatchSlot, CommittedOrder, Hostel } from '@/data/campusData'
import type { StudentUser } from '@/data/studentAuth'
import { LayerLiftCard } from '@/components/common/LayerLiftCard'
import { GeometricQR } from '@/components/common/GeometricQR'

interface TrackPageProps {
  tabDirection: number
  currentHostel: Hostel
  currentSlot: BatchSlot
  student?: StudentUser | null
  latestOrder: CommittedOrder | null
  orderLocked: boolean
  trackStage: number
  onAdvanceStage: () => void
  onSetTrackStage: (stage: number) => void
}

export const TrackPage: React.FC<TrackPageProps> = ({
  tabDirection,
  currentHostel,
  currentSlot,
  student,
  latestOrder,
  orderLocked,
  trackStage,
  onAdvanceStage,
  onSetTrackStage,
}) => {
  const displayHostelId = latestOrder?.hostelId || currentHostel.id
  const displayHostelName = latestOrder?.hostelName || currentHostel.name
  const displayWing = latestOrder?.hostelWing || currentHostel.wing
  const displayBatchCode = latestOrder?.code || `CD-BIT-${currentHostel.id}-942`
  const displaySlot = latestOrder?.slotTime || currentSlot.time
  const displayItems = latestOrder?.itemCount ?? 2
  const displayTotal = latestOrder?.total ?? 404

  const qrPayload = JSON.stringify({
    batch: displayBatchCode,
    hostel: displayHostelId,
    slot: displaySlot,
    items: displayItems,
    total: displayTotal,
  })

  const trackSteps = [
    'Batch Locked',
    'Kitchen Preparing',
    'Rider En Route',
    `At BIT ${displayHostelName} Gate`,
  ]

  return (
    <div
      key="tab-track"
      className={`relative overflow-hidden ${
        tabDirection >= 0 ? 'tab-enter-right' : 'tab-enter-left'
      }`}
    >
      {/* Ambient Glow Header for Track Tab */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[440px] bg-arch-grid overflow-hidden">
        <div
          className="absolute -top-36 left-1/2 -translate-x-1/2 w-[620px] h-[340px] rounded-full opacity-[0.1] blur-[120px]"
          style={{ background: 'radial-gradient(circle, #C6F432 0%, transparent 70%)' }}
        />
        <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-[#060608] to-transparent" />
      </div>

      <main className="relative z-10 max-w-5xl mx-auto px-6 sm:px-10 py-16 pb-28 space-y-14">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6">
          <div className="space-y-2">
            <p
              className="animate-meteor-land font-mono-data text-xs text-[#C6F432] uppercase tracking-[0.2em]"
              style={{ animationDelay: '40ms' }}
            >
              {orderLocked || latestOrder
                ? `Batch Confirmed · ${displayHostelId}`
                : `Live Preview · ${displayHostelId}`}
            </p>
            <h2
              className="animate-meteor-land font-serif-editorial text-4xl sm:text-6xl font-normal text-[#F5F5F0]"
              style={{ animationDelay: '150ms' }}
            >
              {trackSteps[trackStage]}
            </h2>
          </div>

          <button
            onClick={onAdvanceStage}
            className="self-start sm:self-auto inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#0C0D10] border border-white/[0.12] hover:border-[#C6F432] text-xs text-[#F5F5F0] hover:text-[#C6F432] transition-all"
          >
            <Sparkles className="w-3.5 h-3.5" strokeWidth={1.5} />
            <span>Simulate Next Stage</span>
          </button>
        </div>

        {/* 4-Stage Interactive Progress Line */}
        <div className="rounded-2xl bg-[#0C0D10] border border-white/[0.08] p-8 sm:p-10">
          <div className="relative flex items-start justify-between gap-2">
            <div className="absolute left-4 right-4 top-3 h-[2px] bg-white/[0.08]" />
            <div
              className="absolute left-4 top-3 h-[2px] bg-[#C6F432] transition-all duration-500"
              style={{ width: `calc(${(trackStage / 3) * 100}% - 2rem)` }}
            />

            {trackSteps.map((label, idx) => {
              const completed = idx <= trackStage
              const current = idx === trackStage
              return (
                <button
                  key={label}
                  onClick={() => onSetTrackStage(idx)}
                  className="relative z-10 flex flex-col items-center gap-4 w-1/4 focus:outline-none group"
                >
                  <div
                    className={`w-6 h-6 rounded-full flex items-center justify-center transition-all duration-300 ${
                      completed
                        ? 'bg-[#C6F432] text-[#060608]'
                        : 'bg-[#131418] border border-white/[0.18] text-transparent'
                    } ${current ? 'ring-4 ring-[#C6F432]/25' : ''}`}
                  >
                    <Check className="w-3.5 h-3.5" strokeWidth={2.5} />
                  </div>
                  <span
                    className={`text-[11px] sm:text-xs tracking-wide text-center leading-snug ${
                      completed ? 'text-[#F5F5F0]' : 'text-[#7A7E87]'
                    }`}
                  >
                    {label}
                  </span>
                </button>
              )
            })}
          </div>
        </div>

        {/* Pickup Pass Card with Layer Lift */}
        <LayerLiftCard active enableTilt plateLabel={displayBatchCode}>
          <div className="p-8 sm:p-12 flex flex-col md:flex-row items-start md:items-center justify-between gap-10">
            <div className="space-y-6">
              <div className="space-y-1">
                <p className="font-mono-data text-[11px] uppercase tracking-[0.2em] text-[#7A7E87]">
                  Swiggy Gate Pickup Pass · BIT Mesra
                </p>
                <h3 className="font-serif-editorial text-5xl sm:text-6xl font-normal text-[#F5F5F0]">
                  {displayHostelName}
                </h3>
                <p className="font-mono-data text-xs text-[#7A7E87]">{displayWing}</p>
              </div>

              <div className="flex flex-wrap items-center gap-8 pt-2">
                <div>
                  <p className="font-mono-data text-[10px] uppercase tracking-widest text-[#7A7E87]">
                    Batch Code
                  </p>
                  <p className="font-mono-data text-2xl text-[#C6F432] mt-1">
                    {displayBatchCode}
                  </p>
                </div>
                <div className="h-9 w-[1px] bg-white/[0.08]" />
                <div>
                  <p className="font-mono-data text-[10px] uppercase tracking-widest text-[#7A7E87]">
                    Live ETA
                  </p>
                  <p className="font-mono-data text-2xl text-[#F5F5F0] mt-1">
                    {trackStage === 3 ? 'Arrived' : `${18 - trackStage * 5} mins`}
                  </p>
                </div>
                {student && (
                  <>
                    <div className="hidden sm:block h-9 w-[1px] bg-white/[0.08]" />
                    <div>
                      <p className="font-mono-data text-[10px] uppercase tracking-widest text-[#7A7E87]">
                        Pass Holder
                      </p>
                      <p className="font-mono-data text-sm text-[#F5F5F0] mt-2">
                        {student.name} · {student.roomNo}
                      </p>
                    </div>
                  </>
                )}
              </div>
            </div>

            <div className="p-5 rounded-2xl bg-[#131418] border border-white/[0.08]">
              <GeometricQR value={qrPayload} />
            </div>
          </div>
        </LayerLiftCard>
      </main>
    </div>
  )
}
