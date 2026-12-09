import assert from "node:assert/strict";
import { after, before, describe, it } from "node:test";
import { spawn } from "node:child_process";
import { once } from "node:events";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { createInterface } from "node:readline";

const root = fileURLToPath(new URL("../", import.meta.url));
const database = await mkdtemp(join(tmpdir(), "tugel-test-"));
let processHandle;
let origin;

async function start() {
  processHandle = spawn(process.execPath, ["local.mjs"], {
    cwd: root,
    env: { ...process.env, PORT: "0", TUGEL_DATA_DIR: database },
    stdio: ["ignore", "pipe", "inherit"],
  });
  const lines = createInterface({ input: processHandle.stdout });
  const timeout = setTimeout(() => processHandle.kill(), 15000);
  try {
    for await (const line of lines) {
      if (line.startsWith("Tugel: ")) {
        origin = new URL(line.slice(7)).origin;
        return;
      }
    }
    throw new Error("The local server stopped before reporting its address");
  } finally {
    clearTimeout(timeout);
    lines.close();
  }
}

async function stop() {
  if (!processHandle || processHandle.exitCode !== null || processHandle.signalCode !== null) return;
  const stopped = once(processHandle, "exit");
  processHandle.kill();
  await stopped;
}

async function api(path, token, data) {
  const headers = {};
  if (token) headers.Authorization = "Bearer " + token;
  if (data) headers["Content-Type"] = "application/json";
  return fetch(origin + "/api/tugel/" + path, {
    method: data || path === "class" ? "POST" : "GET",
    headers,
    body: data ? JSON.stringify(data) : undefined,
  });
}

async function classroom() {
  const response = await api("class");
  assert.equal(response.status, 201);
  return (await response.json()).tokens;
}

async function state(token) {
  const response = await api("state", token);
  assert.equal(response.status, 200);
  return response.json();
}

async function action(token, type, fields, expected = 200) {
  const response = await api("action", token, { key: crypto.randomUUID(), type, ...fields });
  const body = await response.json();
  assert.equal(response.status, expected, body.error);
  return body;
}

const math = "2026-12-08-1";
const geography = "2026-12-08-2";
const timetableEdit = { id: geography, teacher: "Арман ағай", room: "405", start: "10:30", end: "11:15" };

describe("Түгел · байқау нұсқасы", { concurrency: false }, () => {
  before(start);
  after(async () => {
    await stop();
    await rm(database, { recursive: true, force: true });
  });

  it("лендинг, екі PDF, оқу парағы және интерфейс файлдары ашылады", async () => {
    const media = {
      "/": "text/html", "/tugel/app.js": "text/javascript", "/tugel/style.css": "text/css",
      "/tugel/cabinet.css": "text/css", "/tugel/campus-small.webp": "image/webp",
      "/tugel/karta.html": "text/html", "/tugel/baiqau.pdf": "application/pdf",
      "/tugel/tugel-guide.pdf": "application/pdf",
    };
    for (const [path, mime] of Object.entries(media)) {
      const response = await fetch(origin + path);
      assert.equal(response.status, 200, path);
      assert.ok(response.headers.get("content-type").startsWith(mime), path);
      if (mime === "application/pdf") assert.equal(Buffer.from(await response.arrayBuffer()).subarray(0, 5).toString(), "%PDF-");
      else await response.arrayBuffer();
    }
  });

  it("сыныптар бөлек, отбасы кабинетінде өз оқушысы көрінеді", async () => {
    const first = await classroom();
    const other = await classroom();
    assert.equal(new Set(Object.values(first)).size, 3);
    assert.equal((await state(first.teacher)).roster.length, 4);
    for (const token of [first.student, first.parent]) {
      assert.deepEqual((await state(token)).roster.map(p => p.id), ["ayaru"]);
    }
    assert.equal((await api("state")).status, 401);
    await action(first.parent, "lesson", timetableEdit, 403);
    await action(first.teacher, "lesson", timetableEdit);
    assert.equal((await state(other.student)).lessons.find(l => l.id === geography).room, "312");
  });

  it("кабинет ауысымы екі рөлге жетеді және сабақтар қабаттаспайды", async () => {
    const t = await classroom();
    await action(t.teacher, "lesson", timetableEdit);
    for (const token of [t.student, t.parent]) {
      const result = await state(token);
      assert.equal(result.lessons.find(l => l.id === geography).room, "405");
      assert.equal((await api("state?since=" + result.version, token)).status, 204);
    }
    await action(t.teacher, "lesson", { ...timetableEdit, start: "09:25", end: "10:10" }, 400);
    assert.equal((await state(t.parent)).lessons.find(l => l.id === geography).start, "10:30");
  });

  it("қатысуды түзету, қайтару және қайта жіберу тарихта сақталады", async () => {
    const t = await classroom();
    const request = { lesson: math, mark: "present", reason: "Сабаққа қатыстым." };
    const initial = await action(t.student, "request", request);
    await action(t.parent, "request", request, 400);
    await action(t.teacher, "review", { id: initial.requests[0].id, decision: "declined", reply: "Уақытын нақтылаңыз." });
    let parent = await state(t.parent);
    assert.equal(parent.marks[math].ayaru, "absent");
    assert.equal(parent.requests[0].reply, "Уақытын нақтылаңыз.");
    const corrected = await action(t.parent, "request", { ...request, reason: "09:25-те сыныпта болды." });
    await action(t.teacher, "review", { id: corrected.requests[0].id, decision: "approved", reply: "" });
    for (const token of [t.student, t.parent]) {
      const result = await state(token);
      assert.equal(result.marks[math].ayaru, "present");
      assert.deepEqual(result.requests.map(r => r.status), ["approved", "declined"]);
    }
  });

  it("сынып хаты оқушы таңдауы мен ата-ананың растауын қатар сақтайды", async () => {
    const t = await classroom();
    const result = await action(t.teacher, "publish", {
      title: "Көрме", body: "Көрмеге ұсынатын жұмысты таңдаңыз.", due: "2026-12-11T14:00",
      options: ["Постер", "Тәжірибе"], needsParent: true,
    });
    const id = result.mail[0].id;
    await Promise.all([
      action(t.student, "respond", { id, answer: "Постер" }),
      action(t.parent, "respond", { id, answer: "yes" }),
    ]);
    for (const token of Object.values(t)) {
      const letter = (await state(token)).mail.find(m => m.id === id);
      assert.deepEqual(letter.answers.ayaru, { choice: "Постер", parent: "yes" });
    }
  });

  it("жеке хатқа берілген мұғалім жауабы отбасына жетеді", async () => {
    const t = await classroom();
    const sent = await action(t.parent, "note", { title: "Көрме өтетін жер", body: "Көрме қай кабинетте?" });
    const id = sent.mail[0].id;
    await action(t.teacher, "reply", { id, body: "205-кабинетте." });
    const letter = (await state(t.parent)).mail.find(m => m.id === id);
    assert.equal(letter.reply, "205-кабинетте.");
  });

  it("тапсырма күні мен жүктемесі жаңарады, қайталау көшірме жасамайды", async () => {
    const t = await classroom();
    const task = { key: crypto.randomUUID(), title: "Мәтінге жоспар құру", subject: "Қазақ тілі",
      minutes: 20, due: "2026-12-09" };
    const first = await action(t.teacher, "task", task);
    const retry = await action(t.teacher, "task", task);
    assert.equal(retry.version, first.version);
    const id = retry.tasks.find(item => item.title === task.title).id;
    const total = (list, due) => list.filter(item => item.due === due).reduce((n, item) => n + item.minutes, 0);
    assert.equal(total(first.tasks, "2026-12-09"), 65);
    await action(t.teacher, "task", { ...task, key: crypto.randomUUID(), id, due: "2026-12-10" });
    await action(t.student, "complete", { id, done: true });
    const result = await state(t.parent);
    assert.equal(total(result.tasks, "2026-12-09"), 45);
    assert.equal(total(result.tasks, "2026-12-10"), 35);
    assert.equal(total(result.tasks.filter(item => !item.done.ayaru), "2026-12-10"), 15);
  });

  it("сервер қайта қосылғанда кабинет сілтемесі мен жазба сақталады", async () => {
    const t = await classroom();
    const saved = await action(t.teacher, "lesson", timetableEdit);
    await stop();
    await start();
    const afterRestart = await state(t.student);
    assert.equal(afterRestart.version, saved.version);
    assert.equal(afterRestart.lessons.find(l => l.id === geography).room, "405");
  });
});

