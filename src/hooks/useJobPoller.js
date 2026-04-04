import { useState, useEffect, useRef } from 'react'
import { getJob } from '../utils/api'

export function useJobPoller(jobId) {
  const [job, setJob] = useState(null)
  const [error, setError] = useState(null)
  const intervalRef = useRef(null)

  useEffect(() => {
    if (!jobId) return

    const poll = async () => {
      try {
        const { data } = await getJob(jobId)
        setJob(data)
        if (['completed', 'failed'].includes(data.status)) {
          clearInterval(intervalRef.current)
        }
      } catch (err) {
        setError(err.message)
        clearInterval(intervalRef.current)
      }
    }

    poll()
    intervalRef.current = setInterval(poll, 1500)
    return () => clearInterval(intervalRef.current)
  }, [jobId])

  return { job, error }
}