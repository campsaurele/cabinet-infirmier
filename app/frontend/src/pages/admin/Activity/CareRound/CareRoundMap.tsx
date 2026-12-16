import { useEffect, useRef, useState } from "react";
import { useParams } from "react-router";
import Button from "../../../../components/Button/Button";
import { DivIcon, GeoJSON, LeafletMap, Marker, TileLayer } from "leaflet";
import "leaflet/dist/leaflet.css";
import {
  careRoundEndpoint,
  careRoundPath,
  type CareRoundRoute,
  type MapVisit,
  type OptimizationProposal,
} from "./careRoundApi";
import { addressLabel, patientJson } from "../Patient/patientApi";
import styles from "./CareRoundMap.module.scss";
import VisitSchedule from "../../../../components/VisitSchedule/VisitSchedule";
import calculateVisitSchedule from "./calculateVisitSchedule";

export default function CareRoundMap() {
  const { id } = useParams();
  return <CareRoundMapPage key={id} id={id} />;
}

// Page affichant la map
function CareRoundMapPage({ id }: { id: string | undefined }) {
  const [current, setCurrent] = useState<CareRoundRoute | null>(null);
  const [proposal, setProposal] = useState<OptimizationProposal | null>(null);
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    async function load() {
      try {
        const response = await fetch(`${careRoundEndpoint}/${id}/route`, {
          signal: controller.signal,
        });
        const data = await response.json();
        if (!response.ok)
          throw new Error(
            data.message || "Impossible de charger l'itinéraire.",
          );
        if (!controller.signal.aborted) setCurrent(data);
      } catch (exception) {
        if (!controller.signal.aborted)
          setError(
            exception instanceof Error
              ? exception.message
              : "Impossible de charger l'itinéraire.",
          );
      }
    }
    void load();
    return () => controller.abort();
  }, [id]);

  // Appelle à l'optimisation de tournée
  async function optimize() {
    if (pending) return;
    setPending(true);
    setError("");
    setMessage("");
    try {
      const response = await fetch(`${careRoundEndpoint}/${id}/optimization`, {
        method: "POST",
      });
      const data = await response.json();
      if (!response.ok)
        throw new Error(data.message || "Impossible d'optimiser la tournée.");
      const result: OptimizationProposal = data;
      setCurrent(result.before);
      if (result.improved) setProposal(result);
      else
        setMessage("Aucun gain de trajet trouvé. L'ordre actuel est conservé.");
    } catch (exception) {
      setError(
        exception instanceof Error
          ? exception.message
          : "Impossible de contacter le serveur.",
      );
    } finally {
      setPending(false);
    }
  }

  // Application du nouvelle ordre optimisé proposé
  async function apply() {
    if (!proposal || pending) return;
    setPending(true);
    setError("");
    try {
      const response = await fetch(
        `${careRoundEndpoint}/${id}/optimization`,
        patientJson("PATCH", { token: proposal.token }),
      );
      const data = await response.json();
      if (!response.ok) {
        if (response.status === 409) setProposal(null);
        throw new Error(data.message || "Impossible d'enregistrer cet ordre.");
      }
      setCurrent(proposal.after);
      setProposal(null);
      setMessage("Le nouvel ordre de la tournée est enregistré.");
    } catch (exception) {
      setError(
        exception instanceof Error
          ? exception.message
          : "Impossible de contacter le serveur.",
      );
    } finally {
      setPending(false);
    }
  }

  return (
    <section className={styles.page}>
      <h1>Itinéraire de la tournée</h1>
      {current && <p>{current.name}</p>}
      <div className={styles.actions}>
        <Button theme="admin" to={`${careRoundPath}/${id}`}>
          Retour à la tournée
        </Button>
        {current && !proposal && (
          <Button
            theme="admin"
            disabled={pending}
            onClick={() => void optimize()}
          >
            {pending ? "Optimisation en cours…" : "Optimiser la tournée"}
          </Button>
        )}
      </div>
      {!current && !error && <p role="status">Chargement de l'itinéraire…</p>}
      {error && <p role="alert">{error}</p>}
      {message && <p role="status">{message}</p>}

      {/** Si Proposition alors on affiche le avant après */}
      {proposal ? (
        <>
          <p role="status">
            Gain estimé de trajet :{" "}
            {formatDuration(
              proposal.originalTravelSeconds - proposal.optimizedTravelSeconds,
            )}
            . Les durées excluent les soins.
          </p>
          <div className={styles.comparison}>
            <RoutePanel
              title="Avant"
              data={proposal.before}
              seconds={proposal.originalTravelSeconds}
            />
            <RoutePanel
              title="Après · proposition"
              data={proposal.after}
              seconds={proposal.optimizedTravelSeconds}
            />
          </div>
          <div className={styles.actions}>
            <Button
              theme="admin"
              disabled={pending}
              onClick={() => void apply()}
            >
              {pending ? "Enregistrement…" : "Appliquer cet ordre"}
            </Button>
            <Button
              theme="admin"
              variant="outline"
              disabled={pending}
              onClick={() => {
                setProposal(null);
                setError("");
              }}
            >
              Annuler
            </Button>
          </div>
        </>
      ) : (
        // Sinon on affiche juste la carte actuel
        current && <RoutePanel title="Parcours actuel" data={current} />
      )}
    </section>
  );
}

// Mise en forme du format
function formatDuration(seconds: number) {
  const rounded = Math.round(seconds);
  return `${Math.floor(rounded / 60)} min ${rounded % 60} s`;
}

function RoutePanel({
  title,
  data,
  seconds,
}: {
  title: string;
  data: CareRoundRoute;
  seconds?: number;
}) {
  return (
    <section className={styles.panel}>
      <h2>{title}</h2>
      {seconds !== undefined && (
        <p>Temps de trajet : {formatDuration(seconds)}</p>
      )}
      <RouteMap data={data} label={title} />
      <VisitSchedule items={calculateVisitSchedule(data)} />
      {data.visits.some((visit) => visit.cares.length === 0) && (
        <p>
          Les passages sans soin renseigné comptent pour 0 minute sur place dans
          cette estimation.
        </p>
      )}
    </section>
  );
}

// Création de la carte grâce à leaflet
function RouteMap({ data, label }: { data: CareRoundRoute; label: string }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!containerRef.current) return;

    const map = new LeafletMap(containerRef.current, {
      scrollWheelZoom: false,
    });

    new TileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 19,
      attribution:
        '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    }).addTo(map);
    map.attributionControl?.addAttribution(
      '<a href="https://openrouteservice.org/">openrouteservice.org</a>',
    );

    // Dessin de la route depuis le geoJSON
    function drawRoute() {
      try {
        const route = new GeoJSON(data.route, {
          style: { className: styles.route, weight: 5 },
        });
        const bounds = route.getBounds();
        if (!bounds.isValid()) {
          throw new Error("Aucun tracé disponible pour cette tournée.");
        }

        route.addTo(map);
        const groups = new Map<string, MapVisit[]>();
        for (const visit of data.visits) {
          const key = `${visit.address.latitude},${visit.address.longitude}`;
          const group = groups.get(key);
          if (group) group.push(visit);
          else groups.set(key, [visit]);
        }

        for (const group of groups.values()) {
          const { latitude, longitude } = group[0].address;
          const numbers = group.map((visit) => visit.position).join(", ");
          const label = document.createElement("span");
          label.className = styles.pinLabel;
          label.textContent = numbers;

          // Création de marker pour chaque point de visite
          new Marker([latitude, longitude], {
            icon: new DivIcon({
              className: styles.pin,
              html: label,
              iconSize: [44, 44],
              iconAnchor: [22, 44],
              popupAnchor: [0, -44],
            }),
            title: `Passage${group.length > 1 ? "s" : ""} ${numbers}`,
            alt: `Passage${group.length > 1 ? "s" : ""} ${numbers}`,
          })
            .bindPopup(createVisitPopup(group), { maxHeight: 280 })
            .addTo(map);
          bounds.extend([latitude, longitude]);
        }

        map.fitBounds(bounds, {
          padding: [24, 24],
          maxZoom: 16,
          animate: false,
        });
      } catch (exception) {
        setError(
          exception instanceof Error
            ? exception.message
            : "Impossible de charger l'itinéraire.",
        );
      }
    }

    drawRoute();

    return () => {
      map.remove();
    };
  }, [data]);

  return (
    <>
      {error && <p role="alert">{error}</p>}
      <div
        ref={containerRef}
        className={styles.map}
        role="region"
        aria-label={`Carte : ${label}`}
      />
    </>
  );
}

// Création de la Popup quand on clique sur la pin
function createVisitPopup(visits: MapVisit[]): HTMLDivElement {
  const popup = document.createElement("div");
  popup.className = styles.popup;

  for (const visit of visits) {
    const section = document.createElement("section");
    const heading = document.createElement("h2");
    heading.textContent = `Passage ${visit.position} · ${visit.patient.firstName} ${visit.patient.lastName}`;
    const address = document.createElement("p");
    address.textContent = addressLabel(visit.address);
    const cares = document.createElement("ul");
    for (const care of visit.cares) {
      const item = document.createElement("li");
      item.textContent = `${care.name} · ${care.plannedDurationMinutes} min`;
      cares.append(item);
    }
    const duration = document.createElement("p");
    const minutes = visit.cares.reduce(
      (total, care) => total + care.plannedDurationMinutes,
      0,
    );
    duration.textContent =
      visit.cares.length > 0
        ? `Durée sur place : ${minutes} min`
        : "Soins et durée sur place non renseignés.";
    section.append(heading, address, cares, duration);
    popup.append(section);
  }

  return popup;
}
