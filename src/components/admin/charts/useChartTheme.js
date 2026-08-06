// useChartTheme — theme-aware colors for Recharts axes, grids and tooltips so
// every chart adapts to the app's light/dark mode automatically.

import { useMemo } from 'react'
import { useTheme } from '../../../context/ThemeContext'

export const useChartTheme = () => {
  const { isDark } = useTheme()
  return useMemo(
    () => ({
      grid: isDark ? '#1e293b' : '#e2e8f0',
      axis: isDark ? '#94a3b8' : '#64748b',
      tooltipBg: isDark ? '#0f172a' : '#ffffff',
      tooltipBorder: isDark ? '#334155' : '#e2e8f0',
      tooltipText: isDark ? '#f1f5f9' : '#0f172a',
      tooltipLabel: isDark ? '#cbd5e1' : '#475569',
    }),
    [isDark]
  )
}

export default useChartTheme
