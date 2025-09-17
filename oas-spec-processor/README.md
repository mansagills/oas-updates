# OpenAPI Spec Processor Web App

A modern web application for processing OpenAPI Specification files with an intuitive drag-and-drop interface.

## Features

- **File Upload**: Drag & drop or click to upload OpenAPI spec files (YAML/JSON)
- **Spec Enhancement**: Automatically update parameter descriptions and endpoint summaries following best practices
- **Custom Spec Updates**: Optional text input to specify focus areas (e.g., "Focus on authentication endpoints", "Improve payment API error responses")
- **Guide Generation**: Create comprehensive API documentation guides based on uploaded specifications
- **Custom Guide Instructions**: Optional text input to describe the type of guide you want (e.g., "Create authentication integration guide", "Document payment processing workflow")
- **Smart Filtering**: Automatically focus on relevant endpoints based on your instructions
- **Clean UI**: Modern, responsive interface built with Tailwind CSS
- **Real-time Processing**: Client-side processing for privacy and performance

## Quick Start

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Start development server:**
   ```bash
   npm run dev
   ```

3. **Open your browser:**
   Navigate to `http://localhost:3000`

## Usage

1. **Upload a Specification File**:
   - Drag and drop a `.yaml`, `.yml`, or `.json` OpenAPI specification file
   - Or click the upload area to browse for files

2. **Process Your Specification**:
   - **Update Spec File**: Enhance parameter descriptions, endpoint summaries, add security requirements, and improve error responses
     - Optional: Add custom instructions like "Focus on user authentication endpoints" or "Add examples for all POST requests"
   - **Generate API Guide**: Create a comprehensive step-by-step API integration guide
     - Optional: Specify guide focus like "Create guide for payment processing" or "Document user registration workflow"

3. **Download Results**:
   - Download the enhanced OpenAPI specification
   - Download the generated API documentation guide

## What Gets Enhanced

### Specification Updates
- **Parameter Descriptions**: Clear, descriptive explanations for all parameters
- **Endpoint Summaries**: Action-oriented summaries under 50 characters
- **Security Requirements**: Proper authentication documentation
- **Error Responses**: Comprehensive error handling with status codes
- **Examples**: Realistic request/response examples

### API Guide Generation
- **Overview**: Clear introduction and objectives
- **Prerequisites**: Setup requirements and authentication
- **Step-by-Step Process**: Detailed implementation instructions
- **Code Examples**: Working cURL and multi-language examples
- **Error Handling**: Common errors and troubleshooting
- **Testing**: Validation checklists and verification steps

## Technology Stack

- **Frontend**: Vanilla TypeScript with modern ES modules
- **Build Tool**: Vite for fast development and building
- **Styling**: Tailwind CSS for responsive design
- **Parsing**: js-yaml for YAML/JSON OpenAPI specification parsing
- **Processing**: Client-side enhancement algorithms following OpenAPI best practices

## File Structure

```
src/
├── components/
│   └── FileUploader.ts       # File upload component with drag & drop
├── utils/
│   ├── SpecProcessor.ts      # OpenAPI spec parsing and enhancement
│   └── UIManager.ts          # UI state management and user feedback
├── main.ts                   # Main application entry point
└── style.css                 # Custom styles and component styling
```

## Development

### Building for Production
```bash
npm run build
```

### Preview Production Build
```bash
npm run preview
```

## Browser Support

This application uses modern JavaScript features and requires:
- Chrome 88+
- Firefox 85+
- Safari 14+
- Edge 88+

## Contributing

This web app follows the OpenAPI best practices documented in the parent repository. When making changes:

1. Follow the established TypeScript patterns
2. Maintain responsive design principles
3. Test with various OpenAPI specification formats
4. Ensure accessibility compliance

## License

Part of the OAS Updates repository - see parent directory for license information.