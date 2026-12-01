import styles from "./Care.module.scss";
import CareItem from "../../../components/CareItem/CareItem";
import ContactBanner from "../../../layouts/ContactBanner/ContactBanner";
import { useEffect, useState } from "react";
import careIconDaily from "../../../assets/images/icons/care/careDaily.svg";
import careIconBandage from "../../../assets/images/icons/care/careBandage.svg";
import careIconBlood from "../../../assets/images/icons/care/careBlood.svg";
import careIconChronical from "../../../assets/images/icons/care/careChronical.svg";
import careIconPalia from "../../../assets/images/icons/care/carePalia.svg";
import careIconPostOp from "../../../assets/images/icons/care/carePostOp.svg";

const careLinksByIcon: Partial<Record<string, { img: string; href: string }>> = {
  "careDaily.svg": { img: careIconDaily, href: "/care/daily" },
  "careBandage.svg": { img: careIconBandage, href: "/care/bandage" },
  "careBlood.svg": { img: careIconBlood, href: "/care/blood" },
  "careChronical.svg": { img: careIconChronical, href: "/care/chronical" },
  "carePalia.svg": { img: careIconPalia, href: "/care/palia" },
  "carePostOp.svg": { img: careIconPostOp, href: "/care/postop" },
};

type CareListItem = {
  id: number;
  title: string;
  summary: string;
  icon: string;
};


export default function Care() {
  
  const [care,setCare] = useState<CareListItem[]>([]);
  const [isLoading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  useEffect(() => {
    const controller = new AbortController();
    
    async function fetchData() {
      try {
        const response = await fetch("/api/public/care", {
          signal: controller.signal,
        });
        
        if (!response.ok) {
          throw new Error(`Erreur HTTP ${response.status}`);
        }
        
        const data: CareListItem[] = await response.json();
        setCare(data);
      } catch {
        if (!controller.signal.aborted) {
          setError("Erreur lors du chargement du contenu.");
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }
    
    void fetchData();
    return () => controller.abort();
  }, []);

  return (
    <>
      <title>Nos soins infirmiers à La Réole</title>
      <meta
        name="description"
        content="Retrouvez les soins proposés par notre cabinet infirmier à La Réole : prises de sang, pansements, soins courants et accompagnement personnalisé."
      />
      <section className={styles.careSection}>
        <h1 className={styles.title}>Nos soins</h1>
        <p className={styles.subtitle}>
          Une prise en charge complète, adaptée à vos besoins, à domicile ou au
          cabinet.
        </p>
              {isLoading && <p role="status">Chargement du contenus...</p>}
      {error && <p role="error">{error}</p>}
      {care &&
        (<div className={styles.careItems}>
          {care.map((care) => 
              {const link = careLinksByIcon[care.icon];
                if (!link) {
                  console.warn("Aucun lien pour cette icône", care.icon);
                  return null;
                }
            return (
            <CareItem
              key={care.id}
              img={link.img}
              title={care.title}
              summary={care.summary}
              href={link.href}
            />
          )})}
        </div>
        )}
        <ContactBanner />
      </section>
    </>
  );
}
