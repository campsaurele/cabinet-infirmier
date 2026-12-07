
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
  { name: "Catalogue de soins", href: "/admin/activity/care" },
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




