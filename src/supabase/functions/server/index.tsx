import { Hono } from "npm:hono";
import { cors } from "npm:hono/cors";
import { logger } from "npm:hono/logger";
import * as kv from "./kv_store.tsx";
const app = new Hono();

// Enable logger
app.use('*', logger(console.log));

// Enable CORS for all routes and methods
app.use(
  "/*",
  cors({
    origin: "*",
    allowHeaders: ["Content-Type", "Authorization"],
    allowMethods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    exposeHeaders: ["Content-Length"],
    maxAge: 600,
  }),
);

// Health check endpoint
app.get("/make-server-febf2185/health", (c) => {
  return c.json({ status: "ok" });
});

// ==================== COORDINATORS ====================

// Get all coordinators
app.get("/make-server-febf2185/coordinators", async (c) => {
  try {
    const coordinators = await kv.getByPrefix("coordinator:");
    return c.json(coordinators);
  } catch (error) {
    console.log("Error fetching coordinators:", error);
    return c.json({ error: String(error) }, 500);
  }
});

// Create coordinator
app.post("/make-server-febf2185/coordinators", async (c) => {
  try {
    const coordinator = await c.req.json();
    await kv.set(`coordinator:${coordinator.code}`, coordinator);
    return c.json(coordinator);
  } catch (error) {
    console.log("Error creating coordinator:", error);
    return c.json({ error: String(error) }, 500);
  }
});

// ==================== FORM TEMPLATES ====================

// Get all form templates
app.get("/make-server-febf2185/forms", async (c) => {
  try {
    const forms = await kv.getByPrefix("form:");
    return c.json(forms);
  } catch (error) {
    console.log("Error fetching forms:", error);
    return c.json({ error: String(error) }, 500);
  }
});

// Create form template
app.post("/make-server-febf2185/forms", async (c) => {
  try {
    const form = await c.req.json();
    await kv.set(`form:${form.id}`, form);
    return c.json(form);
  } catch (error) {
    console.log("Error creating form:", error);
    return c.json({ error: String(error) }, 500);
  }
});

// Update form template
app.put("/make-server-febf2185/forms/:id", async (c) => {
  try {
    const id = c.req.param("id");
    const form = await c.req.json();
    await kv.set(`form:${id}`, form);
    return c.json(form);
  } catch (error) {
    console.log("Error updating form:", error);
    return c.json({ error: String(error) }, 500);
  }
});

// Delete form template
app.delete("/make-server-febf2185/forms/:id", async (c) => {
  try {
    const id = c.req.param("id");
    await kv.del(`form:${id}`);
    return c.json({ success: true });
  } catch (error) {
    console.log("Error deleting form:", error);
    return c.json({ error: String(error) }, 500);
  }
});

// ==================== PARTICIPANTS ====================

// Get all participants
app.get("/make-server-febf2185/participants", async (c) => {
  try {
    const participants = await kv.getByPrefix("participant:");
    return c.json(participants);
  } catch (error) {
    console.log("Error fetching participants:", error);
    return c.json({ error: String(error) }, 500);
  }
});

// Create participant
app.post("/make-server-febf2185/participants", async (c) => {
  try {
    const participant = await c.req.json();
    await kv.set(`participant:${participant.id}`, participant);
    return c.json(participant);
  } catch (error) {
    console.log("Error creating participant:", error);
    return c.json({ error: String(error) }, 500);
  }
});

// Update participant
app.put("/make-server-febf2185/participants/:id", async (c) => {
  try {
    const id = c.req.param("id");
    const participant = await c.req.json();
    await kv.set(`participant:${id}`, participant);
    return c.json(participant);
  } catch (error) {
    console.log("Error updating participant:", error);
    return c.json({ error: String(error) }, 500);
  }
});

// ==================== NOTIFICATIONS ====================

// Get all notifications
app.get("/make-server-febf2185/notifications", async (c) => {
  try {
    const notifications = await kv.getByPrefix("notification:");
    return c.json(notifications);
  } catch (error) {
    console.log("Error fetching notifications:", error);
    return c.json({ error: String(error) }, 500);
  }
});

// Create notification
app.post("/make-server-febf2185/notifications", async (c) => {
  try {
    const notification = await c.req.json();
    const id = crypto.randomUUID();
    await kv.set(`notification:${id}`, notification);
    return c.json({ ...notification, id });
  } catch (error) {
    console.log("Error creating notification:", error);
    return c.json({ error: String(error) }, 500);
  }
});

// Delete notification
app.delete("/make-server-febf2185/notifications/:id", async (c) => {
  try {
    const id = c.req.param("id");
    await kv.del(`notification:${id}`);
    return c.json({ success: true });
  } catch (error) {
    console.log("Error deleting notification:", error);
    return c.json({ error: String(error) }, 500);
  }
});

// ==================== ATTENDANCE ====================

// Get all attendance records
app.get("/make-server-febf2185/attendance", async (c) => {
  try {
    const records = await kv.getByPrefix("attendance:");
    return c.json(records);
  } catch (error) {
    console.log("Error fetching attendance:", error);
    return c.json({ error: String(error) }, 500);
  }
});

// Create or update attendance record
app.post("/make-server-febf2185/attendance", async (c) => {
  try {
    const record = await c.req.json();
    const key = `attendance:${record.participantId}:${record.formId}`;
    await kv.set(key, record);
    return c.json(record);
  } catch (error) {
    console.log("Error saving attendance:", error);
    return c.json({ error: String(error) }, 500);
  }
});

Deno.serve(app.fetch);