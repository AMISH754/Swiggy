import React, { useState } from 'react'
import { LocateFixed, MapPin, Plug, RefreshCw, Search } from 'lucide-react'
import type { Hostel } from '@/data/campusData'

interface SwiggyAddressBarProps {
  currentHostel: Hostel
  mcpMode: 'LIVE' | 'SIMULATED_FALLBACK'
  addressId: string | null
  locationLabel?: string | null
  onConnectSwiggy: () => void
  onSyncAddresses: () => void
  onUseMyLocation: (coords: { latitude: number; longitude: number; label: string }) => void
  onSearchLocation: (query: string) => Promise<void>
  onOpenMcp: () => void
}

export const SwiggyAddressBar: React.FC<SwiggyAddressBarProps> = ({
  currentHostel,
  mcpMode,
  addressId,
  locationLabel,
  onConnectSwiggy,
  onSyncAddresses,
  onUseMyLocation,
  onSearchLocation,
  onOpenMcp,
}) => {
  const isLive = mcpMode === 'LIVE'
  const [locating, setLocating] = useState(false)
  const [placeInput, setPlaceInput] = useState('')
  const [searchingPlace, setSearchingPlace] = useState(false)

  const handleGeolocate = () => {
    if (!navigator.geolocation) return
    setLocating(true)
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocating(false)
        onUseMyLocation({
          latitude: pos.coords.latitude,
          longitude: pos.coords.longitude,
          label: `GPS (${pos.coords.latitude.toFixed(3)}, ${pos.coords.longitude.toFixed(3)})`,
        })
      },
      () => {
        setLocating(false)
      },
      { enableHighAccuracy: true, timeout: 8000 }
    )
  }

  const handlePlaceSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!placeInput.trim()) return
    setSearchingPlace(true)
    try {
      await onSearchLocation(placeInput.trim())
      setPlaceInput('')
    } finally {
      setSearchingPlace(false)
    }
  }

  return (
    <div className="rounded-2xl bg-[#0C0D10]/90 border border-white/[0.08] px-5 py-4 space-y-3">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3 min-w-0">
          <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#131418] border border-white/[0.08] font-mono-data text-[10px] uppercase tracking-widest">
            <span
              className={`w-1.5 h-1.5 rounded-full ${
                isLive ? 'bg-[#C6F432] animate-pulse' : 'bg-[#7A7E87]'
              }`}
            />
            <span className={isLive ? 'text-[#C6F432]' : 'text-[#7A7E87]'}>
              {isLive ? 'LIVE · mcp.swiggy.com/food' : 'SIMULATED · OAuth 2.1 Ready'}
            </span>
          </span>

          <div className="inline-flex items-center gap-2 font-mono-data text-xs text-[#F5F5F0] truncate">
            <MapPin className="w-3.5 h-3.5 text-[#C6F432] shrink-0" strokeWidth={1.75} />
            <span className="truncate">
              {addressId
                ? `addressId: ${addressId}`
                : locationLabel || 'Set your campus location'}
            </span>
            <span className="text-white/20">·</span>
            <span className="text-[#7A7E87] truncate">{currentHostel.wing}</span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <form onSubmit={(e) => void handlePlaceSubmit(e)} className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 w-3 h-3 text-[#7A7E87]" />
            <input
              type="text"
              value={placeInput}
              onChange={(e) => setPlaceInput(e.target.value)}
              placeholder={searchingPlace ? 'Finding...' : 'City / Campus + Enter'}
              aria-label="Set city or campus location"
              className="w-44 pl-8 pr-3 py-1.5 rounded-full bg-[#131418] border border-white/[0.1] focus:border-[#C6F432]/60 focus:outline-none font-mono-data text-[11px] text-[#F5F5F0] placeholder:text-[#7A7E87]"
            />
          </form>

          <button
            type="button"
            onClick={handleGeolocate}
            disabled={locating}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#131418] border border-white/[0.1] hover:border-[#C6F432]/50 font-mono-data text-[11px] text-[#F5F5F0] hover:text-[#C6F432] transition-all disabled:opacity-60"
          >
            <LocateFixed className="w-3 h-3" strokeWidth={1.75} />
            <span>{locating ? 'Locating...' : 'Use GPS'}</span>
          </button>

          <button
            type="button"
            onClick={onSyncAddresses}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#131418] border border-white/[0.1] hover:border-[#C6F432]/50 font-mono-data text-[11px] text-[#F5F5F0] hover:text-[#C6F432] transition-all"
          >
            <RefreshCw className="w-3 h-3" strokeWidth={1.75} />
            <span>get_addresses</span>
          </button>

          {!isLive ? (
            <button
              type="button"
              onClick={onConnectSwiggy}
              className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-[#C6F432] text-[#060608] font-mono-data text-[11px] font-medium hover:brightness-105 transition-all"
            >
              <Plug className="w-3 h-3" strokeWidth={2} />
              <span>Swiggy Live Data (OTP)</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={onOpenMcp}
              className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-[#C6F432]/15 border border-[#C6F432]/40 text-[#C6F432] font-mono-data text-[11px] hover:bg-[#C6F432]/20 transition-all"
            >
              <span>Inspect Swiggy Live Data</span>
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
