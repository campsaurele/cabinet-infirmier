import locationIcon from "../../assets/images/icons/info/infoLocation.svg";
import clockIcon from "../../assets/images/icons/info/infoClock.svg";
import phoneIcon from "../../assets/images/icons/info/infoPhone.svg";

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
