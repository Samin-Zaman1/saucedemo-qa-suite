import { type APIRequestContext } from '@playwright/test';

/** Shared connection details for the reqres.in API clients. */
export abstract class ReqresClient {
  protected readonly baseUrl = process.env.API_BASE_URL ?? 'https://reqres.in/api';
  protected readonly headers: { 'x-api-key': string };

  constructor(protected readonly request: APIRequestContext) {
    const key = process.env.REQRES_API_KEY;
    if (!key) {
      throw new Error('REQRES_API_KEY is not set. Add it to .env locally or to GitHub Actions secrets.');
    }
    this.headers = { 'x-api-key': key };
  }
}
