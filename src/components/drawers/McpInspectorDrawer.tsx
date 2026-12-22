import React, { useEffect, useState } from 'react'
import { Activity, ExternalLink, MapPin, ShieldCheck, Wrench, X } from 'lucide-react'
import type { McpLogEntry } from '@/data/campusData'
import {
  fetchMcpTools,
  type McpServerInfo,
  type McpToolSpec,
} from '@/services/api'

interface McpInspectorDrawerProps {
  open: boolean
  logs: McpLogEntry[]
  mcpMode?: 'LIVE' | 'SIMULATED_FALLBACK'
  servers?: McpServerInfo[]
  onClose: () => void
}

export const McpInspectorDrawer: React.FC<McpInspectorDrawerProps> = ({
  open,
  logs,
  mcpMode = 'SIMULATED_FALLBACK',
  servers = [],
  onClose,
}) => {
  const [selectedServer, setSelectedServer] = useState<'food' | 'im' | 'dineout' | 'scenes'>('food')
  const [viewMode, setViewMode] = useState<'stream' | 'catalog'>('stream')
  const [tools, setTools] = useState<McpToolSpec[]>([])
  const [loadingTools, setLoadingTools] = useState(false)

  useEffect(() => {
    if (!open || viewMode !== 'catalog') return
    let active = true
    setLoadingTools(true)
    fetchMcpTools(selectedServer)
      .then((res) => {
        if (active) setTools(res.tools || [])
      })
      .catch(() => {
        if (active) setTools([])
      })
      .finally(() => {
        if (active) setLoadingTools(false)
      })
    return () => {
      active = false
    }
  }, [open, viewMode, selectedServer])

  if (!open) return null

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        className="absolute inset-0 bg-black/75 backdrop-blur-sm"
        onClick={onClose}
      />
      <aside className="relative w-full max-w-lg bg-[#060608]/95 backdrop-blur-xl border-l border-white/[0.08] h-full p-7 sm:p-9 overflow-y-auto space-y-5">
        {/* Header */}
        <div className="flex items-start justify-between gap-3">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2.5 flex-wrap">
              <Activity className="w-4 h-4 text-[#C6F432]" strokeWidth={1.75} />
              <h3 className="font-serif-editorial text-3xl text-[#F5F5F0]">
                Swiggy MCP Live
              </h3>
              <span
                className={`font-mono-data text-[9px] uppercase tracking-widest px-2 py-0.5 rounded-full border ${
                  mcpMode === 'LIVE'
                    ? 'bg-[#C6F432]/15 border-[#C6F432]/40 text-[#C6F432]'
                    : 'bg-white/[0.05] border-white/[0.12] text-[#7A7E87]'
                }`}
              >
                {mcpMode === 'LIVE' ? 'LIVE' : 'SIMULATED'}
              </span>
            </div>
            <div className="flex items-center gap-3 font-mono-data text-[10px] text-[#7A7E87] flex-wrap">
              <span className="inline-flex items-center gap-1">
                <MapPin className="w-3 h-3 text-[#C6F432]" />
                BIT Mesra · 835215 (23.4167, 85.4403)
              </span>
              <a
                href="https://mcp.swiggy.com/builders/"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-[#C6F432] hover:underline"
              >
                <span>Builders Docs</span>
                <ExternalLink className="w-2.5 h-2.5" />
              </a>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2.5 rounded-full bg-[#0C0D10] border border-white/[0.08] text-[#7A7E87] hover:text-[#F5F5F0]"
            aria-label="Close MCP Inspector"
          >
            <X className="w-4 h-4" strokeWidth={1.5} />
          </button>
        </div>

        {/* Official Swiggy Builders Server Registry */}
        <div className="rounded-2xl bg-[#0C0D10] border border-white/[0.08] p-4 space-y-3">
          <div className="flex items-center justify-between font-mono-data text-[10px] uppercase tracking-wider text-[#7A7E87]">
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-[#C6F432]" />
              <span>OAuth 2.1 PKCE · Streamable HTTP</span>
            </span>
            <span>{servers.length || 4} Servers</span>
          </div>

          <div className="grid grid-cols-2 gap-2">
            {(servers.length > 0
              ? servers
              : [
                  { id: 'food' as const, label: 'Swiggy Food', url: 'https://mcp.swiggy.com/food', auth: 'OAuth 2.1 PKCE', toolCount: 20, listedTools: 18, mode: 'SIMULATED_FALLBACK' as const },
                  { id: 'im' as const, label: 'Swiggy Instamart', url: 'https://mcp.swiggy.com/im', auth: 'OAuth 2.1 PKCE', toolCount: 16, listedTools: 13, mode: 'SIMULATED_FALLBACK' as const },
                  { id: 'dineout' as const, label: 'Swiggy Dineout', url: 'https://mcp.swiggy.com/dineout', auth: 'OAuth 2.1 PKCE', toolCount: 11, listedTools: 11, mode: 'SIMULATED_FALLBACK' as const },
                  { id: 'scenes' as const, label: 'Swiggy Scenes', url: 'https://mcp.swiggy.com/scenes', auth: 'OAuth 2.1 PKCE', toolCount: 15, listedTools: 2, mode: 'SIMULATED_FALLBACK' as const },
                ]
            ).map((srv) => {
              const active = selectedServer === srv.id
              return (
                <button
                  key={srv.id}
                  type="button"
                  onClick={() => {
                    setSelectedServer(srv.id)
                    setViewMode('catalog')
                  }}
                  className={`text-left p-2.5 rounded-xl border transition-all font-mono-data ${
                    active
                      ? 'bg-[#C6F432]/10 border-[#C6F432]/45'
                      : 'bg-[#060608] border-white/[0.06] hover:border-white/[0.15]'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] text-[#F5F5F0]">{srv.label}</span>
                    <span className="text-[9px] text-[#C6F432]">{srv.toolCount} tools</span>
                  </div>
                  <p className="text-[9px] text-[#7A7E87] truncate mt-0.5">{srv.url}</p>
                </button>
              )
            })}
          </div>
        </div>

        {/* Stream vs Tool Catalog Switcher */}
        <div className="grid grid-cols-2 p-1 rounded-full bg-[#0C0D10] border border-white/[0.08] font-mono-data text-[11px]">
          <button
            type="button"
            onClick={() => setViewMode('stream')}
            className={`py-2 rounded-full transition-colors ${
              viewMode === 'stream' ? 'bg-[#C6F432] text-[#060608] font-medium' : 'text-[#7A7E87] hover:text-[#F5F5F0]'
            }`}
          >
            Event Stream ({logs.length})
          </button>
          <button
            type="button"
            onClick={() => setViewMode('catalog')}
            className={`py-2 rounded-full transition-colors inline-flex items-center justify-center gap-1.5 ${
              viewMode === 'catalog' ? 'bg-[#C6F432] text-[#060608] font-medium' : 'text-[#7A7E87] hover:text-[#F5F5F0]'
            }`}
          >
            <Wrench className="w-3 h-3" />
            <span>Tools ({selectedServer})</span>
          </button>
        </div>

        {viewMode === 'catalog' ? (
          <div className="space-y-2.5">
            {loadingTools ? (
              <p className="font-mono-data text-xs text-[#7A7E87] py-6 text-center">
                Discovering tools via tools/list...
              </p>
            ) : (
              tools.map((tool) => (
                <div
                  key={tool.name}
                  className="rounded-xl bg-[#0C0D10] border border-white/[0.07] p-3.5 space-y-1 font-mono-data"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] text-[#C6F432]">{tool.name}</span>
                    {tool.stage && (
                      <span className="text-[9px] uppercase tracking-wider px-1.5 py-0.5 rounded bg-white/[0.05] text-[#7A7E87]">
                        {tool.stage}
                      </span>
                    )}
                  </div>
                  {tool.description && (
                    <p className="text-[10px] text-[#7A7E87] leading-relaxed">{tool.description}</p>
                  )}
                </div>
              ))
            )}
          </div>
        ) : (
          <div className="space-y-4">
            {logs.map((log) => (
              <div
                key={log.id}
                className="rounded-2xl bg-[#0C0D10] border border-white/[0.08] p-5 space-y-3"
              >
                <div className="space-y-1.5 font-mono-data text-[11px]">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[#C6F432] break-all">{log.tool}</span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`shrink-0 text-[9px] uppercase tracking-wider px-1.5 py-0.5 rounded border ${
                        log.mode === 'LIVE'
                          ? 'bg-[#C6F432]/15 border-[#C6F432]/40 text-[#C6F432]'
                          : 'bg-white/[0.04] border-white/[0.1] text-[#7A7E87]'
                      }`}
                    >
                      {log.mode === 'LIVE' ? 'LIVE' : 'SIMULATED'}
                    </span>
                    <span className="text-[#7A7E87] shrink-0">
                      {log.time} · {log.latency}ms
                    </span>
                  </div>
                </div>
                <pre className="font-mono-data text-[11px] leading-relaxed text-[#F5F5F0]/85 overflow-x-auto">
                  {JSON.stringify(log.payload, null, 2)}
                </pre>
              </div>
            ))}
          </div>
        )}
      </aside>
    </div>
  )
}
