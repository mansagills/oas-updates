# OAS Updates Repository

A comprehensive repository for managing OpenAPI Specification (OAS) files, best practices, templates, and technical writing guides for API documentation.

## Table of Contents

- [Overview](#overview)
- [Repository Structure](#repository-structure)
- [Workflows](#workflows)
- [Getting Started](#getting-started)
- [Usage Guidelines](#usage-guidelines)
- [Contributing](#contributing)

## Overview

This repository serves as a centralized hub for:

- **OpenAPI Specification Management**: Updating and maintaining OAS files with best practices
- **Documentation Templates**: Reusable templates for creating high-quality API guides
- **Technical Writing Resources**: Comprehensive guides and best practices for API documentation
- **Quality Standards**: Ensuring consistent, professional documentation across all API projects

## Repository Structure

```
oas-updates/
├── README.md                           # This file - main documentation
├── CLAUDE.md                          # AI assistant configuration and instructions
├── oas-files/                         # OpenAPI specification files
│   └── [your-api-specs.yaml]         # Updated OAS files with improved descriptions
├── oas best practices/                # Best practices documentation
│   └── openapi-best-practices.md     # Comprehensive OpenAPI best practices guide
├── templates/                         # Reusable documentation templates
│   └── step-by-step-api-guide-template.md  # Template for API guides
└── tech-writing-guides/               # Completed documentation guides
    └── [completed-guides.md]          # Finished API documentation
```

## Workflows

### 1. OpenAPI Specification Updates

**When adding OAS files to the `oas-files/` folder:**

1. **Place the original OAS file** in the `oas-files/` directory
2. **Update parameter descriptions** following the best practices outlined in `oas best practices/openapi-best-practices.md`
3. **Enhance endpoint summaries** with clear, concise descriptions
4. **Improve schema documentation** using reusable components
5. **Validate the specification** against OpenAPI standards
6. **Save the updated file** in the same `oas-files/` directory with appropriate versioning

**Key Areas to Update:**
- Parameter descriptions (clear, self-contained, purpose-focused)
- Endpoint summaries (action-oriented, under 50 characters)
- Response documentation (comprehensive status codes and payloads)
- Error handling (detailed error responses and solutions)
- Examples (valid, realistic, schema-compliant)

### 2. API Documentation Creation

**When creating API documentation:**

1. **Reference the templates** in the `templates/` folder
2. **Use the step-by-step API guide template** as your starting point
3. **Follow the structure** provided in the template:
   - Overview and objectives
   - Prerequisites and setup
   - Endpoints reference table
   - Step-by-step implementation
   - Request/response examples
   - Error handling and troubleshooting
   - Testing and validation
4. **Customize the template** with your specific API details
5. **Save completed guides** as markdown files in the `tech-writing-guides/` folder

### 3. Quality Assurance Process

**Before finalizing any documentation:**

- [ ] Verify all code examples are functional and tested
- [ ] Ensure consistency with OpenAPI best practices
- [ ] Review parameter descriptions for clarity and completeness
- [ ] Validate all endpoint summaries are descriptive and concise
- [ ] Check error handling documentation is comprehensive
- [ ] Confirm examples follow realistic data patterns

## Getting Started

### Prerequisites

- Basic understanding of OpenAPI Specification (OAS) 3.x
- Familiarity with REST API concepts
- Knowledge of technical writing principles
- Access to API testing tools (cURL, Postman, etc.)

### Quick Start

1. **Clone the repository:**
   ```bash
   git clone https://github.com/mansagills/oas-updates.git
   cd oas-updates
   ```

2. **Review the best practices guide:**
   ```bash
   open "oas best practices/openapi-best-practices.md"
   ```

3. **Examine the template structure:**
   ```bash
   open "templates/step-by-step-api-guide-template.md"
   ```

4. **Start with your first OAS file update** by placing it in `oas-files/` and following the workflow above

## Usage Guidelines

### File Naming Conventions

- **OAS Files**: `api-name-v{version}.yaml` or `api-name-v{version}.json`
- **Documentation Guides**: `{api-name}-{guide-type}-guide.md`
- **Templates**: `{template-type}-template.md`

### Documentation Standards

1. **Clarity**: Use simple, direct language accessible to developers of all levels
2. **Consistency**: Follow established patterns for formatting and structure
3. **Completeness**: Include all necessary information for successful implementation
4. **Examples**: Provide working, realistic code examples
5. **Testing**: Ensure all examples and instructions are verified to work

### Version Control Best Practices

- **Commit messages**: Use descriptive messages following conventional commit format
- **Branch naming**: Use feature branches for significant updates
- **Pull requests**: Include thorough descriptions and testing notes
- **Documentation updates**: Keep README and guides synchronized with changes

## Workflows in Detail

### Updating Parameter Descriptions

When enhancing OAS files, focus on these parameter description improvements:

```yaml
# Before (poor description)
parameters:
  - name: id
    in: path
    description: "ID"
    required: true
    schema:
      type: string

# After (improved description)
parameters:
  - name: userId
    in: path
    description: "Unique identifier for the user account. Used to retrieve or modify user-specific data."
    required: true
    schema:
      type: string
      pattern: "^usr_[a-zA-Z0-9]{16}$"
    example: "usr_1a2b3c4d5e6f7g8h"
```

### Creating Endpoint Summaries

Follow these patterns for effective endpoint summaries:

```yaml
# Good examples
paths:
  /users:
    get:
      summary: "List all users"
      description: "Retrieve a paginated list of all user accounts with optional filtering."

  /users/{userId}:
    put:
      summary: "Update user account"
      description: "Modify user account information including profile details and preferences."

  /users/{userId}/avatar:
    post:
      summary: "Upload user avatar"
      description: "Upload and set a new profile picture for the specified user account."
```

## Contributing

### Making Changes

1. **Fork the repository** and create a feature branch
2. **Follow the established workflows** outlined in this README
3. **Test all code examples** and validate documentation
4. **Update relevant documentation** if you modify workflows or templates
5. **Submit a pull request** with a clear description of changes

### Review Process

- All changes undergo peer review
- Documentation must follow established style guidelines
- Code examples must be tested and functional
- Updates to workflows require approval from maintainers

### Reporting Issues

- Use GitHub Issues for bug reports and feature requests
- Include specific examples and context
- Label issues appropriately (documentation, template, workflow, etc.)

## Additional Resources

- [OpenAPI Specification](https://spec.openapis.org/oas/v3.1.0)
- [Technical Writing Best Practices](./oas%20best%20practices/openapi-best-practices.md)
- [API Documentation Examples](https://github.com/public-apis/public-apis)

## License

This project is licensed under the MIT License - see the LICENSE file for details.

---

**Questions or need help?** Open an issue or check the documentation in the `oas best practices/` folder for comprehensive guidance on OpenAPI specification management and technical writing.