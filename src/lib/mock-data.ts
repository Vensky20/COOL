// Données factices de la Phase 1 (reprises du Prototype 2).
// En Phase 2/3 elles seront remplacées par de vraies données PostgreSQL (Supabase).

export type Post = {
  id: string;
  username?: string;          // pseudo de l'auteur (absent en mode démo)
  authorId?: string;
  avatarUrl?: string | null;
  image?: string | null;
  likedByMe?: boolean;
  isMine?: boolean;
  author: string;
  handle: string;
  avatar: string;
  time: string;
  title: string;
  desc: string;
  category: string;
  gradient: string;
  visualLabel: string;
  isCollabOpen: boolean;
  isChallengeEntry: boolean;
  likes: number;
  comments: number;
};

export type Opportunity = {
  id: number;
  title: string;
  company: string;
  type: string;
  budget: string;
  skills: string[];
};

export type Creator = { name: string; role: string; avatar: string; avatarUrl?: string | null; gradient: string; username?: string };

export const posts: Post[] = [
  {
    id: "1",
    author: "Domexify Studio",
    handle: "@domexify",
    avatar: "DX",
    time: "Il y a 2 h",
    title: "Identité visuelle et packaging — Kafe Douvanjou",
    desc: "Une identité minimaliste et chaleureuse : noir mat, or texturé et typographie moderne pour valoriser le café artisanal.",
    category: "Design",
    gradient: "linear-gradient(135deg, #18181b, #92400e)",
    visualLabel: "Branding · Packaging 3D · Direction artistique",
    isCollabOpen: true,
    isChallengeEntry: false,
    likes: 42,
    comments: 1,
  },
  {
    id: "2",
    author: "Marc-Kévin Dev",
    handle: "@mk_codes",
    avatar: "MK",
    time: "Il y a 5 h",
    title: "API temps réel pour une application de file d’attente",
    desc: "Un moteur de tickets virtuels en Python FastAPI et PostgreSQL pour supprimer l’attente physique en agence. Je cherche un designer UI/UX pour finaliser l’interface.",
    category: "Code",
    gradient: "linear-gradient(135deg, #0f172a, #0369a1)",
    visualLabel: "Python · FastAPI · PostgreSQL · WebSockets",
    isCollabOpen: true,
    isChallengeEntry: false,
    likes: 67,
    comments: 0,
  },
  {
    id: "3",
    author: "Amina Laurent",
    handle: "@amina_ui",
    avatar: "AL",
    time: "Hier",
    title: "Concept de logo infini — défi de la semaine",
    desc: "Exploration géométrique autour du symbole ∞ en mode sombre, avec des effets de lueur.",
    category: "Design",
    gradient: "linear-gradient(135deg, #2e1065, #7029e8)",
    visualLabel: "Défi · Logo vectoriel · Interface sombre",
    isCollabOpen: false,
    isChallengeEntry: true,
    likes: 89,
    comments: 1,
  },
];

export const opportunities: Opportunity[] = [
  {
    id: 101,
    title: "Designer UI/UX — application mobile fintech",
    company: "Pa Gen Kanpe",
    type: "Freelance",
    budget: "800 $ – 1 200 $",
    skills: ["Figma", "Design system", "Mobile"],
  },
  {
    id: 102,
    title: "Développeur fullstack Python / React",
    company: "Studio Digital",
    type: "Mission de 3 mois",
    budget: "1 500 $ / mois",
    skills: ["Python", "PostgreSQL", "React"],
  },
  {
    id: 103,
    title: "Création d’une identité visuelle complète",
    company: "Marque Streetwear",
    type: "Forfait",
    budget: "450 $",
    skills: ["Logo", "Branding", "Mockups"],
  },
];

export const creators: Creator[] = [
  { name: "Amina Laurent", role: "UI/UX et motion", avatar: "AL", gradient: "linear-gradient(135deg,#ec4899,#8b5cf6)" },
  { name: "Marc-Kévin Dev", role: "Fullstack Python / React", avatar: "MK", gradient: "linear-gradient(135deg,#10b981,#06b6d4)" },
];

export const weeklyChallenge = {
  title: "Identité visuelle futuriste",
  brief: "Créez un logo ou une interface sombre et minimaliste autour du thème de l’infini.",
  daysLeft: 3,
  count: 68,
  target: 100,
};



export const postCategories = ["Design", "Code", "Motion", "Photo", "Musique", "Écriture", "Autre"] as const;
export const categories = ["Tout", ...postCategories] as const;
