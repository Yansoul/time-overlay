/**
 * Minimal Feishu OpenAPI client for appending waitlist rows to a Bitable table.
 *
 * Uses `tenant_access_token` (internal app credentials) with an in-memory cache
 * across warm serverless invocations and a single automatic retry if a cached
 * token is rejected by Feishu.
 */

export const FEISHU_WAITLIST_DEFAULTS = {
  apiBase: "https://open.feishu.cn",
  appToken: "MJs2b3PQWa4zoOswSBbcByxdnlh",
  tableId: "tblv9460rXKpAUlj",
} as const;

export type FeishuBitableConfig = {
  appId: string;
  appSecret: string;
  appToken: string;
  tableId: string;
  apiBase: string;
};

type CachedToken = {
  token: string;
  expiresAtMs: number;
};

const tokenCache = new Map<string, CachedToken>();

const TOKEN_REFRESH_MARGIN_SECONDS = 300;
const REQUEST_TIMEOUT_MS = 5_000;
const INVALID_TOKEN_CODES = new Set([99991663, 99991668, 99991661]);

export function resetFeishuTokenCache(): void {
  tokenCache.clear();
}

export function readFeishuWaitlistConfig(
  env: Record<string, string | undefined> = process.env,
): FeishuBitableConfig | null {
  const appId = env.FEISHU_APP_ID?.trim() ?? "";
  const appSecret = env.FEISHU_APP_SECRET?.trim() ?? "";
  if (!appId || !appSecret) return null;

  const appToken =
    env.FEISHU_WAITLIST_APP_TOKEN?.trim() || FEISHU_WAITLIST_DEFAULTS.appToken;
  const tableId =
    env.FEISHU_WAITLIST_TABLE_ID?.trim() || FEISHU_WAITLIST_DEFAULTS.tableId;
  const apiBase = (
    env.FEISHU_API_BASE?.trim() || FEISHU_WAITLIST_DEFAULTS.apiBase
  ).replace(/\/$/, "");

  return { appId, appSecret, appToken, tableId, apiBase };
}

async function fetchTenantAccessToken(
  config: FeishuBitableConfig,
  forceRefresh = false,
): Promise<string> {
  const cacheKey = `${config.apiBase}:${config.appId}`;
  const now = Date.now();
  if (!forceRefresh) {
    const cached = tokenCache.get(cacheKey);
    if (cached && cached.expiresAtMs > now) {
      return cached.token;
    }
  }

  const response = await fetch(
    `${config.apiBase}/open-apis/auth/v3/tenant_access_token/internal`,
    {
      method: "POST",
      headers: { "content-type": "application/json; charset=utf-8" },
      body: JSON.stringify({
        app_id: config.appId,
        app_secret: config.appSecret,
      }),
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    },
  );
  if (!response.ok) {
    throw new Error(`Feishu token HTTP ${response.status}`);
  }
  const payload = (await response.json()) as {
    code?: number;
    msg?: string;
    tenant_access_token?: string;
    expire?: number;
  };
  if (payload.code !== 0 || !payload.tenant_access_token) {
    throw new Error(
      `Feishu token failed: code=${payload.code ?? "unknown"} msg=${payload.msg ?? ""}`,
    );
  }

  const ttlSeconds = Math.max(
    60,
    (payload.expire ?? 7200) - TOKEN_REFRESH_MARGIN_SECONDS,
  );
  tokenCache.set(cacheKey, {
    token: payload.tenant_access_token,
    expiresAtMs: now + ttlSeconds * 1_000,
  });
  return payload.tenant_access_token;
}

async function postRecord(
  config: FeishuBitableConfig,
  token: string,
  fields: Record<string, string | number>,
): Promise<{ status: number; code?: number; msg?: string; ok: boolean }> {
  const response = await fetch(
    `${config.apiBase}/open-apis/bitable/v1/apps/${encodeURIComponent(config.appToken)}/tables/${encodeURIComponent(config.tableId)}/records`,
    {
      method: "POST",
      headers: {
        authorization: `Bearer ${token}`,
        "content-type": "application/json; charset=utf-8",
      },
      body: JSON.stringify({ fields }),
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    },
  );
  if (!response.ok) {
    return { status: response.status, ok: false };
  }
  const payload = (await response.json().catch(() => ({}))) as {
    code?: number;
    msg?: string;
  };
  return {
    status: response.status,
    code: payload.code,
    msg: payload.msg,
    ok: payload.code === 0,
  };
}

export async function appendFeishuBitableRecord(
  fields: Record<string, string | number>,
  config: FeishuBitableConfig,
): Promise<void> {
  const token = await fetchTenantAccessToken(config, false);
  const first = await postRecord(config, token, fields);
  if (first.ok) return;

  const isAuthExpired =
    first.status === 401 ||
    (typeof first.code === "number" && INVALID_TOKEN_CODES.has(first.code));
  if (isAuthExpired) {
    const freshToken = await fetchTenantAccessToken(config, true);
    const retry = await postRecord(config, freshToken, fields);
    if (retry.ok) return;
    throw new Error(
      `Feishu record insert failed after retry: status=${retry.status} code=${retry.code ?? "unknown"} msg=${retry.msg ?? ""}`,
    );
  }

  throw new Error(
    `Feishu record insert failed: status=${first.status} code=${first.code ?? "unknown"} msg=${first.msg ?? ""}`,
  );
}
