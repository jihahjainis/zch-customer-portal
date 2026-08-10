import { handlers } from "@/auth";

// Delegates GET/POST for /api/auth/* (signin, callback, signout, session, ...)
// to Auth.js. All OAuth token exchange happens here, server-side only.
export const { GET, POST } = handlers;
