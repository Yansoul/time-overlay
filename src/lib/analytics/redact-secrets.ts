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
    // Sync display/control rooms carry unguessable room ids and #controlToken.
    .replace(/(\/sync\/(?:control|display))\/[^\s"'<>?#]+(?:[?#][^\s"'<>]*)?/g, "$1/:room")
    .replace(/(%2Fsync%2F(?:control|display))%2F[^&#\s"'<>]+/gi, "$1%2F:room")
    .replace(/(\/api\/rooms)\/[A-Za-z0-9_-]{8,}(?:\/[^\s"'<>?#]*)?(?:[?#][^\s"'<>]*)?/g, "$1/:room")
    .replace(/(Bearer\s+)[A-Za-z0-9._~+/-]{16,}=*/gi, `$1${REDACTED}`)
    .replace(/((?:license|session_id)(?:=|%3D))[^&#\s"'<>%]+/gi, `$1${REDACTED}`)
    // The same values by shape, wherever else they turn up. No leading \b: in an
    // encoded URL the value directly follows "%3D".
    .replace(/v1\.[\w-]{8,}\.[\w-]{20,}/g, REDACTED)
    .replace(/cs_(?:live|test)_\w+/g, REDACTED);
}
