/**
 * ALL PRICES LIVE HERE.
 *
 * To change a price: edit the number (whole US dollars) and commit. The website, the order form, the order
 * total, the admin and the tests all read from this file. Orders already placed keep the price they were
 * placed at, because each order stores a copy of its line items.
 *
 * To add a website type: copy one block in WEBSITE_TYPES, give it a new unique `id`, and fill in both
 * English (`en`) and Arabic (`ar`) text. Run `pnpm test` to check nothing is missing.
 *
 * Arabic text is a first draft and should be reviewed by a native speaker.
 */

export type Localized = { en: string; ar: string };

/* ------------------------------------------------------------------------------------------------ */
/* Add-ons                                                                                          */
/* ------------------------------------------------------------------------------------------------ */

export const ADDONS = [
  {
    id: "copy",
    price: 50,
    name: { en: "I write all the text", ar: "أكتب لك كل نصوص الموقع" },
    help: {
      en: "Send me the basics about your business and I'll write every page in a clear, friendly voice.",
      ar: "أرسل لي المعلومات الأساسية عن نشاطك وسأكتب كل صفحات الموقع بأسلوب واضح وودود.",
    },
  },
  {
    id: "logo",
    price: 60,
    name: { en: "Logo design", ar: "تصميم شعار" },
    help: {
      en: "A simple, clean logo that works on your site, on Instagram and on signs.",
      ar: "شعار بسيط ونظيف يناسب موقعك وإنستغرام واللافتات.",
    },
  },
  {
    id: "lang",
    price: 120,
    name: { en: "Second language (e.g. Arabic + English)", ar: "لغة ثانية (مثل العربية والإنجليزية)" },
    help: {
      en: "Every page in two languages, with a switch at the top. Arabic pages read right to left properly.",
      ar: "كل الصفحات بلغتين مع زر للتبديل في الأعلى، والصفحات العربية تُعرض من اليمين إلى اليسار بشكل صحيح.",
    },
  },
  {
    id: "booking",
    price: 80,
    name: { en: "Booking calendar", ar: "تقويم للحجوزات" },
    help: {
      en: "Customers pick a free time slot and you get the booking by email.",
      ar: "يختار العميل موعدًا متاحًا ويصلك الحجز عبر البريد الإلكتروني.",
    },
  },
  {
    id: "payments",
    price: 80,
    name: { en: "Online payments", ar: "الدفع الإلكتروني" },
    help: {
      en: "Customers pay by card on your site. You need an account with a payment provider in your country; I'll help you pick one.",
      ar: "يدفع العملاء بالبطاقة على موقعك. ستحتاج إلى حساب لدى مزوّد دفع في بلدك، وسأساعدك في اختياره.",
    },
  },
  {
    id: "whatsapp",
    price: 15,
    name: { en: "WhatsApp chat button", ar: "زر محادثة واتساب" },
    help: {
      en: "A button that opens a WhatsApp chat with you, with a ready-made first message.",
      ar: "زر يفتح محادثة واتساب معك مع رسالة أولى جاهزة.",
    },
  },
  {
    id: "seo",
    price: 60,
    name: { en: "Google search setup (SEO)", ar: "تهيئة الظهور في بحث جوجل (SEO)" },
    help: {
      en: "SEO means helping Google understand your site so it can show it to people searching for what you offer. I set up titles, descriptions, a sitemap and Google Search Console.",
      ar: "تحسين محركات البحث يعني مساعدة جوجل على فهم موقعك ليعرضه لمن يبحث عمّا تقدمه. أضبط العناوين والأوصاف وخريطة الموقع وأداة Google Search Console.",
    },
  },
  {
    id: "gbp",
    price: 40,
    name: { en: "Google Maps profile setup", ar: "إعداد ملفك على خرائط جوجل" },
    help: {
      en: "Your business on Google Maps with hours, photos and a link to your site. You'll need to verify it with Google yourself.",
      ar: "نشاطك على خرائط جوجل مع أوقات العمل والصور ورابط موقعك. ستحتاج إلى توثيقه مع جوجل بنفسك.",
    },
  },
  {
    id: "social",
    price: 30,
    name: { en: "Instagram feed on your site", ar: "عرض منشورات إنستغرام في موقعك" },
    help: {
      en: "Your latest Instagram posts shown on your site, updated automatically.",
      ar: "أحدث منشوراتك على إنستغرام تظهر في موقعك وتتحدث تلقائيًا.",
    },
  },
  {
    id: "newsletter",
    price: 30,
    name: { en: "Newsletter signup", ar: "نموذج اشتراك في النشرة البريدية" },
    help: {
      en: "A signup form that collects emails into a free newsletter tool, so you can send offers and news.",
      ar: "نموذج يجمع عناوين البريد في أداة نشرات مجانية لترسل العروض والأخبار.",
    },
  },
  {
    id: "hosting",
    price: 60,
    name: { en: "Domain and hosting for 1 year", ar: "النطاق والاستضافة لمدة سنة" },
    help: {
      en: "Your web address (like yourname.com) and the server your site runs on, set up and paid for a year. Hosting means keeping your site online.",
      ar: "عنوان موقعك (مثل yourname.com) والخادم الذي يعمل عليه، مُعدّان ومدفوعان لسنة. الاستضافة تعني إبقاء موقعك متاحًا على الإنترنت.",
    },
  },
  {
    id: "rush",
    price: 75,
    name: { en: "Rush delivery (twice as fast)", ar: "تسليم مستعجل (في نصف المدة)" },
    help: {
      en: "I put your project first and deliver in half the usual time.",
      ar: "أضع مشروعك أولًا وأسلّمه في نصف المدة المعتادة.",
    },
  },
] as const satisfies readonly { id: string; price: number; name: Localized; help: Localized }[];

export type AddonId = (typeof ADDONS)[number]["id"];

/* ------------------------------------------------------------------------------------------------ */
/* Website types                                                                                    */
/* ------------------------------------------------------------------------------------------------ */

/** How types are grouped in the price tabs. */
export const GROUPS = [
  { id: "small", name: { en: "Start small", ar: "بداية بسيطة" } },
  { id: "business", name: { en: "Business sites", ar: "مواقع الأعمال" } },
  { id: "sell", name: { en: "Sell and publish", ar: "البيع والنشر" } },
] as const satisfies readonly { id: string; name: Localized }[];

export type GroupId = (typeof GROUPS)[number]["id"];

export interface WebsiteTypeDef {
  id: string;
  group: GroupId;
  /** Starting price in whole US dollars. */
  price: number;
  /** Usual delivery time in days. */
  days: number;
  name: Localized;
  description: Localized;
  features: readonly Localized[];
  /** Add-ons already part of this type. They show as "Included" and are never charged. */
  includes: readonly AddonId[];
  /** Add-ons I usually suggest for this kind of site. Shown as a hint, never pre-selected. */
  suggests: readonly AddonId[];
  /** Highlighted as the one most businesses need. */
  recommended?: boolean;
}

export const WEBSITE_TYPES = [
  {
    id: "event",
    group: "small",
    price: 100,
    days: 3,
    name: { en: "Event or wedding page", ar: "صفحة مناسبة أو زفاف" },
    description: {
      en: "Date, place, schedule and RSVPs on one page.",
      ar: "التاريخ والمكان والبرنامج وتأكيد الحضور في صفحة واحدة.",
    },
    features: [
      { en: "1 page", ar: "صفحة واحدة" },
      { en: "RSVP form", ar: "نموذج تأكيد الحضور" },
      { en: "Map and countdown", ar: "خريطة وعدّاد تنازلي" },
    ],
    includes: [],
    suggests: ["whatsapp"],
  },
  {
    id: "portfolio",
    group: "small",
    price: 120,
    days: 5,
    name: { en: "Portfolio or personal site", ar: "معرض أعمال أو موقع شخصي" },
    description: {
      en: "Show your work, your CV or your personal brand.",
      ar: "اعرض أعمالك أو سيرتك الذاتية أو علامتك الشخصية.",
    },
    features: [
      { en: "Up to 3 pages", ar: "حتى 3 صفحات" },
      { en: "Project gallery", ar: "معرض للمشاريع" },
      { en: "Contact form", ar: "نموذج تواصل" },
    ],
    includes: [],
    suggests: ["copy", "seo"],
  },
  {
    id: "landing",
    group: "small",
    price: 150,
    days: 5,
    name: { en: "Landing page", ar: "صفحة هبوط" },
    description: {
      en: "One page that sells one thing: your business, an offer or a launch.",
      ar: "صفحة واحدة تبيع شيئًا واحدًا: نشاطك أو عرضًا أو إطلاقًا جديدًا.",
    },
    features: [
      { en: "1 page", ar: "صفحة واحدة" },
      { en: "WhatsApp and call buttons", ar: "زرّا واتساب واتصال" },
      { en: "Contact form", ar: "نموذج تواصل" },
    ],
    includes: ["whatsapp"],
    suggests: ["copy", "seo"],
  },
  {
    id: "business",
    group: "business",
    price: 400,
    days: 14,
    recommended: true,
    name: { en: "Business website", ar: "موقع شركة أو نشاط تجاري" },
    description: {
      en: "The full website most businesses need.",
      ar: "الموقع الكامل الذي يحتاجه معظم أصحاب الأعمال.",
    },
    features: [
      { en: "Up to 5 pages", ar: "حتى 5 صفحات" },
      { en: "Services and prices", ar: "الخدمات والأسعار" },
      { en: "Google search setup", ar: "تهيئة الظهور في بحث جوجل" },
    ],
    includes: ["seo"],
    suggests: ["copy", "gbp", "whatsapp"],
  },
  {
    id: "restaurant",
    group: "business",
    price: 350,
    days: 10,
    name: { en: "Restaurant or café", ar: "مطعم أو مقهى" },
    description: {
      en: "Menu, photos, location and table booking.",
      ar: "قائمة الطعام والصور والموقع وحجز الطاولات.",
    },
    features: [
      { en: "Digital menu", ar: "قائمة طعام رقمية" },
      { en: "Table booking", ar: "حجز الطاولات" },
      { en: "WhatsApp ordering", ar: "الطلب عبر واتساب" },
    ],
    includes: ["booking", "whatsapp"],
    suggests: ["gbp", "social"],
  },
  {
    id: "booking",
    group: "business",
    price: 450,
    days: 14,
    name: { en: "Booking website", ar: "موقع حجوزات" },
    description: {
      en: "For clinics, salons, barbers, gyms and studios.",
      ar: "للعيادات والصالونات والحلاقين والنوادي الرياضية والاستوديوهات.",
    },
    features: [
      { en: "Online booking calendar", ar: "تقويم حجز إلكتروني" },
      { en: "Services and staff pages", ar: "صفحات للخدمات والفريق" },
      { en: "Reminder emails", ar: "رسائل تذكير بالبريد" },
    ],
    includes: ["booking"],
    suggests: ["gbp", "whatsapp"],
  },
  {
    id: "redesign",
    group: "business",
    price: 250,
    days: 10,
    name: { en: "Website redesign", ar: "إعادة تصميم موقعك" },
    description: {
      en: "Make your current site modern, fast and phone-friendly.",
      ar: "اجعل موقعك الحالي عصريًا وسريعًا ومناسبًا للجوال.",
    },
    features: [
      { en: "New design, same content", ar: "تصميم جديد بنفس المحتوى" },
      { en: "Faster loading", ar: "تحميل أسرع" },
      { en: "Works on every phone", ar: "يعمل على كل الجوالات" },
    ],
    includes: [],
    suggests: ["seo", "copy"],
  },
  {
    id: "store",
    group: "sell",
    price: 600,
    days: 21,
    name: { en: "Online store", ar: "متجر إلكتروني" },
    description: {
      en: "Sell your products online and take card payments.",
      ar: "بِع منتجاتك عبر الإنترنت واستقبل الدفع بالبطاقات.",
    },
    features: [
      { en: "Up to 20 products", ar: "حتى 20 منتجًا" },
      { en: "Cart and checkout", ar: "سلة مشتريات وإتمام الطلب" },
      { en: "Order emails", ar: "رسائل بريد للطلبات" },
    ],
    includes: ["payments"],
    suggests: ["seo", "social"],
  },
  {
    id: "blog",
    group: "sell",
    price: 250,
    days: 10,
    name: { en: "Blog or news site", ar: "مدونة أو موقع أخبار" },
    description: {
      en: "Post articles and updates easily by yourself.",
      ar: "انشر المقالات والتحديثات بنفسك بسهولة.",
    },
    features: [
      { en: "Easy post editor", ar: "محرر مقالات سهل" },
      { en: "Categories and search", ar: "تصنيفات وبحث" },
      { en: "Newsletter signup", ar: "اشتراك في النشرة البريدية" },
    ],
    includes: ["newsletter"],
    suggests: ["seo"],
  },
] as const satisfies readonly WebsiteTypeDef[];

export type WebsiteTypeId = (typeof WEBSITE_TYPES)[number]["id"];

/* ------------------------------------------------------------------------------------------------ */
/* Other prices and rules                                                                           */
/* ------------------------------------------------------------------------------------------------ */

/** Each extra page beyond what the type includes, in US dollars. */
export const EXTRA_PAGE_PRICE = 40;
export const MAX_EXTRA_PAGES = 10;

export const CARE_PLAN = {
  /** Monthly price in US dollars, starting after launch. Not part of the order total. */
  monthly: 20,
  name: { en: "Care plan", ar: "خطة الرعاية" },
  help: {
    en: "Hosting, your domain, small updates and help when you need it, paid monthly once your site is live.",
    ar: "الاستضافة والنطاق والتحديثات الصغيرة والمساعدة عند الحاجة، تُدفع شهريًا بعد إطلاق موقعك.",
  },
  /** Add-ons the care plan already covers, so they are never charged twice. */
  includes: ["hosting"] as readonly AddonId[],
};

/** Share of the total paid as a deposit after I approve the order. */
export const DEPOSIT_PERCENT = 50;

/** Rush delivery divides the delivery days by this (rounded up). */
export const RUSH_DIVISOR = 2;

export const PRICING = {
  addons: ADDONS,
  types: WEBSITE_TYPES,
  groups: GROUPS,
  extraPagePrice: EXTRA_PAGE_PRICE,
  maxExtraPages: MAX_EXTRA_PAGES,
  carePlan: CARE_PLAN,
  depositPercent: DEPOSIT_PERCENT,
  rushDivisor: RUSH_DIVISOR,
} as const;

export type PricingConfig = {
  addons: readonly { id: string; price: number; name: Localized; help: Localized }[];
  types: readonly WebsiteTypeDef[];
  groups: readonly { id: string; name: Localized }[];
  extraPagePrice: number;
  maxExtraPages: number;
  carePlan: { monthly: number; name: Localized; help: Localized; includes: readonly string[] };
  depositPercent: number;
  rushDivisor: number;
};
