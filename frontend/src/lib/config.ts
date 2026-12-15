// Backend address. Set NEXT_PUBLIC_API_URL when you deploy.
export const API = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";
export const WS = API.replace(/^http/, "ws"); // http -> ws, https -> wss
