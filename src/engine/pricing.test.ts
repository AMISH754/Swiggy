import { describe, expect, it } from 'vitest'
import { calculateDeliveryPricing } from './pricing'

describe('calculateDeliveryPricing', () => {
  it('computes solo baseline fee from base fare + distance', () => {
    const p = calculateDeliveryPricing({
      hostelId: 'H7', // 3.3 km -> 25 + 20 = 45
      slotKey: 'late',
      ordersInBatch: 1,
      subtotal: 250,
    })
    expect(p.soloDeliveryFee).toBe(45)
    expect(p.finalDeliveryFee).toBe(45)
    expect(p.discountPct).toBe(0)
    expect(p.tierLabel).toBe('Solo')
  })

  it('adds midnight surge on midnight/dawn slots', () => {
    const p = calculateDeliveryPricing({
      hostelId: 'H7',
      slotKey: 'midnight',
      ordersInBatch: 1,
      subtotal: 250,
    })
    expect(p.surgeFee).toBe(10)
    expect(p.soloDeliveryFee).toBe(55)
  })

  it('applies half-pool discount for 5-9 orders', () => {
    const p = calculateDeliveryPricing({
      hostelId: 'H7',
      slotKey: 'late',
      ordersInBatch: 6,
      subtotal: 300,
    })
    expect(p.tierLabel).toBe('Half Pool')
    expect(p.finalDeliveryFee).toBe(9)
    expect(p.totalDiscount).toBe(36)
  })

  it('unlocks zero-fee drop when pool >= 10 and subtotal >= 199', () => {
    const p = calculateDeliveryPricing({
      hostelId: 'H7',
      slotKey: 'late',
      ordersInBatch: 13,
      subtotal: 404,
      splitCount: 2,
    })
    expect(p.freeDropUnlocked).toBe(true)
    expect(p.finalDeliveryFee).toBe(0)
    expect(p.discountPct).toBe(100)
    expect(p.perPersonShare).toBe(202)
  })

  it('caps Super Batch fee at ₹5 (or lower pooled share) when pool >= 10 but subtotal < 199', () => {
    const p = calculateDeliveryPricing({
      hostelId: 'H7',
      slotKey: 'late',
      ordersInBatch: 12,
      subtotal: 120,
    })
    expect(p.freeDropUnlocked).toBe(false)
    expect(p.tierLabel).toBe('Super Batch')
    expect(p.finalDeliveryFee).toBe(4) // round(45 / 12) = 4, cheaper than ₹5 cap
    expect(p.grandTotal).toBe(124)
  })
})
