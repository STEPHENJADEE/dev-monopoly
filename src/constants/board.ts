export interface BoardSpace {
    index: number;
    name: string;
    type: 'special' | 'property' | 'card' | 'tax';
    cost?: number;
    color?: string; // Hex color codes for UI styling
}

export const DEV_BOARD: BoardSpace[] = [
    { index: 0, name: "START (GO)", type: "special" },
    { index: 1, name: "HTML Basics", type: "property", cost: 60, color: "#78350f" }, // Brown
    { index: 2, name: "Community Stack", type: "card" },
    { index: 3, name: "CSS Flexbox", type: "property", cost: 60, color: "#78350f" }, // Brown
    { index: 4, name: "Cloud Server Tax", type: "tax", cost: 200 },
    { index: 5, name: "Git Repo Terminal", type: "special", cost: 200 },
    { index: 6, name: "JavaScript Variables", type: "property", cost: 100, color: "#38bdf8" }, // Light Blue
    { index: 7, name: "Chance Deck", type: "card" },
    { index: 8, name: "React Components", type: "property", cost: 100, color: "#38bdf8" },
    { index: 9, name: "Next.js Routing", type: "property", cost: 120, color: "#38bdf8" },
    { index: 10, name: "Stuck in Code Review", type: "special" },
    { index: 11, name: "SQL Basics", type: "property", cost: 140, color: "#ec4899" }, // Pink
    { index: 12, name: "Docker API", type: "special", cost: 150 },
    { index: 13, name: "PostgreSQL Database", type: "property", cost: 140, color: "#ec4899" },
    { index: 14, name: "Redis Cache Layer", type: "property", cost: 160, color: "#ec4899" },
    { index: 15, name: "AWS S3 Bucket", type: "special", cost: 200 },
    { index: 16, name: "Python Scripts", type: "property", cost: 180, color: "#f97316" }, // Orange
    { index: 17, name: "Community Stack", type: "card" },
    { index: 18, name: "Django Framework", type: "property", cost: 180, color: "#f97316" },
    { index: 19, name: "FastAPI Routes", type: "property", cost: 200, color: "#f97316" },
    { index: 20, name: "Free Open Source Coffee", type: "special" },
    { index: 21, name: "Node.js Engine", type: "property", cost: 220, color: "#ef4444" }, // Red
    { index: 22, name: "Chance Deck", type: "card" },
    { index: 23, name: "Express Backends", type: "property", cost: 220, color: "#ef4444" },
    { index: 24, name: "GraphQL Endpoints", type: "property", cost: 240, color: "#ef4444" },
    { index: 25, name: "Google Cloud Engine", type: "special", cost: 200 },
    { index: 26, name: "TypeScript Types", type: "property", cost: 260, color: "#eab308" }, // Yellow
    { index: 27, name: "Prism ORM Schema", type: "property", cost: 260, color: "#eab308" },
    { index: 28, name: "Supabase Backend", type: "special", cost: 150 },
    { index: 29, name: "Tailwind UI Layouts", type: "property", cost: 280, color: "#eab308" },
    { index: 30, name: "Deploy Outage (Go to Review)", type: "special" },
    { index: 31, name: "Linux Administration", type: "property", cost: 300, color: "#22c55e" }, // Green
    { index: 32, name: "Nginx Server Config", type: "property", cost: 300, color: "#22c55e" },
    { index: 33, name: "Community Stack", type: "card" },
    { index: 34, name: "Docker Compose", type: "property", cost: 320, color: "#22c55e" },
    { index: 35, name: "Microsoft Azure Host", type: "special", cost: 200 },
    { index: 36, name: "Chance Deck", type: "card" },
    { index: 37, name: "Kubernetes Clusters", type: "property", cost: 350, color: "#3b82f6" }, // Dark Blue
    { index: 38, name: "Cybersecurity Audit", type: "tax", cost: 100 },
    { index: 39, name: "Artificial Intelligence Engine", type: "property", cost: 400, color: "#3b82f6" }
];