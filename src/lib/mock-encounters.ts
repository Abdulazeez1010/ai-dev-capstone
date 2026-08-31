/**
 * Mock encounter data, keyed by referral ID. This stands in for a real
 * database query until DigiHealth has one — explicitly not real patient
 * data. Referenced by the getPatientEncounters tool (see ai-config.ts).
 */

export interface Encounter {
  date: string;
  diagnosis: string;
  treatment: string;
  clinician: string;
}

export const MOCK_ENCOUNTERS: Record<string, Encounter[]> = {
  "1": [
    {
      date: "2026-03-12",
      diagnosis: "Malaria (confirmed via RDT)",
      treatment: "Artemether-lumefantrine, 3-day course",
      clinician: "Dr. Adeyemi, PHC Ijegun",
    },
    {
      date: "2026-06-02",
      diagnosis: "Hypertension, newly diagnosed",
      treatment: "Amlodipine 5mg daily, dietary counseling",
      clinician: "Dr. Adeyemi, PHC Ijegun",
    },
    {
      date: "2026-08-20",
      diagnosis: "Referral for hypertension follow-up",
      treatment: "Referred to General Hospital Ikeja for specialist review",
      clinician: "Dr. Adeyemi, PHC Ijegun",
    },
  ],
};

export function getEncountersForReferral(referralId: string): Encounter[] {
  return MOCK_ENCOUNTERS[referralId] ?? [];
}