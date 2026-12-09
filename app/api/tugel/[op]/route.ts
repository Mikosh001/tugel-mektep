import { env } from "cloudflare:workers";
import { classroomApi } from "../../../../lib/class-api.mjs";

export const dynamic = "force-dynamic";
export function GET(request: Request) { return classroomApi(request, env.DB); }
export function POST(request: Request) { return classroomApi(request, env.DB); }