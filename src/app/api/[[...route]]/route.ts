import { Hono } from "hono";
import { handle } from "hono/vercel";
import type { ContentfulStatusCode } from "hono/utils/http-status";
import { AppwriteException } from "node-appwrite";
import auth from "@/features/auth/server/route";
import workspaces from "@/features/workspaces/server/route";
import members from "@/features/members/server/route";
import projects from "@/features/projects/server/route";
import tasks from "@/features/tasks/server/route";

const app = new Hono().basePath("/api");

app.onError((err, c) => {
  if (err instanceof AppwriteException) {
    const status =
      err.code >= 400 && err.code < 600 ? (err.code as ContentfulStatusCode) : 500;
    return c.json({ error: err.message }, status);
  }

  console.error(err);
  return c.json({ error: "Internal server error" }, 500);
});

// eslint-disable-next-line @typescript-eslint/no-unused-vars
const routes = app
  .route("/auth", auth)
  .route("/workspaces", workspaces)
  .route("/members", members)
  .route("/projects", projects)
  .route("tasks", tasks);

export const GET = handle(app);
export const POST = handle(app);
export const PATCH = handle(app);
export const DELETE = handle(app);

export type AppType = typeof routes;
