import React, { useEffect } from 'react'
import { RotateCcw, Sliders, X, Zap } from 'lucide-react'
import { TAB_ITEMS, type SlotKey, type TabId } from '@/data/campusData'
import { SLOT_MINUTES_MAP } from '@/engine/simulator'
import { useCampusStore } from '@/store/useCampusStore'

interface DemoControlPanelProps {
  activeTab: TabId
  selectedHostelId: string
  selectedSlotKey: SlotKey
  onSwitchTab: (tab: TabId) => void
  onSyncTrackStage?: (stageIdx: number) => void
}

function formatClockMinutes(totalMinutes: number): string {
  const normalized = ((Math.round(totalMinutes) % 1440) + 1440) % 1440
  const h24 = Math.floor(normalized / 60)
  const m = normalized % 60
  const period = h24 >= 12 ? 'PM' : 'AM'
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12
  return `${h12}:${String(m).padStart(2, '0')} ${period}`
}

export const DemoControlPanel: React.FC<DemoControlPanelProps> = ({
  activeTab,
  selectedHostelId,
  selectedSlotKey,
  onSwitchTab,
  onSyncTrackStage,
}) => {
  const {
    simulatedMinutes,
    demoOpen,
    surveyInsight,
    orders,
    setSimulatedMinutes,
    jumpToTimeStage,
    addOrdersToBatch,
    resetDemo,
    toggleDemoOpen,
    setDemoOpen,
    setSurveyInsight,
    getBatches,
  } = useCampusStore()

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable)
      ) {
        return
      }
      if (e.key === 'd' || e.key === 'D') {
        e.preventDefault()
        toggleDemoOpen()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [toggleDemoOpen])

  const batches = getBatches()
  const activeBatch = batches.find(
    (b) => b.gateId === selectedHostelId && b.slotId === selectedSlotKey
  )
  const slotMin = SLOT_MINUTES_MAP[selectedSlotKey] ?? SLOT_MINUTES_MAP.late

  const handleJump = (stage: 'open' | 'cutoff' | 'dispatch' | 'at_gate', trackIdx: number) => {
    jumpToTimeStage(stage, selectedSlotKey)
    onSyncTrackStage?.(trackIdx)
  }

  return (
    <>
      {!demoOpen && (
        <button
          type="button"
          onClick={() => setDemoOpen(true)}
          title="Open Demo Controls (Press D)"
          className="fixed bottom-5 right-5 z-40 inline-flex items-center gap-2 px-3.5 py-2 rounded-full bg-[#0C0D10]/90 backdrop-blur-md border border-white/[0.12] hover:border-[#C6F432]/60 text-xs font-mono-data text-[#F5F5F0] shadow-xl transition-all"
        >
          <Sliders className="w-3.5 h-3.5 text-[#C6F432]" strokeWidth={1.75} />
          <span>Demo</span>
          <kbd className="px-1.5 py-0.5 rounded bg-white/[0.08] text-[10px] text-[#C6F432]">
            D
          </kbd>
        </button>
      )}

      {demoOpen && (
        <aside
          aria-label="Demo Control Panel"
          className="fixed bottom-5 right-5 z-50 w-[340px] max-w-[calc(100vw-2.5rem)] rounded-2xl bg-[#0C0D10]/95 backdrop-blur-xl border border-white/[0.14] shadow-2xl p-4 space-y-4 text-xs"
        >
          <div className="flex items-center justify-between border-b border-white/[0.08] pb-3">
            <div className="flex items-center gap-2">
              <Zap className="w-3.5 h-3.5 text-[#C6F432]" />
              <span className="font-mono-data font-medium text-[#F5F5F0]">
                DEMO CONTROLS
              </span>
              <span className="font-mono-data text-[10px] text-[#7A7E87]">[D]</span>
            </div>
            <button
              type="button"
              onClick={() => setDemoOpen(false)}
              aria-label="Collapse demo panel"
              className="p-1 rounded-full text-[#7A7E87] hover:text-[#F5F5F0]"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Live Batch Readout */}
          <div className="rounded-xl bg-[#060608] border border-white/[0.07] p-3 flex items-center justify-between">
            <div>
              <p className="font-mono-data text-[10px] uppercase text-[#7A7E87]">
                {selectedHostelId} · {selectedSlotKey} ({activeBatch?.status ?? 'open'})
              </p>
              <p className="font-mono-data text-sm text-[#F5F5F0] mt-0.5">
                {activeBatch?.orderCount ?? 0} orders · Fee ₹{activeBatch?.feePerOrder ?? 35}
              </p>
            </div>
            <span className="font-mono-data text-xs text-[#C6F432]">
              {formatClockMinutes(simulatedMinutes)}
            </span>
          </div>

          {/* Simulate Time */}
          <div className="space-y-2">
            <div className="flex items-center justify-between font-mono-data text-[10px] uppercase text-[#7A7E87]">
              <span>Simulate Time</span>
              <span>{orders.length} total orders</span>
            </div>
            <input
              type="range"
              min={slotMin - 30}
              max={slotMin + 25}
              value={simulatedMinutes}
              onChange={(e) => setSimulatedMinutes(Number(e.target.value))}
              aria-label="Simulated clock minutes"
              className="w-full accent-[#C6F432]"
            />
            <div className="grid grid-cols-4 gap-1.5">
              <button
                type="button"
                onClick={() => handleJump('open', 0)}
                className="py-1.5 rounded-lg bg-[#131418] border border-white/[0.08] hover:border-[#C6F432]/50 font-mono-data text-[10px] text-[#F5F5F0]"
              >
                Open
              </button>
              <button
                type="button"
                onClick={() => handleJump('cutoff', 1)}
                className="py-1.5 rounded-lg bg-[#131418] border border-white/[0.08] hover:border-[#C6F432]/50 font-mono-data text-[10px] text-[#F5F5F0]"
              >
                Cutoff
              </button>
              <button
                type="button"
                onClick={() => handleJump('dispatch', 2)}
                className="py-1.5 rounded-lg bg-[#131418] border border-white/[0.08] hover:border-[#C6F432]/50 font-mono-data text-[10px] text-[#F5F5F0]"
              >
                Dispatch
              </button>
              <button
                type="button"
                onClick={() => handleJump('at_gate', 3)}
                className="py-1.5 rounded-lg bg-[#131418] border border-white/[0.08] hover:border-[#C6F432]/50 font-mono-data text-[10px] text-[#C6F432]"
              >
                At Gate
              </button>
            </div>
          </div>

          {/* Add Student Orders */}
          <div className="grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={() => addOrdersToBatch(1, selectedHostelId, selectedSlotKey)}
              className="py-2 rounded-xl bg-[#C6F432] text-[#060608] font-mono-data font-medium hover:brightness-105"
            >
              +1 Order
            </button>
            <button
              type="button"
              onClick={() => addOrdersToBatch(5, selectedHostelId, selectedSlotKey)}
              className="py-2 rounded-xl bg-[#131418] border border-[#C6F432]/40 text-[#C6F432] font-mono-data hover:bg-[#C6F432]/10"
            >
              +5 Orders
            </button>
            <button
              type="button"
              onClick={resetDemo}
              className="py-2 rounded-xl bg-[#131418] border border-white/[0.08] text-[#7A7E87] hover:text-[#F5F5F0] inline-flex items-center justify-center gap-1 font-mono-data"
            >
              <RotateCcw className="w-3 h-3" />
              Reset
            </button>
          </div>

          {/* Editable Survey Stat */}
          <div className="space-y-1.5">
            <label
              htmlFor="demo-survey-stat"
              className="block font-mono-data text-[10px] uppercase text-[#7A7E87]"
            >
              Survey Insight Stat
            </label>
            <input
              id="demo-survey-stat"
              type="text"
              value={surveyInsight}
              onChange={(e) => setSurveyInsight(e.target.value)}
              className="w-full rounded-lg bg-[#060608] border border-white/[0.1] px-2.5 py-1.5 font-mono-data text-[11px] text-[#F5F5F0]"
            />
          </div>

          {/* Quick View Switch */}
          <div className="grid grid-cols-4 gap-1.5 pt-1 border-t border-white/[0.08]">
            {TAB_ITEMS.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => onSwitchTab(t.id)}
                className={`py-1.5 rounded-lg font-mono-data text-[11px] border transition-colors ${
                  activeTab === t.id
                    ? 'bg-[#C6F432]/15 border-[#C6F432]/50 text-[#C6F432]'
                    : 'bg-[#131418] border-white/[0.06] text-[#7A7E87] hover:text-[#F5F5F0]'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </aside>
      )}
    </>
  )
}
