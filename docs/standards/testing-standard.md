# Testing Standard

## Purpose

Tests verify correctness and prevent regressions. Write tests that catch bugs before production.

## Test Levels

### Unit Tests

Test individual functions and methods in isolation. Mock external dependencies.

```typescript
describe('UserService', () => {
  let service: UserService;
  let repository: jest.Mocked<UserRepository>;

  beforeEach(() => {
    repository = {
      findById: jest.fn(),
      create: jest.fn(),
    } as any;

    service = new UserService(repository);
  });

  it('finds user by ID', async () => {
    const user = { id: '123', email: 'test@example.com' };
    repository.findById.mockResolvedValue(user);

    const result = await service.findById('123');

    expect(result).toEqual(user);
    expect(repository.findById).toHaveBeenCalledWith('123');
  });
});
```

### Integration Tests

Test components working together. Use a test database.

```typescript
describe('User API (Integration)', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const module = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = module.createNestApplication();
    await app.init();
  });

  it('POST /users creates user', async () => {
    const response = await request(app.getHttpServer())
      .post('/users')
      .send({ email: 'test@example.com', password: 'password123' })
      .expect(201);

    expect(response.body).toHaveProperty('id');
    expect(response.body.email).toBe('test@example.com');
  });
});
```

## Test Structure

### Arrange-Act-Assert

Organize tests in three phases:

1. **Arrange**: Set up test data and mocks
2. **Act**: Execute the code under test
3. **Assert**: Verify results

```typescript
it('rejects invalid email', async () => {
  // Arrange
  const invalidEmail = 'not-an-email';

  // Act
  const promise = service.createUser({ email: invalidEmail });

  // Assert
  await expect(promise).rejects.toThrow(ValidationException);
});
```

### One Assertion Focus

Test one behavior per test case. Multiple assertions are acceptable when they verify the same behavior.

```typescript
// Good: Single behavior, multiple related assertions
it('creates user with correct properties', async () => {
  const user = await service.create({ email: 'test@example.com' });

  expect(user.id).toBeDefined();
  expect(user.email).toBe('test@example.com');
  expect(user.createdAt).toBeInstanceOf(Date);
});

// Bad: Multiple unrelated behaviors
it('handles users', async () => {
  await service.create({ email: 'test@example.com' });
  await service.delete('123');
  await service.update('456', { email: 'new@example.com' });
});
```

## Test Coverage

### Required Tests

Write tests for:

- **Happy paths**: Normal operation with valid input
- **Edge cases**: Boundary values, empty inputs, null values
- **Error cases**: Invalid input, missing resources, permission failures
- **Business rules**: Domain logic and constraints

```typescript
describe('updateUser', () => {
  it('updates user with valid data', async () => { /* happy path */ });
  it('rejects update with invalid email', async () => { /* validation */ });
  it('throws NotFoundException for missing user', async () => { /* error */ });
  it('prevents email change when verified', async () => { /* business rule */ });
});
```

### Coverage Target

Achieve 80% code coverage. Focus on meaningful tests, not coverage numbers.

## Mocking

### Mock External Services

Replace external dependencies with mocks. Control their behavior precisely.

```typescript
const emailService = {
  send: jest.fn().mockResolvedValue({ messageId: '123' }),
};
```

### Avoid Over-Mocking

Mock only what crosses boundaries (database, APIs, file system). Test real logic.

```typescript
// Good: Mock external service
const httpService = createMock<HttpService>();

// Bad: Mock internal logic
const validator = createMock<EmailValidator>(); // Should test real validation
```

## Test Data

### Use Factories

Create test data with factory functions. Keep tests DRY.

```typescript
function createUser(overrides?: Partial<User>): User {
  return {
    id: randomUUID(),
    email: 'test@example.com',
    createdAt: new Date(),
    ...overrides,
  };
}

it('processes active users', () => {
  const user = createUser({ status: 'active' });
  // ...
});
```

### Avoid Shared State

Create fresh test data for each test. Prevent test interdependence.

```typescript
// Good: Fresh data per test
beforeEach(() => {
  user = createUser();
});

// Bad: Shared mutable state
const user = createUser(); // Reused across tests
```

## Naming

### Descriptive Test Names

Write test names that explain the expected behavior.

```typescript
// Good: Explains behavior
it('throws NotFoundException when user does not exist', async () => {});

// Bad: Vague
it('handles error', async () => {});
```

### Use `describe` Blocks

Group related tests by method or feature.

```typescript
describe('UserService', () => {
  describe('create', () => {
    it('creates user with valid data', async () => {});
    it('hashes password before storing', async () => {});
  });

  describe('findById', () => {
    it('returns user when found', async () => {});
    it('throws NotFoundException when missing', async () => {});
  });
});
```

## Async Testing

### Handle Promises

Always await async operations in tests.

```typescript
// Good
it('creates user', async () => {
  const user = await service.create(data);
  expect(user).toBeDefined();
});

// Bad: Promise not awaited
it('creates user', () => {
  service.create(data);
  expect(true).toBe(true); // Passes before create completes
});
```

### Test Error Throwing

Use `rejects` matcher for async errors.

```typescript
it('rejects invalid data', async () => {
  await expect(service.create(invalidData)).rejects.toThrow(ValidationException);
});
```

## Test Execution

### Run Before Commits

Execute all tests before committing code.

```bash
npm test
```

### Fast Execution

Keep unit tests under 100ms each. Use mocks to avoid slow operations.

### Isolation

Tests must pass in any order. Avoid dependencies between tests.

## Review Checklist

Before submitting tests:

- [ ] All public methods tested
- [ ] Happy path covered
- [ ] Edge cases covered
- [ ] Error cases covered
- [ ] Mocks used for external dependencies
- [ ] Tests run in isolation
- [ ] Names describe behavior
- [ ] Coverage meets 80% target

Tests that follow these standards catch bugs reliably.
