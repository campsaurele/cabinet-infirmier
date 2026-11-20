import locationIcon from "../../assets/images/icons/info/infoLocation.svg";
import clockIcon from "../../assets/images/icons/info/infoClock.svg";
import phoneIcon from "../../assets/images/icons/info/infoPhone.svg";
import teamIcon1 from "../../assets/images/photos/nurseProfile1.svg";
import teamIcon2 from "../../assets/images/photos/nurseProfil2.svg";
import careIcon1 from "../../assets/images/icons/care/careChronical.svg";
import careIcon2 from "../../assets/images/icons/care/careBlood.svg";
import careIcon3 from "../../assets/images/icons/care/careBandage.svg";
import careIcon4 from "../../assets/images/icons/care/careDaily.svg";
import type { CardInfo } from "../../components/Card/Card";

export const practicalInfoItems = [
  {
    id: 1,
    title: "Secteur",
    description: "La Réole",
    icon: locationIcon,
  },
  {
    id: 2,
    title: "Horaires",
    description: "6h - 20h",
    icon: clockIcon,
  },
  {
    id: 3,
    title: "Contact",
    description: "05.00.00.00.00",
    icon: phoneIcon,
  },
];

export const navItems = [
  { name: "Accueil", href: "/home" },
  { name: "Nos soins", href: "/care" },
  { name: "Notre équipe", href: "/team" },
  { name: "FAQ", href: "/faq" },
  { name: "Contact", href: "/contact" },
];

export const careItems = [
  { name: "Soins courant", href: "/soins/daily" },
  { name: "Prise de sang", href: "/soins/blood" },
  { name: "Pansement", href: "/soins/bandage" },
  { name: "Maladies chroniques", href: "/soins/chronical" },
  { name: "Soins post-opératoires", href: "/soins/postop" },
  { name: "Soins palliatifs", href: "/soins/palia" },
];

export const teamCards: CardInfo[] = [
  {
    id: 1,
    img: teamIcon1,
    title: "Sophie Martin",
    subtitle: "Infirmière diplômée d'État",
    description: "Attentive aux besoins de chaque patient…",
  },
  {
    id: 2,
    img: teamIcon2,
    title: "Marina Parina",
    subtitle: "Infirmière diplômée d'État",
    description: "Attentive aux besoins de chaque patient…",
  },
  {
    id: 3,
    img: teamIcon1,
    title: "Victoria Marsiglio",
    subtitle: "Infirmière diplômée d'État",
    description: "Attentive aux besoins de chaque patient…",
  },
  {
    id: 4,
    img: teamIcon2,
    title: "Martine Fournier",
    subtitle: "Infirmière diplômée d'État",
    description: "Attentive aux besoins de chaque patient…",
  },
];

export const careCards: CardInfo[] = [
  { id: 1, img: careIcon1, title: "Soins courants" },
  { id: 2, img: careIcon2, title: "Prise de sang" },
  { id: 3, img: careIcon3, title: "Pansements" },
  { id: 4, img: careIcon4, title: "Maladies chroniques" },
];
