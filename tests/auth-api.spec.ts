import { test, expect } from '../fixtures';

// The request carries the x-api-key header; keep it out of the public report.
test.use({ trace: 'off' });

// reqres only accepts its own sample accounts for login and register.
const knownUser = { email: 'eve.holt@reqres.in', password: 'cityslicka' };

test.describe('Auth API', () => {
    test('login with valid credentials returns a token', async ({ authApi }) => {
        const response = await authApi.login(knownUser);
        expect(response.status()).toBe(200);

        const body = await response.json();
        expect(body.token).toEqual(expect.any(String));
        expect(body.token.length).toBeGreaterThan(0);
    });

    test('login without a password is rejected', async ({ authApi }) => {
        const response = await authApi.login({ email: knownUser.email });
        expect(response.status()).toBe(400);
        expect(await response.json()).toEqual({ error: 'Missing password' });
    });

    test('register a known user returns an id and token', async ({ authApi }) => {
        const response = await authApi.register({ email: knownUser.email, password: 'pistol' });
        expect(response.status()).toBe(200);

        const body = await response.json();
        expect(body.id).toEqual(expect.any(Number));
        expect(body.token).toEqual(expect.any(String));
    });

    test('register without a password is rejected', async ({ authApi }) => {
        const response = await authApi.register({ email: knownUser.email });
        expect(response.status()).toBe(400);
        expect(await response.json()).toEqual({ error: 'Missing password' });
    });
});
