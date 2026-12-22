import React from 'react'
import { QRCodeSVG } from 'qrcode.react'

interface GeometricQRProps {
  value?: string
}

export const GeometricQR: React.FC<GeometricQRProps> = ({ value }) => {
  const payload =
    value ||
    JSON.stringify({
      batch: 'CD-BIT-H7-942',
      campus: 'BIT Mesra, Ranchi',
      hostel: 'H7',
      slot: '10:30 PM',
      items: 2,
      total: 324,
    })

  return (
    <div
      className="relative w-28 h-28 flex items-center justify-center rounded-xl bg-[#131418]"
      aria-label="Scannable Pickup QR Code"
    >
      <QRCodeSVG
        value={payload}
        size={112}
        level="M"
        bgColor="#131418"
        fgColor="#F5F5F0"
        marginSize={1}
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute w-5 h-5 rounded-md bg-[#131418] border border-[#C6F432] flex items-center justify-center"
      >
        <span className="w-2 h-2 rounded-sm bg-[#C6F432]" />
      </span>
    </div>
  )
}
