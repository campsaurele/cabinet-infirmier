import locationIcon from "../../assets/images/icons/info/infoLocation.svg";
import clockIcon from "../../assets/images/icons/info/infoClock.svg";
import phoneIcon from "../../assets/images/icons/info/infoPhone.svg";
import teamIcon1 from "../../assets/images/photos/nurseProfile1.svg";
import teamIcon2 from "../../assets/images/photos/nurseProfil2.svg";
import careIconChronical from "../../assets/images/icons/care/careChronical.svg";
import careIconBlood from "../../assets/images/icons/care/careBlood.svg";
import careIconBandage from "../../assets/images/icons/care/careBandage.svg";
import careIconDaily from "../../assets/images/icons/care/careDaily.svg";
import careIconPalia from "../../assets/images/icons/care/carePalia.svg";
import careIconPostOp from "../../assets/images/icons/care/carePostOp.svg";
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
  { name: "Accueil", href: "/" },
  { name: "Nos soins", href: "/care" },
  { name: "Notre équipe", href: "/team" },
  { name: "FAQ", href: "/faq" },
  { name: "Contact", href: "/contact" },
];

export const contentChildren = [
  { name: "Accueil", href: "/admin/content/home" },
  { name: "Équipe", href: "/admin/content/team" },
  { name: "Soins", href: "/admin/content/care" },
  { name: "FAQ", href: "/admin/content/faq" },
  { name: "Informations", href: "/admin/content/contact" },
];

export const activityChildren = [
  { name: "Patients", href: "/admin/activity/patient" },
  { name: "Tournées", href: "/admin/activity/visit" },
];

export const navAdmin = [
  {
    name: "Tableau de bord",
    href: "/admin/dashboard",
    description:
      "Consultez les indicateurs clés et suivez l'activité du cabinet.",
    linkLabel: "Accéder au tableau de bord",
  },
  {
    name: "Contenus du site",
    href: "/admin/content",
    description: "Accueil, équipe, soins, FAQ et informations du cabinet.",
    linkLabel: "Gérer les contenus",
    children: contentChildren,
  },
  {
    name: "Activités du cabinet",
    href: "/admin/activity",
    description: "Consulter et gérer les fiches patientèles et les tournées.",
    linkLabel: "Gérer les activités",
    children: activityChildren,
  },
];

export const careItems = [
  {
    id: 1,
    img: careIconDaily,
    title: "Soins courants",
    subtitle: "Soins du quotidien",
    href: "/care/daily",
    summary: "Injections, traitements et surveillance.",
    description:
      "Injections, administration de traitements prescrits et surveillance adaptée à votre situation.",
    information:
      "Les soins sont réalisés sur prescription médicale lorsque celle-ci est nécessaire.",
  },
  {
    id: 2,
    img: careIconBlood,
    title: "Prises de sang",
    subtitle: "Prélèvements biologiques",
    href: "/care/blood",
    summary: "Prélèvements sur prescription médicale.",
    description:
      "Des prélèvements sanguins réalisés avec attention, au cabinet ou à domicile selon les modalités proposées.",
    information:
      "Pensez à vous munir de votre ordonnance et à vérifier les consignes du laboratoire.",
  },
  {
    id: 3,
    img: careIconBandage,
    title: "Pansements complexes",
    subtitle: "Soins et suivi des plaies",
    href: "/care/bandage",
    summary: "Soins des plaies et cicatrisation.",
    description:
      "Une prise en charge des pansements et un suivi de la cicatrisation adaptés aux besoins de chaque patient.",
    information:
      "Le protocole et la fréquence des soins suivent la prescription et l’évolution de la plaie.",
  },
  {
    id: 4,
    img: careIconChronical,
    title: "Maladies chroniques",
    subtitle: "Un accompagnement dans la durée",
    href: "/care/chronical",
    summary: "Un suivi régulier et personnalisé.",
    description:
      "Un suivi infirmier régulier pour accompagner les personnes vivant avec une maladie chronique.",
    information:
      "La surveillance et les gestes réalisés sont définis selon la prescription et votre situation.",
  },
  {
    id: 5,
    img: careIconPostOp,
    title: "Soins post-opératoires",
    subtitle: "Le suivi après une intervention",
    href: "/care/postop",
    summary: "Accompagnement après une intervention.",
    description:
      "Des soins infirmiers pour accompagner votre retour à domicile après une intervention chirurgicale.",
    information:
      "Selon les prescriptions : surveillance, pansements et autres soins nécessaires à la récupération.",
  },
  {
    id: 6,
    img: careIconPalia,
    title: "Soins palliatifs",
    subtitle: "Présence, confort et écoute",
    href: "/care/palia",
    summary: "Écoute, confort et accompagnement.",
    description:
      "Un accompagnement attentif, centré sur le confort, les besoins et la dignité de la personne.",
    information:
      "Les soins sont coordonnés avec les professionnels de santé impliqués et les proches selon les souhaits du patient.",
  },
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

export const teamCommitments = [
  {
    id: 1,
    title: "Ecoute et bienveillance",
    description:
      "Prendre le temps de vous écouter et de respecter vos besoins.",
  },
  {
    id: 2,
    title: "Professionnalisme",
    description: "Vous accompagner avec attention et rigueur.",
  },
  {
    id: 3,
    title: "Accompagnement personnalisé",
    description: "Adapter les échanges et le suivi à votre situation.",
  },
];

export const careCards: CardInfo[] = [
  { id: 1, img: careIconDaily, title: "Soins courants" },
  { id: 2, img: careIconBlood, title: "Prise de sang" },
  { id: 3, img: careIconBandage, title: "Pansements" },
  { id: 4, img: careIconChronical, title: "Maladies chroniques" },
];

type FaqItem = {
  id: number;
  question: string;
  answer: string;
  displayOrder: number;
  isVisible: boolean;
};

export const FaqQuestions: FaqItem[] = [
  { id: 1, question: "Question 1", answer: "Answer 1",     displayOrder: 1,
    isVisible: false, },
  { id: 2, question: "Question 2", answer: "Answer 2",     displayOrder: 3,
    isVisible: true, },
  { id: 3, question: "Question 3", answer: "Answer 3",     displayOrder: 2,
    isVisible: true, },
  { id: 4, question: "Question 4", answer: "Answer 4",     displayOrder: 7,
    isVisible: true, },
  { id: 5, question: "Question 5", answer: "Answer 5",     displayOrder: 5,
    isVisible: true, },
  { id: 6, question: "Question 6", answer: "Answer 6",     displayOrder: 6,
    isVisible: true, },
  { id: 7, question: "Question 7", answer: "Answer 7",    displayOrder: 4, 
    isVisible: true,},
];
