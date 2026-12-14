// Privileged host functions for Exile Companion.
// The action sandbox has no node:zlib, so decoding a poe.ninja character
// code (base64url + zlib/DEFLATE) runs here on the host. The decoded payload
// is a Path of Building 2 XML export; the client reads the XML for review.

import { inflateRawSync, inflateSync } from "node:zlib";
import {
  definePrivilegedContracts,
  definePrivilegedHandlers,
  z,
} from "@hatch/space-sdk";

export const privileged = definePrivilegedContracts({
  decodePoeCode: {
    request: z.object({ code: z.string().min(1).max(200000) }),
    response: z.object({ payload: z.string().max(2000000) }),
    timeoutMs: 30000,
  },
});

function base64UrlToBuffer(code: string): Buffer {
  const cleaned = code.replace(/\s+/g, "").replace(/-/g, "+").replace(/_/g, "/");
  const padded = cleaned + "=".repeat((4 - (cleaned.length % 4)) % 4);
  return Buffer.from(padded, "base64");
}

function inflatePoePayload(buf: Buffer): string {
  // poe.ninja / Path of Building codes are zlib streams, but some exports
  // carry a raw DEFLATE body or a zlib header whose Adler-32 does not
  // validate, so fall back through the raw variants before giving up.
  const options = { maxOutputLength: 2_000_000 };
  const attempts: Array<() => Buffer> = [
    () => inflateSync(buf, options),
    () => inflateRawSync(buf, options),
    () => inflateRawSync(buf.subarray(2), options),
  ];
  let lastError: unknown = null;
  for (const attempt of attempts) {
    try {
      return attempt().toString("utf8");
    } catch (err) {
      lastError = err;
    }
  }
  throw lastError instanceof Error
    ? lastError
    : new Error("Falha ao descomprimir o código.");
}

function decodePoeCode(code: string): string {
  const buf = base64UrlToBuffer(code);
  if (buf.length === 0) {
    throw new Error("Código vazio ou fora do formato base64.");
  }
  try {
    return inflatePoePayload(buf);
  } catch (firstError) {
    // Some delivery paths hand the code over wrapped in another base64
    // layer (the decoded bytes are the code text itself). Unwrap one
    // layer and try again before giving up.
    const innerText = buf.toString("utf8").trim();
    if (/^[A-Za-z0-9_-]+$/.test(innerText) && innerText !== code.trim()) {
      const innerBuf = base64UrlToBuffer(innerText);
      if (innerBuf.length > 0) {
        return inflatePoePayload(innerBuf);
      }
    }
    throw firstError;
  }
}

export const privilegedHandlers = definePrivilegedHandlers(privileged, {
  decodePoeCode(args) {
    return { payload: decodePoeCode(args.code) };
  },
});
