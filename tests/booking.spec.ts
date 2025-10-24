import { AppointmentService } from '../src/application/services/AppointmentService';

jest.mock('../src/infrastructure/repositories/AppointmentRepository', () => {
  const mem: any[] = [];
  return {
    AppointmentRepository: class {
      async create(d: any) { mem.push(d); return d }
      async update(id: string, data: any) { const i = mem.findIndex(m => m.id===id); mem[i] = { ...mem[i], ...data }; return mem[i] }
      async findById(id: string) { return mem.find(m=>m.id===id) || null }
      async list() { return mem }
      async existsOverlap() { return false }
    }
  }
});

jest.mock('../src/infrastructure/adapters/IntakeAdapter', () => ({ IntakeAdapter: class { async getPreVisitSummary(){ return { resourceType:'ClinicalImpression', id:'ci1' } } } }));
jest.mock('../src/infrastructure/adapters/FileNestAdapter', () => ({ FileNestAdapter: class { async getMedicalSummary(){ return { resourceType:'DocumentReference', id:'dr1' } } } }));
jest.mock('../src/infrastructure/adapters/FHIRAdapter', () => ({ FHIRAdapter: class { async createAppointment(a:any){ return { ...a, id:'fa1' } } async createBundle(b:any){ return { ...b, id:'fb1' } } async read(){ return { resourceType:'Bundle', id:'fb1' } } } }));
jest.mock('../src/infrastructure/adapters/NotificationAdapter', () => ({ NotificationAdapter: class { async sendDoctorSummary(){ return } } }));
jest.mock('../src/infrastructure/adapters/TelemedicineAdapter', () => ({ TelemedicineAdapter: class { async createSession(){ return { room:'r1', url:'u1' } } } }));
jest.mock('../src/infrastructure/adapters/PaymentAdapter', () => ({ PaymentAdapter: class { async process(){ return { status:'skipped' } } } }));
jest.mock('../src/infrastructure/adapters/ConsentAdapter', () => ({ ConsentAdapter: class { async validateConsent(){ return true } } }));


describe('Appointment booking orchestration', () => {
  it('books an appointment and links pre-visit bundle', async () => {
    const svc = new AppointmentService();
    const appt = await svc.book({ patientId:'p1', doctorId:'d1', start:new Date().toISOString(), end:new Date(Date.now()+3600000).toISOString(), type:'in_person' });
    expect(appt.preVisitBundleId).toBe('fb1');
    const bundle = await svc.getPreVisitBundle(appt.id);
    expect(bundle?.id).toBe('fb1');
  });
});
