import React from 'react'
import { QRCodeSVG } from 'qrcode.react'

interface GeometricQRProps {
  value?: string
  variant?: 'dark' | 'light'
  size?: number
}

export const GeometricQR: React.FC<GeometricQRProps> = ({
  value,
  variant = 'light',
  size = 128,
}) => {
  const payload =
    value ||
    JSON.stringify({
      batch: 'CD-H7-942',
      hostel: 'H7',
      slot: '10:30 PM',
      items: 2,
      total: 404,
    })

  const isLight = variant === 'light'

  return (
    <div
      className={`relative flex items-center justify-center rounded-xl p-2 ${
        isLight ? 'bg-white' : 'bg-[#131418]'
      }`}
      aria-label="Scannable Pickup QR Code"
    >
      <QRCodeSVG
        value={payload}
        size={size}
        level="M"
        bgColor={isLight ? '#FFFFFF' : '#131418'}
        fgColor={isLight ? '#060608' : '#F5F5F0'}
        marginSize={1}
      />
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute w-5 h-5 rounded-md border flex items-center justify-center ${
          isLight
            ? 'bg-white border-[#060608]'
            : 'bg-[#131418] border-[#C6F432]'
        }`}
      >
        <span className="w-2 h-2 rounded-sm bg-[#C6F432]" />
      </span>
    </div>
  )
}
