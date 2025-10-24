import { HttpClient } from '../http/HttpClient';
import { ClinicalImpression } from '../../domain/fhir/types';

export class IntakeAdapter {
  private http = new HttpClient();
  private base = process.env.INTAKE_BASE_URL || '';

  async getPreVisitSummary(patientId: string, appointmentId: string): Promise<ClinicalImpression> {
    return this.http.get(`${this.base}/intake/${patientId}/appointments/${appointmentId}/summary`);
  }
}
