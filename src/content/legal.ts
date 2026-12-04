/**
 * PRIVACY POLICY AND TERMS: TEMPLATES. They describe how this site actually works, but they are not legal advice.
 * Read them, change anything that doesn't match how you work, and have them checked if you can.
 * Numbers in {braces} come from src/config/site.ts and src/config/pricing.ts so they never drift.
 * Arabic versions are drafts for a native speaker to review.
 */

export interface LegalDoc {
  title: string;
  intro: string;
  sections: { heading: string; body: string[] }[];
}

export const PRIVACY: Record<"en" | "ar", LegalDoc> = {
  en: {
    title: "Privacy policy",
    intro:
      "This explains what information I collect when you use this site, why, who else handles it, how long I keep it, and what you can ask me to do with it. I'm one person and I keep this as simple as I can.",
    sections: [
      {
        heading: "Who I am",
        body: [
          "Tech-Hub Launch is run by one person based in {location}. I decide what happens to the information described here. Contact me at {email} or on Discord ({discord}) about anything in this policy.",
        ],
      },
      {
        heading: "What I collect",
        body: [
          "When you order a website or ask for a free mockup: your business name, your name (optional), the contact you choose (Discord username, WhatsApp number or email), an email for receipts if you give one, your notes, your choices and the order total, and the currency you viewed prices in.",
          "If you send files with a mockup request or on your status page (a logo or photos), I store them privately. Only I can open them, and they are deleted along with the request or order they belong to.",
          "When you pay, PayPal handles the payment. I only record the amount, the date and the PayPal transaction reference.",
          "To stop spam, the order forms check a short-lived, salted fingerprint of your IP address (the address itself is never stored) and may use Cloudflare Turnstile, which checks your browser is genuine.",
          "I count page visits and steps of the order form with Vercel Web Analytics. It doesn't use cookies and doesn't identify you.",
          "Your browser keeps your unsent order, your chosen currency and theme on your own device so a refresh doesn't lose them. That information isn't sent to me until you send the order.",
        ],
      },
      {
        heading: "Why I use it",
        body: [
          "To reply to you, prepare and deliver your website, send you payment links, receipts and updates, and keep the records a business must keep. The legal basis is taking the steps you asked for before and under our agreement, my legitimate interest in running the business and preventing abuse, and your consent where I ask for it (for example, publishing your review).",
          "I don't sell your information, and I don't use it for advertising.",
        ],
      },
      {
        heading: "Who else handles it",
        body: [
          "These services process information on my behalf, only to run this site: Vercel (hosting), Neon (database, stored in Frankfurt, Germany), Resend (email), Discord (alerts to me about new orders), Cloudflare (spam check and domain), Sentry (error reports, with personal details removed). PayPal processes payments under its own privacy policy.",
          "Some of these companies are based in the United States, so your information may be processed outside your country. I only use providers that protect it under recognised safeguards.",
        ],
      },
      {
        heading: "How long I keep it",
        body: [
          "Declined and cancelled orders: deleted after {closedMonths} months. Free mockup requests: deleted after {leadMonths} months. Completed orders: your personal details are erased after {paidYears} years, and only the amounts are kept for my accounts. Spam-check fingerprints: 2 days. Backups: 30 days.",
        ],
      },
      {
        heading: "Your choices",
        body: [
          "You can ask me for a copy of the information I hold about you, ask me to correct it, or ask me to delete it. Message me and I'll do it within 30 days. I may need to keep amounts and dates of payments for my legal records.",
          "If you think I've handled your information wrongly, please tell me first. You can also complain to the data protection authority where you live (in Saudi Arabia, SDAIA under the Personal Data Protection Law).",
        ],
      },
      {
        heading: "Changes",
        body: ["If I change this policy, I'll update the date at the top. Last updated {updated}."],
      },
    ],
  },
  ar: {
    title: "سياسة الخصوصية",
    intro:
      "توضح هذه الصفحة المعلومات التي أجمعها عند استخدامك لهذا الموقع، ولماذا، ومن يتعامل معها غيري، ومدة احتفاظي بها، وما يمكنك أن تطلبه مني بشأنها. أنا شخص واحد وأحاول أن تكون الأمور بسيطة قدر الإمكان.",
    sections: [
      {
        heading: "من أنا",
        body: [
          "يدير Tech-Hub Launch شخص واحد مقيم في {location}، وأنا المسؤول عن المعلومات الموضحة هنا. تواصل معي عبر {email} أو على ديسكورد ({discord}) بخصوص أي شيء في هذه السياسة.",
        ],
      },
      {
        heading: "ما الذي أجمعه",
        body: [
          "عند طلب موقع أو تصميم مجاني: اسم نشاطك، واسمك (اختياري)، ووسيلة التواصل التي تختارها (اسم المستخدم في ديسكورد أو رقم واتساب أو البريد الإلكتروني)، وبريد للإيصالات إن أعطيتني إياه، وملاحظاتك، واختياراتك وإجمالي الطلب، والعملة التي عرضت بها الأسعار.",
          "إذا أرسلت ملفات مع طلب التصميم المجاني أو في صفحة حالة طلبك (شعار أو صور)، أحفظها بشكل خاص ولا يستطيع فتحها أحد غيري، وتُحذف مع الطلب الذي تتبعه.",
          "عند الدفع، يتولى PayPal عملية الدفع، وأسجّل فقط المبلغ والتاريخ ورقم العملية في PayPal.",
          "لمنع الرسائل المزعجة، تتحقق نماذج الطلب من بصمة مؤقتة ومشفرة لعنوان IP الخاص بك (لا يُحفظ العنوان نفسه أبدًا)، وقد تستخدم Cloudflare Turnstile للتحقق من أن متصفحك حقيقي.",
          "أحصي زيارات الصفحات وخطوات نموذج الطلب عبر Vercel Web Analytics، وهو لا يستخدم ملفات تعريف الارتباط ولا يحدد هويتك.",
          "يحتفظ متصفحك بطلبك غير المرسل وعملتك ومظهرك المفضل على جهازك أنت، حتى لا تضيع عند تحديث الصفحة. ولا تصلني هذه المعلومات حتى ترسل الطلب.",
        ],
      },
      {
        heading: "لماذا أستخدمها",
        body: [
          "للرد عليك، وتجهيز موقعك وتسليمه، وإرسال روابط الدفع والإيصالات والتحديثات، والاحتفاظ بالسجلات التي يجب على أي نشاط تجاري الاحتفاظ بها. والأساس النظامي هو اتخاذ الخطوات التي طلبتها قبل اتفاقنا وبموجبه، ومصلحتي المشروعة في إدارة النشاط ومنع إساءة الاستخدام، وموافقتك حين أطلبها (مثل نشر رأيك).",
          "لا أبيع معلوماتك، ولا أستخدمها في الإعلانات.",
        ],
      },
      {
        heading: "من يتعامل معها غيري",
        body: [
          "تعالج هذه الخدمات المعلومات نيابةً عني ولغرض تشغيل هذا الموقع فقط: Vercel (الاستضافة)، وNeon (قاعدة البيانات، مخزنة في فرانكفورت بألمانيا)، وResend (البريد الإلكتروني)، وDiscord (تنبيهات لي بالطلبات الجديدة)، وCloudflare (التحقق من الرسائل المزعجة والنطاق)، وSentry (تقارير الأخطاء بعد حذف البيانات الشخصية). ويعالج PayPal المدفوعات وفق سياسة الخصوصية الخاصة به.",
          "بعض هذه الشركات مقرها في الولايات المتحدة، لذا قد تُعالج معلوماتك خارج بلدك. ولا أستخدم إلا مزودين يحمونها بضمانات معترف بها.",
        ],
      },
      {
        heading: "مدة الاحتفاظ",
        body: [
          "الطلبات المرفوضة والملغاة: تُحذف بعد {closedMonths} شهرًا. طلبات التصميم المجاني: تُحذف بعد {leadMonths} شهرًا. الطلبات المكتملة: تُمحى بياناتك الشخصية بعد {paidYears} سنوات، ولا تبقى إلا المبالغ لحساباتي. بصمات التحقق من الرسائل المزعجة: يومان. النسخ الاحتياطية: 30 يومًا.",
        ],
      },
      {
        heading: "خياراتك",
        body: [
          "يمكنك أن تطلب نسخة من المعلومات التي أحتفظ بها عنك، أو تصحيحها، أو حذفها. راسلني وسأنفذ ذلك خلال 30 يومًا. قد أحتاج إلى الاحتفاظ بمبالغ المدفوعات وتواريخها لسجلاتي النظامية.",
          "إذا رأيت أنني تعاملت مع معلوماتك بشكل خاطئ، أخبرني أولًا من فضلك. ويمكنك أيضًا تقديم شكوى إلى جهة حماية البيانات في بلدك (في المملكة العربية السعودية: سدايا وفق نظام حماية البيانات الشخصية).",
        ],
      },
      {
        heading: "التغييرات",
        body: ["إذا غيّرت هذه السياسة، سأحدّث التاريخ في أعلاها. آخر تحديث {updated}."],
      },
    ],
  },
};

export const TERMS: Record<"en" | "ar", LegalDoc> = {
  en: {
    title: "Terms",
    intro:
      "These are the terms for websites I build for you. They're written plainly on purpose. By sending an order, you agree to them. If anything here doesn't suit you, message me before you order.",
    sections: [
      {
        heading: "Your order and the price",
        body: [
          "Sending an order is a request, not a purchase. I review it and either approve it, ask you a question first, or decline it. Nothing is charged when you send it.",
          "The price shown when you order is the price you pay. It doesn't change unless you ask for something extra, in which case I give you a fixed price for the addition before doing it.",
          "Prices are in US dollars. Amounts shown in other currencies are approximate and for your information only.",
        ],
      },
      {
        heading: "Payment",
        body: [
          "You pay through PayPal, in US dollars: {deposit}% of the total once I approve your order, and the rest when your site is live. Choose PayPal's “Goods and services” option so your payment is protected.",
          "I start work once the deposit has arrived. Your site goes live, or is handed over, once the final payment has arrived.",
          "The care plan is paid monthly from the month after launch. You can stop it at any time by telling me; it ends at the end of the month you've paid for.",
        ],
      },
      {
        heading: "Timing",
        body: [
          "Each website type shows its usual delivery time. It's an estimate, counted from when the deposit arrives and I have what I need from you (text, logo, photos, access to your domain). Rush delivery halves the usual time.",
        ],
      },
      {
        heading: "Changes and approvals",
        body: [
          "The first design includes {designRounds} rounds of changes, and the built site includes {buildRounds} round of changes. Further changes, or changes that add new pages or features, are quoted at a fixed price first.",
        ],
      },
      {
        heading: "Cancelling",
        body: [
          "You can cancel at any time. If I haven't started work yet, I refund your deposit in full. Once I've sent you the first design, the deposit isn't refundable, because it covers the work already done. You never pay the final amount for a site you didn't receive.",
          "I can cancel if we can't agree on the work or you don't reply for 30 days. If I cancel before delivering, I refund what you paid for work not done.",
        ],
      },
      {
        heading: "Your content",
        body: [
          "You're responsible for the text, logos, photos and other material you give me, and for having the right to use them. I'll write text for you if you add that extra.",
        ],
      },
      {
        heading: "Ownership",
        body: [
          "Once you've paid in full, the website and its design are yours, and the domain is registered in your name. If you ever want to move on, I hand everything over.",
          "I'll only show your site in my portfolio if you give me permission.",
          "Third-party tools I use to build your site (for example, a booking service or a font) stay under their own licences, and some may have their own fees. I'll tell you before using anything that costs extra.",
        ],
      },
      {
        heading: "If something goes wrong",
        body: [
          "If something I built doesn't work as described in your order, tell me and I'll fix it at no cost.",
          "As far as the law allows, my total responsibility for any problem is limited to the amount you paid me for that order. I'm not responsible for losses caused by services outside my control, such as hosting outages or payment providers.",
        ],
      },
      {
        heading: "Law",
        body: [
          "These terms are governed by the laws of the Kingdom of Saudi Arabia. Last updated {updated}.",
        ],
      },
    ],
  },
  ar: {
    title: "الشروط",
    intro:
      "هذه شروط المواقع التي أبنيها لك، وقد كُتبت بلغة بسيطة عن قصد. بإرسالك الطلب فإنك توافق عليها. وإن لم يناسبك شيء منها، راسلني قبل أن تطلب.",
    sections: [
      {
        heading: "طلبك والسعر",
        body: [
          "إرسال الطلب طلبٌ وليس شراءً. أراجعه ثم أوافق عليه، أو أسألك سؤالًا أولًا، أو أعتذر عنه. ولا يُخصم أي مبلغ عند إرساله.",
          "السعر الظاهر عند الطلب هو ما تدفعه. لا يتغير إلا إذا طلبت شيئًا إضافيًا، وحينها أعطيك سعرًا ثابتًا للإضافة قبل تنفيذها.",
          "الأسعار بالدولار الأمريكي، والمبالغ المعروضة بعملات أخرى تقريبية وللعلم فقط.",
        ],
      },
      {
        heading: "الدفع",
        body: [
          "تدفع عبر PayPal بالدولار الأمريكي: {deposit}% من الإجمالي بعد موافقتي على طلبك، والباقي عند إطلاق موقعك. اختر خيار «سلع وخدمات» في PayPal لتكون دفعتك محمية.",
          "أبدأ العمل بعد وصول الدفعة الأولى، ويُطلق موقعك أو يُسلَّم لك بعد وصول الدفعة الأخيرة.",
          "تُدفع خطة الرعاية شهريًا بدءًا من الشهر التالي للإطلاق. يمكنك إيقافها في أي وقت بإبلاغي، وتنتهي بنهاية الشهر المدفوع.",
        ],
      },
      {
        heading: "المدة",
        body: [
          "يظهر بجانب كل نوع موقع وقت التسليم المعتاد. وهو تقدير يُحسب من وصول الدفعة الأولى وحصولي على ما أحتاجه منك (النصوص والشعار والصور والوصول إلى نطاقك). والتسليم المستعجل يختصر المدة إلى النصف.",
        ],
      },
      {
        heading: "التعديلات والموافقات",
        body: [
          "يشمل التصميم الأول {designRounds} جولات من التعديلات، ويشمل الموقع بعد بنائه {buildRounds} جولة تعديل. وأي تعديلات إضافية، أو تعديلات تضيف صفحات أو ميزات جديدة، أعطيك سعرًا ثابتًا لها أولًا.",
        ],
      },
      {
        heading: "الإلغاء",
        body: [
          "يمكنك الإلغاء في أي وقت. إذا لم أبدأ العمل بعد، أعيد لك الدفعة الأولى كاملة. وبعد أن أرسل لك التصميم الأول لا تُسترد الدفعة الأولى، لأنها تغطي العمل المنجز. ولن تدفع المبلغ الأخير أبدًا مقابل موقع لم تستلمه.",
          "يمكنني الإلغاء إذا لم نتفق على العمل أو لم ترد لمدة 30 يومًا. وإذا ألغيت قبل التسليم، أعيد لك ما دفعته مقابل العمل غير المنجز.",
        ],
      },
      {
        heading: "محتواك",
        body: [
          "أنت مسؤول عن النصوص والشعارات والصور وأي مواد تعطيني إياها، وعن امتلاكك حق استخدامها. وأكتب لك النصوص إذا أضفت هذه الإضافة.",
        ],
      },
      {
        heading: "الملكية",
        body: [
          "بعد أن تدفع المبلغ كاملًا، يصبح الموقع وتصميمه ملكًا لك، ويُسجَّل النطاق باسمك. وإذا أردت الانتقال يومًا ما، أسلّمك كل شيء.",
          "لن أعرض موقعك في معرض أعمالي إلا بإذنك.",
          "الأدوات الخارجية التي أستخدمها لبناء موقعك (مثل خدمة حجوزات أو خط) تبقى خاضعة لتراخيصها، وقد يكون لبعضها رسوم خاصة. وسأخبرك قبل استخدام أي شيء بتكلفة إضافية.",
        ],
      },
      {
        heading: "إذا حدثت مشكلة",
        body: [
          "إذا لم يعمل شيء بنيته كما هو موضح في طلبك، أخبرني وسأصلحه دون مقابل.",
          "وفي حدود ما يسمح به النظام، تقتصر مسؤوليتي الكاملة عن أي مشكلة على المبلغ الذي دفعته لي مقابل ذلك الطلب. ولست مسؤولًا عن خسائر تسببها خدمات خارجة عن سيطرتي، مثل انقطاع الاستضافة أو مزودي الدفع.",
        ],
      },
      {
        heading: "النظام المطبق",
        body: ["تخضع هذه الشروط لأنظمة المملكة العربية السعودية. آخر تحديث {updated}."],
      },
    ],
  },
};
