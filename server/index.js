import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import { getMcpStatus, invokeMcpTool } from './mcpClient.js'
import {
  computeOpsMetrics,
  createOrder,
  getHostels,
  getLatestOrder,
  joinHostelSlot,
  resetStore,
  setPeakSurgeState,
  updateOrderStage,
} from './store.js'

const app = express()
const PORT = Number(process.env.PORT) || 3001

app.use(cors())
app.use(express.json())

// Health check
app.get('/api/health', (_req, res) => {
  res.json({ ok: true, service: 'campusdrop-api', timestamp: new Date().toISOString() })
})

// Task 2: Swiggy MCP Bridge endpoints
app.get('/api/mcp/status', (_req, res) => {
  res.json(getMcpStatus())
})

app.post('/api/mcp/invoke', async (req, res) => {
  try {
    const { tool, params } = req.body || {}
    if (!tool) {
      return res.status(400).json({ ok: false, error: 'Missing required field: tool' })
    }

    // If optimize_rider_pool is invoked with explicit surge toggle, sync store state first
    const cleanTool = String(tool).replace(/^swiggy_mcp\./, '')
    if (cleanTool === 'optimize_rider_pool' && typeof params?.peakSurge === 'boolean') {
      setPeakSurgeState(params.peakSurge)
    }

    const result = await invokeMcpTool(tool, params)
    return res.json(result)
  } catch (err) {
    return res.status(500).json({ ok: false, error: err.message })
  }
})

// Task 3: Hostel 1-13 Real-Time Batch Pool endpoints
app.get('/api/hostels', (_req, res) => {
  res.json({
    ok: true,
    hostels: getHostels(),
    timestamp: new Date().toISOString(),
  })
})

app.post('/api/hostels/:id/join', (req, res) => {
  const { slotKey = 'late' } = req.body || {}
  const result = joinHostelSlot(req.params.id, slotKey)
  if (!result) {
    return res.status(404).json({ ok: false, error: `Hostel ${req.params.id} not found` })
  }
  return res.json({
    ok: true,
    ...result,
    hostels: getHostels(),
  })
})

// Task 4 & 5: Orders & Live Tracker endpoints
app.post('/api/orders', (req, res) => {
  const { hostelId, slotKey, items, splitCount, subtotal } = req.body || {}
  if (!hostelId) {
    return res.status(400).json({ ok: false, error: 'Missing required field: hostelId' })
  }
  const result = createOrder({ hostelId, slotKey, items, splitCount, subtotal })
  if (!result) {
    return res.status(404).json({ ok: false, error: `Hostel ${hostelId} not found` })
  }
  return res.status(201).json({
    ok: true,
    order: result.order,
    hostel: result.hostel,
    hostels: getHostels(),
  })
})

app.get('/api/orders/latest', (_req, res) => {
  res.json({
    ok: true,
    order: getLatestOrder(),
  })
})

app.patch('/api/orders/:code/stage', (req, res) => {
  const { stage } = req.body || {}
  const updated = updateOrderStage(req.params.code, stage)
  if (!updated) {
    return res.status(404).json({ ok: false, error: `Order ${req.params.code} not found` })
  }
  return res.json({
    ok: true,
    order: updated,
  })
})

// Task 6: Ops Unit Economics endpoint
app.get('/api/ops/metrics', (_req, res) => {
  res.json({
    ok: true,
    ...computeOpsMetrics(),
    timestamp: new Date().toISOString(),
  })
})

// Task 7: Demo Reset endpoint
app.post('/api/demo/reset', (_req, res) => {
  const fresh = resetStore()
  res.json({
    ok: true,
    hostels: fresh.hostels,
    peakSurge: fresh.peakSurge,
    latestOrder: null,
    timestamp: new Date().toISOString(),
  })
})

app.listen(PORT, () => {
  console.log(`[CampusDrop API] Running on http://localhost:${PORT}`)
  const status = getMcpStatus()
  console.log(`[CampusDrop MCP] Mode: ${status.mode} (${status.tools.length} tools ready)`)
})
