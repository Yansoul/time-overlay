import type { LiveFeedbackSubmission } from "./live-feedback";

/**
 * Everything that knows the spongy-nps API lives here. Contract:
 * `docs/spec/time-overlay.md` in the spongy-nps repository. Server only.
 */
const DEFAULT_ORIGIN = "https://nps.yansoul.com";
// Covers both calls. Nobody waits on this: the dialog moves on regardless.
const TIMEOUT_MS = 5_000;

export type SpongyNpsConfig = { origin: string; productKey: string };

export function spongyNpsConfig(
  env: Record<string, string | undefined> = process.env,
): SpongyNpsConfig | null {
  const productKey = env.NPS_PRODUCT_KEY?.trim();
  if (!productKey) {
    return null;
  }
  return { origin: env.NPS_API_ORIGIN?.trim() || DEFAULT_ORIGIN, productKey };
}

/** `reason` is a fixed word or an upstream code, so it is safe to log. */
export type SpongyNpsResult = { ok: true } | { ok: false; reason: string };

function surveyFor(submission: LiveFeedbackSubmission) {
  if (submission.kind === "use_case") {
    return {
      scene: "live_link_use_case",
      answers: [{ question_id: "use_case", answer_text: submission.useCase }],
    };
  }
  return {
    scene: "live_link_feedback",
    answers: [
      { question_id: "pain_point", answer_text: submission.painPoint },
      { question_id: "contact", answer_text: submission.contact },
    ].filter((answer) => answer.answer_text),
  };
}

function safeCode(value: unknown, fallback: string): string {
  return typeof value === "string" && /^[A-Za-z_]{1,40}$/.test(value) ? value : fallback;
}

/**
 * Asks for the survey and answers it in one go. The dialog has its own copy, so
 * the survey text is not used. Repeating a saved submission counts as success.
 */
export async function submitToSpongyNps(
  config: SpongyNpsConfig,
  submission: LiveFeedbackSubmission,
  identity: { userId: string; country: string | null },
): Promise<SpongyNpsResult> {
  const { scene, answers } = surveyFor(submission);
  const { context } = submission;
  const signal = AbortSignal.timeout(TIMEOUT_MS);
  const headers = { "X-Product-Key": config.productKey };

  try {
    const query = new URL("/v1/surveys/active", config.origin);
    query.search = new URLSearchParams({
      user_id: identity.userId,
      scene,
      locale: context.uiLocale ?? "en",
      platform: "web",
      app_version: "web",
    }).toString();
    // `redirect: "error"` keeps the product key from following a redirect.
    const active = await fetch(query, { headers, signal, redirect: "error", cache: "no-store" });
    const survey = await active.json().catch(() => null);
    if (!active.ok) {
      return { ok: false, reason: safeCode(survey?.error?.code, `http_${active.status}`) };
    }
    if (survey?.show !== true || typeof survey.delivery_token !== "string") {
      return survey?.reason === "submitted"
        ? { ok: true }
        : { ok: false, reason: safeCode(survey?.reason, "bad_response") };
    }

    const saved = await fetch(new URL("/v1/responses", config.origin), {
      method: "POST",
      headers: { ...headers, "content-type": "application/json" },
      body: JSON.stringify({
        delivery_token: survey.delivery_token,
        user_id: identity.userId,
        answers,
        context: {
          timer_mode: context.timerMode,
          duration_seconds: context.durationSeconds,
          end_behavior: context.endBehavior,
          template_id: context.templateId,
          ui_locale: context.uiLocale,
          link_id: context.linkId,
          country: identity.country,
        },
      }),
      signal,
      redirect: "error",
      cache: "no-store",
    });
    if (saved.ok) {
      return { ok: true };
    }
    const failure = await saved.json().catch(() => null);
    const code = safeCode(failure?.error?.code, `http_${saved.status}`);
    return code === "ALREADY_SUBMITTED" ? { ok: true } : { ok: false, reason: code };
  } catch {
    // Never pass the error on: its text could quote the request.
    return { ok: false, reason: signal.aborted ? "timeout" : "network" };
  }
}
