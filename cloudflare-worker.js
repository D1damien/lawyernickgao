/**
 * WeekGrid 坚果云 WebDAV CORS 透传代理（Cloudflare Workers 免费层）
 *
 * 部署步骤：
 * 1. 登录 Cloudflare Dashboard -> Workers & Pages -> Create Worker
 * 2. 粘贴本文件代码并部署
 * 3. 在 Worker Settings -> Variables 中添加环境变量：
 *    ALLOWED_ORIGIN = https://<你的GitHub用户名>.github.io
 *    （2026-11-30 安全加固 H4：未配置 ALLOWED_ORIGIN 时直接 fail-closed 报错，
 *     不再默认全开放；仅允许 /WeekGrid-Lawyer/ 前缀路径；已移除 PROPFIND。）
 */
const ALLOWED_PREFIX = '/WeekGrid-Lawyer/';

export default {
  async fetch(request, env) {
    const origin = request.headers.get('Origin') || '';
    const allowedOrigin = (env && env.ALLOWED_ORIGIN) ? env.ALLOWED_ORIGIN.replace(/\/+$/, '') : '';

    const corsHeaders = {
      'Access-Control-Allow-Origin': allowedOrigin || 'null',
      'Access-Control-Allow-Methods': 'GET, PUT, MKCOL, OPTIONS',
      'Access-Control-Allow-Headers': 'Authorization, Content-Type',
      'Access-Control-Max-Age': '86400',
      'Cache-Control': 'no-store',
      'Vary': 'Origin'
    };

    // fail-closed：未配置白名单时拒绝服务，避免 Worker 沦为公开代理
    if (!allowedOrigin) {
      return new Response('ALLOWED_ORIGIN not configured', { status: 500, headers: corsHeaders });
    }
    // 强制要求 Origin 且与白名单完全一致（浏览器端 CORS 防护，非认证手段）
    if (!origin || origin !== allowedOrigin) {
      return new Response('Forbidden Origin', { status: 403, headers: corsHeaders });
    }

    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: corsHeaders });
    }

    const allowedMethods = new Set(['GET', 'PUT', 'MKCOL']);
    if (!allowedMethods.has(request.method)) {
      return new Response('Method Not Allowed', { status: 405, headers: corsHeaders });
    }

    if (!request.headers.get('Authorization')) {
      return new Response('Unauthorized', { status: 401, headers: corsHeaders });
    }

    const MAX_BODY_BYTES = 1024 * 1024;
    const contentLengthHeader = request.headers.get('Content-Length');
    if (contentLengthHeader) {
      const contentLength = Number(contentLengthHeader);
      if (Number.isFinite(contentLength) && contentLength > MAX_BODY_BYTES) {
        return new Response('Payload Too Large', { status: 413, headers: corsHeaders });
      }
    }

    const url = new URL(request.url);
    let decodedPath;
    try {
      decodedPath = decodeURIComponent(url.pathname);
    } catch (e) {
      return new Response('Bad Path', { status: 400, headers: corsHeaders });
    }
    const segments = decodedPath.split('/');
    const hasTraversal = segments.some(s => s === '..' || s === '.') || decodedPath.includes('\\');
    if (hasTraversal || !decodedPath.startsWith(ALLOWED_PREFIX)) {
      return new Response('Forbidden Path', { status: 403, headers: corsHeaders });
    }
    const targetPath = decodedPath.replace(/^\/+/, '');
    const targetUrl = `https://dav.jianguoyun.com/dav/${targetPath.split('/').map(encodeURIComponent).join('/')}`;

    const forwardHeaders = new Headers();
    forwardHeaders.set('Authorization', request.headers.get('Authorization'));
    const contentType = request.headers.get('Content-Type');
    if (contentType) forwardHeaders.set('Content-Type', contentType);

    let upstreamRes;
    try {
      upstreamRes = await fetch(targetUrl, {
        method: request.method,
        headers: forwardHeaders,
        redirect: 'manual',
        body: (request.method === 'GET' || request.method === 'HEAD') ? undefined : request.body
      });
    } catch (e) {
      return new Response('Upstream Error', { status: 502, headers: corsHeaders });
    }

    const outHeaders = new Headers(corsHeaders);
    const upCt = upstreamRes.headers.get('Content-Type');
    if (upCt) outHeaders.set('Content-Type', upCt);

    return new Response(upstreamRes.body, {
      status: upstreamRes.status,
      statusText: upstreamRes.statusText,
      headers: outHeaders
    });
  }
};
