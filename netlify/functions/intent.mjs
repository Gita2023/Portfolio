// ORMITA BI Studio — Netlify Function وسيطة لفهم أسئلة العملاء بClaude Haiku.
//
// الخصوصية: تستقبل حقلين فقط (سؤال العميل + أسماء الأعمدة وأنواعها)،
// وترفض أي حقل إضافي — لا صفوف ولا قيم ولا عدد صفوف. المفتاح يأتي من
// متغير Netlify السري AI_API_KEY فقط، ولا يصل المتصفح أبداً. النموذج يفهم
// النية فقط ولا يحسب أموالاً؛ الحساب محلي في متصفح العميل، والرد يعود
// لبطاقة تأكيد قبل أي تطبيق. لا يُسجَّل السؤال ولا الحمولة في أي سجل.
// بدون AI_API_KEY ترد الدالة 503 ولا تتصل بأي مزود.

const ALLOWED_TYPES = new Set(["sum","avg","count","distinct","ratio","margin","diff","max","min","median"]);
const ALLOWED_AGG = new Set(["sum","avg","count"]);
const ALLOWED_COL_TYPES = new Set(["number","text","date"]);
const MAX_QUESTION = 500, MAX_COLUMNS = 80, MAX_COL_NAME = 80, MAX_BODY = 20000;
const RATE_PER_MIN = 20;
const CTRL = /[\x00-\x1f\x7f]/;
const hits = new Map(); // حد معدل تقريبي لكل عنوان داخل نسخة الدالة

const PROMPT = `أنت محرك فهم طلبات تحليل بيانات. أعد JSON فقط دون أي نص آخر، بالشكل:
{"measure":{"name":"...","type":"sum|avg|count|distinct|ratio|margin|diff|max|min|median","c1":"اسم عمود حرفياً أو فارغ","c2":"اسم عمود حرفياً أو فارغ"},
 "dim":"اسم عمود حرفياً أو null","agg":"sum|avg|count","explain":"شرح عربي قصير للمعادلة","confidence":0-100}
القواعد: استخدم أسماء الأعمدة المعطاة حرفياً فقط، لا تخترع عموداً. هامش الربح=(المبيعات-التكلفة)/المبيعات نوعه margin وc1 المبيعات وc2 التكلفة. إن لم تفهم الطلب اجعل confidence أقل من 40.`;

function reply(code, obj) {
  return new Response(JSON.stringify(obj), {
    status: code,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
      "Referrer-Policy": "no-referrer",
    },
  });
}

export function validatePayload(body) {
  if (!body || typeof body !== "object" || Array.isArray(body))
    return "الحمولة يجب أن تكون كائناً.";
  const keys = Object.keys(body).sort();
  if (keys.length !== 2 || keys[0] !== "columns" || keys[1] !== "question")
    return "المسموح فقط: السؤال وأسماء الأعمدة وأنواعها. لا صفوف ولا قيم ولا أي حقل إضافي.";
  const q = body.question;
  if (typeof q !== "string" || !q.trim() || q.length > MAX_QUESTION || CTRL.test(q))
    return "السؤال فارغ أو أطول من الحد المسموح.";
  const cols = body.columns;
  if (!Array.isArray(cols) || !cols.length || cols.length > MAX_COLUMNS)
    return "قائمة الأعمدة غير صالحة.";
  const seen = new Set();
  for (const c of cols) {
    if (!c || typeof c !== "object" || Array.isArray(c)) return "كل عمود: اسم ونوع فقط.";
    const ck = Object.keys(c).sort();
    if (ck.length !== 2 || ck[0] !== "name" || ck[1] !== "type")
      return "كل عمود: اسم ونوع فقط.";
    if (typeof c.name !== "string" || !c.name.trim() || c.name.length > MAX_COL_NAME ||
        CTRL.test(c.name) || !ALLOWED_COL_TYPES.has(c.type))
      return "اسم أو نوع عمود غير صالح.";
    if (seen.has(c.name)) return "أسماء أعمدة مكررة.";
    seen.add(c.name);
  }
  return null;
}

export function sanitizeIntent(intent, columns) {
  if (!intent || typeof intent !== "object" || Array.isArray(intent))
    return [null, "رد النموذج ليس كائناً."];
  const types = new Map(columns.map(c => [c.name, c.type]));
  const m = intent.measure;
  if (!m || typeof m !== "object" || !ALLOWED_TYPES.has(m.type))
    return [null, "نوع مقياس غير مسموح."];
  const need2 = ["ratio","margin","diff"].includes(m.type);
  const c1 = typeof m.c1 === "string" ? m.c1 : "";
  const c2 = typeof m.c2 === "string" ? m.c2 : "";
  if (m.type !== "count") {
    if (!types.has(c1)) return [null, "عمود أساسي غير موجود في المخطط."];
    if (m.type !== "distinct" && types.get(c1) !== "number")
      return [null, "العمود الأساسي يجب أن يكون رقمياً."];
  }
  if (need2) {
    if (!types.has(c2) || types.get(c2) !== "number")
      return [null, "العمود الثاني يجب أن يكون رقمياً وموجوداً."];
    if (c1 === c2) return [null, "العمودان متماثلان."];
  }
  const dim = intent.dim || null;
  if (dim !== null && !types.has(dim)) return [null, "بُعد غير موجود في المخطط."];
  const agg = intent.agg === undefined ? "sum" : intent.agg;
  if (!ALLOWED_AGG.has(agg)) return [null, "تجميع غير مسموح."];
  const conf = intent.confidence;
  if (typeof conf !== "number" || !(conf >= 0 && conf <= 100))
    return [null, "ثقة غير صالحة."];
  const explain = intent.explain === undefined ? "" : intent.explain;
  if (typeof explain !== "string" || explain.length > 300)
    return [null, "شرح غير صالح."];
  let name = m.name;
  if (typeof name !== "string" || !name.trim() || name.length > 80) name = "مقياس من طلبك";
  return [{
    measure: { name, type: m.type, c1, c2: need2 ? c2 : "" },
    dim, agg, explain, confidence: conf,
  }, null];
}

function parseModelJson(text) {
  const t = String(text || "").trim().replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/, "");
  return JSON.parse(t);
}

async function callClaude(body, env, fetchImpl) {
  const key = env.AI_API_KEY || env.AiApiKEY;
  if (!key) return null; // غير مفعّل: لا اتصال بأحد
  const model = env.AI_MODEL || "claude-haiku-5-5";
  const res = await fetchImpl("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-key": key,
      "anthropic-version": "2023-06-01",
    },
    body: JSON.stringify({
      model,
      max_tokens: 300, // سقف إخراج صريح: رد قصير منظم فقط
      system: PROMPT,
      messages: [{ role: "user", content: JSON.stringify(body) }],
    }),
  });
  if (!res.ok) {
    let ptype = "";
    try { const e = await res.json(); ptype = (e && e.error && e.error.type) || ""; } catch { /* ignore */ }
    const err = new Error("provider_error");
    err.providerStatus = res.status;
    err.providerType = String(ptype).slice(0, 60);
    throw err;
  }
  const data = await res.json();
  const text = (data.content || []).filter(b => b.type === "text").map(b => b.text).join("");
  return parseModelJson(text);
}

export async function handleIntent(req, env = process.env, fetchImpl = fetch) {
  const url = new URL(req.url);
  if (req.method === "GET")
    return reply(200, { ok: true, ai_configured: Boolean(env.AI_API_KEY || env.AiApiKEY) });
  if (req.method !== "POST") return reply(405, { error: "POST فقط" });

  // نفس النطاق فقط: Origin إن وُجد يجب أن يطابق مضيف الطلب
  const origin = req.headers.get("origin");
  if (origin) {
    let oh = null;
    try { oh = new URL(origin).host; } catch { /* يُرفض أدناه */ }
    if (oh !== url.host) return reply(403, { error: "نطاق غير مسموح" });
  }
  if (!(req.headers.get("content-type") || "").startsWith("application/json"))
    return reply(415, { error: "JSON فقط" });

  const ip = req.headers.get("x-nf-client-connection-ip") ||
             (req.headers.get("x-forwarded-for") || "").split(",")[0].trim() || "unknown";
  const now = Date.now();
  const q = (hits.get(ip) || []).filter(t => t > now - 60000);
  if (q.length >= RATE_PER_MIN) return reply(429, { error: "طلبات كثيرة؛ انتظر دقيقة." });
  q.push(now); hits.set(ip, q);

  let body;
  try {
    const raw = await req.text();
    if (!raw || raw.length > MAX_BODY) throw new Error("size");
    body = JSON.parse(raw);
  } catch { return reply(400, { error: "JSON غير صالح أو أطول من الحد" }); }

  const err = validatePayload(body);
  if (err) return reply(400, { error: err });

  let intent;
  try {
    intent = await callClaude(body, env, fetchImpl);
  } catch (e) {
    return reply(502, { error: "تعذر الوصول لنموذج الفهم؛ جرّب القواعد المحلية.",
      provider_status: (e && e.providerStatus) || 0,
      provider_type: (e && e.providerType) || "" });
  }
  if (intent === null)
    return reply(503, { error: "الذكاء الاصطناعي غير مفعّل بعد على خادم ORMITA." });

  const [clean, serr] = sanitizeIntent(intent, body.columns);
  if (serr) return reply(422, { error: "رفض التحقق رد النموذج: " + serr });
  // لا تطبيق هنا أبداً: المتصفح يعرض الفهم على العميل ويؤكد قبل التنفيذ
  return reply(200, { intent: clean, requires_confirmation: true });
}

export default (req) => handleIntent(req);
