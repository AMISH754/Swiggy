import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import { getMcpStatus, invokeMcpTool, listMcpTools } from './mcpClient.js'
import {
  CAMPUS_META,
  DINEOUT_CATALOG,
  MENU_CATALOG,
  computeOpsMetrics,
  createOrder,
  getHostels,
  getLatestOrder,
  getRestaurantsSummary,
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
  res.json({
    ok: true,
    service: 'campusdrop-api',
    campus: CAMPUS_META.shortName,
    timestamp: new Date().toISOString(),
  })
})

// Campus metadata, real canteens/cafes & nearby Ranchi eateries
app.get('/api/campus', (_req, res) => {
  res.json({
    ok: true,
    campus: CAMPUS_META,
    zones: ['On Campus', 'Mesra / BIT More', 'Booty More', 'Neori'],
    restaurants: getRestaurantsSummary('All', ''),
    dineout: DINEOUT_CATALOG,
    instamartCount: MENU_CATALOG.filter((m) => m.source === 'im').length,
    menuCount: MENU_CATALOG.length,
  })
})

app.get('/api/restaurants', (req, res) => {
  const zone = String(req.query.zone || 'All')
  const q = String(req.query.q || '')
  res.json({
    ok: true,
    campus: CAMPUS_META.shortName,
    zone,
    restaurants: getRestaurantsSummary(zone, q),
    dineout: DINEOUT_CATALOG,
  })
})

// Swiggy MCP Builders Bridge endpoints (https://mcp.swiggy.com/builders/)
app.get('/api/mcp/status', (_req, res) => {
  res.json(getMcpStatus())
})

app.get('/api/mcp/tools', async (req, res) => {
  try {
    const server = String(req.query.server || 'food')
    const catalog = await listMcpTools(server)
    return res.json(catalog)
  } catch (err) {
    return res.status(500).json({ ok: false, error: err.message })
  }
})

app.post('/api/mcp/invoke', async (req, res) => {
  try {
    const { tool, params, server } = req.body || {}
    if (!tool) {
      return res.status(400).json({ ok: false, error: 'Missing required field: tool' })
    }

    const cleanTool = String(tool).replace(/^swiggy_(?:mcp|food|im|dineout)\./, '')
    if (cleanTool === 'optimize_rider_pool' && typeof params?.peakSurge === 'boolean') {
      setPeakSurgeState(params.peakSurge)
    }

    const result = await invokeMcpTool(tool, params, server)
    return res.json(result)
  } catch (err) {
    return res.status(500).json({ ok: false, error: err.message })
  }
})

// BIT Mesra Hostel 1-13 Real-Time Batch Pool endpoints
app.get('/api/hostels', (_req, res) => {
  res.json({
    ok: true,
    campus: CAMPUS_META,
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

// Orders & Live Tracker endpoints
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

// Ops Unit Economics endpoint
app.get('/api/ops/metrics', (_req, res) => {
  res.json({
    ok: true,
    ...computeOpsMetrics(),
    timestamp: new Date().toISOString(),
  })
})

// Demo Reset endpoint
app.post('/api/demo/reset', (_req, res) => {
  const fresh = resetStore()
  res.json({
    ok: true,
    campus: CAMPUS_META,
    hostels: fresh.hostels,
    peakSurge: fresh.peakSurge,
    latestOrder: null,
    timestamp: new Date().toISOString(),
  })
})

app.listen(PORT, () => {
  console.log(`[CampusDrop API] Running on http://localhost:${PORT} · ${CAMPUS_META.shortName}, ${CAMPUS_META.city}`)
  const status = getMcpStatus()
  console.log(`[CampusDrop MCP] ${status.protocol} · Mode: ${status.mode} · ${status.servers.length} Swiggy Builders servers ready`)
})
