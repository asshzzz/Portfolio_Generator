import { useState } from 'react'
import { uploadResume as sendResume } from '../api/resumeApi'

export function useResumeUpload() {
  const [status, setStatus] = useState('idle')
  const [portfolio, setPortfolio] = useState(null)
  const [error, setError] = useState('')

  async function upload(file) {
    setStatus('loading')
    setError('')
    setPortfolio(null)
    try {
      const result = await sendResume(file)
      setPortfolio(result)
      setStatus('success')
    } catch (uploadError) {
      setError(uploadError.message)
      setStatus('error')
    }
  }

  function reset() {
    setPortfolio(null)
    setError('')
    setStatus('idle')
  }

  return { status, portfolio, error, upload, reset }
}
