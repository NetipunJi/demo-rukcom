# Code Style and Conventions

## TypeScript Configuration

### Compiler Settings

- **Target**: ES2021
- **Module**: CommonJS
- **Strict Mode**: Enabled
  - `strictNullChecks: true`
  - `noImplicitAny: true`
  - `strictBindCallApply: true`
- **Decorators**: Enabled (experimental)
- **Source Maps**: Enabled
- **Output Directory**: `./dist`

## Prettier Configuration

```json
{
  "singleQuote": true, // Use single quotes
  "trailingComma": "all", // Trailing commas everywhere
  "printWidth": 100 // Max line length: 100 characters
}
```

## ESLint Configuration

- Uses `@typescript-eslint` recommended rules
- Parses TypeScript files (`**/*.ts`)
- Auto-fix enabled in lint-staged
- Ignores: `node_modules/`, `dist/`, `eslint.config.js`

## Naming Conventions

### Files and Directories

- **Entities**: `user.entity.ts`, `post.entity.ts`
- **Services**: `users.service.ts`, `posts.service.ts`
- **DTOs**: `create-user.dto.ts`, `update-user.dto.ts`
- **Modules**: `users.module.ts`, `posts.module.ts`
- **Tests**: `*.spec.ts` (unit), `*.e2e-spec.ts` (E2E)
- **Kebab-case** for file names

### Code Elements

- **Classes**: PascalCase (`UsersService`, `User`)
- **Interfaces**: PascalCase with descriptive names
- **Variables/Functions**: camelCase (`findAll`, `userId`)
- **Constants/Enums**: PascalCase for enum, UPPER_SNAKE_CASE for const
- **Private properties**: prefix with `private readonly` when immutable

### Database Columns

- **snake_case** for database column names
- Use `@Column({ name: 'snake_case_name' })` mapping
- Example: `password_hash`, `created_at`, `is_active`

## Code Organization Patterns

### Service Classes

```typescript
@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(Entity)
    private readonly repository: Repository<Entity>,
  ) {}

  // CRUD methods: create, findAll, findOne, update, remove
  // Custom methods after CRUD
}
```

### Entity Classes

```typescript
@Entity('table_name')
export class EntityName {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true, length: 255 })
  uniqueField: string;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;

  // Hooks at the end
  @BeforeInsert()
  hookMethod() {}
}
```

### DTO Classes

```typescript
import { IsEmail, IsString, MinLength } from 'class-validator';

export class CreateEntityDto {
  @IsEmail()
  email: string;

  @IsString()
  @MinLength(8)
  password: string;
}
```

## Import Organization

1. External packages (NestJS, TypeORM, etc.)
2. Internal modules/services
3. DTOs
4. Entities
5. Utilities/helpers
6. Types/interfaces

## Error Handling

- Use NestJS built-in exceptions (`NotFoundException`, `BadRequestException`)
- Throw exceptions in services, not controllers
- Always verify entity exists before operations

## Documentation

- **JSDoc comments** for complex logic
- **Inline comments** for non-obvious code
- **README** for module-level documentation
- Keep comments concise and meaningful

## Testing Patterns

- **Describe blocks** for grouping tests
- **It blocks** with clear descriptions
- **Arrange-Act-Assert** pattern
- Mock external dependencies
- Test edge cases and error scenarios

## Validation

- Use `class-validator` decorators in DTOs
- Validate at controller level (automatic with NestJS)
- Return meaningful error messages

## Security Practices

- Hash passwords with bcrypt (salt rounds: 10)
- Exclude sensitive fields with `@Exclude()` decorator
- Validate and sanitize all input
- Use parameterized queries (TypeORM handles this)

## Module Structure

```
src/
├── modules/
│   └── feature-name/
│       ├── dto/
│       │   ├── create-feature.dto.ts
│       │   └── update-feature.dto.ts
│       ├── entities/
│       │   └── feature.entity.ts
│       ├── feature.controller.ts
│       ├── feature.service.ts
│       ├── feature.module.ts
│       └── feature.service.spec.ts
```

## Best Practices

1. **Single Responsibility**: Each class/function has one clear purpose
2. **DRY (Don't Repeat Yourself)**: Extract common logic
3. **Type Safety**: Avoid `any`, use proper types
4. **Async/Await**: Prefer async/await over promises
5. **Immutability**: Use `readonly` where applicable
6. **Dependency Injection**: Use NestJS DI pattern
7. **Error Messages**: Clear, descriptive, and actionable
8. **Magic Numbers**: Define as constants
