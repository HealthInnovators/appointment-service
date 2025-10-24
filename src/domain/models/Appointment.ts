export type AppointmentStatus = 'proposed' | 'booked' | 'cancelled' | 'fulfilled';

export interface AppointmentEntity {
  id: string;
  patientId: string;
  doctorId: string;
  start: Date;
  end: Date;
  status: AppointmentStatus;
  type: 'in_person' | 'telemedicine';
  fhirAppointmentId?: string;
  preVisitBundleId?: string; // FHIR Bundle ID
  livekitRoom?: string;
  paymentStatus?: 'pending' | 'paid' | 'failed';
  createdAt: Date;
  updatedAt: Date;
}
