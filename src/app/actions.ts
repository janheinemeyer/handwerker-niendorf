"use server";

import { z } from "zod";
import { createAdminClient } from "@/lib/supabase";
import { notifyTelegram } from "@/lib/notify";

type LeadRecord = {
  name: string;
  email: string;
  phone: string | null;
  plz: string;
  ort: string | null;
  zeitraum: string | null;
  service: string | null;
  source: string | null;
  estimate: string | null;
  details: unknown;
  message: string | null;
  /** Path the form was submitted on. */
  page: string | null;
  /** Previous page of our site in the same tab. */
  referrer_page: string | null;
};

const sitePath = z
  .string()
  .regex(/^\/[a-z0-9\-/]{0,200}$/)
  .optional()
  .catch(undefined);

const schema = z.object({
  name: z.string().trim().min(2, "Bitte geben Sie Ihren Namen an."),
  email: z.email("Bitte geben Sie eine gültige E-Mail an."),
  phone: z.string().trim().max(40).optional(),
  plz: z
    .string()
    .trim()
    .regex(/^\d{5}$/, "Bitte geben Sie eine gültige PLZ an (5 Ziffern)."),
  ort: z.string().trim().max(80).optional(),
  zeitraum: z.string().trim().max(80).optional(),
  service: z.string().trim().max(80).optional(),
  source: z.string().trim().max(80).optional(),
  estimate: z.string().trim().max(80).optional(),
  details: z.string().max(4000).optional(),
  message: z.string().trim().max(4000).optional(),
  // Origin on our own site (paths only). Informational: an unexpected value
  // is dropped instead of failing the submission.
  page: sitePath,
  referrer_page: sitePath,
  consent: z.literal("on", {
    error: "Bitte stimmen Sie der Datenverarbeitung zu.",
  }),
}).superRefine((data, ctx) => {
  // Calculator requests carry structured `details`; for those the message may
  // be empty. Generic/homepage requests have no details, so require a short
  // description — otherwise the lead is just contact data + a broad service.
  if (!data.details && (data.message?.length ?? 0) < 10) {
    ctx.addIssue({
      code: "custom",
      path: ["message"],
      message: "Bitte beschreiben Sie kurz Ihr Vorhaben (min. 10 Zeichen).",
    });
  }
});

export type ContactState = {
  ok: boolean;
  message: string;
  errors?: Record<string, string>;
  /**
   * The visitor's typed values, returned on a validation error. React 19
   * resets a form after every action, so the form uses these as default
   * values to keep what was entered.
   */
  values?: Partial<Record<EditableField, string>>;
};

const EDITABLE_FIELDS = [
  "name",
  "phone",
  "email",
  "service",
  "plz",
  "ort",
  "zeitraum",
  "message",
  "consent",
] as const;
type EditableField = (typeof EDITABLE_FIELDS)[number];

function typedValues(formData: FormData): ContactState["values"] {
  const values: Partial<Record<EditableField, string>> = {};
  for (const field of EDITABLE_FIELDS) {
    const v = formData.get(field);
    if (typeof v === "string") values[field] = v.slice(0, 4000);
  }
  return values;
}

/**
 * Best-effort Supabase persistence. Returns true on a stored row. Never throws;
 * bounded with a 3s abort so a stalled DB can't keep the action pending.
 */
async function insertLead(record: LeadRecord): Promise<boolean> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 3000);
  try {
    const supabase = createAdminClient();
    const { error } = await supabase
      .from("contact_submissions")
      .insert(record)
      .abortSignal(controller.signal);
    if (error) {
      console.error("[lead] Supabase insert failed:", error.message);
      return false;
    }
    return true;
  } catch (err) {
    console.warn(
      "[lead] Nicht in Supabase gespeichert:",
      err instanceof Error ? err.message : err,
    );
    return false;
  } finally {
    clearTimeout(timeout);
  }
}

export async function submitContact(
  _prev: ContactState,
  formData: FormData,
): Promise<ContactState> {
  // Honeypot: silently accept bot submissions without storing them.
  if (formData.get("company")) {
    return { ok: true, message: "Danke! Ihre Anfrage ist eingegangen." };
  }

  const parsed = schema.safeParse(Object.fromEntries(formData));

  if (!parsed.success) {
    const errors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0]);
      errors[key] ??= issue.message;
    }
    return {
      ok: false,
      message: "Bitte prüfen Sie Ihre Eingaben.",
      errors,
      values: typedValues(formData),
    };
  }

  const {
    name,
    email,
    phone,
    plz,
    ort,
    zeitraum,
    service,
    source,
    estimate,
    details,
    message,
    page,
    referrer_page,
  } = parsed.data;

  // `details` is a JSON string from the calculator; parse it defensively.
  let detailsJson: unknown = null;
  if (details) {
    try {
      detailsJson = JSON.parse(details);
    } catch {
      detailsJson = null;
    }
  }

  const record: LeadRecord = {
    name,
    email,
    phone: phone || null,
    plz,
    ort: ort || null,
    zeitraum: zeitraum || null,
    service: service || null,
    source: source || null,
    estimate: estimate || null,
    details: detailsJson,
    message: message || null,
    page: page || null,
    referrer_page: referrer_page || null,
  };

  // Supabase holds the only durable copy. Telegram gets no customer data, only
  // whether storing worked, so it runs second. Both are best-effort; neither may
  // fail the submission for the user.
  const stored = await insertLead(record);
  if (!stored) {
    // Last resort: the log is the only copy. Logging full PII is the lesser evil
    // versus silently losing the lead. Logged before the Telegram call, which
    // tells the reader to look for this line.
    console.error(
      "[lead] NICHT gespeichert — Fallback-Log:",
      JSON.stringify({ receivedAt: new Date().toISOString(), ...record }),
    );
  }

  const telegram = await notifyTelegram(stored);
  if (stored) {
    // Stored in Supabase — keep logs free of customer PII.
    console.log("[lead] gespeichert", {
      source: record.source,
      service: record.service,
      plz: record.plz,
      telegram,
    });
  }

  return {
    ok: true,
    message:
      "Danke! Ihre Anfrage ist eingegangen — wir melden uns binnen 24 Stunden.",
  };
}
