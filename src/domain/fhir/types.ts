export interface Resource { resourceType: string; id?: string }
export interface Reference { reference: string; display?: string }

export interface Appointment extends Resource { resourceType: 'Appointment'; status: string; start: string; end: string; participant: Array<{ actor: Reference; status: string }>; }
export interface ClinicalImpression extends Resource { resourceType: 'ClinicalImpression'; description?: string }
export interface DocumentReference extends Resource { resourceType: 'DocumentReference'; description?: string }
export interface Bundle extends Resource { resourceType: 'Bundle'; type: 'collection'; entry: Array<{ resource: Resource }>; identifier?: { system?: string; value?: string } }
