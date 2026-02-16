import { User } from './user.entity';
import { Role } from '../../../common/constants/roles.enum';

describe('User Entity', () => {
  it('should create a user instance', () => {
    const user = new User();
    user.email = 'test@example.com';
    user.firstName = 'John';
    user.lastName = 'Doe';
    user.role = Role.EDITOR;

    expect(user.email).toBe('test@example.com');
    expect(user.firstName).toBe('John');
    expect(user.role).toBe(Role.EDITOR);
  });

  it('should default isActive to true', () => {
    const user = new User();
    expect(user.isActive).toBe(true);
  });
});
