# Claude Configuration for OAS Updates Repository

## Project Context

This repository manages OpenAPI Specification (OAS) files, documentation templates, and technical writing guides for API documentation. The primary focus is maintaining high-quality API specifications and creating comprehensive documentation following industry best practices.

## Repository Structure

```
oas-updates/
├── oas-files/                    # OpenAPI specification files (input and updated versions)
├── oas best practices/           # Best practices documentation and guidelines
├── templates/                    # Reusable documentation templates
├── tech-writing-guides/          # Completed API documentation guides
├── README.md                     # Repository documentation
└── CLAUDE.md                     # This configuration file
```

## Core Workflows and Instructions

### 1. OpenAPI Specification Updates

**WHEN:** An OAS spec file is added to the `oas-files/` folder

**ACTION REQUIRED:**
- Update parameter descriptions following the best practices in `oas best practices/openapi-best-practices.md`
- Enhance endpoint summaries with clear, action-oriented descriptions (under 50 characters)
- Improve response documentation with comprehensive status codes
- Add realistic, schema-compliant examples
- Ensure reusable components are properly utilized
- Validate against OpenAPI 3.x standards

**SPECIFIC FOCUS AREAS:**
- Parameter descriptions must be self-contained and explain purpose/usage
- Endpoint summaries should use verb-noun combinations (e.g., "Get user details", "Create payment")
- Include comprehensive error response documentation
- Add security requirements and authentication details
- Ensure examples demonstrate proper data structures

### 2. API Documentation Creation

**WHEN:** Asked to create API documentation based on a spec

**ACTION REQUIRED:**
- Reference the `templates/step-by-step-api-guide-template.md` as the primary template
- Follow the established structure: Overview, Prerequisites, Endpoints, Step-by-Step Process, Error Handling, Testing
- Include working code examples in multiple languages (cURL, JavaScript, Python)
- Provide realistic request/response examples
- Add troubleshooting sections with common errors and solutions

**TEMPLATE USAGE:**
- Replace all placeholder content in [brackets] with specific information
- Maintain consistent formatting for code blocks and API references
- Include comprehensive testing and validation sections
- Add next steps and additional resources

### 3. File Organization

**COMPLETED GUIDES:**
- Save all finished API documentation as markdown files in the `tech-writing-guides/` folder
- Use descriptive filenames: `{api-name}-{guide-type}-guide.md`

**UPDATED OAS FILES:**
- Save updated OpenAPI specifications in the `oas-files/` folder
- Maintain version control with clear naming: `api-name-v{version}.yaml`

## Quality Standards

### Documentation Requirements

- **Clarity**: Use simple, direct language accessible to developers
- **Completeness**: Include all necessary information for successful implementation
- **Consistency**: Follow established patterns and formatting standards
- **Examples**: Provide working, tested code examples
- **Validation**: Ensure all instructions and examples are verified to work

### OpenAPI Specification Standards

- Follow OpenAPI 3.x specification requirements
- Use semantic versioning for API versions
- Implement comprehensive error handling documentation
- Include security schemes and authentication requirements
- Provide realistic examples for all endpoints and data models

## Technical Writing Best Practices

### Content Structure
- Start with clear overview and objectives
- Include prerequisites and setup requirements
- Use step-by-step numbered instructions
- Provide code examples with explanations
- Add error handling and troubleshooting sections
- Include testing and validation steps

### Code Examples
- Use proper syntax highlighting for all code blocks
- Include complete, runnable examples
- Show realistic data in examples
- Provide examples in multiple programming languages when applicable
- Include both request and response examples

### Error Documentation
- Document all possible HTTP status codes
- Provide clear error message formats
- Include troubleshooting steps for common issues
- Show example error responses

## Persistent Memory Instructions

### Primary Directives

1. **OAS File Processing**: When OAS spec files are added to `oas-files/`, automatically update parameter descriptions and summaries based on API best practices from the `oas best practices/` folder

2. **Documentation Creation**: When asked to create API documentation, always reference the templates in the `templates/` folder, specifically the `step-by-step-api-guide-template.md`

3. **File Management**:
   - Completed guides → `tech-writing-guides/` folder as markdown files
   - Updated OAS files → `oas-files/` folder with proper versioning

4. **Quality Assurance**: Always follow the OpenAPI best practices guidelines and ensure all documentation meets professional technical writing standards

### Working Context

- Treat this repository as a professional documentation hub
- Maintain consistency across all documentation and specifications
- Follow established naming conventions and file organization
- Ensure all examples are realistic and functional
- Keep security and best practices at the forefront of all updates

### Reference Materials

- **Primary Guide**: `oas best practices/openapi-best-practices.md` for all OpenAPI specification improvements
- **Template Source**: `templates/step-by-step-api-guide-template.md` for all API documentation creation
- **Style Guide**: Follow patterns established in existing documentation for consistency

## Development Workflow Integration

### Git Workflow
- Create descriptive commit messages when updating files
- Follow conventional commit format for consistency
- Include comprehensive descriptions in commit messages
- Maintain clean, organized repository structure

### Validation Process
- Validate all OpenAPI specifications against OAS 3.x standards
- Test all code examples before inclusion in documentation
- Review parameter descriptions for clarity and completeness
- Ensure all documentation follows established templates and patterns

---

**Note**: These instructions should be treated as persistent memory for all interactions with this repository. Always refer back to these guidelines when working with OAS files, creating documentation, or organizing content within this repository structure.