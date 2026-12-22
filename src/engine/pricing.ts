import type { SlotKey } from '@/data/campusData'

export const BASE_FARE_INR = 25
export const PER_KM_RATE_INR = 6
export const MIDNIGHT_SURGE_INR = 10
export const FREE_DROP_MIN_POOL = 10
export const FREE_DROP_MIN_SUBTOTAL = 199

export const HOSTEL_DISTANCE_KM: Record<string, number> = {
  H1: 2.8,
  H2: 2.9,
  H3: 3.1,
  H4: 3.2,
  H5: 3.0,
  H6: 3.1,
  H7: 3.3,
  H8: 3.6,
  H9: 3.7,
  H10: 4.0,
  H11: 4.1,
  H12: 3.5,
  H13: 3.4,
}

export interface DeliveryPricingBreakdown {
  distanceKm: number
  baseFare: number
  distanceCharge: number
  surgeFee: number
  soloDeliveryFee: number
  ordersInBatch: number
  batchCap: number
  rawPooledFee: number
  poolDiscount: number
  tierWaiver: number
  finalDeliveryFee: number
  totalDiscount: number
  discountPct: number
  tierLabel: 'Solo' | 'Pooling' | 'Half Pool' | 'Super Batch' | 'Zero-Fee Drop'
  freeDropUnlocked: boolean
  nextTierHint: string
  subtotal: number
  grandTotal: number
  splitCount: number
  perPersonShare: number
}

export function getHostelDistanceKm(hostelId?: string): number {
  if (!hostelId) return 3.3
  return HOSTEL_DISTANCE_KM[hostelId.toUpperCase()] ?? 3.3
}

/**
 * Computes exact transparent delivery cost & pooled batch discount:
 * - Solo baseline: baseFare (₹25) + round(distanceKm * ₹6) + slot surge (₹0 late, ₹10 midnight/dawn)
 * - Pooled share: max(4, round(soloDeliveryFee / ordersInBatch))
 * - Progressive discount tiers:
 *   - 5–9 orders: ₹4 pool bonus off (min ₹9)
 *   - 10+ orders & subtotal >= ₹199: ₹0 Zero-Fee Drop (platform absorbs tiny residual)
 *   - 10+ orders & subtotal < ₹199: flat ₹5 Super Batch fee
 */
export function calculateDeliveryPricing(params: {
  hostelId?: string
  distanceKm?: number
  slotKey?: SlotKey
  ordersInBatch: number
  batchCap?: number
  subtotal: number
  splitCount?: number
  includeCurrentOrder?: boolean
}): DeliveryPricingBreakdown {
  const distanceKm =
    typeof params.distanceKm === 'number' && params.distanceKm > 0
      ? Number(params.distanceKm.toFixed(1))
      : getHostelDistanceKm(params.hostelId)
  const batchCap = Math.max(1, params.batchCap ?? 15)
  const baseOrders = Math.max(0, Math.round(params.ordersInBatch))
  const effectiveOrders = Math.max(1, baseOrders + (params.includeCurrentOrder ? 1 : 0))
  const subtotal = Math.max(0, Math.round(params.subtotal))
  const splitCount = Math.min(4, Math.max(1, Math.round(params.splitCount ?? 1)))

  const baseFare = BASE_FARE_INR
  const distanceCharge = Math.round(distanceKm * PER_KM_RATE_INR)
  const surgeFee =
    params.slotKey === 'midnight' || params.slotKey === 'dawn'
      ? MIDNIGHT_SURGE_INR
      : 0

  const soloDeliveryFee = baseFare + distanceCharge + surgeFee
  const rawPooledFee = Math.round(soloDeliveryFee / effectiveOrders)

  let finalDeliveryFee = soloDeliveryFee
  let tierWaiver = 0
  let tierLabel: DeliveryPricingBreakdown['tierLabel'] = 'Solo'
  let freeDropUnlocked = false
  let nextTierHint = ''

  if (effectiveOrders >= FREE_DROP_MIN_POOL) {
    if (subtotal >= FREE_DROP_MIN_SUBTOTAL || subtotal === 0) {
      // Zero-Fee Drop unlocked (for slot previews subtotal=0 shows potential ₹0 fee)
      tierWaiver = rawPooledFee
      finalDeliveryFee = 0
      tierLabel = 'Zero-Fee Drop'
      freeDropUnlocked = true
      nextTierHint =
        subtotal === 0
          ? `Free on orders ≥ ₹${FREE_DROP_MIN_SUBTOTAL}`
          : 'Zero-Fee Drop unlocked!'
    } else {
      finalDeliveryFee = Math.min(rawPooledFee, 5)
      tierWaiver = Math.max(0, rawPooledFee - finalDeliveryFee)
      tierLabel = 'Super Batch'
      const gap = FREE_DROP_MIN_SUBTOTAL - subtotal
      nextTierHint = `Add ₹${gap} more to unlock ₹0 Free Drop`
    }
  } else if (effectiveOrders >= 5) {
    finalDeliveryFee = Math.max(9, rawPooledFee - 2)
    tierWaiver = Math.max(0, rawPooledFee - finalDeliveryFee)
    tierLabel = 'Half Pool'
    const needed = FREE_DROP_MIN_POOL - effectiveOrders
    nextTierHint = `${needed} more ${needed === 1 ? 'order' : 'orders'} in pool unlocks ₹0 Drop`
  } else if (effectiveOrders >= 2) {
    finalDeliveryFee = Math.max(12, rawPooledFee)
    tierLabel = 'Pooling'
    const needed = 5 - effectiveOrders
    nextTierHint = `${needed} more ${needed === 1 ? 'order' : 'orders'} unlocks Half Pool discount`
  } else {
    finalDeliveryFee = soloDeliveryFee
    tierLabel = 'Solo'
    nextTierHint = 'Join a hostel batch to split delivery cost'
  }

  const poolDiscount = Math.max(0, soloDeliveryFee - rawPooledFee)
  const totalDiscount = Math.max(0, soloDeliveryFee - finalDeliveryFee)
  const discountPct =
    soloDeliveryFee > 0 ? Math.round((totalDiscount / soloDeliveryFee) * 100) : 0
  const grandTotal = subtotal + finalDeliveryFee
  const perPersonShare = Math.ceil(grandTotal / splitCount)

  return {
    distanceKm,
    baseFare,
    distanceCharge,
    surgeFee,
    soloDeliveryFee,
    ordersInBatch: effectiveOrders,
    batchCap,
    rawPooledFee,
    poolDiscount,
    tierWaiver,
    finalDeliveryFee,
    totalDiscount,
    discountPct,
    tierLabel,
    freeDropUnlocked,
    nextTierHint,
    subtotal,
    grandTotal,
    splitCount,
    perPersonShare,
  }
}
