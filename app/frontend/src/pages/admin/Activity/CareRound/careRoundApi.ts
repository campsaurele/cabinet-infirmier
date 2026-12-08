import type { Address, Patient } from "../Patient/patientApi";
import type { FeatureCollection, LineString } from "geojson";

export const careRoundPath = "/admin/activity/visit";
export const careRoundEndpoint = "/api/admin/care-rounds";

export type CareRound = {
  id: number;
  name: string;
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

export type MapVisit = Visit & {
  address: Address & { latitude: number; longitude: number };
};

export type CareRoundRoute = {
  name: string;
  firstVisitTime: string;
  route: FeatureCollection<LineString, { segments?: { duration: number | null }[] }>;
  visits: MapVisit[];
};

export type OptimizationProposal = {
  token: string;
  before: CareRoundRoute;
  after: CareRoundRoute;
  originalTravelSeconds: number;
  optimizedTravelSeconds: number;
  improved: boolean;
};

