// DonutChart — lightweight SVG donut for share-of-total breakdowns
// (e.g. users by role, bookings by status). No chart library required.

import { useMemo } from 'react'

const PALETTE = [
  '#6366f1', // brand
  '#10b981', // emerald
  '#f59e0b', // amber
  '#f43f5e', // rose
  '#0ea5e9', // sky
  '#8b5cf6', // violet
  '#14b8a6', // teal
  '#f97316', // orange
]

/**
 * @param {{
 *   data: { label: string, value: number, color?: string }[],
 *   size?: number,
 *   thickness?: number,
 *   centerLabel?: string,
 *   centerValue?: React.ReactNode,
 * }} props
 */
const DonutChart = ({ data = [], size = 180, thickness = 22, centerLabel, centerValue }) => {
  const total = data.reduce((sum, d) => sum + (Number(d.value) || 0), 0)
  const radius = (size - thickness) / 2
  const circumference = 2 * Math.PI * radius

  const segments = useMemo(() => {
    let offset = 0
    return data
      .filter((d) => (Number(d.value) || 0) > 0)
      .map((d, index) => {
        const fraction = total > 0 ? (Number(d.value) || 0) / total : 0
        const seg = {
          key: d.label ?? index,
          color: d.color ?? PALETTE[index % PALETTE.length],
          dash: fraction * circumference,
          offset,
        }
        offset += fraction * circumference
        return seg
      })
  }, [data, total, circumference])

  if (total === 0) {
    return (
      <div
        className="flex items-center justify-center rounded-full bg-slate-100 text-sm text-slate-400 dark:bg-slate-800"
        style={{ width: size, height: size }}
      >
        No data
      </div>
    )
  }

  return (
    <div className="relative inline-flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          strokeWidth={thickness}
          className="stroke-slate-100 dark:stroke-slate-800"
        />
        {segments.map((seg) => (
          <circle
            key={seg.key}
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke={seg.color}
            strokeWidth={thickness}
            strokeDasharray={`${seg.dash} ${circumference}`}
            strokeDashoffset={-seg.offset}
            strokeLinecap="butt"
          />
        ))}
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        {centerValue != null && <span className="text-xl font-bold text-slate-900 dark:text-white">{centerValue}</span>}
        {centerLabel && <span className="text-xs text-slate-500 dark:text-slate-400">{centerLabel}</span>}
      </div>
    </div>
  )
}

export default DonutChart
