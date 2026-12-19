import { isHttpError, json } from "@sveltejs/kit";
import type { HandleServerError } from "@sveltejs/kit/hooks";

export const SERVICE_NAME = "cskmitl-web";

export class AppError extends Error {
  status: number;
  code: string;
  details?: unknown;
  expose: boolean;

  constructor(
    code: string,
    message: string,
    options?: {
      status?: number;
      details?: unknown;
      cause?: unknown;
      expose?: boolean;
    },
  ) {
    super(message, options?.cause !== undefined ? { cause: options.cause } : undefined);
    this.name = "AppError";
    this.code = code;
    this.status = options?.status ?? 500;
    this.details = options?.details;
    this.expose = options?.expose ?? this.status < 500;
  }
}

export function generateRequestId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return `req_${crypto.randomUUID().replace(/-/g, "").slice(0, 16)}`;
  }
  return `req_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
}

export interface LogErrorOptions {
  service?: string;
  context: string;
  requestId?: string;
  status?: number;
  code?: string;
  method?: string;
  path?: string;
  userId?: string | null;
  extra?: Record<string, unknown>;
}

function serializeError(err: unknown): Record<string, unknown> | undefined {
  if (err === undefined || err === null) return undefined;
  if (err instanceof Error) {
    const e = err as Error & {
      status?: number;
      code?: string;
      response?: unknown;
      cause?: unknown;
    };
    return {
      name: e.name,
      message: e.message,
      ...(typeof e.status === "number" ? { status: e.status } : {}),
      ...(typeof e.code === "string" ? { code: e.code } : {}),
      ...(e.response !== undefined ? { response: e.response } : {}),
      ...(e.stack ? { stack: e.stack } : {}),
    };
  }
  if (typeof err === "object") {
    return { value: err };
  }
  return { value: String(err) };
}

export function logError(err: unknown, options: LogErrorOptions): void {
  const status = options.status ?? 500;
  const entry = {
    timestamp: new Date().toISOString(),
    level: status >= 500 ? "error" : "warn",
    service: options.service || SERVICE_NAME,
    context: options.context,
    ...(options.requestId ? { requestId: options.requestId } : {}),
    ...(options.code ? { code: options.code } : {}),
    status,
    ...(options.method ? { method: options.method } : {}),
    ...(options.path ? { path: options.path } : {}),
    ...(options.userId ? { userId: options.userId } : {}),
    ...(options.extra ? { extra: options.extra } : {}),
    ...(err !== undefined ? { error: serializeError(err) } : {}),
  };

  if (status >= 500) {
    console.error(JSON.stringify(entry));
  } else {
    console.warn(JSON.stringify(entry));
  }
}

function extractSafePbDetails(err: unknown): {
  pbStatus?: number;
  fields?: Record<string, string>;
  pbMessage?: string;
} {
  const e = err as {
    status?: number;
    message?: string;
    response?: { message?: string; data?: Record<string, { message?: string }> };
  } | null;

  if (!e || typeof e !== "object") return {};

  const pbStatus = typeof e.status === "number" && e.status > 0 ? e.status : undefined;
  const data = e.response?.data;
  let fields: Record<string, string> | undefined;

  if (data && typeof data === "object") {
    const mapped: Record<string, string> = {};
    for (const [key, val] of Object.entries(data)) {
      const msg = typeof val?.message === "string" ? val.message.trim() : "";
      if (msg) mapped[key] = msg;
    }
    if (Object.keys(mapped).length > 0) fields = mapped;
  }

  const pbMessage =
    typeof e.response?.message === "string" && e.response.message.trim()
      ? e.response.message.trim()
      : undefined;

  return { pbStatus, fields, pbMessage };
}

export interface JsonErrorOptions {
  code: string;
  message: string;
  status?: number;
  requestId?: string;
  details?: unknown;
  err?: unknown;
  context?: string;
  log?: boolean;
  headers?: HeadersInit;
}

export function jsonErrorResponse(options: JsonErrorOptions): Response {
  const requestId = options.requestId || generateRequestId();
  const appErr = options.err instanceof AppError ? options.err : null;
  const pbInfo = options.err && !appErr ? extractSafePbDetails(options.err) : {};

  let status = appErr?.status ?? options.status ?? pbInfo.pbStatus ?? 500;
  // PocketBase uses status 0 when upstream is unreachable/network error
  if (
    options.err &&
    !appErr &&
    typeof (options.err as { status?: unknown })?.status === "number" &&
    (options.err as { status: number }).status === 0
  ) {
    status = options.status && options.status >= 500 ? options.status : 503;
  }

  const code = appErr?.code || options.code;
  let message = appErr?.expose ? appErr.message : options.message;
  let details = appErr?.details ?? options.details;

  if (!appErr && status < 500 && pbInfo.fields) {
    const fieldSummary = Object.entries(pbInfo.fields)
      .map(([k, v]) => `${k}: ${v}`)
      .join("; ");
    if (fieldSummary) {
      message = `${message} (${fieldSummary})`;
      if (details === undefined) {
        details = { fields: pbInfo.fields };
      }
    }
  } else if (!appErr && status < 500 && pbInfo.pbMessage && !message.includes(pbInfo.pbMessage)) {
    message = `${message}: ${pbInfo.pbMessage}`;
  }

  if (options.log !== false && (options.err !== undefined || status >= 500)) {
    logError(options.err ?? new Error(message), {
      service: SERVICE_NAME,
      context: options.context || code,
      requestId,
      status,
      code,
    });
  }

  const headers = new Headers(options.headers);
  headers.set("x-request-id", requestId);

  return json(
    {
      error: {
        code,
        message,
        requestId,
        ...(details !== undefined ? { details } : {}),
      },
    },
    { status, headers },
  );
}

export function createHandleError(service = SERVICE_NAME): HandleServerError {
  return ({ error, event, kind }) => {
    const requestId = event.locals.requestId || generateRequestId();
    event.locals.requestId = requestId;

    const appErr = error instanceof AppError ? error : null;
    const status =
      appErr?.status ??
      (isHttpError(error)
        ? error.status
        : kind === "framework" || kind === "validation"
          ? error.status
          : typeof (error as { status?: unknown })?.status === "number"
            ? Number((error as { status: number }).status)
            : 500);
    const message =
      kind === "framework" || kind === "validation" || kind === "app"
        ? error.message
        : error instanceof Error
          ? error.message
          : "";
    const code =
      appErr?.code ||
      (status === 404
        ? "NOT_FOUND"
        : status === 403
          ? "FORBIDDEN"
          : status === 401
            ? "UNAUTHORIZED"
            : "INTERNAL_ERROR");

    const safeMessage = appErr?.expose
      ? appErr.message
      : status >= 500
        ? "เกิดข้อผิดพลาดภายในระบบ กรุณาลองใหม่อีกครั้ง"
        : status === 404
          ? "ไม่พบหน้าที่ต้องการ"
          : message || "เกิดข้อผิดพลาด";

    logError(error, {
      service,
      context: "hooks.handleError",
      requestId,
      status,
      code,
      method: event.request.method,
      path: event.url.pathname,
      userId: event.locals.user?.id ?? null,
    });

    return {
      message: safeMessage,
      code,
      requestId,
    };
  };
}
