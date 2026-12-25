const INITIAL_PIN = "242001";
const PIN_KEY = "admin_pin";
const CONFIG_KEY = "config";

async function readPin(store) {
  return (await store.get(PIN_KEY)) || INITIAL_PIN;
}

function json(data, status = 200) {
  return Response.json(data, { status, headers: { "Cache-Control": "no-store" } });
}

export async function onRequestPost({ request, env }) {
  if (!env.STORE) return json({ ok: false, error: "KV binding STORE is missing" }, 500);

  let body;
  try {
    body = await request.json();
  } catch {
    return json({ ok: false, error: "طلب غير صالح" }, 400);
  }

  const { action, pin } = body || {};
  if (typeof pin !== "string" || pin !== await readPin(env.STORE)) {
    return json({ ok: false, error: "الرقم السري غير صحيح" }, 401);
  }

  if (action === "login") return json({ ok: true });

  if (action === "save") {
    if (!body.data || typeof body.data !== "object" || Array.isArray(body.data)) {
      return json({ ok: false, error: "بيانات الحفظ غير صالحة" }, 400);
    }
    const allowed = ["name", "tagline", "offers", "offerImage", "delivery", "khaled", "second", "map", "insta", "vod1", "vod2"];
    const clean = {};
    for (const key of allowed) {
      const value = body.data[key];
      clean[key] = typeof value === "string" ? value.slice(0, 2000) : "";
    }
    await env.STORE.put(CONFIG_KEY, JSON.stringify(clean));
    return json({ ok: true });
  }

  if (action === "changePin") {
    const newPin = body.newPin;
    if (typeof newPin !== "string" || !/^\d{4,32}$/.test(newPin)) {
      return json({ ok: false, error: "الرقم السري يجب أن يكون من 4 إلى 32 رقمًا" }, 400);
    }
    await env.STORE.put(PIN_KEY, newPin);
    return json({ ok: true });
  }

  return json({ ok: false, error: "عملية غير معروفة" }, 400);
}
