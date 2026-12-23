import { Hono } from "hono";
import { type ProjectRow, rowToProject, toAccentColor, toStatus } from "../../types.js";

/**
 * The public works page derives its filter chips from distinct category values and matches
 * them case-sensitively, so 'web' and 'WEB' would render as two chips for one category.
 * Upper case is the established convention in the data.
 */
function normalizeCategory(value: unknown): string {
  return typeof value === "string" ? value.trim().toUpperCase() : "";
}

type Body = Record<string, unknown>;

const obj = (value: unknown) => (value ?? {}) as Record<string, unknown>;
const text = (value: unknown) => (typeof value === "string" ? value.trim() : null);

/** Columns every write sets from the body, in the order of CONTENT_COLUMNS. */
function contentValues(body: Body) {
  const thumbnail = obj(body.thumbnail);
  const overview = obj(body.overview);
  const details = obj(body.details);
  const gallery = obj(body.gallery);
  return [
    text(body.title) ?? "",
    normalizeCategory(body.category),
    body.year ?? null,
    thumbnail.url ?? null,
    thumbnail.alt ?? null,
    JSON.stringify(body.tags ?? []),
    overview.description ?? null,
    overview.client ?? null,
    overview.duration ?? null,
    overview.role ?? null,
    details.challenge ?? null,
    details.solution ?? null,
    JSON.stringify(details.results ?? []),
    JSON.stringify(gallery.images ?? []),
    JSON.stringify(body.links ?? []),
  ];
}

const CONTENT_COLUMNS = [
  "title", "category", "year", "thumbnail_url", "thumbnail_alt", "tags",
  "overview_description", "overview_client", "overview_duration", "overview_role",
  "details_challenge", "details_solution", "details_results", "gallery_images", "links",
];

interface Flags {
  featured: number;
  status: string;
  icon_url: string | null;
  accent_color: string | null;
  sort_order: number;
  published: number;
}

/**
 * Flag-like columns keep their stored value when the body leaves them out. `published` was
 * the first of these (an absent flag used to publish drafts); `sort_order` had the same bug —
 * the admin never sends it, so every save reset a project's position to 0.
 */
function flagValues(body: Body, current: Flags): Flags {
  return {
    featured: typeof body.featured === "boolean" ? (body.featured ? 1 : 0) : current.featured,
    status: body.status !== undefined ? toStatus(body.status) : current.status,
    icon_url: typeof body.icon_url === "string" ? body.icon_url.trim() || null : current.icon_url,
    accent_color:
      body.accent_color !== undefined ? toAccentColor(body.accent_color) || null : current.accent_color,
    sort_order: typeof body.sort_order === "number" ? body.sort_order : current.sort_order,
    published: typeof body.published === "boolean" ? (body.published ? 1 : 0) : current.published,
  };
}

const NEW_PROJECT_FLAGS: Flags = {
  featured: 0,
  status: "shipped",
  icon_url: null,
  accent_color: null,
  sort_order: 0,
  // New projects default to published unless the client says otherwise (existing behaviour).
  published: 1,
};

const adminProjects = new Hono<{ Bindings: Env }>();

// GET /api/admin/projects  — all projects including unpublished
adminProjects.get("/", async (c) => {
  const { results } = await c.env.DB.prepare(
    "SELECT * FROM projects ORDER BY sort_order ASC, created_at DESC"
  ).all<ProjectRow>();
  return c.json(results.map(rowToProject));
});

// POST /api/admin/projects
adminProjects.post("/", async (c) => {
  const body = await c.req.json<Body>();
  const id = (body.id as string | undefined) ?? crypto.randomUUID();
  const now = new Date().toISOString();
  const flags = flagValues(body, NEW_PROJECT_FLAGS);

  const columns = [...CONTENT_COLUMNS, ...Object.keys(flags), "id", "created_at", "updated_at"];
  await c.env.DB.prepare(
    `INSERT INTO projects (${columns.join(", ")}) VALUES (${columns.map(() => "?").join(", ")})`
  )
    .bind(...contentValues(body), ...Object.values(flags), id, now, now)
    .run();

  const row = await c.env.DB.prepare("SELECT * FROM projects WHERE id = ?")
    .bind(id)
    .first<ProjectRow>();
  return c.json(rowToProject(row!), 201);
});

// PUT /api/admin/projects/:id
adminProjects.put("/:id", async (c) => {
  const id = c.req.param("id");
  const body = await c.req.json<Body>();
  const now = new Date().toISOString();

  const existing = await c.env.DB.prepare(
    "SELECT featured, status, icon_url, accent_color, sort_order, published FROM projects WHERE id = ?"
  )
    .bind(id)
    .first<Flags>();
  if (!existing) return c.json({ error: "Not found" }, 404);

  const flags = flagValues(body, {
    ...existing,
    featured: existing.featured ?? 0,
    status: existing.status ?? "shipped",
  });

  const columns = [...CONTENT_COLUMNS, ...Object.keys(flags), "updated_at"];
  await c.env.DB.prepare(
    `UPDATE projects SET ${columns.map((col) => `${col} = ?`).join(", ")} WHERE id = ?`
  )
    .bind(...contentValues(body), ...Object.values(flags), now, id)
    .run();

  const row = await c.env.DB.prepare("SELECT * FROM projects WHERE id = ?")
    .bind(id)
    .first<ProjectRow>();
  return c.json(rowToProject(row!));
});

// DELETE /api/admin/projects/:id
adminProjects.delete("/:id", async (c) => {
  const id = c.req.param("id");
  const existing = await c.env.DB.prepare("SELECT id FROM projects WHERE id = ?")
    .bind(id)
    .first<{ id: string }>();
  if (!existing) return c.json({ error: "Not found" }, 404);
  await c.env.DB.prepare("DELETE FROM projects WHERE id = ?").bind(id).run();
  return c.json({ success: true });
});

export default adminProjects;
