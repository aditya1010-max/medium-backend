// Core Hono framework
import { Hono } from "hono";

// Routes for different API endpoints
import { userRouter } from "./routes/user";
import { blogRouter } from "./routes/blog";


// This is the correct way to type the env variables in Hono
// It tells TypeScript that the 'env' object will have these properties
export const app = new Hono<{
  Bindings: {
    DATABASE_URL: string;
    JWT_SECRET: string;
  };
}>();

// Add your API routes
app.route("/api/v1/user", userRouter);
app.route("/api/v1/blog", blogRouter);

// The 'export default app' is correct for Cloudflare Workers
export default app;