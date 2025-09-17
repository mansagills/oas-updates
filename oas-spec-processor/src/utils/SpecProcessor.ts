import * as yaml from 'js-yaml'

export class SpecProcessor {
  private currentSpec: any = null
  private currentFile: File | null = null

  async parseSpec(file: File): Promise<any> {
    try {
      this.currentFile = file
      const content = await this.readFileContent(file)

      let spec: any

      if (file.name.toLowerCase().endsWith('.json')) {
        spec = JSON.parse(content)
      } else {
        // Assume YAML
        spec = yaml.load(content)
      }

      // Basic validation
      if (!spec || typeof spec !== 'object') {
        throw new Error('Invalid specification format')
      }

      if (!spec.openapi && !spec.swagger) {
        throw new Error('Not a valid OpenAPI/Swagger specification')
      }

      this.currentSpec = spec
      return spec
    } catch (error) {
      throw new Error(`Failed to parse specification: ${(error as Error).message}`)
    }
  }

  private async readFileContent(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader()
      reader.onload = (e) => {
        const result = e.target?.result
        if (typeof result === 'string') {
          resolve(result)
        } else {
          reject(new Error('Failed to read file as text'))
        }
      }
      reader.onerror = () => reject(new Error('Failed to read file'))
      reader.readAsText(file)
    })
  }

  async updateSpec(customInstructions?: string): Promise<string> {
    if (!this.currentSpec) {
      throw new Error('No specification loaded')
    }

    const updatedSpec = JSON.parse(JSON.stringify(this.currentSpec))

    // Apply OpenAPI best practices updates
    this.updateParameterDescriptions(updatedSpec, customInstructions)
    this.updateEndpointSummaries(updatedSpec, customInstructions)
    this.addSecurityRequirements(updatedSpec)
    this.enhanceErrorResponses(updatedSpec)
    this.addExamples(updatedSpec)

    // Apply custom instructions if provided
    if (customInstructions) {
      this.applyCustomInstructions(updatedSpec, customInstructions)
    }

    // Convert back to original format
    if (this.currentFile?.name.toLowerCase().endsWith('.json')) {
      return JSON.stringify(updatedSpec, null, 2)
    } else {
      return yaml.dump(updatedSpec, {
        lineWidth: -1,
        noRefs: true,
        sortKeys: false
      })
    }
  }

  private updateParameterDescriptions(spec: any, customInstructions?: string): void {
    if (!spec.paths) return

    Object.keys(spec.paths).forEach(path => {
      const pathItem = spec.paths[path]

      Object.keys(pathItem).forEach(method => {
        if (['get', 'post', 'put', 'delete', 'patch', 'options', 'head'].includes(method)) {
          const operation = pathItem[method]

          if (operation.parameters) {
            operation.parameters.forEach((param: any) => {
              this.enhanceParameterDescription(param)
            })
          }
        }
      })
    })
  }

  private enhanceParameterDescription(param: any): void {
    if (!param.description || param.description.length < 10) {
      const paramType = param.in || 'parameter'
      const dataType = param.schema?.type || param.type || 'string'

      // Generate better description based on parameter name and type
      const name = param.name || 'parameter'

      if (name.toLowerCase().includes('id')) {
        param.description = `Unique identifier for the ${name.replace(/id$/i, '').replace(/[_-]/g, ' ')} resource. Used to retrieve or modify specific ${name.replace(/id$/i, '').replace(/[_-]/g, ' ')} data.`
      } else if (name.toLowerCase().includes('limit')) {
        param.description = `Maximum number of items to return in the response. Used for pagination to control response size.`
      } else if (name.toLowerCase().includes('offset') || name.toLowerCase().includes('skip')) {
        param.description = `Number of items to skip before returning results. Used for pagination to navigate through large datasets.`
      } else if (name.toLowerCase().includes('page')) {
        param.description = `Page number for paginated results. Used to navigate through multiple pages of data.`
      } else if (name.toLowerCase().includes('filter') || name.toLowerCase().includes('search')) {
        param.description = `Filter criteria to limit the results returned. Accepts ${dataType} values to match against relevant fields.`
      } else if (name.toLowerCase().includes('sort')) {
        param.description = `Field name to sort results by. Determines the order in which items are returned.`
      } else {
        param.description = `${name.charAt(0).toUpperCase() + name.slice(1).replace(/[_-]/g, ' ')} ${paramType} of type ${dataType}. ${param.required ? 'Required for this operation.' : 'Optional parameter.'}`
      }

      // Add format information if available
      if (param.schema?.format || param.format) {
        const format = param.schema?.format || param.format
        param.description += ` Expected format: ${format}.`
      }

      // Add example if not present
      if (!param.example && !param.examples) {
        param.example = this.generateExampleValue(param)
      }
    }
  }

  private generateExampleValue(param: any): any {
    const dataType = param.schema?.type || param.type || 'string'
    const name = param.name?.toLowerCase() || ''

    if (name.includes('id')) {
      return dataType === 'integer' ? 12345 : 'abc123'
    } else if (name.includes('email')) {
      return 'user@example.com'
    } else if (name.includes('name')) {
      return 'Example Name'
    } else if (name.includes('limit')) {
      return 10
    } else if (name.includes('offset') || name.includes('skip')) {
      return 0
    } else if (name.includes('page')) {
      return 1
    }

    switch (dataType) {
      case 'integer':
      case 'number':
        return 100
      case 'boolean':
        return true
      case 'array':
        return ['example']
      default:
        return 'example'
    }
  }

  private updateEndpointSummaries(spec: any, customInstructions?: string): void {
    if (!spec.paths) return

    Object.keys(spec.paths).forEach(path => {
      const pathItem = spec.paths[path]

      Object.keys(pathItem).forEach(method => {
        if (['get', 'post', 'put', 'delete', 'patch', 'options', 'head'].includes(method)) {
          const operation = pathItem[method]

          if (!operation.summary || operation.summary.length < 5) {
            operation.summary = this.generateSummary(method, path, operation)
          }

          if (!operation.description) {
            operation.description = this.generateDescription(method, path, operation)
          }

          // Ensure operationId is present
          if (!operation.operationId) {
            operation.operationId = this.generateOperationId(method, path)
          }
        }
      })
    })
  }

  private generateSummary(method: string, path: string, operation: any): string {
    const verb = method.toLowerCase()
    const resource = this.extractResourceFromPath(path)

    switch (verb) {
      case 'get':
        return path.includes('{') ? `Get ${resource} details` : `List ${resource}s`
      case 'post':
        return `Create ${resource}`
      case 'put':
        return `Update ${resource}`
      case 'patch':
        return `Modify ${resource}`
      case 'delete':
        return `Delete ${resource}`
      default:
        return `${verb.toUpperCase()} ${resource}`
    }
  }

  private generateDescription(method: string, path: string, operation: any): string {
    const verb = method.toLowerCase()
    const resource = this.extractResourceFromPath(path)

    switch (verb) {
      case 'get':
        return path.includes('{')
          ? `Retrieve detailed information about a specific ${resource} resource.`
          : `Retrieve a list of all ${resource} resources with optional filtering and pagination.`
      case 'post':
        return `Create a new ${resource} resource with the provided data.`
      case 'put':
        return `Update an existing ${resource} resource by replacing all fields with new data.`
      case 'patch':
        return `Partially update an existing ${resource} resource by modifying specific fields.`
      case 'delete':
        return `Remove a ${resource} resource from the system permanently.`
      default:
        return `Perform ${verb} operation on ${resource} resource.`
    }
  }

  private generateOperationId(method: string, path: string): string {
    const verb = method.toLowerCase()
    const resource = this.extractResourceFromPath(path)
    const hasId = path.includes('{')

    switch (verb) {
      case 'get':
        return hasId ? `get${resource}ById` : `list${resource}s`
      case 'post':
        return `create${resource}`
      case 'put':
        return `update${resource}`
      case 'patch':
        return `patch${resource}`
      case 'delete':
        return `delete${resource}`
      default:
        return `${verb}${resource}`
    }
  }

  private extractResourceFromPath(path: string): string {
    // Extract the main resource name from the path
    const segments = path.split('/').filter(segment => segment && !segment.startsWith('{'))
    const resourceSegment = segments[segments.length - 1] || 'Resource'

    // Convert to singular and capitalize
    return resourceSegment.replace(/s$/, '').replace(/^\w/, c => c.toUpperCase())
  }

  private addSecurityRequirements(spec: any): void {
    // Add basic security scheme if none exists
    if (!spec.components) spec.components = {}
    if (!spec.components.securitySchemes) {
      spec.components.securitySchemes = {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
          description: 'Bearer token authentication'
        },
        apiKey: {
          type: 'apiKey',
          in: 'header',
          name: 'X-API-Key',
          description: 'API key for authentication'
        }
      }
    }

    // Add security requirement to operations that don't have it
    if (spec.paths) {
      Object.keys(spec.paths).forEach(path => {
        const pathItem = spec.paths[path]

        Object.keys(pathItem).forEach(method => {
          if (['get', 'post', 'put', 'delete', 'patch'].includes(method)) {
            const operation = pathItem[method]

            if (!operation.security && method !== 'get') {
              operation.security = [{ bearerAuth: [] }]
            }
          }
        })
      })
    }
  }

  private enhanceErrorResponses(spec: any): void {
    if (!spec.components) spec.components = {}
    if (!spec.components.responses) spec.components.responses = {}

    // Add common error responses
    const commonErrors = {
      BadRequest: {
        description: 'Bad Request - Invalid input data',
        content: {
          'application/json': {
            schema: {
              type: 'object',
              properties: {
                error: {
                  type: 'object',
                  properties: {
                    code: { type: 'string', example: 'INVALID_INPUT' },
                    message: { type: 'string', example: 'The provided input data is invalid' },
                    details: { type: 'string', example: 'Field \'email\' must be a valid email address' }
                  }
                }
              }
            }
          }
        }
      },
      Unauthorized: {
        description: 'Unauthorized - Authentication required',
        content: {
          'application/json': {
            schema: {
              type: 'object',
              properties: {
                error: {
                  type: 'object',
                  properties: {
                    code: { type: 'string', example: 'UNAUTHORIZED' },
                    message: { type: 'string', example: 'Authentication credentials are required' }
                  }
                }
              }
            }
          }
        }
      },
      NotFound: {
        description: 'Not Found - Resource does not exist',
        content: {
          'application/json': {
            schema: {
              type: 'object',
              properties: {
                error: {
                  type: 'object',
                  properties: {
                    code: { type: 'string', example: 'NOT_FOUND' },
                    message: { type: 'string', example: 'The requested resource was not found' }
                  }
                }
              }
            }
          }
        }
      }
    }

    Object.assign(spec.components.responses, commonErrors)

    // Add error responses to operations
    if (spec.paths) {
      Object.keys(spec.paths).forEach(path => {
        const pathItem = spec.paths[path]

        Object.keys(pathItem).forEach(method => {
          if (['get', 'post', 'put', 'delete', 'patch'].includes(method)) {
            const operation = pathItem[method]

            if (!operation.responses) operation.responses = {}

            // Add common error responses
            if (!operation.responses['400']) {
              operation.responses['400'] = { $ref: '#/components/responses/BadRequest' }
            }

            if (!operation.responses['401'] && operation.security) {
              operation.responses['401'] = { $ref: '#/components/responses/Unauthorized' }
            }

            if (!operation.responses['404'] && (method === 'get' || method === 'put' || method === 'delete') && path.includes('{')) {
              operation.responses['404'] = { $ref: '#/components/responses/NotFound' }
            }
          }
        })
      })
    }
  }

  private addExamples(spec: any): void {
    // Add examples to request bodies and responses where missing
    if (spec.paths) {
      Object.keys(spec.paths).forEach(path => {
        const pathItem = spec.paths[path]

        Object.keys(pathItem).forEach(method => {
          if (['post', 'put', 'patch'].includes(method)) {
            const operation = pathItem[method]

            // Add request body examples
            if (operation.requestBody?.content) {
              Object.keys(operation.requestBody.content).forEach(mediaType => {
                const content = operation.requestBody.content[mediaType]
                if (!content.example && !content.examples && content.schema) {
                  content.example = this.generateSchemaExample(content.schema)
                }
              })
            }

            // Add response examples
            if (operation.responses) {
              Object.keys(operation.responses).forEach(statusCode => {
                const response = operation.responses[statusCode]
                if (response.content) {
                  Object.keys(response.content).forEach(mediaType => {
                    const content = response.content[mediaType]
                    if (!content.example && !content.examples && content.schema) {
                      content.example = this.generateSchemaExample(content.schema)
                    }
                  })
                }
              })
            }
          }
        })
      })
    }
  }

  private generateSchemaExample(schema: any): any {
    if (!schema) return null

    if (schema.example !== undefined) return schema.example

    switch (schema.type) {
      case 'object':
        const example: any = {}
        if (schema.properties) {
          Object.keys(schema.properties).forEach(prop => {
            example[prop] = this.generateSchemaExample(schema.properties[prop])
          })
        }
        return example

      case 'array':
        return schema.items ? [this.generateSchemaExample(schema.items)] : []

      case 'string':
        if (schema.format === 'email') return 'user@example.com'
        if (schema.format === 'date') return '2024-01-15'
        if (schema.format === 'date-time') return '2024-01-15T10:30:00Z'
        if (schema.format === 'uuid') return '123e4567-e89b-12d3-a456-426614174000'
        return 'string'

      case 'integer':
      case 'number':
        return 123

      case 'boolean':
        return true

      default:
        return null
    }
  }

  async generateGuide(customInstructions?: string): Promise<string> {
    if (!this.currentSpec) {
      throw new Error('No specification loaded')
    }

    const spec = this.currentSpec
    const info = spec.info || {}

    // Parse custom instructions for specific requirements
    const requirements = this.parseGuideRequirements(customInstructions)

    // Generate API guide based on the template structure
    let guide = `# ${info.title || 'API'} Integration Guide\n\n`

    guide += `## Overview\n\n`

    if (customInstructions) {
      guide += `${info.description || 'This guide walks you through integrating with the API.'}\n\n`
      guide += `**Focus:** ${customInstructions}\n\n`
    } else {
      guide += `${info.description || 'This guide walks you through integrating with the API.'}\n\n`
    }

    guide += `**API Version:** ${info.version || 'N/A'}\n`
    guide += `**OpenAPI Version:** ${spec.openapi || spec.swagger || 'N/A'}\n\n`

    guide += `## Prerequisites\n\n`
    guide += `Before you begin, make sure you have:\n\n`
    guide += `- [ ] API access credentials\n`
    guide += `- [ ] Basic knowledge of REST APIs\n`
    guide += `- [ ] HTTP client (cURL, Postman, etc.)\n\n`

    // Authentication setup
    if (spec.components?.securitySchemes) {
      guide += `### Authentication Setup\n\n`
      Object.keys(spec.components.securitySchemes).forEach(schemeName => {
        const scheme = spec.components.securitySchemes[schemeName]
        guide += `**${schemeName}**: ${scheme.description || scheme.type}\n\n`
      })
    }

    // Endpoints used
    guide += `## Endpoints Used in This Guide\n\n`
    guide += `| Method | Endpoint | Purpose |\n`
    guide += `|--------|----------|----------|\n`

    if (spec.paths) {
      Object.keys(spec.paths).forEach(path => {
        // Filter endpoints based on requirements
        const shouldIncludePath = this.shouldIncludePath(path, requirements)

        if (shouldIncludePath) {
          const pathItem = spec.paths[path]
          Object.keys(pathItem).forEach(method => {
            if (['get', 'post', 'put', 'delete', 'patch'].includes(method)) {
              const operation = pathItem[method]
              const summary = operation.summary || `${method.toUpperCase()} ${path}`
              guide += `| ${method.toUpperCase()} | \`${path}\` | ${summary} |\n`
            }
          })
        }
      })
    }

    guide += `\n## Step-by-Step Process\n\n`

    // Generate steps based on common API patterns
    let stepNumber = 1

    if (spec.paths) {
      const paths = Object.keys(spec.paths)
      const postPaths = paths.filter(path => spec.paths[path].post)
      const getPaths = paths.filter(path => spec.paths[path].get)

      // Step 1: Create resource (if POST endpoint exists)
      if (postPaths.length > 0) {
        const createPath = postPaths[0]
        const operation = spec.paths[createPath].post

        guide += `### Step ${stepNumber}: ${operation.summary || 'Create Resource'}\n\n`
        guide += `${operation.description || 'Create a new resource using the POST endpoint.'}\n\n`
        guide += `**Endpoint:** \`POST ${createPath}\`\n\n`
        guide += `**Request:**\n\n`
        guide += '```bash\n'
        guide += `curl -X POST '${this.getBaseUrl(spec)}${createPath}' \\\n`
        guide += `  -H 'Authorization: Bearer YOUR_TOKEN' \\\n`
        guide += `  -H 'Content-Type: application/json' \\\n`

        if (operation.requestBody?.content?.['application/json']?.example) {
          guide += `  -d '${JSON.stringify(operation.requestBody.content['application/json'].example, null, 2)}'\n`
        } else {
          guide += `  -d '{\n    "key": "value"\n  }'\n`
        }
        guide += '```\n\n'

        stepNumber++
      }

      // Step 2: Retrieve resource (if GET endpoint exists)
      if (getPaths.length > 0) {
        const getPath = getPaths.find(p => p.includes('{')) || getPaths[0]
        const operation = spec.paths[getPath].get

        guide += `### Step ${stepNumber}: ${operation.summary || 'Retrieve Resource'}\n\n`
        guide += `${operation.description || 'Retrieve the created resource details.'}\n\n`
        guide += `**Endpoint:** \`GET ${getPath}\`\n\n`
        guide += `**Request:**\n\n`
        guide += '```bash\n'
        guide += `curl -X GET '${this.getBaseUrl(spec)}${getPath.replace(/\{[^}]+\}/g, 'RESOURCE_ID')}' \\\n`
        guide += `  -H 'Authorization: Bearer YOUR_TOKEN'\n`
        guide += '```\n\n'

        stepNumber++
      }
    }

    guide += `## Error Handling\n\n`
    guide += `### Common Error Responses\n\n`
    guide += `| Status Code | Description | Solution |\n`
    guide += `|-------------|-------------|----------|\n`
    guide += `| 400 | Bad Request | Check request format and required fields |\n`
    guide += `| 401 | Unauthorized | Verify authentication credentials |\n`
    guide += `| 404 | Not Found | Check resource ID and endpoint URL |\n`
    guide += `| 500 | Internal Server Error | Contact support if issue persists |\n\n`

    guide += `## Testing Your Implementation\n\n`
    guide += `### Validation Checklist\n\n`
    guide += `- [ ] Authentication is working properly\n`
    guide += `- [ ] Required parameters are included\n`
    guide += `- [ ] Response format matches expectations\n`
    guide += `- [ ] Error handling is implemented\n\n`

    guide += `## Next Steps\n\n`
    guide += `Now that you've completed this guide, you might want to:\n\n`
    guide += `- Explore additional endpoints in the API reference\n`
    guide += `- Implement error handling and retry logic\n`
    guide += `- Set up webhook endpoints for real-time updates\n`
    guide += `- Review rate limiting and best practices\n\n`

    guide += `## Additional Resources\n\n`
    guide += `- [API Reference Documentation]\n`
    guide += `- [Developer Community]\n`
    guide += `- [Support Contact]\n`

    return guide
  }

  private getBaseUrl(spec: any): string {
    if (spec.servers && spec.servers.length > 0) {
      return spec.servers[0].url
    }
    if (spec.host) {
      const scheme = spec.schemes?.[0] || 'https'
      const basePath = spec.basePath || ''
      return `${scheme}://${spec.host}${basePath}`
    }
    return 'https://api.example.com'
  }

  getCurrentSpec(): any {
    return this.currentSpec
  }

  private applyCustomInstructions(spec: any, instructions: string): void {
    const lowerInstructions = instructions.toLowerCase()

    // Focus on specific endpoints if mentioned
    if (lowerInstructions.includes('authentication') || lowerInstructions.includes('auth')) {
      this.enhanceAuthenticationEndpoints(spec)
    }

    if (lowerInstructions.includes('payment') || lowerInstructions.includes('billing')) {
      this.enhancePaymentEndpoints(spec)
    }

    if (lowerInstructions.includes('user') || lowerInstructions.includes('profile')) {
      this.enhanceUserEndpoints(spec)
    }

    // Add more examples if requested
    if (lowerInstructions.includes('example') || lowerInstructions.includes('sample')) {
      this.addMoreExamples(spec)
    }

    // Enhance error responses if requested
    if (lowerInstructions.includes('error') || lowerInstructions.includes('response')) {
      this.enhanceSpecificErrorResponses(spec)
    }
  }

  private enhanceAuthenticationEndpoints(spec: any): void {
    if (!spec.paths) return

    Object.keys(spec.paths).forEach(path => {
      if (path.toLowerCase().includes('auth') || path.toLowerCase().includes('login') || path.toLowerCase().includes('token')) {
        const pathItem = spec.paths[path]
        Object.keys(pathItem).forEach(method => {
          if (['post', 'get'].includes(method)) {
            const operation = pathItem[method]
            if (operation) {
              operation.description = `${operation.description || ''}\n\nThis endpoint handles user authentication and requires proper credential validation.`

              // Add specific security notes
              if (!operation.tags) operation.tags = []
              if (!operation.tags.includes('Authentication')) {
                operation.tags.push('Authentication')
              }
            }
          }
        })
      }
    })
  }

  private enhancePaymentEndpoints(spec: any): void {
    if (!spec.paths) return

    Object.keys(spec.paths).forEach(path => {
      if (path.toLowerCase().includes('payment') || path.toLowerCase().includes('billing') || path.toLowerCase().includes('charge')) {
        const pathItem = spec.paths[path]
        Object.keys(pathItem).forEach(method => {
          if (['post', 'get', 'put'].includes(method)) {
            const operation = pathItem[method]
            if (operation) {
              operation.description = `${operation.description || ''}\n\nThis endpoint handles payment processing and requires secure handling of financial data.`

              // Add payment-specific tags
              if (!operation.tags) operation.tags = []
              if (!operation.tags.includes('Payments')) {
                operation.tags.push('Payments')
              }

              // Ensure security is applied
              if (!operation.security) {
                operation.security = [{ bearerAuth: [] }]
              }
            }
          }
        })
      }
    })
  }

  private enhanceUserEndpoints(spec: any): void {
    if (!spec.paths) return

    Object.keys(spec.paths).forEach(path => {
      if (path.toLowerCase().includes('user') || path.toLowerCase().includes('profile') || path.toLowerCase().includes('account')) {
        const pathItem = spec.paths[path]
        Object.keys(pathItem).forEach(method => {
          if (['get', 'post', 'put', 'patch', 'delete'].includes(method)) {
            const operation = pathItem[method]
            if (operation) {
              operation.description = `${operation.description || ''}\n\nThis endpoint manages user account information and requires proper authorization.`

              // Add user management tags
              if (!operation.tags) operation.tags = []
              if (!operation.tags.includes('User Management')) {
                operation.tags.push('User Management')
              }
            }
          }
        })
      }
    })
  }

  private addMoreExamples(spec: any): void {
    // Add more comprehensive examples to requests and responses
    if (spec.paths) {
      Object.keys(spec.paths).forEach(path => {
        const pathItem = spec.paths[path]
        Object.keys(pathItem).forEach(method => {
          if (['post', 'put', 'patch'].includes(method)) {
            const operation = pathItem[method]
            if (operation?.requestBody?.content) {
              Object.keys(operation.requestBody.content).forEach(mediaType => {
                const content = operation.requestBody.content[mediaType]
                if (content.schema && !content.examples) {
                  content.examples = {
                    example1: {
                      summary: 'Basic example',
                      value: this.generateSchemaExample(content.schema)
                    },
                    example2: {
                      summary: 'Alternative example',
                      value: this.generateAlternativeExample(content.schema)
                    }
                  }
                }
              })
            }
          }
        })
      })
    }
  }

  private generateAlternativeExample(schema: any): any {
    // Generate a different example than the default one
    if (!schema) return null

    switch (schema.type) {
      case 'object':
        const example: any = {}
        if (schema.properties) {
          Object.keys(schema.properties).forEach(prop => {
            example[prop] = this.generateAlternativeExample(schema.properties[prop])
          })
        }
        return example

      case 'string':
        if (schema.format === 'email') return 'alternative@test.com'
        if (schema.format === 'date') return '2024-12-31'
        return 'alternative_value'

      case 'integer':
      case 'number':
        return 456

      case 'boolean':
        return false

      default:
        return 'alternative'
    }
  }

  private enhanceSpecificErrorResponses(spec: any): void {
    // Add more detailed error responses based on the endpoint type
    if (spec.paths) {
      Object.keys(spec.paths).forEach(path => {
        const pathItem = spec.paths[path]
        Object.keys(pathItem).forEach(method => {
          if (['post', 'put', 'patch', 'delete'].includes(method)) {
            const operation = pathItem[method]
            if (operation?.responses) {
              // Add 422 for validation errors on data endpoints
              if (!operation.responses['422']) {
                operation.responses['422'] = {
                  description: 'Validation Error - Invalid data provided',
                  content: {
                    'application/json': {
                      schema: {
                        type: 'object',
                        properties: {
                          error: {
                            type: 'object',
                            properties: {
                              code: { type: 'string', example: 'VALIDATION_ERROR' },
                              message: { type: 'string', example: 'The provided data failed validation' },
                              details: {
                                type: 'array',
                                items: {
                                  type: 'object',
                                  properties: {
                                    field: { type: 'string', example: 'email' },
                                    message: { type: 'string', example: 'Must be a valid email address' }
                                  }
                                }
                              }
                            }
                          }
                        }
                      }
                    }
                  }
                }
              }
            }
          }
        })
      })
    }
  }

  private parseGuideRequirements(instructions?: string): GuideRequirements {
    const requirements: GuideRequirements = {
      focusEndpoints: [],
      includeAuth: false,
      includePayments: false,
      includeUsers: false,
      workflow: 'general'
    }

    if (!instructions) return requirements

    const lowerInstructions = instructions.toLowerCase()

    // Check for specific workflow mentions
    if (lowerInstructions.includes('authentication') || lowerInstructions.includes('auth')) {
      requirements.includeAuth = true
      requirements.workflow = 'authentication'
    }

    if (lowerInstructions.includes('payment') || lowerInstructions.includes('billing')) {
      requirements.includePayments = true
      requirements.workflow = 'payment'
    }

    if (lowerInstructions.includes('user') || lowerInstructions.includes('profile')) {
      requirements.includeUsers = true
      requirements.workflow = 'user_management'
    }

    if (lowerInstructions.includes('order') || lowerInstructions.includes('purchase')) {
      requirements.workflow = 'order_management'
    }

    // Extract specific endpoints mentioned
    const pathMatches = instructions.match(/\/[a-zA-Z0-9\/_-]+/g)
    if (pathMatches) {
      requirements.focusEndpoints = pathMatches
    }

    return requirements
  }

  private shouldIncludePath(path: string, requirements: GuideRequirements): boolean {
    // If specific endpoints are mentioned, only include those
    if (requirements.focusEndpoints.length > 0) {
      return requirements.focusEndpoints.some(endpoint => path.includes(endpoint))
    }

    // Otherwise, filter based on workflow requirements
    const lowerPath = path.toLowerCase()

    if (requirements.includeAuth && (lowerPath.includes('auth') || lowerPath.includes('login') || lowerPath.includes('token'))) {
      return true
    }

    if (requirements.includePayments && (lowerPath.includes('payment') || lowerPath.includes('billing') || lowerPath.includes('charge'))) {
      return true
    }

    if (requirements.includeUsers && (lowerPath.includes('user') || lowerPath.includes('profile') || lowerPath.includes('account'))) {
      return true
    }

    // If no specific requirements, include all paths
    if (!requirements.includeAuth && !requirements.includePayments && !requirements.includeUsers && requirements.focusEndpoints.length === 0) {
      return true
    }

    return false
  }
}

interface GuideRequirements {
  focusEndpoints: string[]
  includeAuth: boolean
  includePayments: boolean
  includeUsers: boolean
  workflow: string
}