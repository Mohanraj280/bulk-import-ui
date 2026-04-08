import { useState, useEffect } from 'react'
import { Toaster } from 'react-hot-toast'
import UploadZone from './components/UploadZone'
import JobCard from './components/JobCard'
import RecordsViewer from './components/RecordsViewer'
import StatsBar from './components/StatsBar'
import { listJobs } from './utils/api'
import { Activity } from 'lucide-react'
import './index.css'

export default function App() {
  const [jobIds, setJobIds] = useState([])
  const [activeJobId, setActiveJobId] = useState(null)
  const [statsRefresh, setStatsRefresh] = useState(0)
  const [tab, setTab] = useState('upload') 

  
  useEffect(() => {
    listJobs(0, 50).then(r => {
      const ids = r.data.jobs.map(j => j.job_id)
      setJobIds(ids)
      if (ids.length) setActiveJobId(ids[0])
    }).catch(() => {})
  }, [])

  const handleJobCreated = (jobId) => {
    setJobIds(prev => [jobId, ...prev])
    setActiveJobId(jobId)
    setStatsRefresh(n => n + 1)
    setTab('upload')
  }

const handleDeleted = (jobId) => {
  setJobIds(prev => {
    const updated = prev.filter(id => id !== jobId)

    // Fix active job inside same state cycle
    setActiveJobId(current =>
      current === jobId ? (updated[0] || null) : current
    )

    return updated
  })

  setStatsRefresh(n => n + 1)
}

  return (
    <div className="app">
      <Toaster position="top-right" toastOptions={{ style: { background: '#1e293b', color: '#f1f5f9', border: '1px solid #334155' } }} />

      <header className="topbar">
        <div className="brand">
          <Activity size={22} strokeWidth={2.5} />
          <span>CSV<em>flow</em></span>
        </div>
        <StatsBar refresh={statsRefresh} />
      </header>

      <div className="layout">
        {/* Sidebar: job list */}
        <aside className="sidebar">
          <div className="sidebar-header">
            <span>Import Jobs</span>
            <span className="count-badge">{jobIds.length}</span>
          </div>
          <div className="job-list">
            {jobIds.length === 0 && (
              <p className="no-jobs">No jobs yet. Upload a CSV to start.</p>
            )}
            {jobIds.map(id => (
              <div
                key={id}
                className={`job-list-item ${activeJobId === id ? 'active' : ''}`}
                onClick={() => setActiveJobId(id)}
              >
                <JobCard jobId={id} onDeleted={handleDeleted} />
              </div>
            ))}
          </div>
        </aside>

        {/* Main content */}
        <main className="main-content">
          <div className="tab-bar">
            <button className={`tab ${tab === 'upload' ? 'active' : ''}`} onClick={() => setTab('upload')}>
              Upload
            </button>
            <button
              className={`tab ${tab === 'records' ? 'active' : ''}`}
              onClick={() => setTab('records')}
              disabled={!activeJobId}
            >
              View Records
            </button>
          </div>

          {tab === 'upload' && (
            <div className="panel">
              <div className="panel-heading">
                <h2>Import a CSV File</h2>
                <p>Supports up to 1,00,000 rows. Files are processed asynchronously with live progress tracking.</p>
              </div>
              <UploadZone onJobCreated={handleJobCreated} />

              {activeJobId && (
                <div className="panel-hint">
                  <span>Active job: <code>{activeJobId.slice(0, 8)}…</code></span>
                  <button className="link-btn" onClick={() => setTab('records')}>View Records →</button>
                </div>
              )}
            </div>
          )}

          {tab === 'records' && activeJobId && (
            <RecordsViewer jobId={activeJobId} />
          )}
        </main>
      </div>
    </div>
  )
}