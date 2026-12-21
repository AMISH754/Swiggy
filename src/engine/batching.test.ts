import { describe, expect, it } from 'vitest'
import {
  calculateBatchFee,
  computeRiderEtaMinutes,
  computeSecondsToCutoff,
  getBatchStatus,
  groupOrdersIntoBatches,
  type BatchOrder,
} from './batching'

describe('batching engine', () => {
  it('drops delivery fee as batch size grows and floors at minFee (₹9)', () => {
    expect(calculateBatchFee(1)).toBe(35)
    expect(calculateBatchFee(2)).toBe(18)
    expect(calculateBatchFee(3)).toBe(12)
    expect(calculateBatchFee(4)).toBe(9)
    expect(calculateBatchFee(12)).toBe(9)
  })

  it('supports configurable minFee and baseCost', () => {
    expect(calculateBatchFee(2, { minFee: 5, baseCost: 50 })).toBe(25)
    expect(calculateBatchFee(20, { minFee: 5, baseCost: 50 })).toBe(5)
  })

  it('transitions deterministically across open -> locked -> dispatched -> at_gate -> completed', () => {
    const slotMin = 21 * 60 // 9:00 PM (1260)
    expect(getBatchStatus(1240, slotMin)).toBe('open')
    expect(getBatchStatus(1250, slotMin)).toBe('locked') // 10 min before slot
    expect(getBatchStatus(1260, slotMin)).toBe('dispatched')
    expect(getBatchStatus(1272, slotMin)).toBe('at_gate') // +12 min
    expect(getBatchStatus(1285, slotMin)).toBe('completed') // +25 min
  })

  it('computes deterministic rider ETA and cutoff seconds', () => {
    const slotMin = 1260
    expect(computeRiderEtaMinutes(1260, slotMin)).toBe(12)
    expect(computeRiderEtaMinutes(1269, slotMin)).toBe(3)
    expect(computeRiderEtaMinutes(1275, slotMin)).toBe(0)
    expect(computeSecondsToCutoff(1245, slotMin)).toBe(300)
    expect(computeSecondsToCutoff(1255, slotMin)).toBe(0)
  })

  it('groups orders by gateId + slotId and computes per-batch metrics', () => {
    const orders: BatchOrder[] = [
      { id: '1', studentName: 'Aarav', gateId: 'H7', slotId: 'late', itemCount: 2, subtotal: 320, createdAtMin: 1200 },
      { id: '2', studentName: 'Diya', gateId: 'H7', slotId: 'late', itemCount: 1, subtotal: 180, createdAtMin: 1205 },
      { id: '3', studentName: 'Kabir', gateId: 'H7', slotId: 'late', itemCount: 1, subtotal: 249, createdAtMin: 1210 },
      { id: '4', studentName: 'Meera', gateId: 'H2', slotId: 'late', itemCount: 2, subtotal: 410, createdAtMin: 1212 },
    ]
    const groups = groupOrdersIntoBatches(orders, { late: 1260 }, 1240)
    expect(groups).toHaveLength(2)

    const h7 = groups.find((g) => g.gateId === 'H7')
    const h2 = groups.find((g) => g.gateId === 'H2')
    expect(h7?.orderCount).toBe(3)
    expect(h7?.feePerOrder).toBe(12)
    expect(h7?.status).toBe('open')
    expect(h2?.orderCount).toBe(1)
    expect(h2?.feePerOrder).toBe(35)
  })
})
