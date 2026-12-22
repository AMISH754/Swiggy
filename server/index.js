import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import {
  completeSwiggyOAuth,
  disconnectSwiggyMcp,
  geocodeAndSetLocation,
  getMcpServices,
  getMcpStatus,
  invokeMcpTool,
  setCampusCoords,
  startSwiggyOAuth,
} from './mcpClient.js'
import {
  computeOpsMetrics,
  createOrder,
  getAllOrders,
  getHostels,
  getLatestOrder,
  getStudentByToken,
  joinHostelSlot,
  loginStudent,
  logoutStudent,
  markOrderPickedUp,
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

// Student Auth endpoints
app.post('/api/auth/login', (req, res) => {
  const { name, phone, hostel, room } = req.body || {}
  if (!name || !phone) {
    return res.status(400).json({ ok: false, error: 'Name and phone/email are required' })
  }
  const session = loginStudent({ name, phone, hostel, room })
  return res.json({ ok: true, ...session })
})

app.get('/api/auth/me', (req, res) => {
  const header = req.headers.authorization || ''
  const token =
    header.replace(/^Bearer\s+/i, '').trim() ||
    String(req.query.token || '').trim()
  const user = getStudentByToken(token)
  if (!user) {
    return res.status(401).json({ ok: false, user: null })
  }
  return res.json({ ok: true, user })
})

app.post('/api/auth/logout', (req, res) => {
  const header = req.headers.authorization || ''
  const token =
    header.replace(/^Bearer\s+/i, '').trim() ||
    String(req.body?.token || '').trim()
  logoutStudent(token)
  return res.json({ ok: true })
})

// Task 2: Swiggy MCP Bridge & OAuth 2.1 + PKCE endpoints
app.get('/api/mcp/status', (_req, res) => {
  res.json(getMcpStatus())
})

app.get('/api/mcp/services', (_req, res) => {
  res.json({ ok: true, services: getMcpServices() })
})

app.post('/api/mcp/location', (req, res) => {
  const updated = setCampusCoords(req.body || {})
  if (!updated) {
    return res.status(400).json({ ok: false, error: 'Invalid latitude/longitude' })
  }
  return res.json({ ok: true, coords: updated })
})

app.post('/api/mcp/location/search', async (req, res) => {
  try {
    const updated = await geocodeAndSetLocation(req.body?.query)
    if (!updated) {
      return res.status(404).json({ ok: false, error: 'Location not found' })
    }
    return res.json({ ok: true, coords: updated })
  } catch (err) {
    return res.status(500).json({ ok: false, error: err.message })
  }
})

app.get('/api/mcp/oauth/start', async (req, res) => {
  try {
    const serviceId = String(req.query.service || 'food')
    const result = await startSwiggyOAuth(serviceId)
    if (req.query.redirect === '1' && result.authorizationUrl) {
      return res.redirect(result.authorizationUrl)
    }
    return res.json({ ok: true, ...result })
  } catch (err) {
    return res.status(500).json({ ok: false, error: err.message })
  }
})

app.get('/api/mcp/oauth/callback', async (req, res) => {
  const { code, error, error_description } = req.query
  if (error) {
    return res.status(400).send(
      `<!doctype html><html><body style="background:#060608;color:#F5F5F0;font-family:Inter,sans-serif;display:flex;align-items:center;justify-content:center;height:100vh;margin:0"><div style="max-width:420px;padding:32px;border:1px solid rgba(255,255,255,0.12);border-radius:16px;background:#0C0D10;text-align:center"><h2 style="color:#ff6b6b;margin:0 0 8px">Swiggy OAuth Cancelled</h2><p style="color:#7A7E87;font-size:14px">${String(error_description || error)}</p></div></body></html>`
    )
  }
  try {
    const result = await completeSwiggyOAuth(String(code || ''))
    return res.send(
      `<!doctype html><html><body style="background:#060608;color:#F5F5F0;font-family:Inter,sans-serif;display:flex;align-items:center;justify-content:center;height:100vh;margin:0"><div style="max-width:420px;padding:32px;border:1px solid rgba(198,244,50,0.4);border-radius:16px;background:#0C0D10;text-align:center"><p style="color:#C6F432;font-size:11px;letter-spacing:0.18em;text-transform:uppercase;margin:0 0 8px">Swiggy MCP Live</p><h2 style="margin:0 0 10px;font-weight:500">Connected Successfully</h2><p style="color:#7A7E87;font-size:13px;margin:0 0 18px">${result.tools.length} tools discovered. You can return to CampusDrop.</p><script>if(window.opener){window.opener.postMessage({type:'SWIGGY_MCP_CONNECTED'},'*');setTimeout(()=>window.close(),1200);}</script><a href="http://localhost:5173" style="display:inline-block;padding:10px 20px;border-radius:999px;background:#C6F432;color:#060608;text-decoration:none;font-size:13px;font-weight:500">Back to CampusDrop</a></div></body></html>`
    )
  } catch (err) {
    return res.status(500).send(
      `<!doctype html><html><body style="background:#060608;color:#F5F5F0;font-family:Inter,sans-serif;display:flex;align-items:center;justify-content:center;height:100vh;margin:0"><div style="max-width:420px;padding:32px;border:1px solid rgba(255,255,255,0.12);border-radius:16px;background:#0C0D10;text-align:center"><h2 style="color:#ff6b6b;margin:0 0 8px">Token Exchange Failed</h2><p style="color:#7A7E87;font-size:13px">${err.message}</p></div></body></html>`
    )
  }
})

app.post('/api/mcp/oauth/disconnect', async (_req, res) => {
  const result = await disconnectSwiggyMcp()
  return res.json(result)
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
app.get('/api/orders', (_req, res) => {
  res.json({
    ok: true,
    orders: getAllOrders(),
  })
})

app.post('/api/orders', (req, res) => {
  const { hostelId, slotKey, items, splitCount, subtotal, student } = req.body || {}
  if (!hostelId) {
    return res.status(400).json({ ok: false, error: 'Missing required field: hostelId' })
  }
  const result = createOrder({ hostelId, slotKey, items, splitCount, subtotal, student })
  if (!result) {
    return res.status(404).json({ ok: false, error: `Hostel ${hostelId} not found` })
  }
  return res.status(201).json({
    ok: true,
    order: result.order,
    hostel: result.hostel,
    hostels: getHostels(),
    orders: getAllOrders(),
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
    orders: getAllOrders(),
  })
})

app.post('/api/orders/:code/pickup', (req, res) => {
  const updated = markOrderPickedUp(req.params.code)
  if (!updated) {
    return res.status(404).json({ ok: false, error: `Order ${req.params.code} not found` })
  }
  return res.json({
    ok: true,
    order: updated,
    orders: getAllOrders(),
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
