import { create } from 'zustand'
import type { StudentProfile } from '@/data/campusData'
import {
  DEFAULT_BATCH_CONFIG,
  groupOrdersIntoBatches,
  type BatchGroup,
  type BatchOrder,
} from '@/engine/batching'
import {
  INITIAL_SIMULATED_MINUTES,
  SLOT_MINUTES_MAP,
  createSeededOrders,
  createSimulatedOrder,
} from '@/engine/simulator'

const AUTH_STORAGE_KEY = 'campusdrop_student_session_v1'

function loadStoredSession(): { student: StudentProfile | null; authToken: string | null } {
  try {
    const raw = localStorage.getItem(AUTH_STORAGE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw)
      if (parsed?.student && parsed?.authToken) {
        return { student: parsed.student, authToken: parsed.authToken }
      }
    }
  } catch {
    // ignore storage errors
  }
  return { student: null, authToken: null }
}

export type DemoTimeStage = 'open' | 'cutoff' | 'dispatch' | 'at_gate'

interface CampusStoreState {
  simulatedMinutes: number
  orders: BatchOrder[]
  sequence: number
  demoOpen: boolean
  surveyInsight: string
  activeNudge: string | null
  student: StudentProfile | null
  authToken: string | null

  setStudentSession: (student: StudentProfile | null, authToken: string | null) => void
  setSimulatedMinutes: (min: number) => void
  jumpToTimeStage: (stage: DemoTimeStage, slotId: string) => void
  addOrdersToBatch: (count: number, gateId: string, slotId: string) => void
  resetDemo: () => void
  setDemoOpen: (open: boolean) => void
  toggleDemoOpen: () => void
  setSurveyInsight: (text: string) => void
  setActiveNudge: (text: string | null) => void
  getBatches: () => BatchGroup[]
}

const initialSession = loadStoredSession()

export const useCampusStore = create<CampusStoreState>((set, get) => ({
  simulatedMinutes: INITIAL_SIMULATED_MINUTES,
  orders: createSeededOrders(),
  sequence: 100,
  demoOpen: false,
  surveyInsight: '62% of students wait 15+ min at the hostel gate',
  activeNudge: null,
  student: initialSession.student,
  authToken: initialSession.authToken,

  setStudentSession: (student, authToken) => {
    try {
      if (student && authToken) {
        localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify({ student, authToken }))
      } else {
        localStorage.removeItem(AUTH_STORAGE_KEY)
      }
    } catch {
      // ignore storage errors
    }
    set({ student, authToken })
  },

  setSimulatedMinutes: (min) => set({ simulatedMinutes: min }),

  jumpToTimeStage: (stage, slotId) => {
    const slotMin = SLOT_MINUTES_MAP[slotId] ?? SLOT_MINUTES_MAP.late
    const target =
      stage === 'open'
        ? slotMin - 20
        : stage === 'cutoff'
          ? slotMin - 10
          : stage === 'dispatch'
            ? slotMin
            : slotMin + 12
    set({ simulatedMinutes: target })
  },

  addOrdersToBatch: (count, gateId, slotId) =>
    set((state) => {
      const nextOrders = [...state.orders]
      let seq = state.sequence
      for (let i = 0; i < count; i++) {
        seq += 1
        nextOrders.push(createSimulatedOrder(gateId, slotId, seq, state.simulatedMinutes))
      }
      return { orders: nextOrders, sequence: seq }
    }),

  resetDemo: () =>
    set({
      simulatedMinutes: INITIAL_SIMULATED_MINUTES,
      orders: createSeededOrders(),
      sequence: 100,
      activeNudge: null,
    }),

  setDemoOpen: (open) => set({ demoOpen: open }),
  toggleDemoOpen: () => set((s) => ({ demoOpen: !s.demoOpen })),
  setSurveyInsight: (text) => set({ surveyInsight: text }),
  setActiveNudge: (text) => set({ activeNudge: text }),

  getBatches: () => {
    const { orders, simulatedMinutes } = get()
    return groupOrdersIntoBatches(
      orders,
      SLOT_MINUTES_MAP,
      simulatedMinutes,
      DEFAULT_BATCH_CONFIG
    )
  },
}))
