import { seed, project } from "./class-data.js";
import { applyAction, InputError } from "./class-actions.js";

const CLASS_KEY = "tugel.demo.v1";
const DATA_PREFIX = "tugel.pages.class.";
const reply = (data, status = 200) => new Response(JSON.stringify(data), {
  status,
  headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" },
});
const empty = () => new Response(null, { status: 204, headers: { "Cache-Control": "no-store" } });

function safeRead(store, key) {
  try { return JSON.parse(store.getItem(key)); } catch { return null; }
}

function newToken() {
  return Array.from(crypto.getRandomValues(new Uint8Array(24)), byte => byte.toString(16).padStart(2, "0")).join("");
}

function resolveRole(token) {
  if (!token) return null;
  const kit = safeRead(localStorage, CLASS_KEY);
  return Object.entries(kit?.tokens || {}).find(([, value]) => value === token)?.[0] || null;
}

function readRecord(classroom) {
  const record = safeRead(localStorage, DATA_PREFIX + classroom);
  if (!record || !record.state || !Number.isInteger(record.version)) throw new InputError("Көрсетілім сыныбын қайта ашыңыз.", 401);
  return record;
}

/** GitHub Pages is static, so this demo persists the shared sample class in this browser's local storage. */
export async function staticApi(op, options = {}, token = "") {
  try {
    const url = new URL(op, location.origin);
    const endpoint = url.pathname.split("/").filter(Boolean).at(-1);
    const method = (options.method || "GET").toUpperCase();

    if (endpoint === "class" && method === "POST") {
      const classroom = crypto.randomUUID();
      const tokens = { student: newToken(), teacher: newToken(), parent: newToken() };
      localStorage.setItem(DATA_PREFIX + classroom, JSON.stringify({ version: 1, state: seed() }));
      return reply({ classroom, tokens }, 201);
    }

    if (endpoint !== "state" && endpoint !== "action") return reply({ error: "Бет табылмады." }, 404);
    const role = resolveRole(token);
    if (!role) return reply({ error: "Кабинет сілтемесін қайта ашыңыз." }, 401);
    const kit = safeRead(localStorage, CLASS_KEY);
    const record = readRecord(kit.classroom);

    if (endpoint === "state" && method === "GET") {
      if (url.searchParams.get("since") === String(record.version)) return empty();
      return reply(project(record.state, role, record.version));
    }
    if (endpoint !== "action" || method !== "POST") return reply({ error: "Әдіс қолжетімсіз." }, 405);

    let action;
    try { action = JSON.parse(options.body || ""); } catch { throw new InputError("Сұрау пішімі жарамсыз."); }
    if (!action || typeof action.key !== "string" || !/^[a-zA-Z0-9-]{12,80}$/.test(action.key)) {
      throw new InputError("Сұрау кілті жарамсыз.");
    }
    const marker = role + "/" + action.key;
    if (record.state.applied.includes(marker)) return reply(project(record.state, role, record.version));
    applyAction(record.state, role, action);
    record.state.applied = [marker, ...record.state.applied.slice(0, 159)];
    record.version += 1;
    localStorage.setItem(DATA_PREFIX + kit.classroom, JSON.stringify(record));
    return reply(project(record.state, role, record.version));
  } catch (error) {
    const status = error instanceof InputError ? error.status : 503;
    const message = error instanceof InputError ? error.message : "Осы браузерде көрсетілім дерегін сақтау мүмкін болмады.";
    return reply({ error: message }, status);
  }
}
