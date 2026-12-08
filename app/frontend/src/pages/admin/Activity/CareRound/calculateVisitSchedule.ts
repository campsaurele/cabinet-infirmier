import type { VisitScheduleItem } from "../../../../components/VisitSchedule/VisitSchedule";
import { addressLabel } from "../Patient/patientApi";
import type { CareRoundRoute } from "./careRoundApi";

export default function calculateVisitSchedule(data: CareRoundRoute): VisitScheduleItem[] {
  // Calcul en secondes depuis minuit : une tournée récurrente n'a pas de date.
  const validTime = /^([01]\d|2[0-3]):[0-5]\d$/.test(data.firstVisitTime);
  const [hours, minutes] = data.firstVisitTime.split(":").map(Number);
  const startSeconds = hours * 3600 + minutes * 60;
  let elapsedSeconds = 0;
  let available = validTime;
  const segments = data.route.features[0]?.properties?.segments;

  return data.visits.map((visit, index) => {
    const segmentDuration = index > 0 ? segments?.[index - 1]?.duration : 0;
    const travelDurationSeconds = typeof segmentDuration === "number" && Number.isFinite(segmentDuration) && segmentDuration >= 0
      ? segmentDuration : null;
    if (index > 0) {
      const previous = data.visits[index - 1];
      const careSeconds = previous.cares.reduce((total, care) => total + care.plannedDurationMinutes * 60, 0);
      if (travelDurationSeconds === null) {
        available = false;
      } else {
        elapsedSeconds += careSeconds + travelDurationSeconds;
      }
    }

    const arrivalSeconds = startSeconds + elapsedSeconds;
    const timeOfDay = Math.floor(arrivalSeconds % 86400);
    const arrivalTime = available
      ? `${String(Math.floor(timeOfDay / 3600)).padStart(2, "0")}:${String(Math.floor(timeOfDay % 3600 / 60)).padStart(2, "0")}`
      : null;
    return {
      id: visit.id,
      position: visit.position,
      patientName: `${visit.patient.firstName} ${visit.patient.lastName}`,
      address: addressLabel(visit.address),
      arrivalTime,
      dayOffset: available ? Math.floor(arrivalSeconds / 86400) : 0,
      fixed: visit.positionMode === "fixed",
      careDurationMinutes: visit.cares.length > 0
        ? visit.cares.reduce((total, care) => total + care.plannedDurationMinutes, 0) : null,
      travelDurationSeconds,
    };
  });
}
