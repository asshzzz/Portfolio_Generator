function ProcessingLoader() {
  return (
    <div className="processing-card" role="status" aria-live="polite">
      <span className="spinner" aria-hidden="true" />
      <h2>Building your portfolio</h2>
      <p>We’re reading your resume and organizing the details.</p>
    </div>
  )
}

export default ProcessingLoader
