export class TelemedicineAdapter {
  async createSession(appointmentId: string, patientId: string, doctorId: string) {
    // Placeholder; integrate with LiveKit server API using API key/secret
    const room = `room_${appointmentId}`;
    return { room, url: `${process.env.LIVEKIT_API_URL}/join/${room}` };
  }
}
