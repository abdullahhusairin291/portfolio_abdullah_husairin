// All page copy and links live here. Sections only render what this file holds.

export const profile = {
  name: "Abdullah Husairin",
  role: "Fullstack web developer",
  since: 2023,
  email: "husairin11@gmail.com",
  phone: { label: "+62 896-6739-0903", href: "tel:+6289667390903" },
  github: "https://github.com/abdullahhusairin291",
  linkedin: "https://www.linkedin.com/in/abdullah-husairin/",
  photo: { src: "/foto.jpeg", width: 971, height: 1600 },
};

export const about = [
  "I studied Computer Science at Universitas Ibn Khaldun Bogor and graduated Cum Laude. Since 2023 I have worked as a fullstack web developer.",
  "Most of what I build runs on React, Next.js and Spring Boot: responsive frontends, the REST APIs behind them, and the deployment that puts them online.",
  "I also run digital marketing for clients: content planning, short-form video, Meta Ads, TikTok Ads and weekly reporting, often for the same clients whose sites I build.",
];

export type Experience = {
  position: string;
  company: string;
  start: string;
  end: string;
  note?: string;
  achievements: string[];
};

export const experiences: Experience[] = [
  {
    position: "Frontend Developer & Digital Marketing",
    company: "PT Kasprima",
    start: "2025",
    end: "now",
    achievements: [
      "Built a QR-based POS system on the Odoo API for two restaurant clients, Palawi and Beranda Kahyangan. Customers scan a QR code, pick from the menu and pay on the web. Beranda Kahyangan runs it in production.",
      "Joined the AutoCare car wash management app for its final two months under Agile/Scrum with Taiga, handling CRUD screens and UI slicing while learning clean architecture.",
      "Built and ran three WordPress sites end to end (Relax Q, Altop Barber and Philosqopique), including each client's content plan, video production and weekly report.",
      "Built Kasprima's internal site on Odoo, and a site for the Rute Kebangsaan community as part of a partnership that opens referrals through its network.",
    ],
  },
  {
    position: "Digital Marketing & Web Development",
    company: "PT Hoky Mitra Sejati",
    start: "2023",
    end: "2025",
    note: "Official Yamaha motorcycle dealer in Depok.",
    achievements: [
      "Built and maintained yamahahoky.com in React.js, the dealership's company profile and motorcycle catalog.",
      "Took the site to #2 on Google for the keyword “Yamaha Depok” with React Helmet, Google Search Console and Google Analytics.",
      "Proposed and built store.yamahahoky.com in Next.js and Sanity CMS, a store subdomain linked from the main product menu. The owner approved it as the more dynamic sales channel.",
      "The site brought in international leads that led to export sales, including two containers shipped to Africa.",
      "Planned social content, produced short-form video and hosted TikTok live sessions for local leads across Jabodetabek.",
    ],
  },
];

export type Project = {
  title: string;
  description: string;
  image: string;
  tech: string[];
  url: string;
};

export const projects: Project[] = [
  {
    title: "QR-based POS + kitchen display",
    description:
      "A point-of-sale web app for restaurants. Customers scan a table QR code, browse the menu and pay in the browser, and orders reach the kitchen display over WebSocket.",
    image: "/images/projects/pos.png",
    tech: [
      "React",
      "TanStack Query",
      "WebSocket",
      "Payment gateway",
      "Tailwind CSS",
    ],
    url: "https://kawah-putih.vercel.app/",
  },
  {
    title: "Yamaha dealer store",
    description:
      "The dealer's site, moved from React to Next.js with Sanity CMS. The original site reached #2 on Google for “Yamaha Depok”.",
    image: "/images/projects/yamaha.png",
    tech: ["Next.js", "Sanity CMS", "OpenRouter", "Payment gateway"],
    url: "https://yamaha-hoky-store-skripsi.vercel.app/",
  },
  {
    title: "AutoCare",
    description:
      "A management app for a vehicle care business, built by a Scrum team. I worked on CRUD flows and responsive screens.",
    image: "/images/projects/autocare.png",
    tech: ["Next.js", "TypeScript", "REST API"],
    url: "https://autocare.kasprima.co.id/",
  },
  {
    title: "Arsyad Yusuf and Partners",
    description:
      "A company profile site with a CMS the company uses to edit its pages and its team list.",
    image: "/images/projects/ayp.png",
    tech: ["Next.js", "Sanity CMS", "Tailwind CSS"],
    url: "https://aypfirm.id/",
  },
];

export const projectImageSize = { width: 1900, height: 872 };

export type StackGroup =
  "Frontend" | "Backend & data" | "Tools & deploy" | "Marketing";

// `icon` is a Simple Icons slug (see src/components/sections/stack-icons.ts). Without one the tile shows a monogram.
export const stack: { name: string; group: StackGroup; icon?: string }[] = [
  { name: "React", group: "Frontend", icon: "react" },
  { name: "Next.js", group: "Frontend", icon: "nextdotjs" },
  { name: "TanStack", group: "Frontend", icon: "tanstack" },
  { name: "TypeScript", group: "Frontend", icon: "typescript" },
  { name: "JavaScript", group: "Frontend", icon: "javascript" },
  { name: "Tailwind CSS", group: "Frontend", icon: "tailwindcss" },
  { name: "Bootstrap", group: "Frontend", icon: "bootstrap" },
  { name: "HTML", group: "Frontend", icon: "html5" },
  { name: "CSS", group: "Frontend", icon: "css" },
  { name: "Java", group: "Backend & data", icon: "openjdk" },
  { name: "Spring Boot", group: "Backend & data", icon: "springboot" },
  { name: "JWT", group: "Backend & data", icon: "jsonwebtokens" },
  { name: "Node.js", group: "Backend & data", icon: "nodedotjs" },
  { name: "Express", group: "Backend & data", icon: "express" },
  { name: "PHP", group: "Backend & data", icon: "php" },
  { name: "CodeIgniter", group: "Backend & data", icon: "codeigniter" },
  { name: "MySQL", group: "Backend & data", icon: "mysql" },
  { name: "PostgreSQL", group: "Backend & data", icon: "postgresql" },
  { name: "MongoDB", group: "Backend & data", icon: "mongodb" },
  { name: "Git", group: "Tools & deploy", icon: "git" },
  { name: "GitHub", group: "Tools & deploy", icon: "github" },
  { name: "Vercel", group: "Tools & deploy", icon: "vercel" },
  { name: "Railway", group: "Tools & deploy", icon: "railway" },
  { name: "Hostinger", group: "Tools & deploy", icon: "hostinger" },
  { name: "Sanity", group: "Tools & deploy", icon: "sanity" },
  { name: "WordPress", group: "Tools & deploy", icon: "wordpress" },
  { name: "Odoo", group: "Tools & deploy", icon: "odoo" },
  { name: "DBeaver", group: "Tools & deploy", icon: "dbeaver" },
  { name: "Midtrans", group: "Tools & deploy" },
  { name: "OpenRouter", group: "Tools & deploy", icon: "openrouter" },
  { name: "Taiga", group: "Tools & deploy" },
  { name: "Meta Ads", group: "Marketing", icon: "meta" },
  { name: "Google Ads", group: "Marketing", icon: "googleads" },
  { name: "TikTok Ads", group: "Marketing", icon: "tiktok" },
  { name: "Google Analytics", group: "Marketing", icon: "googleanalytics" },
  { name: "Search Console", group: "Marketing", icon: "googlesearchconsole" },
  { name: "Canva", group: "Marketing" },
];

export const stackGroups: StackGroup[] = [
  "Frontend",
  "Backend & data",
  "Tools & deploy",
  "Marketing",
];

// Put logo files in public/images/clients/ and set `logo` to the path. Until then the name is shown as text.
export const clients: {
  name: string;
  note: string;
  logo?: string;
  url?: string;
}[] = [
  {
    name: "PT Kasprima",
    note: "IT Solutions",
    logo: "/images/clients/kasprima.svg",
  },
  {
    name: "PT Hoky Mitra Sejati",
    note: "Dealer Yamaha Hoky Motor Depok",
    logo: "/images/clients/hoky.svg",
  },
  {
    name: "Beranda Kahyangan",
    note: "Caffe and Restaurant",
    logo: "/images/clients/beranda-kahyangan.svg",
  },
  {
    name: "Palawi",
    note: "Caffe and Restaurant",
    logo: "/images/clients/palawi.svg",
  },
  {
    name: "Arsyad Yusuf and Partners",
    note: "Law Firm",
    logo: "/images/clients/ayp.svg",
  },
  {
    name: "Ekraf",
    note: "Ministry of Creative Economy",
    logo: "/images/clients/ekraf.svg",
  },
  {
    name: "Rute Kebangsaan",
    note: "Community and Social",
    logo: "/images/clients/rute-kebangsaaan.svg",
  },
  {
    name: "Relax Q",
    note: "Family Reflexology",
    logo: "/images/clients/relaxq.svg",
  },
  {
    name: "Altop Barber",
    note: "Haircut and Shave",
    logo: "/images/clients/altop-barber.svg",
  },
  {
    name: "Philosqopique",
    note: "Caffe and Restaurant",
    logo: "/images/clients/philosqopique.svg",
  },
  {
    name: "Jamu Gendong Putri",
    note: "Traditional Indonesian Drinks",
    logo: "/images/clients/jamu.svg",
  },
];

export type Account = {
  title: string;
  platform: "Instagram" | "TikTok";
  role: string;
  image: { src: string; width: number; height: number };
  url: string;
};

export const accounts: Account[] = [
  {
    title: "Yamaha Hoky Motor",
    platform: "TikTok",
    role: "Short-form video and TikTok live selling",
    image: { src: "/images/marketing/hoky.png", width: 1546, height: 868 },
    url: "https://www.tiktok.com/@hoky.motor",
  },
  {
    title: "Relax Q",
    platform: "Instagram",
    role: "Content planning, video and weekly reports",
    image: { src: "/images/marketing/relax.png", width: 1089, height: 802 },
    url: "https://www.instagram.com/relaxqserpong",
  },
  {
    title: "Altop Barber",
    platform: "Instagram",
    role: "Content planning, video and weekly reports",
    image: { src: "/images/marketing/altop.png", width: 1176, height: 801 },
    url: "https://www.instagram.com/altopbarber",
  },
  {
    title: "Jamu Gendong Putri",
    platform: "Instagram",
    role: "Content, campaigns and design",
    image: { src: "/images/marketing/jamu.png", width: 1134, height: 808 },
    url: "https://www.instagram.com/gayatri.putrifood",
  },
];

// Order matters: each id gets one 3D formation, in this order.
export const sections = [
  { id: "top", label: "Intro" },
  { id: "about", label: "About" },
  { id: "experience", label: "Experience" },
  { id: "work", label: "Work" },
  { id: "clients", label: "Clients" },
  { id: "stack", label: "Stack" },
  { id: "social", label: "Social" },
  { id: "contact", label: "Contact" },
] as const;

export const navSections = sections.filter(
  (s) => s.id !== "top" && s.id !== "social",
);

// What the robot says upon arriving at each section. Ensure each line is no longer than 70 characters,
// so that the speech bubble remains two lines long.
export const robotLines: Record<(typeof sections)[number]["id"], string> = {
  top: "Hello, welcome to Abdullah Husairin's portfolio. Scroll down for more.",
  about:
    "I am a software engineer, a cum laude graduate from Ibn Khaldun University, Bogor.",
  experience: "Over 2 years of professional experience as an IT developer.",
  work: "Here are some of the websites I have built throughout my career.",
  clients: "Some of the companies I have collaborated with me.",
  stack:
    "The tech stack I use—covering everything from frontend and backend to databases and servers.",
  social:
    "I also manage content: from planning and design to short-form videos and weekly reports.",
  contact:
    "The tour is complete; feel free to reach out if you need my services.",
};
