import { type APIResponse } from '@playwright/test';
import { ReqresClient } from './ReqresClient';

export type UserPayload = {
  name: string;
  job: string;
};

export class UsersApi extends ReqresClient {
  async listUsers(page: number): Promise<APIResponse> {
    return this.request.get(`${this.baseUrl}/users`, { headers: this.headers, params: { page } });
  }

  async getUser(id: number): Promise<APIResponse> {
    return this.request.get(`${this.baseUrl}/users/${id}`, { headers: this.headers });
  }

  async createUser(user: UserPayload): Promise<APIResponse> {
    return this.request.post(`${this.baseUrl}/users`, { headers: this.headers, data: user });
  }

  /** Sends any body as-is, for testing how the API handles invalid input. */
  async createUserRaw(body: object): Promise<APIResponse> {
    return this.request.post(`${this.baseUrl}/users`, { headers: this.headers, data: body });
  }

  async updateUser(id: number, user: UserPayload): Promise<APIResponse> {
    return this.request.put(`${this.baseUrl}/users/${id}`, { headers: this.headers, data: user });
  }

  async patchUser(id: number, changes: Partial<UserPayload>): Promise<APIResponse> {
    return this.request.patch(`${this.baseUrl}/users/${id}`, { headers: this.headers, data: changes });
  }

  async deleteUser(id: number): Promise<APIResponse> {
    return this.request.delete(`${this.baseUrl}/users/${id}`, { headers: this.headers });
  }
}
