import { useRef, useState } from 'react'
import { validateFile } from '../utils/validateFile'

function UploadBox({ onFileSelected, disabled }) {
  const inputRef = useRef(null)
  const [isDragging, setIsDragging] = useState(false)
  const [validationError, setValidationError] = useState('')

  function acceptFile(file) {
    if (!file) return
    const error = validateFile(file)
    if (error) {
      setValidationError(error)
      return
    }
    setValidationError('')
    onFileSelected(file)
  }

  return (
    <div
      className={`upload-card${isDragging ? ' is-dragging' : ''}`}
      onDragEnter={(event) => {
        event.preventDefault()
        setIsDragging(true)
      }}
      onDragOver={(event) => event.preventDefault()}
      onDragLeave={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setIsDragging(false)
      }}
      onDrop={(event) => {
        event.preventDefault()
        setIsDragging(false)
        acceptFile(event.dataTransfer.files[0])
      }}
    >
      <div className="upload-icon" aria-hidden="true">
        <svg viewBox="0 0 32 32" fill="none">
          <path d="M16 21V5m0 0L9.5 11.5M16 5l6.5 6.5M6 20v6h20v-6" />
        </svg>
      </div>
      <h2>Upload your resume</h2>
      <p>Drag and drop your PDF here, or choose a file from your device.</p>
      <button className="button button-primary" type="button" onClick={() => inputRef.current?.click()} disabled={disabled}>
        Choose PDF
      </button>
      <span className="file-hint">PDF only · Up to 5 MB</span>
      {validationError && <p className="inline-error" role="alert">{validationError}</p>}
      <input
        ref={inputRef}
        className="visually-hidden"
        type="file"
        accept="application/pdf,.pdf"
        onChange={(event) => {
          acceptFile(event.target.files[0])
          event.target.value = ''
        }}
      />
    </div>
  )
}

export default UploadBox
