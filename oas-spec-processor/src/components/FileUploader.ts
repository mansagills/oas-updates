export class FileUploader {
  private onFileUpload: (file: File) => void
  private currentFile: File | null = null

  constructor(onFileUpload: (file: File) => void) {
    this.onFileUpload = onFileUpload
  }

  render(): string {
    return `
      <div class="file-upload-area" id="file-drop-area">
        <input
          type="file"
          class="file-input"
          id="file-input"
          accept=".yaml,.yml,.json"
        >
        <div class="file-upload-content">
          <svg class="file-upload-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"></path>
          </svg>
          <div class="file-upload-text">
            Drop your OpenAPI spec file here
          </div>
          <div class="file-upload-subtext">
            or click to browse (YAML/JSON files only)
          </div>
        </div>
      </div>
      <div id="file-preview-area"></div>
    `
  }

  init(): void {
    const dropArea = document.getElementById('file-drop-area')
    const fileInput = document.getElementById('file-input') as HTMLInputElement

    if (!dropArea || !fileInput) return

    // Prevent default drag behaviors
    ;['dragenter', 'dragover', 'dragleave', 'drop'].forEach(eventName => {
      dropArea.addEventListener(eventName, this.preventDefaults.bind(this), false)
      document.body.addEventListener(eventName, this.preventDefaults.bind(this), false)
    })

    // Highlight drop area when item is dragged over it
    ;['dragenter', 'dragover'].forEach(eventName => {
      dropArea.addEventListener(eventName, () => this.highlight(dropArea), false)
    })

    ;['dragleave', 'drop'].forEach(eventName => {
      dropArea.addEventListener(eventName, () => this.unhighlight(dropArea), false)
    })

    // Handle dropped files
    dropArea.addEventListener('drop', this.handleDrop.bind(this), false)

    // Handle file input change
    fileInput.addEventListener('change', (e) => {
      const files = (e.target as HTMLInputElement).files
      if (files && files.length > 0) {
        this.handleFile(files[0])
      }
    })

    // Handle click on drop area
    dropArea.addEventListener('click', () => {
      fileInput.click()
    })
  }

  private preventDefaults(e: Event): void {
    e.preventDefault()
    e.stopPropagation()
  }

  private highlight(element: Element): void {
    element.classList.add('dragover')
  }

  private unhighlight(element: Element): void {
    element.classList.remove('dragover')
  }

  private handleDrop(e: DragEvent): void {
    const dt = e.dataTransfer
    const files = dt?.files

    if (files && files.length > 0) {
      this.handleFile(files[0])
    }
  }

  private handleFile(file: File): void {
    if (!this.validateFile(file)) {
      this.showError('Please upload a valid OpenAPI specification file (.yaml, .yml, or .json)')
      return
    }

    this.currentFile = file
    this.showFilePreview(file)
    this.onFileUpload(file)
  }

  private validateFile(file: File): boolean {
    const validExtensions = ['.yaml', '.yml', '.json']
    const fileName = file.name.toLowerCase()

    return validExtensions.some(ext => fileName.endsWith(ext))
  }

  private showFilePreview(file: File): void {
    const previewArea = document.getElementById('file-preview-area')
    if (!previewArea) return

    const sizeInMB = (file.size / (1024 * 1024)).toFixed(2)

    previewArea.innerHTML = `
      <div class="file-preview">
        <svg class="file-preview-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path>
        </svg>
        <div class="file-preview-info">
          <div class="file-preview-name">${file.name}</div>
          <div class="file-preview-size">${sizeInMB} MB</div>
        </div>
        <button class="file-preview-remove" onclick="this.parentElement.remove()">
          <svg width="16" height="16" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path>
          </svg>
        </button>
      </div>
    `
  }

  private showError(message: string): void {
    // Create a temporary error toast
    const toast = document.createElement('div')
    toast.className = 'toast error'
    toast.textContent = message
    document.body.appendChild(toast)

    // Show toast
    setTimeout(() => toast.classList.add('show'), 100)

    // Remove toast after 3 seconds
    setTimeout(() => {
      toast.classList.remove('show')
      setTimeout(() => document.body.removeChild(toast), 300)
    }, 3000)
  }

  getCurrentFile(): File | null {
    return this.currentFile
  }
}