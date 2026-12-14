import PocketBase from "pocketbase";

const PB_URL = process.env.POCKETBASE_URL || "http://127.0.0.1:8090";
const PB_ADMIN_EMAIL = process.env.PB_ADMIN_EMAIL;
const PB_ADMIN_PASSWORD = process.env.PB_ADMIN_PASSWORD;

if (!PB_ADMIN_EMAIL || !PB_ADMIN_PASSWORD) {
  console.error(
    "กรุณาระบุ PB_ADMIN_EMAIL และ PB_ADMIN_PASSWORD เช่น:\n" +
      '  $env:PB_ADMIN_EMAIL="admin@example.com"; $env:PB_ADMIN_PASSWORD="password"; node scripts/setup-pb.mjs',
  );
  process.exit(1);
}

const pb = new PocketBase(PB_URL);

const adminRule =
  '@request.auth.id != "" && (' +
  '@request.auth.email = "log@cskmitl.com" || ' +
  '@request.auth.user_type.id ?= "000000000000000" || ' +
  '@request.auth.user_type.id ?= "000000000000005" || ' +
  '@request.auth.user_type.id ?= "000000000000009" || ' +
  '@request.auth.user_type.id ?= "000000000000010" || ' +
  '@request.auth.user_type.type ?= "admin" || ' +
  '@request.auth.user_type.type ?= "superadmin" || ' +
  '@request.auth.user_type.type ?= "super_admin" || ' +
  '@request.auth.user_type.type ?= "head" || ' +
  '@request.auth.user_type.type ?= "reporter")';

const collections = [
  {
    name: "hero_slides",
    type: "base",
    listRule: `is_active = true || (${adminRule})`,
    viewRule: `is_active = true || (${adminRule})`,
    createRule: adminRule,
    updateRule: adminRule,
    deleteRule: adminRule,
    fields: [
      { name: "title", type: "text", required: true },
      { name: "subtitle", type: "text", required: false },
      {
        name: "image",
        type: "file",
        required: false,
        maxSelect: 1,
        maxSize: 10485760,
        mimeTypes: ["image/jpeg", "image/png", "image/webp", "image/gif"],
      },
      { name: "cta_text", type: "text", required: false },
      { name: "cta_url", type: "text", required: false },
      { name: "order", type: "number", required: false },
      { name: "is_active", type: "bool", required: false },
    ],
  },
  {
    name: "news",
    type: "base",
    listRule: `is_published = true || (${adminRule})`,
    viewRule: `is_published = true || (${adminRule})`,
    createRule: adminRule,
    updateRule: adminRule,
    deleteRule: adminRule,
    fields: [
      { name: "title", type: "text", required: true },
      { name: "slug", type: "text", required: true },
      { name: "summary", type: "text", required: false },
      { name: "content", type: "editor", required: false },
      {
        name: "cover_image",
        type: "file",
        required: false,
        maxSelect: 1,
        maxSize: 10485760,
        mimeTypes: ["image/jpeg", "image/png", "image/webp", "image/gif"],
      },
      {
        name: "category",
        type: "select",
        required: false,
        maxSelect: 1,
        values: ["ข่าวทั่วไป", "กิจกรรม", "ประชาสัมพันธ์", "ประกาศรับสมัคร", "ผลงานนักศึกษา"],
      },
      { name: "is_pinned", type: "bool", required: false },
      { name: "is_published", type: "bool", required: false },
      { name: "published_at", type: "date", required: false },
      { name: "event_start", type: "date", required: false },
      { name: "event_end", type: "date", required: false },
      { name: "event_location", type: "text", required: false },
    ],
  },
  {
    name: "staff",
    type: "base",
    listRule: `is_active = true || (${adminRule})`,
    viewRule: `is_active = true || (${adminRule})`,
    createRule: adminRule,
    updateRule: adminRule,
    deleteRule: adminRule,
    fields: [
      { name: "name", type: "text", required: true },
      { name: "name_en", type: "text", required: false },
      { name: "position", type: "text", required: false },
      {
        name: "role_type",
        type: "select",
        required: true,
        maxSelect: 1,
        values: ["faculty", "staff"],
      },
      { name: "email", type: "email", required: false },
      { name: "phone", type: "text", required: false },
      { name: "research_interests", type: "text", required: false },
      {
        name: "avatar",
        type: "file",
        required: false,
        maxSelect: 1,
        maxSize: 5242880,
        mimeTypes: ["image/jpeg", "image/png", "image/webp"],
      },
      { name: "order", type: "number", required: false },
      { name: "is_active", type: "bool", required: false },
    ],
  },
  {
    name: "site_settings",
    type: "base",
    listRule: "",
    viewRule: "",
    createRule: adminRule,
    updateRule: adminRule,
    deleteRule: adminRule,
    fields: [
      { name: "site_name", type: "text", required: false },
      { name: "site_subtitle", type: "text", required: false },
      { name: "hero_badge", type: "text", required: false },
      { name: "about_title", type: "text", required: false },
      { name: "about_description", type: "editor", required: false },
      { name: "about_vision", type: "text", required: false },
      { name: "about_mission", type: "text", required: false },
      { name: "contact_address", type: "text", required: false },
      { name: "contact_phone", type: "text", required: false },
      { name: "contact_email", type: "text", required: false },
      { name: "contact_map_url", type: "text", required: false },
      { name: "contact_hours", type: "text", required: false },
      { name: "facebook_url", type: "text", required: false },
      { name: "youtube_url", type: "text", required: false },
      { name: "instagram_url", type: "text", required: false },
      { name: "github_url", type: "text", required: false },
      { name: "calendar_embed_url", type: "text", required: false },
      { name: "footer_note", type: "text", required: false },
    ],
  },
  {
    name: "popups",
    type: "base",
    listRule: `is_active = true || (${adminRule})`,
    viewRule: `is_active = true || (${adminRule})`,
    createRule: adminRule,
    updateRule: adminRule,
    deleteRule: adminRule,
    fields: [
      { name: "title", type: "text", required: true },
      { name: "subtitle", type: "text", required: false },
      {
        name: "image",
        type: "file",
        required: false,
        maxSelect: 1,
        maxSize: 10485760,
        mimeTypes: ["image/jpeg", "image/png", "image/webp", "image/gif"],
      },
      { name: "countdown_target", type: "date", required: false },
      { name: "countdown_label", type: "text", required: false },
      { name: "cta_text", type: "text", required: false },
      { name: "cta_url", type: "text", required: false },
      { name: "is_active", type: "bool", required: false },
    ],
  },
];

const autodateFields = [
  { name: "created", type: "autodate", onCreate: true, onUpdate: false },
  { name: "updated", type: "autodate", onCreate: true, onUpdate: true },
];

async function main() {
  console.log(`Connecting to PocketBase at ${PB_URL}...`);
  await pb.collection("_superusers").authWithPassword(PB_ADMIN_EMAIL, PB_ADMIN_PASSWORD);

  const existing = await pb.collections.getFullList();
  const existingByName = new Map(existing.map((c) => [c.name, c]));

  for (const col of collections) {
    const found = existingByName.get(col.name);
    if (found) {
      const existingFields = found.fields || [];
      const existingFieldNames = new Set(existingFields.map((f) => f.name));
      const missingFields = [...col.fields, ...autodateFields].filter(
        (f) => !existingFieldNames.has(f.name),
      );
      const nextFields = missingFields.length
        ? [...existingFields, ...missingFields]
        : existingFields;
      await pb.collections.update(found.id, {
        fields: nextFields,
        listRule: col.listRule,
        viewRule: col.viewRule,
        createRule: col.createRule,
        updateRule: col.updateRule,
        deleteRule: col.deleteRule,
      });
      console.log(
        `↻ อัปเดต Collection "${col.name}" (rules${missingFields.length ? ` + ${missingFields.length} fields` : ""}) แล้ว`,
      );
      continue;
    }
    await pb.collections.create({
      ...col,
      fields: [...col.fields, ...autodateFields],
    });
    console.log(`+ สร้าง Collection "${col.name}" สำเร็จ`);
  }

  console.log("เสร็จเรียบร้อย!");
}

main().catch((err) => {
  console.error("เกิดข้อผิดพลาด:", err?.response || err);
  process.exit(1);
});
