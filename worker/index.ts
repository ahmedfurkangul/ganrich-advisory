/** Cloudflare Worker entry point for the vinext-starter template. */
import { handleImageOptimization, DEFAULT_DEVICE_SIZES, DEFAULT_IMAGE_SIZES } from "vinext/server/image-optimization";
import handler from "vinext/server/app-router-entry";
import { logLeadEvent, logTraffic } from "./traffic";
import { servePage, withGuideImageCache } from "./edge-cache";
import { goneResponse, isGonePath } from "./gone";
import { rootRedirect } from "./root-lang";

interface Env {
  ASSETS: Fetcher;
  DB: D1Database;
  DOCUMENTS: R2Bucket;
  EDITOR_AUTH?: string;
  ANALYTICS_LOGGING?: string;
  CF_VERSION_METADATA?: { id: string };
  IMAGES: {
    input(stream: ReadableStream): {
      transform(options: Record<string, unknown>): {
        output(options: { format: string; quality: number }): Promise<{ response(): Response }>;
      };
    };
  };
}

interface ExecutionContext {
  waitUntil(promise: Promise<unknown>): void;
  passThroughOnException(): void;
}

// Image security config. SVG sources with .svg extension auto-skip the
// optimization endpoint on the client side (served directly, no proxy).
// To route SVGs through the optimizer (with security headers), set
// dangerouslyAllowSVG: true in next.config.js and uncomment below:
// const imageConfig: ImageConfig = { dangerouslyAllowSVG: true };

// Identity headers that only ChatGPT Sites hosting may set. Anywhere else a
// client could send them, so they are dropped before the app sees the request.
const SITES_IDENTITY_HEADERS = [
  "oai-authenticated-user-email",
  "oai-authenticated-user-full-name",
  "oai-authenticated-user-full-name-encoding",
];

function withoutUntrustedIdentity(request: Request, env: Env): Request {
  if (env?.EDITOR_AUTH === "sites") return request;
  if (!SITES_IDENTITY_HEADERS.some(name => request.headers.has(name))) return request;
  const headers = new Headers(request.headers);
  for (const name of SITES_IDENTITY_HEADERS) headers.delete(name);
  return new Request(request, { headers });
}

const worker = {
  async fetch(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
    const url = new URL(request.url);

    if (url.pathname === "/_vinext/image") {
      const allowedWidths = [...DEFAULT_DEVICE_SIZES, ...DEFAULT_IMAGE_SIZES];
      return handleImageOptimization(request, {
        fetchAsset: (path) => env.ASSETS.fetch(new Request(new URL(path, request.url))),
        transformImage: async (body, { width, format, quality }) => {
          const result = await env.IMAGES.input(body).transform(width > 0 ? { width } : {}).output({ format, quality });
          return result.response();
        },
      }, allowedWidths);
    }

    if (url.pathname === "/api/lead-event" && request.method === "POST") {
      const body = await request.text().catch(() => "");
      ctx.waitUntil(logLeadEvent(request, env, body).catch(error => console.error("lead-event", error)));
      return new Response(null, { status: 204, headers: { "cache-control": "no-store" } });
    }

    const startedAt = Date.now();
    if (url.pathname === "/" && (request.method === "GET" || request.method === "HEAD")) {
      const response = rootRedirect(request);
      ctx.waitUntil(logTraffic(request, response, env, startedAt).catch(() => undefined));
      return response;
    }
    if (isGonePath(url.pathname)) {
      const response = goneResponse(url.pathname);
      ctx.waitUntil(logTraffic(request, response, env, startedAt).catch(() => undefined));
      return response;
    }
    const edgeCache = (globalThis as unknown as { caches?: { default?: Parameters<typeof servePage>[2] } }).caches?.default;
    const response = withGuideImageCache(url.pathname, await servePage(request, env.CF_VERSION_METADATA?.id, edgeCache,
      () => handler.fetch(withoutUntrustedIdentity(request, env), env, ctx), promise => ctx.waitUntil(promise)));
    ctx.waitUntil(logTraffic(request, response, env, startedAt).catch(() => undefined));
    return response;
  },
};

export default worker;
