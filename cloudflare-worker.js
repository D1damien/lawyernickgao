/**
 * WeekGrid 坚果云 WebDAV CORS 透传代理（Cloudflare Workers 免费层）
 *
 * 部署步骤：
 * 1. 登录 Cloudflare Dashboard -> Workers & Pages -> Create Worker
 * 2. 粘贴本文件代码并部署
 * 3. 在 Worker Settings -> Variables 中添加环境变量：
 *    ALLOWED_ORIGIN = https://<你的GitHub用户名>.github.io
 *    （不填时默认仅用于首次调试；正式使用务必配置 ALLOWED_ORIGIN 锁死来源域名）
 */
export default {
  async fetch(request, env) {
    const origin = request.headers.get('Origin') || '';
    const allowedOrigin = (env && env.ALLOWED_ORIGIN) ? env.ALLOWED_ORIGIN.replace(/\/+$/, '') : '*';

    if (allowedOrigin !== '*' && origin && origin !== allowedOrigin) {
      return new Response('Forbidden Origin', { status: 403 });
    }

    const corsHeaders = {
      'Access-Control-Allow-Origin': allowedOrigin === '*' ? (origin || '*') : allowedOrigin,
      'Access-Control-Allow-Methods': 'GET, PUT, MKCOL, PROPFIND, OPTIONS',
      'Access-Control-Allow-Headers': 'Authorization, Content-Type, Depth',
      'Access-Control-Max-Age': '86400'
    };

    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: corsHeaders });
    }

    const allowedMethods = new Set(['GET', 'PUT', 'MKCOL', 'PROPFIND']);
    if (!allowedMethods.has(request.method)) {
      return new Response('Method Not Allowed', { status: 405, headers: corsHeaders });
    }

    const url = new URL(request.url);
    const targetPath = url.pathname.replace(/^\/+/, '');
    const targetUrl = `https://dav.jianguoyun.com/dav/${targetPath}`;

    const forwardHeaders = new Headers();
    const auth = request.headers.get('Authorization');
    if (auth) forwardHeaders.set('Authorization', auth);
    const contentType = request.headers.get('Content-Type');
    if (contentType) forwardHeaders.set('Content-Type', contentType);
    const depth = request.headers.get('Depth');
    if (depth) forwardHeaders.set('Depth', depth);

    const upstreamRes = await fetch(targetUrl, {
      method: request.method,
      headers: forwardHeaders,
      body: (request.method === 'GET' || request.method === 'HEAD') ? undefined : request.body
    });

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
