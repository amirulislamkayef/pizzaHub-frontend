import { createAuthClient } from "better-auth/react"

// Better Auth is served by Next.js itself at /api/auth/* (original structure),
// so the client uses the current origin by default.
export const authClient = createAuthClient()
export const { signIn, signUp, signOut, useSession } = authClient;
