/**
 * MESSAGE TEMPLATES you copy and send to clients from the admin (Discord, WhatsApp or email).
 * Edit the wording here. Words in {braces} are filled in automatically:
 *   {name} client's first name (or "there"), {business}, {ref}, {total}, {deposit}, {final},
 *   {depositLink}, {finalLink}, {statusLink}, {days}, {care}
 * Arabic versions are used for clients who ordered in Arabic (to be reviewed by a native speaker).
 */
export type TemplateId =
  | "approve"
  | "decline"
  | "question"
  | "depositReminder"
  | "depositThanks"
  | "delivered"
  | "finalReminder"
  | "thanks";

export const TEMPLATES: Record<TemplateId, { label: string; en: string; ar: string }> = {
  approve: {
    label: "Approve + deposit link",
    en: `Hi {name}, thanks for your order {ref} for {business}. I've reviewed it and I'm happy to take it on.

Total: {total}. To get started, please pay the {deposit} deposit here:
{depositLink}
(Choose "Goods and services" in PayPal so your payment is protected.)

As soon as it's in, I'll start on your homepage design. You can follow everything here: {statusLink}`,
    ar: `مرحبًا {name}، شكرًا لطلبك {ref} لـ {business}. راجعت الطلب ويسعدني العمل عليه.

الإجمالي: {total}. للبدء، ادفع الدفعة الأولى {deposit} من هنا:
{depositLink}
(اختر «سلع وخدمات» في PayPal لتكون دفعتك محمية.)

بمجرد وصولها سأبدأ في تصميم صفحتك الرئيسية. ويمكنك متابعة كل شيء هنا: {statusLink}`,
  },
  decline: {
    label: "Polite decline",
    en: `Hi {name}, thank you for thinking of me for {business} (order {ref}). I'm sorry, but I'm not able to take this one on right now, so I've closed the order and nothing has been charged.

If anything changes on my side I'll let you know. I wish you all the best with it.`,
    ar: `مرحبًا {name}، شكرًا لاختيارك لي لموقع {business} (الطلب {ref}). أعتذر، لكنني لا أستطيع تنفيذ هذا الطلب حاليًا، لذا أغلقته ولم يُخصم أي مبلغ.

إذا تغيّر شيء من جهتي سأخبرك. أتمنى لك كل التوفيق.`,
  },
  question: {
    label: "Ask a question",
    en: `Hi {name}, thanks for your order {ref}. Before I approve it, a quick question:

[your question]

Once I have your answer I'll send the deposit link.`,
    ar: `مرحبًا {name}، شكرًا لطلبك {ref}. قبل الموافقة عليه، لدي سؤال سريع:

[سؤالك]

بعد ردّك سأرسل لك رابط الدفعة الأولى.`,
  },
  depositReminder: {
    label: "Deposit reminder",
    en: `Hi {name}, just a friendly reminder about the {deposit} deposit for {business} ({ref}). I'll start as soon as it's paid:
{depositLink}

If you have any questions first, just reply here.`,
    ar: `مرحبًا {name}، تذكير لطيف بالدفعة الأولى {deposit} لموقع {business} ({ref}). سأبدأ بمجرد دفعها:
{depositLink}

إذا كان لديك أي سؤال أولًا، فقط رد هنا.`,
  },
  depositThanks: {
    label: "Deposit received",
    en: `Hi {name}, your deposit for {business} ({ref}) arrived. Thank you! I'm starting on your homepage design now.

If you have a logo, photos or any text you'd like on the site, you can upload them on your status page:
{statusLink}

You'll see the first design there in a few days.`,
    ar: `مرحبًا {name}، وصلتني الدفعة الأولى لموقع {business} ({ref})، شكرًا لك! أبدأ الآن في تصميم صفحتك الرئيسية.

إذا كان لديك شعار أو صور أو نصوص تريدها في الموقع، يمكنك رفعها في صفحة حالة طلبك:
{statusLink}

سترى التصميم الأول هناك خلال أيام.`,
  },
  delivered: {
    label: "Site delivered",
    en: `Hi {name}, your new website for {business} is ready! Please have a look and tell me if anything needs changing.

When you're happy, the remaining {final} can be paid here:
{finalLink}

Everything is also on your status page: {statusLink}`,
    ar: `مرحبًا {name}، موقع {business} الجديد جاهز! ألقِ نظرة وأخبرني إن كان هناك ما يحتاج إلى تعديل.

عندما يرضيك، يمكنك دفع المبلغ المتبقي {final} من هنا:
{finalLink}

وكل شيء موجود أيضًا في صفحة حالة طلبك: {statusLink}`,
  },
  finalReminder: {
    label: "Final payment reminder",
    en: `Hi {name}, a quick reminder about the remaining {final} for {business} ({ref}):
{finalLink}

Thanks again, it's been great working on this with you.`,
    ar: `مرحبًا {name}، تذكير سريع بالمبلغ المتبقي {final} لموقع {business} ({ref}):
{finalLink}

شكرًا مرة أخرى، سعدت بالعمل معك على هذا المشروع.`,
  },
  thanks: {
    label: "Thank you + review",
    en: `Hi {name}, payment received. Thank you! Your site is all yours now.

If you're happy with how it turned out, I'd really appreciate a short review on your status page (only shown on my site if you allow it):
{statusLink}

{care}`,
    ar: `مرحبًا {name}، وصلني الدفع، شكرًا لك! الموقع أصبح ملكك بالكامل الآن.

إذا كنت راضيًا عن النتيجة، فسأقدّر كثيرًا رأيًا قصيرًا منك في صفحة حالة طلبك (لن يظهر على موقعي إلا بإذنك):
{statusLink}

{care}`,
  },
};

export function fillTemplate(text: string, values: Record<string, string>): string {
  return text
    .replace(/\{(\w+)\}/g, (_, k: string) => values[k] ?? `{${k}}`)
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}
