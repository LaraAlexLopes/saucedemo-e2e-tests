import { users } from '../src/data/users';
import { test } from '../src/fixtures/test';

test.describe('Login', () => {
  test('should log in with valid credentials @smoke', async ({ loginWithForm, validateLoggedIn }) => {
    await loginWithForm(users.standard);

    await validateLoggedIn();
  });

  test('should block a locked out user', async ({ loginWithForm, validateLoginError }) => {
    await loginWithForm(users.lockedOut);

    await validateLoginError('Sorry, this user has been locked out.');
  });

  const rejected = [
    { scenario: 'a wrong password', username: users.standard, password: 'wrong-password' },
    { scenario: 'an unknown user', username: 'ghost_user', password: undefined },
  ];
  for (const { scenario, username, password } of rejected) {
    test(`should reject ${scenario}`, async ({ loginWithForm, validateLoginError }) => {
      await loginWithForm(username, password);

      await validateLoginError('Username and password do not match any user in this service');
    });
  }

  const missing = [
    { field: 'username', username: '', password: undefined, message: 'Username is required' },
    { field: 'password', username: users.standard, password: '', message: 'Password is required' },
  ];
  for (const { field, username, password, message } of missing) {
    test(`should require the ${field}`, async ({ loginWithForm, validateLoginError }) => {
      await loginWithForm(username, password);

      await validateLoginError(message);
    });
  }
});

test.describe('Session', () => {
  for (const path of ['/inventory.html', '/cart.html', '/checkout-step-one.html', '/inventory-item.html?id=4']) {
    test(`should require login to open ${path.split('?')[0]}`, async ({ validateLoginRequiredFor }) => {
      await validateLoginRequiredFor(path);
    });
  }

  test('should end the session on logout @smoke', async ({ signInAs, logout, validateLoginRequiredFor }) => {
    await signInAs(users.standard);
    await logout();

    await validateLoginRequiredFor('/inventory.html');
  });
});
