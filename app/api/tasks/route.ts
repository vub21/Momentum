import { NextResponse, type NextRequest } from "next/server";
import { rateLimit } from "@/lib/api/rate-limit";
import { taskCreateSchema } from "@/lib/api/validation";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function POST(request: NextRequest) {
  const limited = rateLimit(`tasks:${request.headers.get("x-forwarded-for") ?? "local"}`, 30);
  if (!limited.allowed) return NextResponse.json({ error: "Rate limit exceeded" }, { status: 429 });

  const payload = taskCreateSchema.safeParse(await request.json());
  if (!payload.success) return NextResponse.json({ error: payload.error.flatten() }, { status: 400 });

  const supabase = await createSupabaseServerClient();
  const {
    data: { user }
  } = await supabase.auth.getUser();

  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { data, error } = await supabase
    .from("tasks")
    .insert({
      user_id: user.id,
      group_id: payload.data.groupId,
      title: payload.data.title,
      description: payload.data.description,
      priority: payload.data.priority,
      due_date: payload.data.dueDate,
      due_time: payload.data.dueTime,
      recurrence_rule: payload.data.recurrence,
      tags: payload.data.tags
    })
    .select()
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  return NextResponse.json({ task: data }, { status: 201 });
}
