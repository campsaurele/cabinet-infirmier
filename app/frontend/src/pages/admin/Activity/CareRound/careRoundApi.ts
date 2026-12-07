import type { Address, Patient } from "../Patient/patientApi";

export const careRoundPath = "/admin/activity/visit";
export const careRoundEndpoint = "/api/admin/care-rounds";

export type CareRound = {
  id: number;
  date: string;
  firstVisitTime: string;
};

export type Care = {
  id: number;
  name: string;
  defaultDurationMinutes: number;
};

export type PlannedCare = {
  careId: number;
  name: string;
  plannedDurationMinutes: number;
};

export type Visit = {
  id: number;
  position: number;
  positionMode: "fixed" | "flexible";
  patient: Patient;
  address: Address;
  cares: PlannedCare[];
};

export type CareRoundDetails = CareRound & { visits: Visit[] };

const dateFormat = new Intl.DateTimeFormat("fr-FR", { dateStyle: "short", timeZone: "UTC" });

export function formatCareRoundDate(date: string) {
  return dateFormat.format(new Date(date));
}
