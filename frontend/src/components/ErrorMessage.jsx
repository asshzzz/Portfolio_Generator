function ErrorMessage({ message, onDismiss }) {
  return (
    <div className="error-card" role="alert">
      <div>
        <h2>We couldn’t create your portfolio</h2>
        <p>{message}</p>
      </div>
      <button className="button button-secondary" type="button" onClick={onDismiss}>Try again</button>
    </div>
  )
}

export default ErrorMessage
