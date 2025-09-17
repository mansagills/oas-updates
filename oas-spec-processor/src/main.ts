import './style.css'
import { FileUploader } from './components/FileUploader'
import { SpecProcessor } from './utils/SpecProcessor'
import { UIManager } from './utils/UIManager'

class OASProcessorApp {
  private fileUploader: FileUploader
  private specProcessor: SpecProcessor
  private uiManager: UIManager

  constructor() {
    this.specProcessor = new SpecProcessor()
    this.uiManager = new UIManager()
    this.fileUploader = new FileUploader(this.handleFileUpload.bind(this))
    this.init()
  }

  private init() {
    const app = document.querySelector<HTMLDivElement>('#app')!
    app.innerHTML = this.renderApp()
    this.setupEventListeners()
  }

  private renderApp(): string {
    return `
      <div class="min-h-screen bg-gray-50">
        <!-- Header -->
        <header class="bg-white shadow-sm border-b">
          <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div class="flex justify-between items-center py-6">
              <div class="flex items-center">
                <div class="flex-shrink-0">
                  <h1 class="text-2xl font-bold text-gray-900">OpenAPI Spec Processor</h1>
                </div>
              </div>
              <div class="text-sm text-gray-500">
                Upload • Process • Download
              </div>
            </div>
          </div>
        </header>

        <!-- Main Content -->
        <main class="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
          <div class="px-4 py-6 sm:px-0">
            <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">

              <!-- Upload Section -->
              <div class="lg:col-span-2">
                <div class="bg-white overflow-hidden shadow rounded-lg">
                  <div class="px-4 py-5 sm:p-6">
                    <h3 class="text-lg leading-6 font-medium text-gray-900 mb-4">
                      Upload OpenAPI Specification
                    </h3>
                    <div id="file-upload-area">
                      ${this.fileUploader.render()}
                    </div>
                  </div>
                </div>

                <!-- File Details -->
                <div id="file-details" class="mt-6 bg-white overflow-hidden shadow rounded-lg hidden">
                  <div class="px-4 py-5 sm:p-6">
                    <h3 class="text-lg leading-6 font-medium text-gray-900 mb-4">
                      Specification Details
                    </h3>
                    <div id="spec-info"></div>
                  </div>
                </div>
              </div>

              <!-- Actions Panel -->
              <div class="lg:col-span-1">
                <div class="bg-white overflow-hidden shadow rounded-lg">
                  <div class="px-4 py-5 sm:p-6">
                    <h3 class="text-lg leading-6 font-medium text-gray-900 mb-4">
                      Actions
                    </h3>

                    <div class="space-y-6">
                      <!-- Update Spec Section -->
                      <div class="space-y-3">
                        <button
                          id="update-spec-btn"
                          class="w-full bg-primary-600 text-white px-4 py-2 rounded-md hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-primary-500 disabled:opacity-50 disabled:cursor-not-allowed"
                          disabled
                        >
                          <svg class="w-4 h-4 inline mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"></path>
                          </svg>
                          Update Spec File
                        </button>

                        <div class="text-xs text-gray-500 mb-2">
                          Optional: Specify what you'd like to update
                        </div>
                        <textarea
                          id="spec-update-instructions"
                          placeholder="e.g., Focus on user authentication endpoints, improve error responses for payment APIs, add examples for all POST requests..."
                          class="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent resize-none disabled:bg-gray-50 disabled:text-gray-500"
                          rows="3"
                          disabled
                        ></textarea>
                      </div>

                      <!-- Generate Guide Section -->
                      <div class="space-y-3">
                        <button
                          id="generate-guide-btn"
                          class="w-full bg-green-600 text-white px-4 py-2 rounded-md hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500 disabled:opacity-50 disabled:cursor-not-allowed"
                          disabled
                        >
                          <svg class="w-4 h-4 inline mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path>
                          </svg>
                          Generate API Guide
                        </button>

                        <div class="text-xs text-gray-500 mb-2">
                          Optional: Describe the guide you want to create
                        </div>
                        <textarea
                          id="guide-generation-instructions"
                          placeholder="e.g., Create a guide for integrating user authentication, focus on payment processing workflow, document the complete order management process..."
                          class="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent resize-none disabled:bg-gray-50 disabled:text-gray-500"
                          rows="3"
                          disabled
                        ></textarea>
                      </div>
                    </div>

                    <div class="mt-6 pt-6 border-t border-gray-200">
                      <h4 class="text-sm font-medium text-gray-900 mb-2">Processing Status</h4>
                      <div id="processing-status" class="text-sm text-gray-500">
                        No file uploaded
                      </div>
                    </div>

                    <div id="download-section" class="mt-6 pt-6 border-t border-gray-200 hidden">
                      <h4 class="text-sm font-medium text-gray-900 mb-2">Downloads</h4>
                      <div id="download-links" class="space-y-2"></div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </main>

        <!-- Processing Modal -->
        <div id="processing-modal" class="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full hidden">
          <div class="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
            <div class="mt-3 text-center">
              <div class="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-primary-100">
                <svg class="animate-spin h-6 w-6 text-primary-600" fill="none" viewBox="0 0 24 24">
                  <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                  <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
              </div>
              <h3 class="text-lg font-medium text-gray-900 mt-4" id="modal-title">Processing...</h3>
              <p class="text-sm text-gray-500 mt-2" id="modal-message">Please wait while we process your file.</p>
            </div>
          </div>
        </div>
      </div>
    `
  }

  private setupEventListeners() {
    // Initialize file uploader
    this.fileUploader.init()

    // Update spec button
    const updateBtn = document.getElementById('update-spec-btn')
    updateBtn?.addEventListener('click', () => this.handleUpdateSpec())

    // Generate guide button
    const generateBtn = document.getElementById('generate-guide-btn')
    generateBtn?.addEventListener('click', () => this.handleGenerateGuide())
  }

  private async handleFileUpload(file: File) {
    try {
      this.uiManager.showProcessingStatus('Parsing OpenAPI specification...')

      const spec = await this.specProcessor.parseSpec(file)
      this.displaySpecInfo(spec)
      this.enableActions()

      this.uiManager.showProcessingStatus('File parsed successfully')
    } catch (error) {
      this.uiManager.showError('Failed to parse specification: ' + (error as Error).message)
    }
  }

  private displaySpecInfo(spec: any) {
    const specInfo = document.getElementById('spec-info')
    const fileDetails = document.getElementById('file-details')

    if (specInfo && fileDetails) {
      fileDetails.classList.remove('hidden')
      specInfo.innerHTML = `
        <div class="grid grid-cols-2 gap-4">
          <div>
            <dt class="text-sm font-medium text-gray-500">Title</dt>
            <dd class="mt-1 text-sm text-gray-900">${spec.info?.title || 'Untitled'}</dd>
          </div>
          <div>
            <dt class="text-sm font-medium text-gray-500">Version</dt>
            <dd class="mt-1 text-sm text-gray-900">${spec.info?.version || 'N/A'}</dd>
          </div>
          <div>
            <dt class="text-sm font-medium text-gray-500">OpenAPI Version</dt>
            <dd class="mt-1 text-sm text-gray-900">${spec.openapi || spec.swagger || 'N/A'}</dd>
          </div>
          <div>
            <dt class="text-sm font-medium text-gray-500">Endpoints</dt>
            <dd class="mt-1 text-sm text-gray-900">${this.countEndpoints(spec)}</dd>
          </div>
        </div>
        <div class="mt-4">
          <dt class="text-sm font-medium text-gray-500">Description</dt>
          <dd class="mt-1 text-sm text-gray-900">${spec.info?.description || 'No description provided'}</dd>
        </div>
      `
    }
  }

  private countEndpoints(spec: any): number {
    if (!spec.paths) return 0
    let count = 0
    Object.values(spec.paths).forEach((path: any) => {
      count += Object.keys(path).filter(key =>
        ['get', 'post', 'put', 'delete', 'patch', 'options', 'head'].includes(key)
      ).length
    })
    return count
  }

  private enableActions() {
    const updateBtn = document.getElementById('update-spec-btn') as HTMLButtonElement
    const generateBtn = document.getElementById('generate-guide-btn') as HTMLButtonElement
    const specInstructions = document.getElementById('spec-update-instructions') as HTMLTextAreaElement
    const guideInstructions = document.getElementById('guide-generation-instructions') as HTMLTextAreaElement

    if (updateBtn) updateBtn.disabled = false
    if (generateBtn) generateBtn.disabled = false
    if (specInstructions) specInstructions.disabled = false
    if (guideInstructions) guideInstructions.disabled = false
  }

  private async handleUpdateSpec() {
    try {
      const instructionsElement = document.getElementById('spec-update-instructions') as HTMLTextAreaElement
      const customInstructions = instructionsElement?.value.trim() || ''

      this.uiManager.showProcessingModal('Updating Specification', 'Enhancing parameter descriptions and summaries...')

      await new Promise(resolve => setTimeout(resolve, 2000)) // Simulate processing

      const updatedSpec = await this.specProcessor.updateSpec(customInstructions)
      this.uiManager.addDownloadLink('Updated OpenAPI Spec', updatedSpec, 'openapi-updated.yaml')

      this.uiManager.hideProcessingModal()
      this.uiManager.showProcessingStatus('Specification updated successfully')
    } catch (error) {
      this.uiManager.hideProcessingModal()
      this.uiManager.showError('Failed to update specification: ' + (error as Error).message)
    }
  }

  private async handleGenerateGuide() {
    try {
      const instructionsElement = document.getElementById('guide-generation-instructions') as HTMLTextAreaElement
      const customInstructions = instructionsElement?.value.trim() || ''

      this.uiManager.showProcessingModal('Generating API Guide', 'Creating comprehensive documentation...')

      await new Promise(resolve => setTimeout(resolve, 3000)) // Simulate processing

      const guide = await this.specProcessor.generateGuide(customInstructions)
      this.uiManager.addDownloadLink('API Guide', guide, 'api-guide.md')

      this.uiManager.hideProcessingModal()
      this.uiManager.showProcessingStatus('API guide generated successfully')
    } catch (error) {
      this.uiManager.hideProcessingModal()
      this.uiManager.showError('Failed to generate guide: ' + (error as Error).message)
    }
  }
}

// Initialize the app
new OASProcessorApp()