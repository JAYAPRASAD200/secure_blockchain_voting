"use client"

export default function DebugBanner() {
  return (
    <div style={{position: 'fixed', top: 12, right: 12, background: 'rgba(255,0,0,0.85)', color: 'white', padding: '8px 12px', borderRadius: 6, zIndex: 9999}}>
      DEBUG: UI Loaded
    </div>
  )
}
