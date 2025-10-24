import { request } from 'undici';

export class HttpClient {
  async get<T>(url: string, opts: any = {}): Promise<T> {
    const { body } = await request(url, { method: 'GET', ...opts });
    return (await body.json()) as T;
  }
  async post<T>(url: string, data: any, opts: any = {}): Promise<T> {
    const { body } = await request(url, { method: 'POST', body: JSON.stringify(data), headers: { 'content-type': 'application/json', ...(opts.headers || {}) }, ...opts });
    return (await body.json()) as T;
  }
}
