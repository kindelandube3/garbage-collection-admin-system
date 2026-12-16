import { NextRequest, NextResponse } from "next/server";
import { handleInboundStopReply } from "@/services/messageService";

/**
 * Meta WhatsApp Webhook verification challenge (GET)
 */
export async function GET(request: NextRequest) {
  const sp = request.nextUrl.searchParams;
  const mode = sp.get("hub.mode");
  const token = sp.get("hub.verify_token");
  const challenge = sp.get("hub.challenge");
  const expectedToken = process.env.WHATSAPP_VERIFY_TOKEN;

  if (mode === "subscribe" && expectedToken && token === expectedToken) {
    return new NextResponse(challenge || "", { status: 200 });
  }

  return NextResponse.json({ error: "Verification failed" }, { status: 403 });
}

/**
 * Inbound WhatsApp webhook handler (Task W10: STOP opt-out enforcement)
 */
export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as {
      from?: string;
      text?: string;
      entry?: Array<{
        changes?: Array<{
          value?: {
            messages?: Array<{ from?: string; text?: { body?: string } }>;
          };
        }>;
      }>;
    };

    const incoming: Array<{ from: string; text: string }> = [];

    if (body.from && body.text) {
      incoming.push({ from: body.from, text: body.text });
    }

    for (const entry of body.entry || []) {
      for (const change of entry.changes || []) {
        for (const msg of change.value?.messages || []) {
          if (msg.from && msg.text?.body) {
            const formatted = msg.from.startsWith("+")
              ? msg.from
              : `+${msg.from}`;
            incoming.push({ from: formatted, text: msg.text.body });
          }
        }
      }
    }

    let optedOutCount = 0;
    for (const item of incoming) {
      const res = await handleInboundStopReply(item.from, item.text);
      if (res.optedOut) optedOutCount += res.updatedCustomers;
    }

    return NextResponse.json({ ok: true, optedOutCount }, { status: 200 });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Webhook processing failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
