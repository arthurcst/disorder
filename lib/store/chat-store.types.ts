export type SocketStatus = "disconnected" | "connecting" | "connected" | "error";

export type ChatMessage = {
  id: string;
  roomName: string;
  userName: string;
  content: string;
  at: string; // ISO
};

export type ChatState = {
  nickname: string | null;
  activeChannelId: string | null;
  socketStatus: SocketStatus;
  historyByRoom: Record<string, ChatMessage[]>;
};

export type ChatActions = {
  setNickname: (nickname: string | null) => void;
  selectChannel: (channelId: string | null) => void;
  upsertHistory: (roomName: string, messages: ChatMessage[]) => void;
  appendMessage: (message: ChatMessage) => void;
  setSocketStatus: (status: SocketStatus) => void;
};

export type ChatStore = ChatState & ChatActions;

