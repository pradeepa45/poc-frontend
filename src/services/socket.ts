
import { io } from "socket.io-client";
import { backendUrl } from "../utils/backendUrl";

export const socket = io(`${backendUrl()}`, {
  autoConnect: false,
  reconnection: true,
  reconnectionAttempts: Infinity,
  reconnectionDelay: 1000,
  reconnectionDelayMax: 5000,
});
