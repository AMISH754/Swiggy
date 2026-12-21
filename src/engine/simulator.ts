import type { BatchOrder } from './batching'

export const SLOT_MINUTES_MAP: Record<string, number> = {
  late: 22 * 60 + 30, // 10:30 PM (1350)
  midnight: 24 * 60, // 12:00 AM (1440)
  dawn: 25 * 60 + 30, // 1:30 AM (1530)
}

export const INITIAL_SIMULATED_MINUTES = 22 * 60 + 12 // 10:12 PM (open for 10:30 PM slot)

const STUDENT_NAMES = [
  'Aarav S.',
  'Diya M.',
  'Kabir R.',
  'Meera K.',
  'Rohan V.',
  'Ananya P.',
  'Vikram N.',
  'Sneha T.',
  'Arjun B.',
  'Ishaan D.',
  'Tara G.',
  'Siddharth L.',
]

export function createSeededOrders(): BatchOrder[] {
  const seedSpecs: Array<{ gateId: string; slotId: string; count: number }> = [
    { gateId: 'H7', slotId: 'late', count: 4 },
    { gateId: 'H2', slotId: 'late', count: 3 },
    { gateId: 'H5', slotId: 'late', count: 3 },
    { gateId: 'H10', slotId: 'midnight', count: 2 },
  ]

  const orders: BatchOrder[] = []
  let idx = 0
  for (const spec of seedSpecs) {
    for (let i = 0; i < spec.count; i++) {
      orders.push({
        id: `seed-${spec.gateId}-${spec.slotId}-${i + 1}`,
        studentName: STUDENT_NAMES[idx % STUDENT_NAMES.length],
        gateId: spec.gateId,
        slotId: spec.slotId,
        itemCount: (idx % 3) + 1,
        subtotal: 149 + (idx % 4) * 55,
        createdAtMin: INITIAL_SIMULATED_MINUTES - (12 - i),
      })
      idx += 1
    }
  }
  return orders
}

export function createSimulatedOrder(
  gateId: string,
  slotId: string,
  sequence: number,
  simulatedMinutes: number
): BatchOrder {
  return {
    id: `sim-${Date.now()}-${sequence}`,
    studentName: STUDENT_NAMES[sequence % STUDENT_NAMES.length],
    gateId,
    slotId,
    itemCount: (sequence % 2) + 1,
    subtotal: 159 + (sequence % 5) * 40,
    createdAtMin: simulatedMinutes,
  }
}
