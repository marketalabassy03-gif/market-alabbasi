const DEFAULT_DATA = {
  name: "ماركت العباسي",
  tagline: "كل احتياجاتك في مكان واحد",
  offers: "تابع أحدث عروض ماركت العباسي.",
  offerImage: "",
  delivery: "01006760999",
  khaled: "01014969691",
  second: "01061906867",
  map: "https://maps.app.goo.gl/xZQP3p8Xy9PgwATi6",
  insta: "kiqef@instapay",
  vod1: "01014969691",
  vod2: "01068065558"
};

export async function onRequestGet({ env }) {
  try {
    if (!env.STORE) return Response.json({ ok: false, error: "KV binding STORE is missing" }, { status: 500 });
    const saved = await env.STORE.get("config", "json");
    return Response.json({ ok: true, data: { ...DEFAULT_DATA, ...(saved || {}) } }, {
      headers: { "Cache-Control": "no-store" }
    });
  } catch (error) {
    return Response.json({ ok: false, error: "تعذر تحميل بيانات الصفحة" }, { status: 500 });
  }
}
