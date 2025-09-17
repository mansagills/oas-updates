export class UIManager {
  showProcessingStatus(message: string): void {
    const statusElement = document.getElementById('processing-status')
    if (statusElement) {
      statusElement.textContent = message
      statusElement.className = 'text-sm text-blue-600'
    }
  }

  showError(message: string): void {
    const statusElement = document.getElementById('processing-status')
    if (statusElement) {
      statusElement.textContent = `Error: ${message}`
      statusElement.className = 'text-sm text-red-600'
    }

    // Also show as toast
    this.showToast(message, 'error')
  }

  showSuccess(message: string): void {
    const statusElement = document.getElementById('processing-status')
    if (statusElement) {
      statusElement.textContent = message
      statusElement.className = 'text-sm text-green-600'
    }

    // Also show as toast
    this.showToast(message, 'success')
  }

  showProcessingModal(title: string, message: string): void {
    const modal = document.getElementById('processing-modal')
    const titleElement = document.getElementById('modal-title')
    const messageElement = document.getElementById('modal-message')

    if (modal && titleElement && messageElement) {
      titleElement.textContent = title
      messageElement.textContent = message
      modal.classList.remove('hidden')
    }
  }

  hideProcessingModal(): void {
    const modal = document.getElementById('processing-modal')
    if (modal) {
      modal.classList.add('hidden')
    }
  }

  addDownloadLink(label: string, content: string, filename: string): void {
    const downloadSection = document.getElementById('download-section')
    const downloadLinks = document.getElementById('download-links')

    if (downloadSection && downloadLinks) {
      // Show download section
      downloadSection.classList.remove('hidden')

      // Create blob and download link
      const blob = new Blob([content], { type: 'text/plain' })
      const url = URL.createObjectURL(blob)

      // Create download link element
      const linkElement = document.createElement('a')
      linkElement.href = url
      linkElement.download = filename
      linkElement.className = 'download-link'
      linkElement.innerHTML = `
        <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path>
        </svg>
        ${label}
      `

      // Add click handler to clean up URL
      linkElement.addEventListener('click', () => {
        setTimeout(() => URL.revokeObjectURL(url), 100)
      })

      downloadLinks.appendChild(linkElement)
    }
  }

  private showToast(message: string, type: 'success' | 'error' | 'info' = 'info'): void {
    // Create toast element
    const toast = document.createElement('div')
    toast.className = `toast ${type}`
    toast.textContent = message

    // Add to document
    document.body.appendChild(toast)

    // Show toast
    setTimeout(() => toast.classList.add('show'), 100)

    // Hide and remove toast
    setTimeout(() => {
      toast.classList.remove('show')
      setTimeout(() => {
        if (document.body.contains(toast)) {
          document.body.removeChild(toast)
        }
      }, 300)
    }, 4000)
  }

  clearDownloadLinks(): void {
    const downloadLinks = document.getElementById('download-links')
    const downloadSection = document.getElementById('download-section')

    if (downloadLinks) {
      downloadLinks.innerHTML = ''
    }

    if (downloadSection) {
      downloadSection.classList.add('hidden')
    }
  }

  updateProgress(percentage: number, message?: string): void {
    // This could be used for file upload progress
    const statusElement = document.getElementById('processing-status')
    if (statusElement) {
      const progressMessage = message || `Processing... ${percentage}%`
      statusElement.textContent = progressMessage
      statusElement.className = 'text-sm text-blue-600'
    }
  }

  enableButton(buttonId: string): void {
    const button = document.getElementById(buttonId) as HTMLButtonElement
    if (button) {
      button.disabled = false
      button.classList.remove('opacity-50', 'cursor-not-allowed')
    }
  }

  disableButton(buttonId: string): void {
    const button = document.getElementById(buttonId) as HTMLButtonElement
    if (button) {
      button.disabled = true
      button.classList.add('opacity-50', 'cursor-not-allowed')
    }
  }

  setButtonLoading(buttonId: string, loading: boolean): void {
    const button = document.getElementById(buttonId) as HTMLButtonElement
    if (!button) return

    if (loading) {
      button.disabled = true
      button.classList.add('opacity-50', 'cursor-not-allowed')

      // Add loading spinner
      const originalContent = button.innerHTML
      button.setAttribute('data-original-content', originalContent)
      button.innerHTML = `
        <svg class="animate-spin h-4 w-4 inline mr-2" fill="none" viewBox="0 0 24 24">
          <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
          <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
        </svg>
        Processing...
      `
    } else {
      button.disabled = false
      button.classList.remove('opacity-50', 'cursor-not-allowed')

      // Restore original content
      const originalContent = button.getAttribute('data-original-content')
      if (originalContent) {
        button.innerHTML = originalContent
        button.removeAttribute('data-original-content')
      }
    }
  }

  showValidationResults(results: ValidationResult[]): void {
    const container = document.createElement('div')
    container.className = 'mt-4 p-4 bg-gray-50 rounded-lg'

    let html = '<h4 class="font-medium text-gray-900 mb-2">Validation Results</h4>'

    if (results.length === 0) {
      html += '<p class="text-green-600 text-sm">✅ No validation errors found</p>'
    } else {
      html += '<div class="space-y-2">'
      results.forEach(result => {
        const icon = result.severity === 'error' ? '❌' : '⚠️'
        const color = result.severity === 'error' ? 'text-red-600' : 'text-yellow-600'
        html += `
          <div class="text-sm ${color}">
            ${icon} ${result.message}
            ${result.path ? `<br><span class="text-gray-500 text-xs ml-4">Path: ${result.path}</span>` : ''}
          </div>
        `
      })
      html += '</div>'
    }

    container.innerHTML = html

    // Add to spec info area
    const specInfo = document.getElementById('spec-info')
    if (specInfo) {
      const existingResults = specInfo.querySelector('.validation-results')
      if (existingResults) {
        existingResults.remove()
      }
      container.className += ' validation-results'
      specInfo.appendChild(container)
    }
  }
}

interface ValidationResult {
  severity: 'error' | 'warning'
  message: string
  path?: string
}