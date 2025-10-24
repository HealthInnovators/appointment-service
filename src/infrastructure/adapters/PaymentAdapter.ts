import { HttpClient } from '../http/HttpClient';

export class PaymentAdapter {
  private http = new HttpClient();
  private base = process.env.PAYMENT_PROVIDER_URL || '';
  async process(appointmentId: string): Promise<{ status: 'skipped' } | { status: string }> {
    if (!this.base) return { status: 'skipped' } as const;
    return this.http.post<{ status: string}>(`${this.base}/payments/charge`, { appointmentId });
  }
}
