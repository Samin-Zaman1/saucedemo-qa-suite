import { type APIResponse } from '@playwright/test';
import { ReqresClient } from './ReqresClient';

export type Credentials = {
  email: string;
  password?: string;
};

export class AuthApi extends ReqresClient {
  async login(credentials: Credentials): Promise<APIResponse> {
    return this.request.post(`${this.baseUrl}/login`, { headers: this.headers, data: credentials });
  }

  async register(credentials: Credentials): Promise<APIResponse> {
    return this.request.post(`${this.baseUrl}/register`, { headers: this.headers, data: credentials });
  }
}
