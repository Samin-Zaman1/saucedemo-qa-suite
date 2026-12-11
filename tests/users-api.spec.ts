import { test, expect } from '../fixtures';

// Traces record request headers, including the x-api-key. The HTML report is
// published publicly, so never record traces for these tests.
test.use({ trace: 'off' });

test.describe('Users API', () => {
    test('list users returns the requested page', async ({ usersApi }) => {
        const response = await usersApi.listUsers(2);
        expect(response.status()).toBe(200);

        const body = await response.json();
        expect(body.page).toBe(2);
        expect(body.data.length).toBeGreaterThan(0);
        expect(body.data.length).toBeLessThanOrEqual(body.per_page);
        // Page 2 starts where page 1 ended.
        expect(body.data[0].id).toBe(body.per_page + 1);
        expect(body.total_pages).toBe(Math.ceil(body.total / body.per_page));
        for (const user of body.data) {
            expect(user).toEqual(expect.objectContaining({
                id: expect.any(Number),
                email: expect.stringContaining('@'),
                first_name: expect.any(String),
                last_name: expect.any(String),
            }));
        }
    });

    test('a page past the end returns an empty list', async ({ usersApi }) => {
        const first = await (await usersApi.listUsers(1)).json();
        const response = await usersApi.listUsers(first.total_pages + 1);
        expect(response.status()).toBe(200);

        const body = await response.json();
        expect(body.data).toEqual([]);
    });

    test('get a single user', async ({ usersApi }) => {
        const response = await usersApi.getUser(2);
        expect(response.status()).toBe(200);

        const body = await response.json();
        expect(body.data.id).toBe(2);
    });

    test('get a non-existent user returns 404', async ({ usersApi }) => {
        const response = await usersApi.getUser(999);
        expect(response.status()).toBe(404);

        const body = await response.json();
        expect(body).toEqual({});
    });

    test('create a user', async ({ usersApi }) => {
        const response = await usersApi.createUser({ name: 'morpheus', job: 'leader' });
        expect(response.status()).toBe(201);

        const body = await response.json();
        expect(body.name).toBe('morpheus');
        expect(body.job).toBe('leader');
        expect(body.id).toBeTruthy();
        expect(Date.parse(body.createdAt)).not.toBeNaN();
    });

    test.fail(
        'create a user with an empty body returns 400',
        { annotation: { type: 'known bug', description: 'reqres has no validation: it accepts an empty body and returns 201 Created.' } },
        async ({ usersApi }) => {
            const response = await usersApi.createUserRaw({});
            expect(response.status()).toBe(400);
        },
    );

    test('update a user', async ({ usersApi }) => {
        const response = await usersApi.updateUser(2, { name: 'morpheus', job: 'zion resident' });
        expect(response.status()).toBe(200);

        const body = await response.json();
        expect(body.name).toBe('morpheus');
        expect(body.job).toBe('zion resident');
        expect(Date.parse(body.updatedAt)).not.toBeNaN();
    });

    test('partially update a user', async ({ usersApi }) => {
        const response = await usersApi.patchUser(2, { job: 'zion resident' });
        expect(response.status()).toBe(200);

        const body = await response.json();
        expect(body.job).toBe('zion resident');
        expect(body).not.toHaveProperty('name');
    });

    test('delete a user returns 204 with no body', async ({ usersApi }) => {
        const response = await usersApi.deleteUser(2);
        expect(response.status()).toBe(204);
        expect(await response.text()).toBe('');
    });
});
