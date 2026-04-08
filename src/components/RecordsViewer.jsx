import { useState, useEffect } from 'react'
import { getRecords } from '../utils/api'
import { Search, ChevronLeft, ChevronRight } from 'lucide-react'

const PAGE_SIZE = 50

export default function RecordsViewer({ jobId }) {
  const [records, setRecords] = useState([])
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(0)
  const [loading, setLoading] = useState(false)
  const [search, setSearch] = useState('')
  const [searchField, setSearchField] = useState('')
  const [headers, setHeaders] = useState([])

  // ✅ helper to clean input (trim + remove extra spaces)
  const cleanInput = (val) => val.trim().replace(/\s+/g, ' ')

  const load = async () => {
    setLoading(true)
    try {
      const params = {
        job_id: jobId,
        skip: page * PAGE_SIZE,
        limit: PAGE_SIZE,
      }

      const cleanedSearch = cleanInput(search)

      // ✅ apply only if valid
      if (cleanedSearch && searchField) {
        params.search_field = searchField
        params.search_value = cleanedSearch
      }

      console.log("Fetching records with params:", params)

      const { data } = await getRecords(params)

      console.log("API response:", data)

      setRecords(data.records)
      setTotal(data.total)

      if (data.records.length) {
        setHeaders(
          Object.keys(data.records[0]).filter(k => !k.startsWith('_'))
        )
      }
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (jobId) load()
  }, [jobId, page])

  useEffect(() => {
    setPage(0)
    setHeaders([])
  }, [jobId])

  const totalPages = Math.ceil(total / PAGE_SIZE)

  // ✅ common search handler (used for button + enter)
  const handleSearch = () => {
    const cleanedSearch = cleanInput(search)

    // validation
    if (cleanedSearch && !searchField) {
      alert("Please select a field before searching")
      return
    }

    setSearch(cleanedSearch) // normalize UI
    setPage(0)
    load()
  }

  return (
    <div className="records-panel">
      <div className="records-toolbar">
        <h3>
          Records <span className="badge">{total.toLocaleString()}</span>
        </h3>

        <div className="search-row">
          {headers.length > 0 && (
            <select
              value={searchField}
              onChange={e => setSearchField(e.target.value)}
              className="select-field"
            >
              <option value="">Field…</option>
              {headers.map(h => (
                <option key={h} value={h}>{h}</option>
              ))}
            </select>
          )}

          <div className="search-box">
            <Search size={14} />
            <input
              placeholder="Search value…"
              value={search}
              onChange={e => setSearch(e.target.value)}
              onKeyDown={e => {
                if (e.key === 'Enter') handleSearch()
              }}
            />
          </div>

          <button className="btn-sm" onClick={handleSearch}>
            Go
          </button>
        </div>
      </div>

      {loading ? (
        <div className="table-loading">
          <div className="spinner" />
        </div>
      ) : records.length === 0 ? (
        <div className="empty-table">No records found.</div>
      ) : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                {headers.map(h => <th key={h}>{h}</th>)}
              </tr>
            </thead>
            <tbody>
              {records.map((row, i) => (
                <tr key={i}>
                  {headers.map(h => (
                    <td key={h}>
                      {row[h] !== undefined ? row[h] : '—'}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {totalPages > 1 && (
        <div className="pagination">
          <button
            disabled={page === 0}
            onClick={() => setPage(p => p - 1)}
          >
            <ChevronLeft size={16} />
          </button>

          <span>
            Page {page + 1} / {totalPages}
          </span>

          <button
            disabled={page >= totalPages - 1}
            onClick={() => setPage(p => p + 1)}
          >
            <ChevronRight size={16} />
          </button>
        </div>
      )}
    </div>
  )
}