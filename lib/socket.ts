"use client";

import { io, type Socket } from "socket.io-client";

let socket: Socket | null = null;

function getBackendUrl() {
  return process.env.NEXT_PUBLIC_SOCKET_URL ?? "http://localhost:3001";
}

export function getSocket(): Socket {
  if (socket) return socket;

  socket = io(getBackendUrl(), {
    transports: ["websocket"],
  });

  return socket;
}

