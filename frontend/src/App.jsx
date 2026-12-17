import { useResumeUpload } from './hooks/useResumeUpload'
import Header from './components/Header'
import UploadBox from './components/UploadBox'
import ProcessingLoader from './components/ProcessingLoader'
import ErrorMessage from './components/ErrorMessage'
import PortfolioPreview from './components/PortfolioPreview'
import './App.css'

function App() {
  const { status, portfolio, error, upload, reset } = useResumeUpload()

  return (
    <div className="app-shell">
      <Header />
      <main className="main-content">
        <section className="intro">
          <p className="eyebrow">Your work, well presented</p>
          <h1>Turn your resume into a portfolio.</h1>
          <p className="intro-copy">
            Upload a PDF resume and get a polished, shareable portfolio in moments.
          </p>
        </section>

        {status === 'loading' && <ProcessingLoader />}
        {status === 'error' && <ErrorMessage message={error} onDismiss={reset} />}
        {status === 'success' && portfolio ? (
          <PortfolioPreview portfolio={portfolio} onStartOver={reset} />
        ) : (
          status !== 'loading' && <UploadBox onFileSelected={upload} disabled={status === 'loading'} />
        )}

        <p className="privacy-note">
          Your resume is processed on this server; its temporary upload is deleted after processing.
        </p>
      </main>
    </div>
  )
}

export default App
