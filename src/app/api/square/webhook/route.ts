import { NextRequest, NextResponse } from "next/server";
import { revalidateTag } from "next/cache";
import { verifySquareWebhookSignature } from "@/lib/square/webhook";

export async function POST(request: NextRequest) {
  const rawBody = await request.text();
  const signatureKey = process.env.SQUARE_WEBHOOK_SIGNATURE_KEY?.trim();

  if (signatureKey) {
    const signatureHeader = request.headers.get("x-square-hmacsha256-signature");
    const notificationUrl =
      process.env.SQUARE_WEBHOOK_NOTIFICATION_URL?.trim() || request.url;

    const valid = verifySquareWebhookSignature({
      signatureKey,
      notificationUrl,
      rawBody,
      signatureHeader,
    });

    if (!valid) {
      return NextResponse.json(
        { error: "Invalid Square webhook signature." },
        { status: 401 }
      );
    }
  }

  let event: { type?: string; event_id?: string } = {};
  try {
    event = JSON.parse(rawBody) as { type?: string; event_id?: string };
  } catch {
    return NextResponse.json(
      { error: "Invalid webhook JSON body." },
      { status: 400 }
    );
  }

  const eventType = event.type || "unknown";
  const revalidated: string[] = [];

  if (
    eventType === "catalog.version.updated" ||
    eventType === "inventory.count.updated"
  ) {
    revalidateTag("catalog");
    revalidated.push("catalog");
  }

  return NextResponse.json(
    {
      received: true,
      eventType,
      eventId: event.event_id || null,
      revalidated,
    },
    { status: 200 }
  );
}
