/** Email wording for clients, in English and Arabic (Arabic to be reviewed by a native speaker). */
export const EMAIL_COPY = {
  en: {
    receivedSubject: "I've got your order {ref}",
    receivedHeading: "Thanks, I've got your order.",
    receivedBody:
      "I'll review it and reply within {hours} hours. Nothing has been charged. You'll only pay a deposit after I approve your order.",
    approvedSubject: "Order {ref} is approved: deposit link inside",
    approvedHeading: "Your order is approved.",
    approvedBody:
      "Pay the {deposit} deposit with the button below and I'll start. PayPal converts from your currency; choose “Goods and services” so your payment is protected.",
    approvedNoLink: "I'll send you the PayPal link for the {deposit} deposit directly.",
    depositSubject: "Deposit received for {ref}",
    depositHeading: "Deposit received. Thank you!",
    depositBody: "I'm starting on your design. You'll see the first version on your status page.",
    designSubject: "Your first design is ready ({ref})",
    designHeading: "Your first design is ready.",
    designBody: "Have a look on your status page and tell me what you think.",
    deliveredSubject: "Your website is ready ({ref})",
    deliveredHeading: "Your website is ready.",
    deliveredBody: "Please check it. When you're happy, pay the remaining {final} with the button below.",
    thanksSubject: "Thank you ({ref})",
    thanksHeading: "Thank you for working with me.",
    thanksBody:
      "Your order is complete and paid. If you're happy with your site, a short review on your status page would mean a lot.",
    pay: "Pay {amount} with PayPal",
    status: "Open your status page",
    total: "Total",
    deposit: "Deposit after approval",
    final: "At launch",
    website: "Website",
    delivery: "Ready in about",
    days: "{days} days",
    ref: "Order",
  },
  ar: {
    receivedSubject: "وصلني طلبك {ref}",
    receivedHeading: "شكرًا، وصلني طلبك.",
    receivedBody:
      "سأراجعه وأرد عليك خلال {hours} ساعة. لم يُخصم أي مبلغ، ولن تدفع الدفعة الأولى إلا بعد موافقتي على طلبك.",
    approvedSubject: "تمت الموافقة على طلبك {ref}: رابط الدفعة الأولى بالداخل",
    approvedHeading: "تمت الموافقة على طلبك.",
    approvedBody:
      "ادفع الدفعة الأولى {deposit} من الزر أدناه وسأبدأ العمل. يحوّل PayPal من عملتك، واختر «سلع وخدمات» لتكون دفعتك محمية.",
    approvedNoLink: "سأرسل لك رابط PayPal للدفعة الأولى {deposit} مباشرة.",
    depositSubject: "وصلتني الدفعة الأولى للطلب {ref}",
    depositHeading: "وصلتني الدفعة الأولى، شكرًا لك!",
    depositBody: "أبدأ الآن في التصميم، وسترى النسخة الأولى في صفحة حالة طلبك.",
    designSubject: "تصميمك الأول جاهز ({ref})",
    designHeading: "تصميمك الأول جاهز.",
    designBody: "ألقِ نظرة في صفحة حالة طلبك وأخبرني برأيك.",
    deliveredSubject: "موقعك جاهز ({ref})",
    deliveredHeading: "موقعك جاهز.",
    deliveredBody: "راجعه من فضلك، وعندما يرضيك ادفع المبلغ المتبقي {final} من الزر أدناه.",
    thanksSubject: "شكرًا لك ({ref})",
    thanksHeading: "شكرًا لتعاملك معي.",
    thanksBody:
      "اكتمل طلبك ودُفع بالكامل. إذا كنت راضيًا عن موقعك، فإن رأيًا قصيرًا في صفحة حالة طلبك يعني لي الكثير.",
    pay: "ادفع {amount} عبر PayPal",
    status: "افتح صفحة حالة طلبك",
    total: "الإجمالي",
    deposit: "الدفعة الأولى بعد الموافقة",
    final: "عند الإطلاق",
    website: "الموقع",
    delivery: "جاهز خلال",
    days: "{days} يومًا تقريبًا",
    ref: "الطلب",
  },
} as const;

export function fill(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (_, k: string) => String(values[k] ?? `{${k}}`));
}
