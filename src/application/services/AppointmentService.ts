import { v4 as uuid } from 'uuid';
import dayjs from 'dayjs';
import { AppointmentRepository } from '../../infrastructure/repositories/AppointmentRepository';
import { IntakeAdapter } from '../../infrastructure/adapters/IntakeAdapter';
import { FileNestAdapter } from '../../infrastructure/adapters/FileNestAdapter';
import { FHIRAdapter } from '../../infrastructure/adapters/FHIRAdapter';
import { NotificationAdapter } from '../../infrastructure/adapters/NotificationAdapter';
import { TelemedicineAdapter } from '../../infrastructure/adapters/TelemedicineAdapter';
import { PaymentAdapter } from '../../infrastructure/adapters/PaymentAdapter';
import { ConsentAdapter } from '../../infrastructure/adapters/ConsentAdapter';
import { Appointment as FhirAppointment, Bundle } from '../../domain/fhir/types';
import { AppointmentEntity } from '../../domain/models/Appointment';

export class AppointmentService {
  private repo = new AppointmentRepository();
  private intake = new IntakeAdapter();
  private files = new FileNestAdapter();
  private fhir = new FHIRAdapter();
  private notify = new NotificationAdapter();
  private livekit = new TelemedicineAdapter();
  private pay = new PaymentAdapter();
  private consent = new ConsentAdapter();

  async list(filter: { patientId?: string; doctorId?: string }) {
    return this.repo.list(filter);
  }

  async book(input: { patientId: string; doctorId: string; start: string; end: string; type: 'in_person' | 'telemedicine' }): Promise<AppointmentEntity> {
    const start = dayjs(input.start).toDate();
    const end = dayjs(input.end).toDate();

    const overlap = await this.repo.existsOverlap(input.doctorId, start, end);
    if (overlap) throw new Error('Doctor already booked for this slot');

    const id = uuid();
    const base: AppointmentEntity = {
      id,
      patientId: input.patientId,
      doctorId: input.doctorId,
      start,
      end,
      status: 'booked',
      type: input.type,
      createdAt: new Date(),
      updatedAt: new Date()
    } as any;

    // Create FHIR Appointment
    const fhirAppt = await this.fhir.createAppointment({
      resourceType: 'Appointment',
      status: 'booked',
      start: start.toISOString(),
      end: end.toISOString(),
      participant: [
        { actor: { reference: `Patient/${input.patientId}` }, status: 'accepted' },
        { actor: { reference: `Practitioner/${input.doctorId}` }, status: 'accepted' }
      ]
    } as FhirAppointment);
    base.fhirAppointmentId = fhirAppt.id;

    // Consent check
    const ok = await this.consent.validateConsent(input.patientId, input.doctorId);
    if (!ok) throw new Error('Consent not valid');

    // Fetch summaries in parallel
    const [aiSummary, medSummary] = await Promise.all([
      this.intake.getPreVisitSummary(input.patientId, id),
      this.files.getMedicalSummary(input.patientId)
    ]);

    // Aggregate bundle
    const bundle: Bundle = {
      resourceType: 'Bundle',
      type: 'collection',
      identifier: { system: 'appointment-service', value: `pre-visit-${id}` },
      entry: [ { resource: aiSummary }, { resource: medSummary } ]
    };

    const savedBundle = await this.fhir.createBundle(bundle);
    base.preVisitBundleId = savedBundle.id;

    // Persist
    const created = await this.repo.create(base);

    // Notify doctor
    await this.notify.sendDoctorSummary(input.doctorId, created.id, savedBundle.id!);

    return created;
  }

  async cancel(id: string) {
    const existing = await this.repo.findById(id);
    if (!existing) throw new Error('Not found');
    return this.repo.update(id, { status: 'cancelled', updatedAt: new Date() });
  }

  async get(id: string) { return this.repo.findById(id); }

  async getPreVisitBundle(id: string) {
    const appt = await this.repo.findById(id);
    if (!appt?.preVisitBundleId) return null;
    return this.fhir.read('Bundle', appt.preVisitBundleId);
  }

  async createTelemedicineSession(id: string) {
    const appt = await this.repo.findById(id);
    if (!appt) throw new Error('Not found');
    const session = await this.livekit.createSession(id, appt.patientId, appt.doctorId);
    await this.repo.update(id, { livekitRoom: session.room, updatedAt: new Date() });
    return session;
  }

  async processPayment(id: string) {
    const appt = await this.repo.findById(id);
    if (!appt) throw new Error('Not found');
    const res = await this.pay.process(id);
    await this.repo.update(id, { paymentStatus: res.status === 'skipped' ? 'pending' : 'paid', updatedAt: new Date() });
    return res;
  }
}
