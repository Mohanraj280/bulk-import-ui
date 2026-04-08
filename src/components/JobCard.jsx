import { useJobPoller } from '../hooks/useJobPoller'
import { CheckCircle, XCircle, Loader, Clock, Trash2 } from 'lucide-react'
import { deleteJob } from '../utils/api'
import toast from 'react-hot-toast'

const STATUS_META = {
  queued:    { icon: Clock,       color: '#94a3b8', label: 'Queued' },
  parsing:   { icon: Loader,      color: '#f59e0b', label: 'Parsing' },
  inserting: { icon: Loader,      color: '#3b82f6', label: 'Inserting' },
  completed: { icon: CheckCircle, color: '#22c55e', label: 'Completed' },
  failed:    { icon: XCircle,     color: '#ef4444', label: 'Failed' },
}

export default function JobCard({ jobId, onDeleted }) {
  const { job } = useJobPoller(jobId)

  if (!job) return (
    <div className="job-card skeleton">
      <div className="skeleton-line" />
      <div className="skeleton-line short" />
    </div>
  )

  const meta = STATUS_META[job.status] || STATUS_META.queued
  const Icon = meta.icon
  const spinning = ['parsing', 'inserting'].includes(job.status)

  const handleDelete = async () => {
    try {
      await deleteJob(jobId)
      toast.success('Job and records deleted.')
      onDeleted?.(jobId)
    } catch { toast.error('Delete failed.') }
  }

  return (
    <div className={`job-card status-${job.status}`}>
      <div className="job-header">
        <div className="job-title-row">
          <Icon size={18} color={meta.color} className={spinning ? 'spin' : ''} />
          <span className="job-filename">{job.filename}</span>
          <span className="job-badge" style={{ background: meta.color }}>{meta.label}</span>
        </div>
        <button className="icon-btn danger" onClick={handleDelete} title="Delete job">
          <Trash2 size={14} />
        </button>
      </div>

      <div className="job-meta">
        <span>Job: <code>{jobId.slice(0, 8)}…</code></span>
        <span>{job.total_records?.toLocaleString()} rows</span>
        {job.elapsed_seconds && <span>{job.elapsed_seconds}s</span>}
      </div>

      {job.status === 'inserting' && (
        <div className="job-progress-wrap">
          <div className="job-progress-bar" style={{ width: `${job.progress_pct}%` }} />
          <span className="job-pct">{job.progress_pct}%</span>
        </div>
      )}

      <p className="job-message">{job.message}</p>

      {job.status === 'completed' && (
        <div className="job-stats">
          <div className="stat green"><strong>{job.inserted?.toLocaleString()}</strong><span>Inserted</span></div>
          {job.failed > 0 && <div className="stat red"><strong>{job.failed}</strong><span>Failed</span></div>}
        </div>
      )}
    </div>
  )
}
