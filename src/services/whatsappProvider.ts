import type { MessageTemplate } from "@/repositories/messageRepository";

export interface WhatsappSendInput {
  to: string;
  templateName: MessageTemplate;
  parameters: string[];
}

export interface WhatsappSendResult {
  ok: boolean;
  mode: "mock" | "meta";
  providerMessageId?: string;
  errorMessage?: string;
}

/**
 * Safe WhatsApp provider abstraction.
 * - Defaults to `mock` mode in development/staging: never reaches real customers.
 * - When `WHATSAPP_MODE=meta`, only permits sending to `WHATSAPP_TEST_RECIPIENT_NUMBER`
 *   configured in environment variables (Meta test sandbox safety rule).
 */
export async function sendWhatsappTemplate(
  input: WhatsappSendInput
): Promise<WhatsappSendResult> {
  const mode = process.env.WHATSAPP_MODE === "meta" ? "meta" : "mock";

  if (mode === "mock") {
    return {
      ok: true,
      mode: "mock",
      providerMessageId: `mock_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
    };
  }

  const accessToken = process.env.WHATSAPP_ACCESS_TOKEN;
  const phoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID;
  const allowedTestNumber = process.env.WHATSAPP_TEST_RECIPIENT_NUMBER;

  if (!accessToken || !phoneNumberId) {
    return {
      ok: false,
      mode: "meta",
      errorMessage:
        "WHATSAPP_ACCESS_TOKEN or WHATSAPP_PHONE_NUMBER_ID is missing in environment variables.",
    };
  }

  if (!allowedTestNumber || input.to !== allowedTestNumber) {
    return {
      ok: false,
      mode: "meta",
      errorMessage:
        "Safety block: Meta sandbox sends are restricted to WHATSAPP_TEST_RECIPIENT_NUMBER only.",
    };
  }

  try {
    const body: Record<string, unknown> = {
      messaging_product: "whatsapp",
      to: input.to.replace(/^\+/, ""),
      type: "template",
      template: {
        name: input.templateName,
        language: { code: "en_US" },
        ...(input.parameters.length > 0 && input.templateName !== "hello_world"
          ? {
              components: [
                {
                  type: "body",
                  parameters: input.parameters.map((text) => ({
                    type: "text",
                    text,
                  })),
                },
              ],
            }
          : {}),
      },
    };

    const response = await fetch(
      `https://graph.facebook.com/v21.0/${phoneNumberId}/messages`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(body),
      }
    );

    const payload = (await response.json()) as {
      messages?: Array<{ id?: string }>;
      error?: { message?: string };
    };

    if (!response.ok) {
      return {
        ok: false,
        mode: "meta",
        errorMessage: payload.error?.message || `Meta API HTTP ${response.status}`,
      };
    }

    return {
      ok: true,
      mode: "meta",
      providerMessageId: payload.messages?.[0]?.id || `meta_${Date.now()}`,
    };
  } catch (error) {
    return {
      ok: false,
      mode: "meta",
      errorMessage:
        error instanceof Error ? error.message : "Network error calling Meta API",
    };
  }
}
