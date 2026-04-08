import { useState, useEffect } from 'react'
import { getStats } from '../utils/api'
import { Database, CheckCircle, XCircle, FileStack } from 'lucide-react'

export default function StatsBar({ refresh }) {
  const [stats, setStats] = useState(null)

useEffect(() => {
  const fetchStats = () => {
    getStats().then(r => setStats(r.data)).catch(() => {})
  }

  fetchStats()

  const interval = setInterval(fetchStats, 3000) // every 3 sec

  return () => clearInterval(interval)
}, [refresh])

  if (!stats) return null

  return (
    <div className="stats-bar">
      {[
        { icon: Database,     label: 'Total Records', value: stats.total_records_in_db?.toLocaleString() },
        { icon: FileStack,    label: 'Total Jobs',    value: stats.total_jobs },
        { icon: CheckCircle,  label: 'Completed',     value: stats.completed_jobs, color: '#22c55e' },
        { icon: XCircle,      label: 'Failed',        value: stats.failed_jobs,    color: '#ef4444' },
      ].map(({ icon: Icon, label, value, color }) => (
        <div className="stat-chip" key={label}>
          <Icon size={16} color={color || '#94a3b8'} />
          <div>
            <span className="stat-val">{value ?? '—'}</span>
            <span className="stat-lbl">{label}</span>
          </div>
        </div>
      ))}
    </div>
  )
}