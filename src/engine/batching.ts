export type BatchStatus = 'open' | 'locked' | 'dispatched' | 'at_gate' | 'completed'

export interface BatchPricingConfig {
  minFee: number
  baseCost: number
  capacity: number
  cutoffOffsetMin: number
}

export const DEFAULT_BATCH_CONFIG: BatchPricingConfig = {
  minFee: 9,
  baseCost: 35,
  capacity: 15,
  cutoffOffsetMin: 10,
}

export interface BatchOrder {
  id: string
  studentName: string
  gateId: string
  slotId: string
  itemCount: number
  subtotal: number
  createdAtMin: number
}

export interface BatchGroup {
  key: string
  gateId: string
  slotId: string
  orders: BatchOrder[]
  orderCount: number
  feePerOrder: number
  fillRatio: number
  status: BatchStatus
  riderEtaMinutes: number
  secondsToCutoff: number
}

/**
 * Computes per-order delivery fee:
 * fee = max(minFee, round(baseCost / ordersInBatch))
 */
export function calculateBatchFee(
  ordersInBatch: number,
  config: Pick<BatchPricingConfig, 'minFee' | 'baseCost'> = DEFAULT_BATCH_CONFIG
): number {
  const safeCount = Math.max(1, ordersInBatch)
  return Math.max(config.minFee, Math.round(config.baseCost / safeCount))
}

/**
 * Deterministic batch lifecycle state machine based on simulatedMinutes relative to slotMinutes.
 * - open: simulatedMinutes < slotMinutes - cutoffOffsetMin (default 10m before slot)
 * - locked: cutoff reached, awaiting dispatch
 * - dispatched: rider picked up batch at slotMinutes
 * - at_gate: rider arrived at campus gate (slotMinutes + 12)
 * - completed: handoff finished (slotMinutes + 25)
 */
export function getBatchStatus(
  simulatedMinutes: number,
  slotMinutes: number,
  cutoffOffsetMin = DEFAULT_BATCH_CONFIG.cutoffOffsetMin
): BatchStatus {
  const cutoffMin = slotMinutes - cutoffOffsetMin
  if (simulatedMinutes < cutoffMin) return 'open'
  if (simulatedMinutes < slotMinutes) return 'locked'
  if (simulatedMinutes < slotMinutes + 12) return 'dispatched'
  if (simulatedMinutes < slotMinutes + 25) return 'at_gate'
  return 'completed'
}

/**
 * Deterministic rider ETA (in minutes) from simulatedMinutes so video demos are 100% repeatable.
 */
export function computeRiderEtaMinutes(
  simulatedMinutes: number,
  slotMinutes: number
): number {
  const arrivalMin = slotMinutes + 12
  return Math.max(0, Math.round(arrivalMin - simulatedMinutes))
}

/**
 * Remaining seconds until slot cutoff (10 min before slot start).
 */
export function computeSecondsToCutoff(
  simulatedMinutes: number,
  slotMinutes: number,
  cutoffOffsetMin = DEFAULT_BATCH_CONFIG.cutoffOffsetMin
): number {
  const cutoffMin = slotMinutes - cutoffOffsetMin
  return Math.max(0, Math.round((cutoffMin - simulatedMinutes) * 60))
}

/**
 * Groups orders by gateId + slotId and computes fee, fill ratio, status, and deterministic ETA.
 */
export function groupOrdersIntoBatches(
  orders: BatchOrder[],
  slotMinutesMap: Record<string, number>,
  simulatedMinutes: number,
  config: BatchPricingConfig = DEFAULT_BATCH_CONFIG
): BatchGroup[] {
  const buckets = new Map<string, BatchOrder[]>()

  for (const order of orders) {
    const key = `${order.gateId}::${order.slotId}`
    const existing = buckets.get(key)
    if (existing) {
      existing.push(order)
    } else {
      buckets.set(key, [order])
    }
  }

  const groups: BatchGroup[] = []
  for (const [key, bucketOrders] of buckets.entries()) {
    const [gateId, slotId] = key.split('::')
    const slotMinutes = slotMinutesMap[slotId] ?? simulatedMinutes + 30
    const orderCount = bucketOrders.length
    groups.push({
      key,
      gateId,
      slotId,
      orders: bucketOrders,
      orderCount,
      feePerOrder: calculateBatchFee(orderCount, config),
      fillRatio: Math.min(1, orderCount / config.capacity),
      status: getBatchStatus(simulatedMinutes, slotMinutes, config.cutoffOffsetMin),
      riderEtaMinutes: computeRiderEtaMinutes(simulatedMinutes, slotMinutes),
      secondsToCutoff: computeSecondsToCutoff(
        simulatedMinutes,
        slotMinutes,
        config.cutoffOffsetMin
      ),
    })
  }

  return groups
}
