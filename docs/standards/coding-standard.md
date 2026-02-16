# Coding Standard

## Purpose

This standard establishes code quality expectations. Consistent code reduces bugs and eases maintenance.

## Language and Framework

Write backend services in TypeScript with NestJS. Use strict mode.

```typescript
// tsconfig.json
{
  "compilerOptions": {
    "strict": true,
    "noImplicitAny": true,
    "strictNullChecks": true
  }
}
```

## Code Structure

### Single Responsibility

Each class handles one concern. Each function performs one task.

```typescript
// Good: Single purpose
class UserRepository {
  async findById(id: string): Promise<User> {
    return this.db.user.findUnique({ where: { id } });
  }
}

// Bad: Multiple concerns
class UserManager {
  async findById(id: string) { /* ... */ }
  async sendEmail(to: string) { /* ... */ }
  async logActivity(action: string) { /* ... */ }
}
```

### Function Length

Keep functions under 50 lines. Extract complex logic into named helper functions.

### Naming Conventions

- Use `camelCase` for variables and functions
- Use `PascalCase` for classes and interfaces
- Use `UPPER_CASE` for constants
- Choose descriptive names over brief ones

```typescript
// Good
const userRepository = new UserRepository();
const MAX_RETRY_ATTEMPTS = 3;

// Bad
const ur = new UR();
const max = 3;
```

## Type Safety

### Avoid `any`

Replace `any` with specific types or generics.

```typescript
// Good
function processItems<T>(items: T[]): T[] {
  return items.filter(item => item !== null);
}

// Bad
function processItems(items: any): any {
  return items.filter(item => item !== null);
}
```

### Define Interfaces

Create interfaces for data structures. Export shared interfaces from a types file.

```typescript
export interface User {
  id: string;
  email: string;
  createdAt: Date;
}
```

## Error Handling

### Throw Typed Errors

Use NestJS exception classes. Include error context.

```typescript
if (!user) {
  throw new NotFoundException(`User ${id} not found`);
}

if (user.status === 'suspended') {
  throw new ForbiddenException('Account suspended');
}
```

### Handle Async Errors

Wrap async operations in try-catch blocks. Log errors before throwing.

```typescript
async updateUser(id: string, data: UpdateUserDto): Promise<User> {
  try {
    return await this.repository.update(id, data);
  } catch (error) {
    this.logger.error(`Failed to update user ${id}`, error.stack);
    throw new InternalServerErrorException('Update failed');
  }
}
```

## Data Validation

### Use DTOs

Define Data Transfer Objects with class-validator decorators.

```typescript
export class CreateUserDto {
  @IsEmail()
  email: string;

  @IsString()
  @MinLength(8)
  password: string;

  @IsOptional()
  @IsString()
  displayName?: string;
}
```

### Validate at Boundaries

Apply validation pipes to controller endpoints.

```typescript
@Post()
@UsePipes(new ValidationPipe())
async create(@Body() createUserDto: CreateUserDto) {
  return this.service.create(createUserDto);
}
```

## Dependency Injection

Inject dependencies through constructors. Declare them as private readonly.

```typescript
@Injectable()
export class UserService {
  constructor(
    private readonly repository: UserRepository,
    private readonly logger: LoggerService,
  ) {}
}
```

## Testing Requirements

Write tests for each public method. Aim for 80% coverage minimum.

## Comments

Write code that explains itself. Add comments only when the code cannot express intent.

```typescript
// Good: Code explains itself
const activeUsers = users.filter(user => user.status === 'active');

// Bad: Comment repeats code
// Filter to get active users
const activeUsers = users.filter(user => user.status === 'active');

// Good: Comment explains why
// Use UTC to avoid timezone conversion issues
const timestamp = new Date().toISOString();
```

## Formatting

Run Prettier before commits. Configure it once, then let it enforce style.

```json
{
  "singleQuote": true,
  "trailingComma": "all",
  "printWidth": 100
}
```

## Review Checklist

Before submitting code:

- [ ] Types defined, no `any`
- [ ] Functions under 50 lines
- [ ] Errors handled and logged
- [ ] DTOs validated
- [ ] Tests written and passing
- [ ] Prettier run
- [ ] No commented-out code

Code that follows these standards remains maintainable.
