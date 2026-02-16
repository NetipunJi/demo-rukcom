# API Specification Standard

## Purpose

This standard defines how we write API specifications. Clear specifications prevent implementation errors and align teams.

## Format

Write specifications in OpenAPI 3.0. Store them in `/specs` as YAML files.

## Required Sections

### Endpoints

List each endpoint with its HTTP method, path, and purpose.

```yaml
/api/users:
  get:
    summary: Retrieve user list
    description: Returns paginated users with filtering options
```

### Request Parameters

Define each parameter with its type, requirement status, and constraints.

```yaml
parameters:
  - name: limit
    in: query
    required: false
    schema:
      type: integer
      minimum: 1
      maximum: 100
      default: 20
```

### Response Schemas

Document success responses and error cases. Include HTTP status codes.

```yaml
responses:
  200:
    description: User list retrieved
    content:
      application/json:
        schema:
          $ref: '#/components/schemas/UserList'
  400:
    description: Invalid parameters
  401:
    description: Authentication required
```

### Authentication

Specify authentication methods at the security scheme level.

```yaml
security:
  - bearerAuth: []
```

## Examples

Provide request and response examples for each endpoint.

```yaml
examples:
  success:
    value:
      users: [...]
      total: 150
      page: 1
```

Examples demonstrate correct usage and expected data structures.

## Validation Rules

### Parameter Constraints

- Set minimum and maximum values for numeric fields
- Define string length limits
- List allowed enum values
- Specify required vs optional fields

### Error Responses

Document each error code your API returns:

- 400: Client error (invalid input)
- 401: Missing or invalid authentication
- 403: Insufficient permissions
- 404: Resource not found
- 422: Validation failure
- 500: Server error

## Versioning

Include API version in the URL path: `/api/v1/users`

Increment versions when you introduce breaking changes. Maintain backward compatibility within a version.

## Review Checklist

Before finalizing specifications:

- [ ] All endpoints documented
- [ ] Request parameters typed and constrained
- [ ] Response schemas defined
- [ ] Error cases covered
- [ ] Examples provided
- [ ] Authentication specified
- [ ] Validation rules clear

A complete specification eliminates ambiguity and speeds development.
