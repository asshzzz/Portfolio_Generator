function ProcessingLoader() {
  return (
    <div className="processing-card" role="status" aria-live="polite">
      <span className="spinner" aria-hidden="true" />
      <h2>Building your portfolio</h2>
      <p>Gemini is reading and organizing your resume. If Flash-Lite is busy, Portify will try a second Gemini model.</p>
    </div>
  )
}

export default ProcessingLoader
