import { betterAuth } from "better-auth";
import { MongoClient } from "mongodb";
import { mongodbAdapter } from "@better-auth/mongo-adapter";

// One cached MongoClient for the Next.js server process (never created per
// request / never closed) — avoids MongoTopologyClosedError after deploy.
const globalForMongo = globalThis;
if (!globalForMongo.__pizzaHubMongoClient) {
  globalForMongo.__pizzaHubMongoClient = new MongoClient(process.env.BETTER_AUTH_DB_URI);
}
const client = globalForMongo.__pizzaHubMongoClient;
export const db = client.db("pizzahub");

export const auth = betterAuth({
  emailAndPassword: {
    enabled: true,
  },
  socialProviders: {
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
      mapProfileToUser: () => ({ role: "customer", premium: false }),
    },
  },
  user: {
    additionalFields: {
      // `admin` is deliberately NOT an acceptable signup value (promote manually in MongoDB).
      role: {
        type: ["customer", "vendor"],
        required: true,
        defaultValue: "customer",
        input: true,
      },
      // Server-controlled only — clients can never set this.
      premium: {
        type: "boolean",
        required: false,
        defaultValue: false,
        input: false,
      },
    },
  },
  databaseHooks: {
    user: {
      create: {
        before: async (user) => {
          const safeRole = user.role === "vendor" ? "vendor" : "customer";
          return { data: { ...user, role: safeRole, premium: false } };
        },
      },
    },
  },
  database: mongodbAdapter(db, {
    client,
  }),
});
