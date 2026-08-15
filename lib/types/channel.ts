export type ChannelKind =
  | "text"
  | "voice"
  | "repository"
  | "documentation"
  | "posts"
  | "scrum"
  | "kanban";

export type ChannelVisibility = "public" | "private";

export type ChannelRecord = {
  id: string;
  name: string;
  type: ChannelKind;
  categoryId: string;
  categoryName: string;
  order: number;
  visibility?: ChannelVisibility;
  locked?: boolean;
  unread?: boolean;
  mentions?: number;
};
