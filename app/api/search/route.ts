import { NextResponse, type NextRequest } from "next/server";
import { rateLimit } from "@/lib/api/rate-limit";
import { searchSchema } from "@/lib/api/validation";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function GET(request: NextRequest) {
  const limited = rateLimit(`search:${request.headers.get("x-forwarded-for") ?? "local"}`, 120);
  if (!limited.allowed) return NextResponse.json({ error: "Rate limit exceeded" }, { status: 429 });

  const parsed = searchSchema.safeParse({ query: request.nextUrl.searchParams.get("q") ?? "" });
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });

  const supabase = await createSupabaseServerClient();
  const {
    data: { user }
  } = await supabase.auth.getUser();

  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const query = parsed.data.query;
  const [{ data: tasks }, { data: habits }, { data: groups }] = await Promise.all([
    supabase.from("tasks").select("id,title,description,tags,due_date").textSearch("search_vector", query).limit(12),
    supabase.from("habits").select("id,name,frequency").ilike("name", `%${query}%`).limit(12),
    supabase.from("groups").select("id,name,icon,color").ilike("name", `%${query}%`).limit(12)
  ]);

  return NextResponse.json({ tasks: tasks ?? [], habits: habits ?? [], groups: groups ?? [] });
}
