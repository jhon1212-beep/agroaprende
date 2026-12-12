import { NextResponse } from "next/server";

export function json(data: unknown, status = 200) {
  return NextResponse.json(data, { status });
}
export function fail(message: string, status = 400) {
  return NextResponse.json({ error: message }, { status });
}
export function serverError(e: unknown) {
  console.error(e);
  const msg = String((e as Error)?.message || e);
  if (msg.includes("DATABASE_URL")) return fail("La base de datos no está configurada (DATABASE_URL).", 500);
  return fail("Ocurrió un error en el servidor. Inténtalo nuevamente.", 500);
}
export async function body<T = Record<string, unknown>>(req: Request): Promise<T> {
  try {
    return (await req.json()) as T;
  } catch {
    return {} as T;
  }
}
