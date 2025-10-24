import { HttpClient } from '../http/HttpClient';
import { Appointment, Bundle, Resource } from '../../domain/fhir/types';

export class FHIRAdapter {
  private http = new HttpClient();
  private base = process.env.FHIR_REPO_BASE_URL || '';

  async create(resource: Resource): Promise<Resource> {
    return this.http.post(`${this.base}/fhir/${resource.resourceType}`, resource);
  }
  async read<T extends Resource>(type: string, id: string): Promise<T> {
    return this.http.get(`${this.base}/fhir/${type}/${id}`);
  }

  async createAppointment(payload: Appointment): Promise<Appointment> {
    return this.create(payload) as Promise<Appointment>;
  }
  async createBundle(payload: Bundle): Promise<Bundle> {
    return this.create(payload) as Promise<Bundle>;
  }
}
