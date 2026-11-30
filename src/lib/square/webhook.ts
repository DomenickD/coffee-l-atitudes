import crypto from "crypto";

/**
 * Verifies Square's HMAC-SHA256 webhook signature header (`x-square-hmacsha256-signature`).
 * Per Square docs: HMAC-SHA256(signatureKey, notificationUrl + rawBody) encoded as base64.
 */
export function verifySquareWebhookSignature(params: {
  signatureKey: string;
  notificationUrl: string;
  rawBody: string;
  signatureHeader: string | null;
}): boolean {
  const { signatureKey, notificationUrl, rawBody, signatureHeader } = params;
  if (!signatureKey || !signatureHeader) return false;

  const payload = `${notificationUrl}${rawBody}`;
  const expected = crypto
    .createHmac("sha256", signatureKey)
    .update(payload, "utf8")
    .digest("base64");

  const expectedBuf = Buffer.from(expected, "utf8");
  const actualBuf = Buffer.from(signatureHeader.trim(), "utf8");
  if (expectedBuf.length !== actualBuf.length) return false;

  return crypto.timingSafeEqual(expectedBuf, actualBuf);
}
