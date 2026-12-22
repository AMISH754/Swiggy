import React, { useState } from 'react'
import { Activity, LogOut, Plug, X } from 'lucide-react'
import type { McpLogEntry } from '@/data/campusData'

interface McpInspectorDrawerProps {
  open: boolean
  logs: McpLogEntry[]
  mcpMode?: 'LIVE' | 'SIMULATED_FALLBACK'
  onConnectSwiggy?: () => Promise<void>
  onDisconnectSwiggy?: () => Promise<void>
  onTestAddresses?: () => Promise<void>
  onClose: () => void
}

export const McpInspectorDrawer: React.FC<McpInspectorDrawerProps> = ({
  open,
  logs,
  mcpMode = 'SIMULATED_FALLBACK',
  onConnectSwiggy,
  onDisconnectSwiggy,
  onTestAddresses,
  onClose,
}) => {
  const [connecting, setConnecting] = useState(false)

  if (!open) return null

  const handleConnect = async () => {
    if (!onConnectSwiggy) return
    setConnecting(true)
    try {
      await onConnectSwiggy()
    } finally {
      setConnecting(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        className="absolute inset-0 bg-black/75 backdrop-blur-sm"
        onClick={onClose}
      />
      <aside className="relative w-full max-w-md bg-[#060608]/95 backdrop-blur-xl border-l border-white/[0.08] h-full p-8 sm:p-10 overflow-y-auto space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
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
          <button
            onClick={onClose}
            className="p-2.5 rounded-full bg-[#0C0D10] border border-white/[0.08] text-[#7A7E87] hover:text-[#F5F5F0]"
            aria-label="Close MCP Inspector"
          >
            <X className="w-4 h-4" strokeWidth={1.5} />
          </button>
        </div>

        <p className="font-mono-data text-[11px] text-[#7A7E87]">
          Live tool-call stream triggered by Hostel 1–13 selection, menu actions, and batch commits.
        </p>

        {/* Minimal Swiggy OAuth 2.1 + PKCE Connection Bar */}
        <div className="flex flex-wrap items-center gap-2.5">
          {mcpMode !== 'LIVE' ? (
            <button
              type="button"
              onClick={() => void handleConnect()}
              disabled={connecting}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#C6F432] text-[#060608] font-mono-data text-[11px] font-medium hover:brightness-105 disabled:opacity-60 transition-all"
            >
              <Plug className="w-3.5 h-3.5" strokeWidth={2} />
              <span>{connecting ? 'Starting OAuth...' : 'Swiggy Live Data (OTP)'}</span>
            </button>
          ) : (
            <>
              <button
                type="button"
                onClick={() => void onTestAddresses?.()}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#C6F432]/15 border border-[#C6F432]/40 text-[#C6F432] font-mono-data text-[11px] hover:bg-[#C6F432]/20 transition-all"
              >
                <Activity className="w-3.5 h-3.5" strokeWidth={1.75} />
                <span>Test get_addresses</span>
              </button>
              <button
                type="button"
                onClick={() => void onDisconnectSwiggy?.()}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#0C0D10] border border-white/[0.1] text-[#7A7E87] hover:text-[#F5F5F0] font-mono-data text-[11px] transition-all"
              >
                <LogOut className="w-3 h-3" strokeWidth={1.75} />
                <span>Disconnect</span>
              </button>
            </>
          )}
        </div>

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
      </aside>
    </div>
  )
}
