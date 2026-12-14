export interface ExtractedErrorInfo {
  code?: string;
  message: string;
  requestId?: string;
  details?: unknown;
}

export function extractErrorInfo(
  payload: unknown,
  fallback = "เกิดข้อผิดพลาด กรุณาลองใหม่อีกครั้ง",
): ExtractedErrorInfo {
  if (!payload) {
    return { message: fallback };
  }

  if (typeof payload === "string") {
    const trimmed = payload.trim();
    return { message: trimmed || fallback };
  }

  if (payload instanceof Error) {
    const msg = payload.message?.trim();
    return { message: msg || fallback };
  }

  if (typeof payload === "object") {
    const obj = payload as Record<string, unknown>;
    const err = obj.error;

    if (err && typeof err === "object") {
      const errObj = err as Record<string, unknown>;
      const msg =
        typeof errObj.message === "string" && errObj.message.trim()
          ? errObj.message.trim()
          : fallback;
      const code =
        typeof errObj.code === "string" && errObj.code.trim()
          ? errObj.code.trim()
          : undefined;
      const requestId =
        typeof errObj.requestId === "string" && errObj.requestId.trim()
          ? errObj.requestId.trim()
          : undefined;

      return {
        code,
        message: msg,
        requestId,
        ...(errObj.details !== undefined ? { details: errObj.details } : {}),
      };
    }

    if (typeof err === "string" && err.trim()) {
      return {
        code: typeof obj.code === "string" && obj.code.trim() ? obj.code.trim() : undefined,
        message: err.trim(),
        requestId:
          typeof obj.requestId === "string" && obj.requestId.trim()
            ? obj.requestId.trim()
            : undefined,
      };
    }

    if (typeof obj.message === "string" && obj.message.trim()) {
      return {
        code: typeof obj.code === "string" && obj.code.trim() ? obj.code.trim() : undefined,
        message: obj.message.trim(),
        requestId:
          typeof obj.requestId === "string" && obj.requestId.trim()
            ? obj.requestId.trim()
            : undefined,
      };
    }
  }

  return { message: fallback };
}

export function extractErrorMessage(
  payload: unknown,
  fallback = "เกิดข้อผิดพลาด กรุณาลองใหม่อีกครั้ง",
): string {
  return extractErrorInfo(payload, fallback).message;
}
