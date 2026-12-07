/**
 * Two values unlock Pro for whoever holds them: the license in a live link and
 * the Stripe checkout session id on the payment return URL. Redact them before
 * free-form text or URLs are stored in feedback payloads or logs.
 */
const REDACTED = "redacted";

export function redactSecrets(text: string): string {
  return text
    // A live link is nothing but settings plus the license: keep the path only.
    .replace(/(\/live)[?#][^\s"'<>]*/g, "$1")
    .replace(/((?:license|session_id)(?:=|%3D))[^&#\s"'<>%]+/gi, `$1${REDACTED}`)
    // The same values by shape, wherever else they turn up. No leading \b: in an
    // encoded URL the value directly follows "%3D".
    .replace(/v1\.[\w-]{8,}\.[\w-]{20,}/g, REDACTED)
    .replace(/cs_(?:live|test)_\w+/g, REDACTED);
}
