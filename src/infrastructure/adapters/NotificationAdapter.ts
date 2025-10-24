import { HttpClient } from '../http/HttpClient';

export class NotificationAdapter {
  private http = new HttpClient();
  private dashboardUrl = process.env.DASHBOARD_WEBHOOK_URL || '';

  async sendDoctorSummary(doctorId: string, appointmentId: string, bundleId: string) {
    if (!this.dashboardUrl) return;
    await this.http.post(this.dashboardUrl, { doctorId, appointmentId, bundleId });
  }

  async sendEmail(to: string, subject: string, body: string) {
    // Placeholder: integrate with email provider
    console.log(`Email -> ${to}: ${subject}`);
  }
}
