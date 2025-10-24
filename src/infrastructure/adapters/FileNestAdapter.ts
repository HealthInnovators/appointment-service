import { HttpClient } from '../http/HttpClient';
import { DocumentReference } from '../../domain/fhir/types';

export class FileNestAdapter {
  private http = new HttpClient();
  private base = process.env.FILENEST_BASE_URL || '';

  async getMedicalSummary(patientId: string): Promise<DocumentReference> {
    return this.http.get(`${this.base}/records/${patientId}/summary`);
  }
}
