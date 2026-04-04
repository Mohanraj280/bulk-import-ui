import { useCallback, useState } from 'react'
import { useDropzone } from 'react-dropzone'
import { Upload, FileText, X } from 'lucide-react'
import { uploadCSV } from '../utils/api'
import toast from 'react-hot-toast'

export default function UploadZone({ onJobCreated }) {
  const [uploading, setUploading] = useState(false)
  const [uploadPct, setUploadPct] = useState(0)
  const [selectedFile, setSelectedFile] = useState(null)

  const onDrop = useCallback((accepted) => {
    if (accepted.length) setSelectedFile(accepted[0])
  }, [])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'text/csv': ['.csv'] },
    multiple: false,
    disabled: uploading,
  })

  const handleUpload = async () => {
    if (!selectedFile) return
    setUploading(true)
    setUploadPct(0)
    try {
      const { data } = await uploadCSV(selectedFile, setUploadPct)
      toast.success(`Import job started! ID: ${data.job_id.slice(0, 8)}...`)
      onJobCreated(data.job_id)
      setSelectedFile(null)
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Upload failed')
    } finally {
      setUploading(false)
      setUploadPct(0)
    }
  }

  return (
    <div className="upload-card">
      <div {...getRootProps()} className={`dropzone ${isDragActive ? 'active' : ''} ${uploading ? 'disabled' : ''}`}>
        <input {...getInputProps()} />
        <div className="drop-inner">
          <Upload size={36} className="drop-icon" />
          {isDragActive
            ? <p>Drop it like it's hot ↓</p>
            : <p>Drag & drop a <strong>.csv</strong> file, or click to browse</p>
          }
          <span className="drop-hint">Max 50MB · Up to 1,00,000 rows</span>
        </div>
      </div>

      {selectedFile && !uploading && (
        <div className="file-pill">
          <FileText size={16} />
          <span>{selectedFile.name}</span>
          <span className="file-size">({(selectedFile.size / 1024).toFixed(1)} KB)</span>
          <button className="remove-btn" onClick={() => setSelectedFile(null)}><X size={14} /></button>
        </div>
      )}

      {uploading && (
        <div className="upload-progress">
          <div className="progress-bar" style={{ width: `${uploadPct}%` }} />
          <span>Uploading… {uploadPct}%</span>
        </div>
      )}

      <button
        className="btn-primary"
        onClick={handleUpload}
        disabled={!selectedFile || uploading}
      >
        {uploading ? 'Uploading…' : 'Import CSV'}
      </button>
    </div>
  )
}