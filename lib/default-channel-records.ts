import type { ChannelRecord } from "./types/channel";
import { recordsToCategories, type SidebarCategory } from "./channel-layout";

/** Espelho do seed do backend — usado offline se a API falhar. */
export const DEFAULT_CHANNEL_RECORDS: ChannelRecord[] = [
  { id: "rules", name: "regras", type: "text", categoryId: "info", categoryName: "Informações", order: 10, locked: true },
  { id: "announcements", name: "anúncios", type: "text", categoryId: "info", categoryName: "Informações", order: 20, locked: true, unread: true },
  { id: "general", name: "geral", type: "text", categoryId: "text", categoryName: "Canais de Texto", order: 30, mentions: 2 },
  { id: "off-topic", name: "off-topic", type: "text", categoryId: "text", categoryName: "Canais de Texto", order: 40 },
  { id: "projects", name: "projetos", type: "text", categoryId: "text", categoryName: "Canais de Texto", order: 50, unread: true },
  { id: "resources", name: "recursos", type: "text", categoryId: "text", categoryName: "Canais de Texto", order: 60 },
  { id: "repository", name: "repositório", type: "repository", categoryId: "special", categoryName: "Canais Especiais", order: 70 },
  { id: "documentation", name: "documentação", type: "documentation", categoryId: "special", categoryName: "Canais Especiais", order: 80 },
  { id: "posts", name: "posts", type: "posts", categoryId: "special", categoryName: "Canais Especiais", order: 90, unread: true },
  { id: "scrum", name: "scrum", type: "scrum", categoryId: "management", categoryName: "Gestao de Projetos", order: 100 },
  { id: "kanban", name: "kanban", type: "kanban", categoryId: "management", categoryName: "Gestao de Projetos", order: 110, unread: true },
  { id: "lounge", name: "Lounge", type: "voice", categoryId: "voice", categoryName: "Canais de Voz", order: 120 },
  { id: "gaming", name: "Gaming", type: "voice", categoryId: "voice", categoryName: "Canais de Voz", order: 130 },
  { id: "study", name: "Estudos", type: "voice", categoryId: "voice", categoryName: "Canais de Voz", order: 140 },
];

export const FALLBACK_SIDEBAR_CATEGORIES: SidebarCategory[] =
  recordsToCategories(DEFAULT_CHANNEL_RECORDS);
