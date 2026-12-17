function PortfolioPreview({ portfolio, onStartOver }) {
  return (
    <section className="preview-section" aria-label="Generated portfolio">
      <div className="preview-heading">
        <div>
          <p className="eyebrow">Ready to share</p>
          <h2>Your portfolio is live</h2>
        </div>
        <div className="preview-actions">
          <a className="button button-secondary" href={portfolio.downloadUrl}>Download HTML</a>
          <a className="button button-primary" href={portfolio.previewUrl} target="_blank" rel="noreferrer">Open portfolio</a>
          <button className="button button-quiet" type="button" onClick={onStartOver}>Start over</button>
        </div>
      </div>
      <div className="preview-frame">
        <iframe src={portfolio.previewUrl} title={`${portfolio.profile.name}'s portfolio preview`} />
      </div>
    </section>
  )
}

export default PortfolioPreview
