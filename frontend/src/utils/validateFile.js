const MAX_FILE_SIZE = 5 * 1024 * 1024

export function validateFile(file) {
  if (!file.name.toLowerCase().endsWith('.pdf') || (file.type && file.type !== 'application/pdf')) {
    return 'Please choose a PDF file.'
  }
  if (file.size > MAX_FILE_SIZE) {
    return 'Your resume must be 5 MB or smaller.'
  }
  if (file.size === 0) {
    return 'The selected PDF is empty.'
  }
  return ''
}
