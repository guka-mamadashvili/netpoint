import { createHmac } from "node:crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";

const inquirySchema = z.object({
  fullName: z.string().trim().min(2).max(120),
  companyName: z.string().trim().max(160).optional().default(""),
  email: z.email().max(254),
  phone: z.string().trim().max(40).optional().default(""),
  serviceInterest: z.string().trim().max(120).optional().default(""),
  description: z.string().trim().min(20).max(5000),
  privacyConsent: z.boolean(),
  locale: z.enum(["en", "ka"]).optional().default("en"),
  website: z.string().max(200).optional().default(""),
});

export async function POST(request: Request) {
  let payload: unknown;
  try { payload = await request.json(); }
  catch { return NextResponse.json({ error: "Invalid request body." }, { status: 400 }); }

  if (payload && typeof payload === "object" && "privacyConsent" in payload) {
    const item = payload as Record<string, unknown>;
    item.privacyConsent = item.privacyConsent === true || item.privacyConsent === "true";
    item.locale = item.locale === "ka" ? "ka" : "en";
  }
  const parsed = inquirySchema.safeParse(payload);
  if (!parsed.success) return NextResponse.json({ error: "Please check the required fields and try again." }, { status: 400 });
  if (!parsed.data.privacyConsent) return NextResponse.json({ error: "Consent is required to send an inquiry." }, { status: 400 });
  if (parsed.data.website) return NextResponse.json({ ok: true });

  const authSecret = process.env.BETTER_AUTH_SECRET;
  if (!authSecret) return NextResponse.json({ error: "The inquiry form is temporarily unavailable." }, { status: 503 });
  const forwarded = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  const ip = request.headers.get("x-real-ip") || forwarded || "unknown";
  const ipHash = createHmac("sha256", authSecret).update(ip).digest("hex");
  const since = new Date(Date.now() - 15 * 60 * 1000);

  try {
    const submission = await db.$transaction(async (tx) => {
      await tx.$queryRaw`SELECT pg_advisory_xact_lock(hashtext(${ipHash})::bigint)`;
      const recent = await tx.contactSubmission.count({ where: { ipHash, createdAt: { gte: since } } });
      if (recent >= 4) return null;
      return tx.contactSubmission.create({
        data: {
          fullName: parsed.data.fullName,
          companyName: parsed.data.companyName || null,
          email: parsed.data.email.toLowerCase(),
          phone: parsed.data.phone || null,
          serviceInterest: parsed.data.serviceInterest || null,
          description: parsed.data.description,
          privacyConsent: true,
          locale: parsed.data.locale,
          ipHash,
        },
        select: { id: true, fullName: true, email: true, companyName: true, serviceInterest: true, description: true },
      });
    });
    if (!submission) return NextResponse.json({ error: "Please wait before sending another inquiry." }, { status: 429 });

    const notifyEmail = process.env.CONTACT_NOTIFY_EMAIL;
    const resendKey = process.env.RESEND_API_KEY;
    const from = process.env.CONTACT_FROM_EMAIL;
    if (notifyEmail && resendKey && from) {
      try {
        const response = await fetch("https://api.resend.com/emails", {
          method: "POST",
          headers: { authorization: `Bearer ${resendKey}`, "content-type": "application/json" },
          body: JSON.stringify({
            from,
            to: [notifyEmail],
            subject: `New NETPOINT inquiry from ${submission.fullName}`,
            text: [`Name: ${submission.fullName}`, `Company: ${submission.companyName || "—"}`, `Email: ${submission.email}`, `Service: ${submission.serviceInterest || "—"}`, "", submission.description].join("\n"),
          }),
        });
        if (!response.ok) console.error("Contact notification could not be delivered.", response.status);
      } catch (error) {
        console.error("Contact notification could not be delivered.", error instanceof Error ? error.message : "Unknown error");
      }
    }
    return NextResponse.json({ ok: true }, { status: 201 });
  } catch (error) {
    console.error("Contact submission could not be stored.", error instanceof Error ? error.message : "Unknown error");
    return NextResponse.json({ error: "The inquiry could not be sent right now. Please try again later." }, { status: 503 });
  }
}
