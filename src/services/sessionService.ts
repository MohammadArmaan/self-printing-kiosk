import { supabase } from "@/lib/supabaseClient";

export async function createSession(sessionCode: string) {
    const { data, error } = await supabase
        .from("print_sessions")
        .insert({
            session_code: sessionCode,
            status: "ACTIVE",
            payment_status: "PENDING",
            expires_at: new Date(Date.now() + 15 * 60 * 1000).toISOString(),
        })
        .select()
        .single();

    if (error) throw error;
    return data;
}

export async function getSessionByCode(sessionCode: string) {
    const { data, error } = await supabase
        .from("print_sessions")
        .select("*")
        .eq("session_code", sessionCode)
        .single();

    if (error) return null;
    return data;
}

export async function updateSessionStatus(
    sessionCode: string,
    status: string,
    paymentStatus?: string
) {
    const update: any = { status };
    if (paymentStatus) update.payment_status = paymentStatus;

    await supabase
        .from("print_sessions")
        .update(update)
        .eq("session_code", sessionCode);
}
