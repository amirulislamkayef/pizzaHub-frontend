import { betterAuth } from "better-auth";
import { MongoClient } from "mongodb";
import { mongodbAdapter } from "@better-auth/mongo-adapter";

const client = new MongoClient(process.env.BETTER_AUTH_DB_URI);
const db = client.db('pizzahub');

export const auth = betterAuth({
    emailAndPassword: {
        enabled: true,
    },
    socialProviders: {
        google: {
            clientId: process.env.GOOGLE_CLIENT_ID,
            clientSecret: process.env.GOOGLE_CLIENT_SECRET,
            mapProfileToUser: () => ({ role: "customer" }),
        },
    },
    user: {
        additionalFields: {
            role: {
                type: ["customer", "vendor", "admin"],
                required: true,
                input: true,
            },
        },
    },

    database: mongodbAdapter(db, {
        client,
    }),
});
