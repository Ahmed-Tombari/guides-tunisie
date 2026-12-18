import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import { randomBytes } from "crypto";

const prisma = new PrismaClient();
const L = (fr: string, ar: string, en: string, de: string) => ({ fr, ar, en, de });
const img = (file: string) => `/tunisia/${file}`;

const LEGAL: Record<string, { title: Record<string,string>; body: Record<string,string> }> = {
  privacy: {
    title: {"fr": "Politique de confidentialité", "en": "Privacy policy", "de": "Datenschutzerklärung", "ar": "سياسة الخصوصية"},
    body: {
      fr: "## Qui est responsable de vos données ?\nWalid Chabbani, guide touristique professionnel — [adresse / numéro d'immatriculation à compléter]. Contact : walid@guides-tunisie.tn.\n\n## Quelles données collectons-nous ?\nUniquement ce que vous nous donnez : vos messages et demandes d'appel (nom, e-mail, téléphone, pays, message), votre compte (nom, e-mail, mot de passe chiffré, pays) et vos avis. Avec votre accord, des statistiques de visite anonymes : pays approximatif, pages vues, appareil, source de la visite. Votre adresse IP n'est pas enregistrée dans les statistiques.\n\n## Pourquoi et sur quelle base ?\nRépondre à vos demandes (mesures précontractuelles), gérer votre compte et publier vos avis (votre consentement), mesurer l'audience (votre consentement, révocable à tout moment), sécuriser le site (intérêt légitime).\n\n## Combien de temps ?\n- Statistiques de visite : 13 mois.\n- Demandes de contact et d'appel : 24 mois.\n- Journaux d'administration : 24 mois.\n- Compte et avis : jusqu'à la suppression de votre compte.\n\n## Qui reçoit vos données ?\nNos prestataires techniques, uniquement pour faire fonctionner le site : hébergement, base de données, stockage d'images, envoi d'e-mails. [Liste des prestataires à compléter.] Nous ne vendons aucune donnée.\n\n## Vos droits\nDepuis votre compte, vous pouvez consulter, exporter et supprimer vos données. Vous pouvez retirer votre consentement via « Paramètres des cookies » en bas de page, ou nous écrire. Vous pouvez aussi saisir l'autorité de protection des données de votre pays.",
      en: "## Who is responsible for your data?\nWalid Chabbani, professional tourist guide — [address / registration number to be completed]. Contact: walid@guides-tunisie.tn.\n\n## What data do we collect?\nOnly what you give us: your messages and call requests (name, email, phone, country, message), your account (name, email, encrypted password, country) and your reviews. With your consent, anonymous visit statistics: approximate country, pages viewed, device, visit source. Your IP address is not stored in the statistics.\n\n## Why, and on what basis?\nTo answer your requests (pre-contractual steps), to manage your account and publish your reviews (your consent), to measure audience (your consent, which you can withdraw at any time), and to keep the site secure (legitimate interest).\n\n## How long do we keep it?\n- Visit statistics: 13 months.\n- Contact and call requests: 24 months.\n- Administration logs: 24 months.\n- Account and reviews: until you delete your account.\n\n## Who receives your data?\nOur technical providers, only to run the site: hosting, database, image storage, email delivery. [List of providers to be completed.] We never sell data.\n\n## Your rights\nFrom your account you can view, export and delete your data. You can withdraw your consent through “Cookie settings” at the bottom of any page, or write to us. You may also complain to the data-protection authority of your country.",
      de: "## Wer ist verantwortlich?\nWalid Chabbani, professioneller Reiseführer — [Adresse / Registernummer bitte ergänzen]. Kontakt: walid@guides-tunisie.tn.\n\n## Welche Daten erheben wir?\nNur das, was Sie uns mitteilen: Nachrichten und Anrufanfragen (Name, E-Mail, Telefon, Land, Nachricht), Ihr Konto (Name, E-Mail, verschlüsseltes Passwort, Land) und Ihre Bewertungen. Mit Ihrer Einwilligung anonyme Besuchsstatistiken: ungefähres Land, aufgerufene Seiten, Gerät, Herkunft des Besuchs. IP-Adressen werden nicht in den Statistiken gespeichert.\n\n## Wozu und auf welcher Grundlage?\nBeantwortung Ihrer Anfragen (vorvertragliche Maßnahmen), Verwaltung Ihres Kontos und Veröffentlichung Ihrer Bewertungen (Ihre Einwilligung), Reichweitenmessung (Ihre Einwilligung, jederzeit widerruflich), Sicherheit der Website (berechtigtes Interesse).\n\n## Wie lange speichern wir die Daten?\n- Besuchsstatistiken: 13 Monate.\n- Kontakt- und Anrufanfragen: 24 Monate.\n- Administrationsprotokolle: 24 Monate.\n- Konto und Bewertungen: bis zur Löschung Ihres Kontos.\n\n## Wer erhält Ihre Daten?\nUnsere technischen Dienstleister, ausschließlich für den Betrieb der Website: Hosting, Datenbank, Bildspeicher, E-Mail-Versand. [Liste der Dienstleister bitte ergänzen.] Wir verkaufen keine Daten.\n\n## Ihre Rechte\nIn Ihrem Konto können Sie Ihre Daten einsehen, exportieren und löschen. Ihre Einwilligung widerrufen Sie über „Cookie-Einstellungen“ am Seitenende, oder schreiben Sie uns. Sie können sich außerdem bei der Datenschutzbehörde Ihres Landes beschweren.",
      ar: "## من المسؤول عن بياناتك؟\nوليد الشباني، دليل سياحي محترف — [العنوان / رقم التسجيل يُستكمل]. للتواصل: walid@guides-tunisie.tn.\n\n## ما البيانات التي نجمعها؟\nفقط ما تقدّمه لنا: رسائلك وطلبات المكالمات (الاسم، البريد الإلكتروني، الهاتف، البلد، الرسالة)، وحسابك (الاسم، البريد، كلمة مرور مشفّرة، البلد)، وآراؤك. وبموافقتك، إحصاءات زيارة مجهولة: البلد التقريبي، الصفحات المعروضة، الجهاز، مصدر الزيارة. لا نحفظ عنوان IP في الإحصاءات.\n\n## لماذا وعلى أي أساس؟\nللردّ على طلباتك (إجراءات تسبق التعاقد)، ولإدارة حسابك ونشر آرائك (موافقتك)، ولقياس عدد الزوار (موافقتك، ويمكن سحبها في أي وقت)، ولحماية الموقع (مصلحة مشروعة).\n\n## كم من الوقت نحتفظ بها؟\n- إحصاءات الزيارة: 13 شهرًا.\n- طلبات التواصل والمكالمات: 24 شهرًا.\n- سجلّات الإدارة: 24 شهرًا.\n- الحساب والآراء: حتى حذف حسابك.\n\n## من يتلقى بياناتك؟\nمزوّدو الخدمات التقنية لدينا، فقط لتشغيل الموقع: الاستضافة، قاعدة البيانات، تخزين الصور، إرسال البريد. [قائمة المزوّدين تُستكمل.] لا نبيع أي بيانات.\n\n## حقوقك\nيمكنك من حسابك الاطلاع على بياناتك وتصديرها وحذفها. ويمكنك سحب موافقتك عبر «إعدادات ملفات تعريف الارتباط» أسفل الصفحة، أو مراسلتنا. ويمكنك أيضًا تقديم شكوى إلى هيئة حماية البيانات في بلدك.",
    },
  },
  cookies: {
    title: {"fr": "Politique des cookies", "en": "Cookie policy", "de": "Cookie-Richtlinie", "ar": "سياسة ملفات تعريف الارتباط"},
    body: {
      fr: "## Qu'est-ce qu'un cookie ?\nUn petit fichier enregistré sur votre appareil par le site que vous visitez.\n\n## Cookies nécessaires (toujours actifs)\n- gt_lang : mémorise votre langue (1 an).\n- gt_consent : mémorise votre choix sur les cookies (6 mois).\n- gt_visitor : vous garde connecté à votre compte (14 jours).\n\n## Cookies de mesure d'audience (uniquement avec votre accord)\n- gt_vid : identifiant anonyme aléatoire servant à compter les visiteurs (13 mois). Il ne contient ni nom ni e-mail.\n\n## Gérer vos choix\nUtilisez « Paramètres des cookies » en bas de page pour changer d'avis à tout moment. Nous respectons aussi le signal « Ne pas suivre » / Global Privacy Control de votre navigateur.",
      en: "## What is a cookie?\nA small file saved on your device by the website you visit.\n\n## Necessary cookies (always on)\n- gt_lang: remembers your language (1 year).\n- gt_consent: remembers your cookie choice (6 months).\n- gt_visitor: keeps you signed in to your account (14 days).\n\n## Audience-measurement cookies (only with your consent)\n- gt_vid: a random anonymous identifier used to count visitors (13 months). It contains no name or email.\n\n## Managing your choices\nUse “Cookie settings” at the bottom of any page to change your mind at any time. We also respect your browser's Do Not Track / Global Privacy Control signal.",
      de: "## Was ist ein Cookie?\nEine kleine Datei, die von der besuchten Website auf Ihrem Gerät gespeichert wird.\n\n## Notwendige Cookies (immer aktiv)\n- gt_lang: merkt sich Ihre Sprache (1 Jahr).\n- gt_consent: merkt sich Ihre Cookie-Auswahl (6 Monate).\n- gt_visitor: hält Sie in Ihrem Konto angemeldet (14 Tage).\n\n## Cookies zur Reichweitenmessung (nur mit Ihrer Einwilligung)\n- gt_vid: zufällige anonyme Kennung zum Zählen der Besucher (13 Monate). Sie enthält weder Name noch E-Mail.\n\n## Auswahl verwalten\nÜber „Cookie-Einstellungen“ am Seitenende können Sie Ihre Entscheidung jederzeit ändern. Wir beachten außerdem das Signal „Do Not Track“ / Global Privacy Control Ihres Browsers.",
      ar: "## ما هو ملف تعريف الارتباط؟\nملف صغير يحفظه الموقع الذي تزوره على جهازك.\n\n## ملفات ضرورية (مفعّلة دائمًا)\n- gt_lang: يحفظ لغتك (سنة واحدة).\n- gt_consent: يحفظ اختيارك بشأن الملفات (6 أشهر).\n- gt_visitor: يُبقيك مسجّلًا في حسابك (14 يومًا).\n\n## ملفات قياس الزيارات (بموافقتك فقط)\n- gt_vid: معرّف عشوائي مجهول لعدّ الزوار (13 شهرًا). لا يحتوي على اسم ولا بريد إلكتروني.\n\n## إدارة اختياراتك\nاستخدم «إعدادات ملفات تعريف الارتباط» أسفل الصفحة لتغيير قرارك في أي وقت. كما نحترم إشارة «عدم التتبّع» / Global Privacy Control في متصفحك.",
    },
  },
  terms: {
    title: {"fr": "Conditions d'utilisation", "en": "Terms of use", "de": "Nutzungsbedingungen", "ar": "الشروط والأحكام"},
    body: {
      fr: "## Objet\nCe site présente les services de guide touristique de Walid Chabbani.\n\n## Demandes et réservations\nUn message ou une demande d'appel n'est pas une réservation. Une prestation n'est confirmée qu'après accord écrit de Walid.\n\n## Prix\nLes prix affichés sont indicatifs (« à partir de ») et peuvent varier selon la taille du groupe, la saison et les options. Le prix final est confirmé avant la prestation.\n\n## Avis\nLes avis sont publiés après modération. Ils doivent être honnêtes, respectueux et refléter une expérience réelle. Nous pouvons refuser ou retirer un avis qui ne respecte pas ces règles.\n\n## Responsabilité et droit applicable\n[Conditions d'annulation, limitation de responsabilité et droit applicable à compléter avec un conseiller juridique.]\n\n## Contact\nwalid@guides-tunisie.tn",
      en: "## Purpose\nThis website presents the tourist-guide services of Walid Chabbani.\n\n## Requests and bookings\nA message or call request is not a booking. A service is only confirmed after Walid's written agreement.\n\n## Prices\nDisplayed prices are indicative (“from”) and may vary with group size, season and options. The final price is confirmed before the service.\n\n## Reviews\nReviews are published after moderation. They must be honest, respectful and based on a real experience. We may refuse or remove a review that breaks these rules.\n\n## Liability and governing law\n[Cancellation terms, limitation of liability and governing law to be completed with legal advice.]\n\n## Contact\nwalid@guides-tunisie.tn",
      de: "## Gegenstand\nDiese Website stellt die Reiseführer-Leistungen von Walid Chabbani vor.\n\n## Anfragen und Buchungen\nEine Nachricht oder Anrufanfrage ist keine Buchung. Eine Leistung gilt erst nach schriftlicher Bestätigung durch Walid als vereinbart.\n\n## Preise\nAngezeigte Preise sind Richtpreise („ab“) und können je nach Gruppengröße, Saison und Optionen variieren. Der Endpreis wird vor der Leistung bestätigt.\n\n## Bewertungen\nBewertungen werden nach Moderation veröffentlicht. Sie müssen ehrlich, respektvoll und auf einer echten Erfahrung beruhen. Wir können Bewertungen ablehnen oder entfernen, die gegen diese Regeln verstoßen.\n\n## Haftung und anwendbares Recht\n[Stornobedingungen, Haftungsbeschränkung und anwendbares Recht bitte mit einem Rechtsberater ergänzen.]\n\n## Kontakt\nwalid@guides-tunisie.tn",
      ar: "## الغرض\nيقدّم هذا الموقع خدمات الإرشاد السياحي التي يقدّمها وليد الشباني.\n\n## الطلبات والحجوزات\nالرسالة أو طلب المكالمة ليس حجزًا. لا تُعدّ الخدمة مؤكّدة إلا بعد موافقة وليد الكتابية.\n\n## الأسعار\nالأسعار المعروضة استرشادية («ابتداءً من») وقد تختلف حسب حجم المجموعة والموسم والخيارات. يُؤكَّد السعر النهائي قبل تقديم الخدمة.\n\n## الآراء\nتُنشر الآراء بعد المراجعة. يجب أن تكون صادقة ومحترمة وتعكس تجربة حقيقية. يجوز لنا رفض أو إزالة أي رأي يخالف هذه القواعد.\n\n## المسؤولية والقانون المطبّق\n[شروط الإلغاء وحدود المسؤولية والقانون المطبّق تُستكمل بمشورة قانونية.]\n\n## التواصل\nwalid@guides-tunisie.tn",
    },
  },
};

async function main() {
  const adminEmail = "walid@guides-tunisie.tn";
  const generated = !process.env.ADMIN_PASSWORD;
  if (process.env.ADMIN_PASSWORD && process.env.ADMIN_PASSWORD.length < 12) throw new Error("ADMIN_PASSWORD must be at least 12 characters");
  const adminPassword = process.env.ADMIN_PASSWORD ?? randomBytes(9).toString("base64url");

  await prisma.user.upsert({
    where: { email: adminEmail },
    update: {},
    create: {
      name: "Walid Chabbani",
      email: adminEmail,
      password: await bcrypt.hash(adminPassword, 12),
      role: "SUPER_ADMIN",
      verified: true,
    },
  });

  await prisma.profile.upsert({
    where: { id: 1 },
    update: {},
    create: {
      id: 1,
      fullName: "Walid Chabbani",
      title: L("Guide touristique", "دليل سياحي", "Tourist guide", "Reiseführer"),
      heroLead: L(
        "Votre guide personnel pour une Tunisie authentique : histoire, médinas, désert et rencontres, dans votre langue.",
        "دليلك الشخصي لاكتشاف تونس الأصيلة: التاريخ، المدن العتيقة، الصحراء ولقاءات حقيقية، وبلغتك.",
        "Your personal guide to an authentic Tunisia: history, medinas, desert and real encounters, in your own language.",
        "Ihr persönlicher Reiseführer für das authentische Tunesien: Geschichte, Medinas, Wüste und echte Begegnungen, in Ihrer Sprache."
      ),
      about: L(
        "Je m'appelle Walid Chabbani, guide touristique professionnel basé en Tunisie depuis plus de douze ans.",
        "أنا وليد الشباني، دليل سياحي محترف في تونس منذ أكثر من اثني عشر عامًا.",
        "I'm Walid Chabbani, a professional tourist guide based in Tunisia for more than twelve years.",
        "Ich bin Walid Chabbani, seit über zwölf Jahren professioneller Reiseführer in Tunesien."
      ),
    },
  });

  // Demo destinations, tours and reviews (with invented customer names) exist only to preview the site.
  // NEVER seed them on the real website: set SEED_DEMO=false.
  const demo = process.env.SEED_DEMO !== "false";
  if (demo) {
  const dests = [
    {
      slug: "sidi-bou-said",
      slugs: { fr: "sidi-bou-said", en: "sidi-bou-said", de: "sidi-bou-said", ar: "سيدي-بوسعيد" },
      region: "Tunis · UNESCO 2026",
      image: img("sidi-bou-said-lane.jpg"),
      fromPrice: 45,
      name: L("Sidi Bou Saïd", "سيدي بوسعيد", "Sidi Bou Said", "Sidi Bou Said"),
      summary: L(
        "Village perché inscrit à l'UNESCO en 2026, né autour du saint soufi Abou Saïd al-Béji (1156–1231) et célèbre pour son architecture bleue et blanche.",
        "قرية معلّقة على الجرف أُدرجت في قائمة اليونسكو سنة 2026، نشأت حول مقام الولي الصوفي أبي سعيد الباجي (1156–1231) وتشتهر بعمارتها الزرقاء والبيضاء.",
        "Cliffside village inscribed by UNESCO in 2026, founded around Sufi master Abu Said al-Baji (1156–1231) and iconic for its blue-and-white architecture.",
        "2026 von der UNESCO aufgenommenes Klippendorf, entstanden um den Sufi-Gelehrten Abu Said al-Baji (1156–1231) mit berühmter blau-weißer Architektur."
      ),
      description: L(
        "Perché à une vingtaine de kilomètres au nord-est de Tunis sur l'ancien promontoire de Jabal el-Menar (« montagne du feu »), Sidi Bou Saïd fut jadis un point de guet carthaginois puis romain avant de prendre le nom du maître soufi Abou Saïd ibn Khalef ibn Yahya al-Tamimi al-Béji (1156–1231), qui s'y retira au XIIIe siècle et y fut inhumé.\n\nAu XVIIIe siècle, les notables et gouverneurs ottomans de Tunis y firent bâtir de somptueuses résidences d'été. Au début du XXe siècle, le peintre et musicologue français Baron Rodolphe d'Erlanger (1872–1932) érigea le palais Ennejma Ezzahra (1912–1922) — devenu en 1991 le Centre des Musiques Arabes et Méditerranéennes — et contribua à codifier l'harmonie blanche et bleue qui fait la renommée du village, inspirant Paul Klee, August Macke et l'École de Tunis.\n\nLe 25 juillet 2026, lors de la 48e session du Comité du patrimoine mondial à Busan, le village de Sidi Bou Saïd (76,54 ha) a été inscrit à titre indépendant sur la liste du patrimoine mondial de l'UNESCO (critère iii) pour la symbiose exceptionnelle entre autorité spirituelle et patrimoine architectural méditerranéen.",
        "يقع سيدي بوسعيد على بُعد نحو 20 كم شمال شرق تونس فوق هضبة «جبل المنار» التي كانت نقطة مراقبة قرطاجية ثم رومانية، قبل أن يحمل اسم العالم الصوفي أبي سعيد خلف بن يحيى التميمي الباجي (1156–1231) الذي اعتزل فيه للعبادة والتدريس ودُفن به.\n\nفي القرن الثامن عشر، شيّد أعيان تونس وحكامها العثمانيون قصورًا ومنازل صيفية فاخرة على هذه المرتفعات. وفي بداية القرن العشرين، بنى الرسام وعالم الموسيقى الفرنسي البارون رودولف ديرلانجي (1872–1932) قصر «النجمة الزهراء» (1912–1922) الذي تحوّل منذ سنة 1991 إلى مركز الموسيقى العربية والمتوسطية، وساهم في ترسيخ التناسق الأبيض والأزرق الذي استقطب فنانين عالميين أمثال بول كلي وأوغست ماك ومدرسة تونس.\n\nوفي 25 يوليو 2026، وخلال الدورة الثامنة والأربعين للجنة التراث العالمي في بوسان، أُدرجت قرية سيدي بوسعيد (76,54 هكتارًا) بشكل مستقل في قائمة التراث العالمي لليونسكو (المعيار الثالث) تقديرًا لقيمتها الروحية والمعمارية الفريدة.",
        "Perched 20 km northeast of Tunis on the ancient headland of Jabal el-Menar ('Mountain of the Fire Tower'), Sidi Bou Said served as a Carthaginian and Roman lookout before taking the name of Sufi scholar Abu Said ibn Khalef al-Tamimi al-Baji (1156–1231), who established a spiritual sanctuary here and was buried on the hill.\n\nIn the 18th century, wealthy Tunisians and Ottoman governors built summer villas overlooking the Gulf of Tunis. Between 1912 and 1922, French painter and musicologist Baron Rodolphe d'Erlanger (1872–1932) built the Ennejma Ezzahra palace — since 1991 the Centre for Arabic and Mediterranean Music — and championed the village's iconic white-and-blue palette, inspiring Paul Klee, August Macke, and the École de Tunis painters.\n\nOn July 25, 2026, at the 48th session of the World Heritage Committee in Busan, the village of Sidi Bou Said (76.54 ha) was independently inscribed on the UNESCO World Heritage List under Criterion (iii) for its unique synthesis of Sufi spiritual heritage and Mediterranean urban harmony.",
        "Rund 20 km nordöstlich von Tunis auf dem antiken Vorgebirge Dschebel el-Menar („Feuerberg“) gelegen, diente Sidi Bou Said bereits Karthagern und Römern als Aussichtspunkt. Seinen Namen trägt das Dorf vom Sufi-Gelehrten Abu Said ibn Khalef al-Tamimi al-Baji (1156–1231), der hier im 13. Jahrhundert eine Einsiedelei gründete.\n\nIm 18. Jahrhundert errichteten wohlhabende Tunisier und osmanische Gouverneure hier Sommerresidenzen. Von 1912 bis 1922 ließ Baron Rodolphe d'Erlanger (1872–1932) den Palast Ennejma Ezzahra erbauen — seit 1991 das Zentrum für Arabische und Mediterrane Musik — und prägte die berühmte weiß-blaue Farbgestaltung, die Künstler wie Paul Klee und August Macke anzog.\n\nAm 25. Juli 2026 wurde Sidi Bou Said (76,54 ha) auf der 48. Sitzung des Welterbekomitees in Busan eigenständig in die UNESCO-Welterbeliste aufgenommen (Kriterium iii)."
      ),
    },
    {
      slug: "el-jem",
      slugs: { fr: "el-jem", en: "el-jem", de: "el-jem", ar: "الجم" },
      region: "Sahel · UNESCO 1979",
      image: img("el-jem-aerial.jpg"),
      fromPrice: 85,
      name: L("El Jem", "الجم", "El Jem", "El Jem"),
      summary: L(
        "Amphithéâtre romain de Thysdrus bâti vers 238 apr. J.-C. (148 × 122 m, 36 m de haut, ~35 000 places), inscrit à l'UNESCO dès 1979.",
        "مسرح ثيسدروس الروماني المبنِيّ نحو 238 م (148 × 122 م، ارتفاع 36 م، سعة نحو 35,000 متفرّج)، مُدرج لدى اليونسكو منذ 1979.",
        "Roman amphitheatre of Thysdrus built around 238 AD (148 × 122 m, 36 m high, ~35,000 seats), inscribed by UNESCO in 1979.",
        "Römisches Amphitheater von Thysdrus, erbaut um 238 n. Chr. (148 × 122 m, 36 m hoch, ca. 35.000 Plätze), seit 1979 UNESCO-Welterbe."
      ),
      description: L(
        "Érigé vers 238 apr. J.-C. dans la riche cité romaine de Thysdrus — dont la prospérité reposait sur le commerce de l'huile d'olive — l'amphithéâtre d'El Jem est attribué à l'initiative du proconsul et empereur Gordien III. Bâti en pierre de taille sur un terrain plat, sans appui naturel sur une colline, il reprend le modèle architectural du Colisée de Rome.\n\nAvec des dimensions monumentales de 148 mètres de long sur 122 mètres de large et une hauteur de 36 mètres, il pouvait accueillir jusqu'à 35 000 spectateurs pour des combats de gladiateurs, des chasses d'animaux sauvages et des spectacles publics. Son arène centrale mesure environ 64 à 65 mètres sur 39 mètres et conserve ses galeries souterraines voûtées où patientaient fauves et gladiateurs.\n\nTransformé en forteresse au Moyen Âge puis éventré par des tirs de canon en 1695 lors de troubles politiques, le monument demeure néanmoins l'un des mieux conservés de l'Antiquité. Inscrit au patrimoine mondial de l'UNESCO en 1979 (zone centrale de 1,37 ha), il incarne l'apogée de l'Afrique romaine.",
        "شُيّد مسرح الجم نحو سنة 238 ميلادية في مدينة «ثيسدروس» الرومانية المزدهرة بفضل تجارة زيت الزيتون، ويُنسب بناؤه إلى القنصل والإمبراطور غورديان الثالث. وبخلاف الكثير من المدرّجات الرومانية، بُني هذا الصرح الحجري الضخم فوق أرض مستوية محاكيًا نموذج الكولوسيوم في روما.\n\nتبلغ أبعاده الخارجية نحو 148 مترًا طولًا و122 مترًا عرضًا وارتفاعه قرابة 36 مترًا، بطاقة استيعاب تُقدّر بنحو 35,000 متفرّج كانوا يتابعون مصارعات المصارعين وعروض الوحوش والسباقات. وتقيس ساحته الداخلية نحو 64 إلى 65 × 39 مترًا مع بقاء الأروقة التحتية المقوّسة بحالة رائعة.\n\nتحوّل المسرح في العصور الوسطى إلى قلعة دفاعية، ثم تضرّر جزء من جداره سنة 1695 إثر قصف مدفعي خلال صراعات سياسية، لكنه بقي من أفضل المدرّجات الرومانية حفظًا في العالم. وقد أُدرج ضمن قائمة التراث العالمي لليونسكو سنة 1979.",
        "Constructed around 238 AD in the prosperous olive-oil hub of ancient Thysdrus — widely linked to Emperor Gordian III — the Amphitheatre of El Jem is the largest Roman amphitheatre in North Africa. Unlike hillside theatres, it rises free-standing on flat ground in direct emulation of Rome's Colosseum.\n\nMeasuring 148 meters long, 122 meters wide, and roughly 36 meters high, it seated up to 35,000 spectators for gladiatorial games, wild-beast hunts, and civic spectacles. Its elliptical arena spans about 64–65 by 39 meters, underlain by strikingly intact vaulted subterranean chambers.\n\nRepurposed as a defensive citadel during the Middle Ages, part of its outer wall was breached by cannon fire in 1695 to dislodge rebels. Despite that scar, it remains one of the best-preserved Roman monuments anywhere and was inscribed as a UNESCO World Heritage Site in 1979.",
        "Das um 238 n. Chr. in der reichen Römerstadt Thysdrus — wohl unter Kaiser Gordian III. — errichtete Amphitheater von El Jem ist das größte seiner Art in Nordafrika. Frei stehend auf flachem Grund erbaut, folgt es direkt dem Vorbild des Kolosseums in Rom.\n\nMit rund 148 Metern Länge, 122 Metern Breite und 36 Metern Höhe fasste es bis zu 35.000 Zuschauer für Gladiatorenkämpfe und Tierhetzen. Die Arena misst etwa 64–65 × 39 Meter; ihre unterirdischen Gewölbegänge sind bis heute eindrucksvoll erhalten.\n\nIm Mittelalter als Festung genutzt und 1695 durch Kanonenbeschuss teilweise beschädigt, gilt es dennoch als eines der besterhaltenen Bauwerke der Antike und wurde 1979 zum UNESCO-Welterbe erklärt."
      ),
    },
    {
      slug: "sahara-douz",
      slugs: { fr: "sahara-douz", en: "sahara-douz", de: "sahara-douz", ar: "الصحراء-ودوز" },
      region: "Sud · Kébili",
      image: img("douz-caravan.jpg"),
      fromPrice: 120,
      name: L("Sahara & Douz", "الصحراء ودوز", "Sahara & Douz", "Sahara & Douz"),
      summary: L(
        "« Porte du Sahara » habitée par la tribu Mrazig, plus de 500 000 palmiers-dattiers et berceau du Festival international du Sahara (né en 1910).",
        "«بوابة الصحراء» وموطن قبيلة المرازيق، تضمّ أكثر من 500 ألف نخلة وتحتضن المهرجان الدولي للصحراء الذي انطلق سنة 1910.",
        "'Gateway to the Sahara' and home to the Mrazig tribe, boasting 500,000+ date palms and the International Festival of the Sahara (founded 1910).",
        "„Tor zur Sahara“ und Heimat der Mrazig mit über 500.000 Dattelpalmen sowie dem Internationalen Sahara-Festival (seit 1910)."
      ),
      description: L(
        "Surnommée la « porte du Sahara », Douz se situe à la lisière septentrionale du Grand Erg Oriental, dans le gouvernorat de Kébili. Ancienne étape majeure des caravanes transsahariennes, la ville vit aujourd'hui au rythme d'une immense oasis comptant plus de 500 000 palmiers producteurs de dattes Deglet Nour.\n\nDouz est le fief historique des Mrazig, une tribu arabo-berbère rattachée aux Banu Sulaym qui a longtemps pratiqué le nomadisme pastoral. Le musée du Sahara préserve leur mémoire : tentes tissées en poil de dromadaire, sellerie traditionnelle, parures et objets du quotidien désertique.\n\nChaque fin décembre depuis 1910 (transformé en festival international en 1967 sous Habib Bourguiba), le Festival international du Sahara rassemble pendant quatre jours des dizaines de milliers de visiteurs autour de courses de méharis, de fantasias équestres, de démonstrations de chasse au sloughi (lévrier du désert), de mariages bédouins reconstitués et de poésie orale.",
        "تُعرف دوز بـ«بوابة الصحراء» وتقع على الحافة الشمالية للعرق الشرقي الكبير بولاية قبلي. كانت قديمًا محطة رئيسية لقوافل التجارة العابرة للصحراء، وهي اليوم قلب واحة شاسعة تضمّ أكثر من 500 ألف نخلة منتجة لأجود تمور «دقلة النور».\n\nتُعدّ دوز الموطن التاريخي لقبيلة المرازيق العربية الأمازيغية المنحدرة من بني سليم، والتي حافظت لقرون على تقاليد الترحال الصحراوي. ويعرض متحف الصحراء بالمدينة خيامًا منسوجة وأدوات الحياة البدوية والملابس التقليدية.\n\nوفي أواخر شهر ديسمبر من كل سنة، تحتضن دوز المهرجان الدولي للصحراء الذي انطلق سنة 1910 كمهرجان للجِمال وتطوّر إلى صيغته الدولية سنة 1967. وعلى مدى أربعة أيام، يشهد المهرجان سباقات المهاري وفروسية الفانتازيا وعروض الصيد بكلاب السلوقي وتجسيد الأعراس البدوية وأمسيات الشعر الشعبي.",
        "Known as the 'Gateway to the Sahara,' Douz lies on the northern edge of the Grand Erg Oriental in Tunisia's Kebili Governorate. Once an essential stop along trans-Saharan caravan routes, today it anchors an oasis of more than 500,000 date palms famous for Deglet Nour harvests.\n\nDouz is the cultural heart of the Mrazig, an Arab-Berber community linked to the Banu Sulaym who historically practiced nomadic desert herding. The local Museum of the Sahara preserves woven tents, camel tack, jewelry, and everyday nomadic artifacts.\n\nEach late December since 1910 — elevated to an international cultural gathering in 1967 under President Habib Bourguiba — the four-day International Festival of the Sahara celebrates desert heritage with mehari camel marathons, horse-cavalry fantasias, sloughi greyhound demonstrations, Bedouin wedding reenactments, and traditional poetry.",
        "Als „Tor zur Sahara“ liegt Douz am Nordrand des Großen Östlichen Erg im Gouvernement Kébili. Einst ein wichtiger Karawanenpunkt, bildet es heute eine Oase mit über 500.000 Dattelpalmen (vor allem Deglet Nour).\n\nDouz ist das Zentrum der Mrazig, eines arabisch-berberischen Stammes mit langer Nomadentradition. Das Sahara-Museum bewahrt Zelte, Sattelzeug und Alltagsgegenstände der Wüstenkultur.\n\nJedes Jahr Ende Dezember feiert das Internationale Sahara-Festival — 1910 gegründet und 1967 unter Habib Bourguiba international ausgerichtet — vier Tage lang Mehari-Kamelrennen, Reiter-Fantasias, Sloughi-Vorführungen, traditionelle Hochzeiten und Wüstenpoesie."
      ),
    },
    {
      slug: "ksar-ghilane",
      slugs: { fr: "ksar-ghilane", en: "ksar-ghilane", de: "ksar-ghilane", ar: "قصر-غيلان" },
      region: "Sud · Limes Tripolitanus",
      image: img("ksar-ghilane-sunset.jpg"),
      fromPrice: 165,
      name: L("Ksar Ghilane", "قصر غيلان", "Ksar Ghilane", "Ksar Ghilane"),
      summary: L(
        "Oasis isolée aux confins du Grand Erg Oriental, source thermale naturelle et vestiges romains de Castellum Tisavar (IIe siècle).",
        "واحة صحراوية على تخوم العرق الشرقي الكبير تضمّ عينًا حرارية طبيعية وأطلال حصن «تيسافار» الروماني من القرن الثاني الميلادي.",
        "Remote oasis on the edge of the Grand Erg Oriental with a natural thermal spring and the 2nd-century Roman fort of Castellum Tisavar.",
        "Abgelegene Oase am Rand des Großen Östlichen Erg mit Thermalquelle und dem römischen Kastell Tisavar (2. Jh. n. Chr.)."
      ),
      description: L(
        "Blottie à la bordure orientale du Grand Erg Oriental, l'oasis de Ksar Ghilane surgit comme un îlot de palmiers au milieu des dunes ocrées. Elle est alimentée par une source artésienne thermale naturelle où les voyageurs se baignent toute l'année face au désert.\n\nÀ environ un kilomètre de la palmeraie se dressent les ruines remarquables de Castellum Tisavar, un fortin romain édifié au IIe siècle apr. J.-C. (au plus tard sous le règne de l'empereur Commode, 180–192) par des soldats de la Legio III Augusta. Ce poste avancé jalonnait le Limes Tripolitanus, le système défensif méridional de l'Empire romain protégeant les pistes caravanières.\n\nLongtemps accessible uniquement par piste en 4×4 ou à dos de dromadaire, Ksar Ghilane est aujourd'hui reliée par route goudronnée depuis Douz et Matmata, tout en conservant le silence saisissant des nuits sahariennes.",
        "تنبثق واحة قصر غيلان على الحافة الشرقية للعرق الشرقي الكبير كجزيرة خضراء من النخيل تحيط بها الكثبان الذهبية. وتغذّي الواحة عين مائية جوفية دافئة طبيعية تمنح الزوار فرصة السباحة في قلب الصحراء على مدار السنة.\n\nوعلى بُعد نحو كيلومتر واحد من النخيل، تنتصب أطلال حصن «كاستيلوم تيسافار» الروماني الذي شُيّد في القرن الثاني الميلادي (في موعد أقصاه عهد الإمبراطور كومودوس، 180–192 م) على يد الفيلق الثالث أوغسطا. وقد شكّل هذا الحصن نقطة مراقبة متقدّمة ضمن خط «الليمس التريبوليتاني» لحماية الحدود الجنوبية للإمبراطورية الرومانية.\n\nوبعد أن ظلّت الواحة لعقود طويلة لا تُبلَغ إلا عبر المسالك الرملية بسيارات الدفع الرباعي أو على ظهور الجمال، باتت اليوم مرتبطة بطريق معبّدة من دوز ومطماطة مع احتفاظها بسكونها الصحراوي الساحر.",
        "Set along the eastern margin of the Grand Erg Oriental, Ksar Ghilane rises like a palm-shaded island amid sweeping ochre dunes. It is nourished by a natural warm artesian spring where travelers swim year-round at the edge of the desert.\n\nAbout one kilometer from the oasis stand the ruins of Castellum Tisavar, a Roman desert fort built by the 2nd century AD (no later than Emperor Commodus, 180–192 AD) by troops of the Legio III Augusta. It formed part of the Limes Tripolitanus — Rome's fortified southern frontier securing trans-Saharan caravan routes.\n\nLong reachable only by 4×4 sand tracks or camel trek, Ksar Ghilane is now linked by paved road from Douz and Matmata while keeping its unmistakable sense of Saharan solitude.",
        "Am Ostrand des Großen Östlichen Erg liegt Ksar Ghilane wie eine grüne Palmeninsel inmitten goldener Dünen. Eine natürliche warme Thermalquelle speist die Oase und lädt ganzjährig zum Baden unter Wüstenhimmel ein.\n\nRund einen Kilometer entfernt liegen die Ruinen von Castellum Tisavar, einem römischen Kastell aus dem 2. Jahrhundert n. Chr. (spätestens unter Kaiser Commodus, 180–192), das Teil des Limes Tripolitanus — der südlichen Grenzverteidigung Roms — war.\n\nLange nur per Geländewagen oder Kamel erreichbar, ist Ksar Ghilane heute über befestigte Straßen mit Douz und Matmata verbunden und bewahrt doch seinen ursprünglichen Wüstencharakter."
      ),
    },
    {
      slug: "carthage",
      slugs: { fr: "carthage", en: "carthage", de: "karthago", ar: "قرطاج" },
      region: "Tunis · UNESCO 1979",
      image: img("thuburbo-majus-columns.jpg"),
      fromPrice: 50,
      name: L("Carthage", "قرطاج", "Carthage", "Karthago"),
      summary: L(
        "Cité phénicienne fondée en 814 av. J.-C., rivale de Rome durant les guerres puniques puis métropole romaine, classée à l'UNESCO en 1979.",
        "حاضرة فينيقية تأسست سنة 814 ق.م، نافست روما في الحروب البونيقية ثم أُعيد بناؤها رومانيًا، مُدرجة لدى اليونسكو منذ 1979.",
        "Phoenician metropolis founded in 814 BC, Rome's great Punic rival later rebuilt as Roman Carthage; UNESCO World Heritage since 1979.",
        "814 v. Chr. von Phöniziern gegründet, Roms großer Rivale in den Punischen Kriegen, später römische Metropole; seit 1979 UNESCO-Welterbe."
      ),
      description: L(
        "Selon la tradition antique, Carthage fut fondée en 814 av. J.-C. par des colons phéniciens venus de Tyr, conduits par la reine Didon (Élyssa). Rapidement devenue une puissance maritime dominante en Méditerranée occidentale, elle affronta la République romaine lors des trois guerres puniques (264–146 av. J.-C.), marquées par le génie stratégique d'Hannibal, avant d'être entièrement détruite en 146 av. J.-C.\n\nRefondée un siècle plus tard par Rome, la nouvelle Carthage connut un âge d'or impérial. Ses thermes d'Antonin — érigés entre 145 et 162 apr. J.-C. sous le règne d'Antonin le Pieux directement face à la mer — formaient le plus vaste complexe thermal d'Afrique romaine et l'un des plus grands hors d'Italie.\n\nInscrit au patrimoine mondial de l'UNESCO en 1979, le site dispersé rassemble la colline de Byrsa, les ports puniques circulaires (militaire et commercial), le sanctuaire du Tophet, les villas romaines et les citernes de la Malga.",
        "وفقًا للرواية التاريخية القديمة، تأسست قرطاج سنة 814 قبل الميلاد على يد مهاجرين فينيقيين من مدينة صور بقيادة الملكة عليسة (ديدون). وسرعان ما تحوّلت إلى قوة بحرية كبرى في غرب المتوسط، لتدخل في صراع الحروب البونيقية الثلاث (264–146 ق.م) مع روما بقيادة عباقرة مثل حنبعل برقة، قبل أن تُدمَّر سنة 146 ق.م.\n\nوبعد قرن من تدميرها، أعادت روما بناءها لتصبح من أعظم حواضر الإمبراطورية. وتُعدّ «حمّامات أنطونينوس» — التي شُيّدت بين 145 و162 م في عهد الإمبراطور أنطونينوس بيوس مباشرة على البحر — أكبر مجمّع حمّامات رومانية في أفريقيا.\n\nأُدرج موقع قرطاج الأثري في قائمة التراث العالمي لليونسكو سنة 1979، ويضمّ هضبة بيرصا والميناءَين البونيقيين الدائريين (العسكري والتجاري) ومعبد التوفت والمسرح الروماني وصهاريج المعلقة.",
        "According to ancient tradition, Carthage was founded in 814 BC by Phoenician settlers from Tyre led by Queen Dido (Elissa). Growing into the dominant maritime empire of the western Mediterranean, it fought Rome across the three Punic Wars (264–146 BC) — immortalized by Hannibal — before falling in 146 BC.\n\nRebuilt a century later as Roman Carthage, the city entered a new golden age. The Antonine Baths, erected between 145 and 162 AD along the shoreline under Emperor Antoninus Pius, became the largest Roman bath complex in Africa and the largest outside mainland Italy.\n\nInscribed by UNESCO in 1979, its dispersed archaeological parks encompass Byrsa Hill, the circular Punic naval and commercial harbors, the Tophet sanctuary, Roman villas, and the monumental La Malga cisterns.",
        "Der antiken Überlieferung nach wurde Karthago 814 v. Chr. von phönizischen Siedlern aus Tyros unter Königin Dido (Elissa) gegründet. Als führende Seemacht des westlichen Mittelmeers führte es die drei Punischen Kriege (264–146 v. Chr.) gegen Rom — berühmt durch Hannibal — bis zur Zerstörung 146 v. Chr.\n\nEin Jahrhundert später als römisches Karthago neu aufgebaut, erlebte die Stadt eine zweite Blütezeit. Die direkt am Meer gelegenen Antoninus-Thermen (145–162 n. Chr.) waren der größte Thermenkomplex Afrikas und außerhalb Italiens.\n\nSeit 1979 UNESCO-Welterbe, vereint die Stätte den Byrsa-Hügel, die punischen Häfen, das Tophet-Heiligtum, römische Villen und die Zisternen von La Malga."
      ),
    },
    {
      slug: "tozeur-chott",
      slugs: { fr: "tozeur-chott", en: "tozeur-chott", de: "tozeur-chott", ar: "توزر-وشط-الجريد" },
      region: "Sud · Djérid",
      image: img("tozeur-palms.png"),
      fromPrice: 135,
      name: L("Tozeur & Chott el Djerid", "توزر وشط الجريد", "Tozeur & Chott el Djerid", "Tozeur & Chott el Djerid"),
      summary: L(
        "Antique Thusuros, système d'irrigation d'Ibn Chabbat (XIIIe s.), oasis Deglet Nour et immense lac salé Chott el Djerid (> 5 000 km²).",
        "مدينة «توسوروس» العتيقة، نظام ريّ ابن الشباط (القرن 13)، واحة دقلة النور وشط الجريد أكبر بحيرة مالحة في الصحراء (> 5,000 كم²).",
        "Ancient Thusuros, Ibn Chabbat's 13th-century irrigation, Deglet Nour palm groves and Chott el Djerid (>5,000 km² salt pan).",
        "Antikes Thusuros, Ibn Chabbats Bewässerungssystem (13. Jh.), Deglet-Nour-Palmen und der riesige Salzsee Chott el Djerid (> 5.000 km²)."
      ),
      description: L(
        "Connue dans l'Antiquité sous le nom de Tisouros (mentionnée par Ptolémée) puis de Thusuros sous l'Empire romain, Tozeur fut un carrefour caravanier stratégique entre la Méditerranée et l'Afrique subsaharienne. Au Moyen Âge, le savant, ingénieur et mathématicien tozeurois Ibn Chabbat (XIIIe siècle) conçut son ingénieux réseau de partage des eaux par rigoles (séguias) en peigne, qui permit à l'oasis de prospérer durablement malgré un climat aride.\n\nLa ville séduit par son quartier historique d'Ouled El Hadef aux façades en briques de sable géométriques et par sa palmeraie de plusieurs centaines de milliers de palmiers produisant la célèbre datte Deglet Nour (« doigt de lumière »), introduite dans la région à la fin du XVIIe siècle par Sidi Touati.\n\nJuste au sud-est s'étend le Chott el Djerid (« lagune du pays des palmiers »), vaste dépression salée endoréique couvrant entre 5 000 et 7 000 km² selon les mesures (environ 5 360 km²) : c'est la plus grande sebkha du Sahara, célèbre pour ses mirages et ses reflets rose-argenté à l'aube.",
        "عُرفت توزر قديمًا باسم «تيسوروس» (كما ذكرها بطليموس) ثم «توسوروس» في العهد الروماني، وكانت محطة قوافل استراتيجية تربط المتوسط بأفريقيا جنوب الصحراء. وفي القرن الثالث عشر، ابتكر العالِم والمهندس التوزري ابن الشباط نظامًا عبقريًا لتوزيع مياه الواحة بالاعتماد على الحجم والزمن عبر قنوات دقيقة ما زالت معالمها حاضرة حتى اليوم.\n\nتتميّز المدينة بحي «أولاد الهادِف» العتيق المبني بطوب رملي ذي زخارف هندسية فريدة، وتحيط بها واحة غنّاء تضمّ مئات الآلاف من النخيل المنتج لتمور «دقلة النور» الشهيرة التي انتشرت زراعتها بالمنطقة منذ أواخر القرن السابع عشر.\n\nوإلى الجنوب الشرقي منها يمتدّ «شط الجريد» على مساحة تتراوح بين 5,000 و7,000 كم² (نحو 5,360 كم²)، وهو أكبر مسطح ملحي في الصحراء الكبرى، يشتهر بسرابه وألوانه الوردية الفاتنة عند الشروق والغروب.",
        "Recorded by Ptolemy as Tisouros and known to Rome as Thusuros, Tozeur grew for over two millennia as a strategic caravan crossroads linking the Mediterranean and the Sahara. In the 13th century, local scholar and engineer Ibn Chabbat revolutionized desert agriculture with a comb-like canal network dividing spring water fairly by volume and time.\n\nTozeur's historic Ouled El Hadef quarter showcases intricate geometric sand-brick facades, set beside an immense oasis of hundreds of thousands of date palms producing Tunisia's prized Deglet Nour ('Finger of Light') dates, widely planted here since the late 17th century.\n\nImmediately southeast stretches Chott el Djerid ('Lagoon of the Land of Palms'), an endorheic salt pan estimated at 5,000 to 7,000 km² (around 5,360 km²) — the largest salt flat in the Sahara, famed for optical mirages and shimmering rose-pink crusts at dawn.",
        "In der Antike als Tisouros (bei Ptolemäus) und römisch als Thusuros bekannt, war Tozeur über zwei Jahrtausende ein wichtiger Karawanenknotenpunkt. Im 13. Jahrhundert entwarf der Gelehrte und Ingenieur Ibn Chabbat ein geniales Bewässerungssystem mit kammartigen Kanälen zur gerechten Wasserverteilung.\n\nDas historische Viertel Ouled El Hadef besticht durch kunstvolle geometrische Ziegelfassaden; ringsum erstreckt sich die riesige Oase der seit dem späten 17. Jahrhundert kultivierten Deglet-Nour-Datteln („Finger des Lichts“).\n\nSüdöstlich breitet sich der Chott el Djerid aus — mit 5.000 bis 7.000 km² (ca. 5.360 km²) die größte Salzpfanne der Sahara, berühmt für Luftspiegelungen und rosafarbene Morgenlichter."
      ),
    },
    {
      slug: "dougga",
      slugs: { fr: "dougga", en: "dougga", de: "dougga", ar: "دقة" },
      region: "Nord · UNESCO 1997",
      image: img("dougga-theatre.jpg"),
      fromPrice: 75,
      name: L("Dougga", "دقة", "Dougga", "Dougga"),
      summary: L(
        "Ancienne Thugga numide puis romaine (75 ha), Capitole de 166–167, théâtre de 3 500 places (168–169), UNESCO depuis 1997.",
        "مدينة «ثوغا» النوميدية ثم الرومانية (75 هكتارًا)، معبد الكابيتول (166–167 م) والمسرح الروماني (3,500 متفرّج)، مُدرجة لدى اليونسكو منذ 1997.",
        "Ancient Numidian-Roman Thugga (75 ha), Capitol (166–167 AD) and 3,500-seat theatre (168–169 AD); UNESCO World Heritage since 1997.",
        "Antike numidisch-römische Stadt Thugga (75 ha), Kapitol (166–167 n. Chr.) und Theater für 3.500 Zuschauer; seit 1997 UNESCO-Welterbe."
      ),
      description: L(
        "Ancienne Thugga, fondée dès le VIe siècle av. J.-C. par les Berbères puis devenue une importante cité et place forte du royaume numide, Dougga s'étend sur environ 75 hectares perchés dans les collines du nord-ouest tunisien. Isolée dans la campagne, elle a échappé à l'urbanisation moderne et fut inscrite à l'UNESCO en 1997 comme « la petite ville romaine la mieux conservée d'Afrique du Nord ».\n\nSon Capitole (166–167 apr. J.-C.), dédié à Jupiter, Junon et Minerve, dresse toujours ses hautes colonnes corinthiennes et son fronton sculpté. Juste à côté, le théâtre romain (168–169 apr. J.-C.), financé par le notable P. Marcius Quadratus et taillé dans le flanc de la colline, accueillait plus de 3 500 spectateurs et vibre encore chaque été lors du Festival international de Dougga.\n\nLe site préserve également le rare mausolée libyco-punique du IIe siècle av. J.-C., les temples de Saturne et de Junon Caelestis, des thermes publics, des arcs de triomphe et des quartiers résidentiels.",
        "تُعدّ دقة («ثوغا» قديمًا) التي تأسست منذ القرن السادس قبل الميلاد على يد الأمازيغ قبل أن تصبح معقلًا رئيسيًا في المملكة النوميدية، موقعًا أثريًا يمتدّ على نحو 75 هكتارًا فوق تلال الشمال الغربي. وقد أُدرجت سنة 1997 لدى اليونسكو بصفتها «أفضل بلدة رومانية صغيرة محفوظة في شمال أفريقيا».\n\nيُعدّ معبد «الكابيتول» (166–167 م) المخصّص لثالوث جوبيتر وجونو ومينيرفا من أروع رموز العمارة الرومانية بأعمدته الشاهقة وواجهته المنحوتة. أما المسرح الروماني المنحوت في السفح (168–169 م) بتمويل من الوجيه ب. مارسيوس كوادراتوس، فيتسع لأكثر من 3,500 متفرّج ولا يزال يحتضن فعاليات مهرجان دقة الدولي.\n\nكما يضمّ الموقع الضريح الليبي-البونيقي النادر من القرن الثاني قبل الميلاد، ومعبدي ساتورن وجونو سيليستيس، والحمّامات العمومية والأقواس التذكارية.",
        "Beginning as a Berber settlement in the 6th century BC and flourishing as a royal stronghold of the Numidian Kingdom, ancient Thugga spans 75 hectares in Tunisia's northern hills. Left untouched by modern towns, UNESCO inscribed it in 1997 as 'the best-preserved Roman small town in North Africa.'\n\nIts towering Capitolium (166–167 AD), dedicated to Jupiter, Juno, and Minerva, remains an icon of Roman provincial architecture. Nearby, the hillside Roman theatre (168–169 AD), gifted by local benefactor P. Marcius Quadratus, seated over 3,500 spectators and still hosts the annual International Festival of Dougga.\n\nAmong Dougga's highlights are the rare 2nd-century BC Libyco-Punic Mausoleum, sanctuaries of Saturn and Juno Caelestis, public baths, triumphal arches, and winding paved streets.",
        "Gegründet im 6. Jahrhundert v. Chr. als Berbersiedlung und später eine bedeutende Stadt des Numidischen Reiches, erstreckt sich Thugga über 75 Hektar in den nordtunesischen Hügeln. 1997 nahm die UNESCO es als „besterhaltene römische Kleinstadt Nordafrikas“ in die Welterbeliste auf.\n\nDas Kapitol (166–167 n. Chr.) zu Ehren von Jupiter, Juno und Minerva ragt noch immer eindrucksvoll empor. Das benachbarte, in den Hang gebaute Theater (168–169 n. Chr.) bot über 3.500 Zuschauern Platz und dient noch heute dem Internationalen Festival von Dougga.\n\nHinzu kommen das seltene libysch-punische Mausoleum (2. Jh. v. Chr.), Heiligtümer für Saturn und Juno Caelestis, Thermen und Triumphbögen."
      ),
    },
    {
      slug: "port-el-kantaoui",
      slugs: { fr: "port-el-kantaoui", en: "port-el-kantaoui", de: "port-el-kantaoui", ar: "القنطاوي-وسوسة" },
      region: "Sahel · UNESCO 1988",
      image: img("port-el-kantaoui-marina.jpg"),
      fromPrice: 60,
      name: L("Sousse & Port El Kantaoui", "سوسة والقنطاوي", "Sousse & Port El Kantaoui", "Sousse & Port El Kantaoui"),
      summary: L(
        "Médina de Sousse classée à l'UNESCO en 1988, Ribat aghlabide daté de 821 et marina moderne de Port El Kantaoui (inaugurée en 1979).",
        "مدينة سوسة العتيقة المُدرجة لدى اليونسكو سنة 1988، ورباط سوسة الأغلبي المؤرّخ بسنة 821 م، ومرسى القنطاوي (أُنشئ سنة 1979).",
        "UNESCO-listed Medina of Sousse (1988), Aghlabid Ribat inscribed 821 AD, and the whitewashed marina of Port El Kantaoui (built 1979).",
        "UNESCO-Medina von Sousse (1988), aghlabidisches Ribat (821 n. Chr.) und der weiße Yachthafen Port El Kantaoui (erbaut 1979)."
      ),
      description: L(
        "Ancienne place maritime majeure sous la dynastie aghlabide (800–909), la médina de Sousse a été inscrite au patrimoine mondial de l'UNESCO en 1988 comme exemple remarquable d'urbanisme islamique défensif côtier. Elle veille sur son emblématique Ribat — un monastère-forteresse — dont la tour de guet cylindrique porte une inscription aghlabide datée de 821 sous l'émir Ziyadat Allah Ier.\n\nÀ dix kilomètres au nord de la vieille ville, Port El Kantaoui a été inauguré en 1979. Premier port de plaisance intégré de Tunisie, il a été conçu dans un style inspiré des villages côtiers traditionnels tunisiens : ruelles blanchies à la chaux, arcades, jardins fleuris et quais animés face à la Méditerranée.\n\nL'excursion permet ainsi de relier en une seule journée douze siècles d'histoire : remparts et médina classée le matin, balade maritime et marina contemporaine l'après-midi.",
        "ازدهرت سوسة كأحد أهم الموانئ العسكرية والتجارية في عهد الدولة الأغلبية (800–909 م)، وأُدرجت مدينتها العتيقة ضمن التراث العالمي لليونسكو سنة 1988 بوصفها نموذجًا فريدًا للعمارة الإسلامية الساحلية الدفاعية. ويُعدّ «رباط سوسة» (حصن-زاوية) أبرز معالمها، حيث يحمل برجه الأسطواني نقشًا أغلبيًا مؤرّخًا بسنة 821 م في عهد الأمير زيادة الله الأول.\n\nوعلى بُعد نحو 10 كيلومترات شمال المدينة العتيقة يقع مرسى القنطاوي الذي افتُتح سنة 1979 كأول مجمّع سياحي ومرسى بحري متكامل بتصميم مستوحى من القرى التونسية البيضاء بأقواسها وأزقّتها المتشابكة.\n\nتجمع هذه الزيارة في يوم واحد بين اثني عشر قرنًا من التاريخ الساحلي وأجواء البحر المتوسط الهادئة.",
        "A vital commercial and military port under the Aghlabid dynasty (800–909 AD), the Medina of Sousse was inscribed as a UNESCO World Heritage Site in 1988 as an exceptional example of early Islamic coastal fortification. Its iconic Ribat — a monastery-fortress — features a cylindrical watchtower bearing an Aghlabid inscription dated 821 AD under Emir Ziyadat Allah I.\n\nTen kilometers north stands Port El Kantaoui, opened in 1979 as a purpose-built Mediterranean marina modeled after a traditional whitewashed Tunisian village, with cobbled lanes, arches, and yacht-lined quays.\n\nTogether, Sousse and Port El Kantaoui pair twelve centuries of coastal history with relaxed seaside charm.",
        "Unter den Aghlabiden (800–909) war Sousse ein bedeutender Handels- und Kriegshafen. Seine Medina zählt seit 1988 zum UNESCO-Welterbe und gilt als Musterbeispiel frühislamischer Küstenbefestigung. Das berühmte Ribat — eine Klosterfestung — trägt an seinem runden Wachturm eine Inschrift aus dem Jahr 821 n. Chr. unter Emir Ziyadat Allah I.\n\nZehn Kilometer nördlich wurde 1979 Port El Kantaoui eröffnet: ein im Stil eines traditionellen weißen Dorfes angelegter Yachthafen mit Gassen, Bögen und Promenade.\n\nSo verbindet dieser Ausflug zwölf Jahrhunderte Geschichte mit entspanntem Mittelmeerflair."
      ),
    },
    {
      slug: "matmata",
      slugs: { fr: "matmata", en: "matmata", de: "matmata", ar: "مطماطة" },
      region: "Sud · Dahar",
      image: img("matmata-house.jpg"),
      fromPrice: 95,
      name: L("Matmata", "مطماطة", "Matmata", "Matmata"),
      summary: L(
        "Village berbère des monts du Dahar célèbre pour ses maisons troglodytes creusées à 6–7 m de profondeur et l'hôtel Sidi Driss (Star Wars).",
        "قرية أمازيغية بجبال الظاهر تشتهر ببيوتها الكهفية المحفورة على عمق 6–7 أمتار وفندق سيدي إدريس (موقع تصوير حرب النجوم).",
        "Berber town in the Dahar hills famed for 6–7 m deep subterranean troglodyte homes and Hotel Sidi Driss (Star Wars Lars Homestead).",
        "Berberort im Dahar-Gebirge, berühmt für 6–7 m tiefe Höhlenwohnungen und das Hotel Sidi Driss (Star-Wars-Drehort)."
      ),
      description: L(
        "Matmata tire son nom de la tribu berbère des Matmata (citée sous le nom d'Imatmaten par l'historien Ibn Khaldoun), qui se réfugia dans les monts arides du Dahar au Moyen Âge lors des invasions hilaliennes. Pour se protéger de la chaleur estivale dépassant souvent 45 °C et du froid hivernal, ses habitants creusèrent de vastes cours circulaires à ciel ouvert de 6 à 7 mètres de profondeur dans le grès tendre.\n\nAutour de ce puits central s'ouvrent des pièces excavées servant de chambres, cuisines et réserves, parfois reliées entre elles par des tunnels. Resté longtemps isolé, le village fut révélé après les pluies diluviennes de 1969 (22 jours d'intempéries) qui entraînèrent la création de Nouvelle Matmata — bien que de nombreuses familles aient choisi de préserver leurs demeures souterraines.\n\nMatmata est aussi mondialement connue grâce à l'hôtel Sidi Driss, choisi par George Lucas comme décor intérieur de la ferme des Lars (Tatooine) dans Star Wars : Un nouvel espoir (1977) puis L'Attaque des clones (2002).",
        "تستمدّ مطماطة اسمها من قبيلة مطماطة الأمازيغية (التي ذكرها ابن خلدون باسم «إمطماتن») والتي استقرّت بجبال الظاهر خلال العصور الوسطى هربًا من موجات الغزو. ولمواجهة حرارة الصيف التي قد تتجاوز 45 درجة مئوية وبرد الشتاء القارس، حفر السكان أفنية دائرية مكشوفة بعمق 6 إلى 7 أمتار في الصخر الرملي الليّن.\n\nوحول الفناء المركزي تتوزّع الغرف المحفورة للسكن والمطبخ وخزن المؤونة، وتربط بينها أحيانًا ممرات وأنفاق. وبعد أمطار خريف 1969 الغزيرة التي استمرّت 22 يومًا وأثّرت على عدة بيوت، أُنشئت «مطماطة الجديدة»، لكن العديد من الأهالي فضّلوا إعادة ترميم بيوتهم التراثية والبقاء فيها.\n\nوقد اكتسبت مطماطة شهرة سينمائية عالمية عبر «فندق سيدي إدريس» الذي اختاره جورج لوكاس لتصوير المشاهد الداخلية لمنزل عائلة لارس على كوكب تاتوين في سلسلتي حرب النجوم (1977 و2002).",
        "Named after the Amazigh Matmata tribe (recorded by medieval historian Ibn Khaldun as the Imatmaten), the village formed in the rugged Dahar hills during the Banu Hilal invasions. To withstand summer highs above 45 °C and cold desert winters, residents carved open-air circular courtyards 6 to 7 meters deep into soft sandstone.\n\nAround each central pit, vaulted cave rooms serve as bedrooms, kitchens, and storerooms, linked by tunnels and sloping entrance trenches. Following catastrophic 1969 floods caused by 22 days of torrential rain, the government built modern New Matmata — yet many families rebuilt and kept their ancestral troglodyte homes.\n\nMatmata also achieved pop-culture fame when George Lucas filmed the interior of the Lars Homestead on Tatooine at Hotel Sidi Driss for Star Wars: A New Hope (1977) and Attack of the Clones (2002).",
        "Benannt nach dem Berberstamm der Matmata (bei Ibn Chaldun als Imatmaten erwähnt), entstand das Dorf im Mittelalter in den Bergen des Dahar. Zum Schutz vor über 45 °C Sommerhitze und kalten Wintern hoben die Bewohner 6 bis 7 Meter tiefe, offene Innenhöfe aus weichem Sandstein aus.\n\nRund um diese Gruben öffnen sich ausgehöhlte Wohn-, Küchen- und Vorratsräume. Nach den schweren Überschwemmungen von 1969 (22 Tage Dauerregen) entstand die Neustadt Matmata Nouvelle, doch viele Familien bewahrten ihre traditionellen Höhlenhäuser.\n\nWeltbekannt wurde Matmata zudem durch das Hotel Sidi Driss, das George Lucas als Innenkulisse der Lars-Farm (Tatooine) für Star Wars (1977 und 2002) nutzte."
      ),
    },
    {
      slug: "tabarka",
      slugs: { fr: "tabarka", en: "tabarka", de: "tabarka", ar: "طبرقة" },
      region: "Nord-Ouest · Côte du Corail",
      image: img("tabarka-coast.jpg"),
      fromPrice: 80,
      name: L("Tabarka", "طبرقة", "Tabarka", "Tabarka"),
      summary: L(
        "Antique Thabraca punique et romaine, comptoir génois de la famille Lomellini (1540–1741) célèbre pour le corail rouge et son festival de jazz.",
        "«تابراكا» البونيقية والرومانية، معقل عائلة لوميليني الجنوية (1540–1741) المشهورة بالمرجان الأحمر ومهرجان الجاز الدولي.",
        "Ancient Punic-Roman Thabraca, Genoese Lomellini coral enclave (1540–1741), framed by cork-oak forests and its renowned jazz festival.",
        "Antikes Thabraca, genuesische Korallenfestung der Familie Lomellini (1540–1741), umgeben von Korkeichenwäldern und bekannt für Jazz."
      ),
      description: L(
        "Fondée par les Carthaginois il y a plus de 2 800 ans sous le nom de Thabraca, la cité devint à l'époque romaine le grand port d'exportation du marbre jaune et veiné de Chemtou (Simitthu). Sous les Vandales et les Byzantins, elle abrita d'importants monastères et des nécropoles chrétiennes ornées de mosaïques funéraires.\n\nSa célèbre côte de corail rouge attira au XVIe siècle la république de Gênes : en 1540, l'îlot face au port fut concédé à la puissante famille marchande génoise des Lomellini, qui y bâtit le fort génois et y installa une communauté ligure (les « Tabarkini »). Cette enclave prospéra pendant deux siècles avant sa prise en juin 1741 par Younès Bey.\n\nAujourd'hui rattachée au continent, la forteresse domine les forêts de chênes-lièges de Kroumirie, les criques turquoise de plongée et les scènes d'un festival international de jazz réputé. C'est également à Tabarka que le futur président Habib Bourguiba fut assigné à résidence en 1952.",
        "تأسست طبرقة («تابراكا») على يد القرطاجيين منذ أكثر من 2800 عام، وتحوّلت في العصر الروماني إلى الميناء الرئيسي لتصدير رخام شمتو النادر. وخلال العهدَين الوندالي والبيزنطي ازدهرت فيها الأديرة والمقابر المسيحية المزدانة بفسيفساء جنائزية مميّزة.\n\nوفي سنة 1540، مَنحت السلطات جزيرة طبرقة المقابلة للشاطئ لعائلة لوميليني الجنوية الغنية مقابل استغلال المرجان الأحمر، فشيّدت الحصن الجنوي وأقامت جالية عُرفت باسم «الطبريقيين». وقد استمرّت هذه المستوطنة أكثر من قرنين حتى استعادها يونس باي سنة 1741.\n\nتطلّ القلعة اليوم على غابات الفلين الخضراء في خمير وخلجان الغوص الفيروزية، وتحتضن المدينة مهرجان طبرقة الدولي للجاز. كما شهدت سنة 1952 إبعاد الزعيم الوطني الحبيب بورقيبة إليها.",
        "Founded by the Carthaginians over 2,800 years ago as Thabraca, Tabarka prospered under Rome as the shipping port for prized yellow-and-pink marble quarried inland at Simitthu (Chemtou). During the Vandal and Byzantine eras it hosted Christian monasteries and mosaic-covered cemeteries.\n\nRich beds of Mediterranean red coral brought Genoese rule in 1540, when the offshore islet was granted as a concession to Genoa's wealthy Lomellini family. They erected the imposing Genoese Fort and settled Ligurian coral divers — the 'Tabarkini' — until Tunisian forces under Younes Bey captured the enclave in June 1741.\n\nNow linked to the mainland, the fort crowns Tunisia's green Coral Coast, framed by cork-oak forests, dive coves, and its storied international jazz festival. Tabarka also served as Habib Bourguiba's place of internal exile in 1952.",
        "Vor über 2.800 Jahren von Karthagern als Thabraca gegründet, diente Tabarka unter den Römern als Exporthafen für den kostbaren Marmor aus Simitthu (Chemtou). In vandalischer und byzantinischer Zeit entstanden Klöster und mosaikgeschmückte Gräberfelder.\n\nDie wertvollen Vorkommen an Roter Koralle führten 1540 zur Verpachtung der vorgelagerten Insel an die genuesische Familie Lomellini, die das eindrucksvolle Genueser Fort errichtete. Erst 1741 eroberten Truppen unter Younes Bey die Enklave zurück.\n\nHeute thront die Festung über den Korkeichenwäldern, Tauchbuchten und der Bühne des renommierten Jazz-Festivals. 1952 diente Tabarka zudem als Verbannungsort für Habib Bourguiba."
      ),
    },
    {
      slug: "tunis-medina",
      slugs: { fr: "tunis-medina", en: "tunis-medina", de: "tunis-medina", ar: "تونس-العتيقة" },
      region: "Tunis · UNESCO 1979",
      image: img("tozeur-medina.png"),
      fromPrice: 40,
      name: L("Médina de Tunis", "مدينة تونس العتيقة", "Tunis Medina", "Medina von Tunis"),
      summary: L(
        "Fondée en 698 autour de la mosquée Zitouna, près de 700 monuments historiques (palais, médersas, souks de métiers) — UNESCO 1979.",
        "تأسست سنة 698 م حول جامع الزيتونة، وتضمّ نحو 700 معلم تاريخي من قصور ومدارس وأسواق حرفية — مُدرجة لدى اليونسكو سنة 1979.",
        "Founded in 698 AD around Al-Zaytuna Mosque, encompassing roughly 700 historic monuments, palaces and guild souks; UNESCO since 1979.",
        "698 n. Chr. rund um die Zitouna-Moschee gegründet, mit rund 700 Baudenkmälern, Palästen und Handwerkssouks; seit 1979 UNESCO-Welterbe."
      ),
      description: L(
        "La médina de Tunis fut fondée en 698 apr. J.-C. par le général omeyyade Hassan ibn al-Nu'man autour de son cœur spirituel et architectural : la mosquée Zitouna (« mosquée de l'Olivier »). Plus ancienne et vaste mosquée de la capitale, elle devint au fil des siècles l'une des grandes universités du monde islamique.\n\nAutour du sanctuaire rayonnent les souks organisés historiquement par corporations : les métiers les plus nobles (parfumeurs du souk El Attarine, libraires, fabricants de chéchias) se trouvent au plus près de la mosquée.\n\nInscrite au patrimoine mondial de l'UNESCO en 1979, la médina regroupe environ 700 monuments — palais beylicaux ornés de faïences de Qallaline, médersas, mausolées, fontaines et portes fortifiées — au sein d'un dédale urbain exceptionnellement préservé.",
        "تأسست مدينة تونس العتيقة سنة 698 م على يد القائد الأموي حسان بن النعمان حول نواتها الروحية والمعمارية: جامع الزيتونة المعمور، الذي يُعدّ أقدم وأكبر جوامع العاصمة وأحد أعرق مراكز العلم والجامعة في العالم الإسلامي.\n\nوتنتظم الأسواق التاريخية في حلقات متدرّجة حول الجامع وفق نظام الحرف، حيث تقع المهن الأرقى كالعطارين والكتبيين وصنّاع الشاشية في أقرب نقطة إلى الحرم.\n\nأُدرجت المدينة العتيقة في قائمة التراث العالمي لليونسكو سنة 1979، وتحتضن نحو 700 معلم تاريخي بين قصور ومدارس عتيقة وزوايا وأسبلة وأبواب أثرية.",
        "Founded in 698 AD by Umayyad general Hasan ibn al-Nu'man, the Medina of Tunis grew outward from its spiritual and civic heart: Al-Zaytuna Mosque ('Mosque of the Olive Tree'). The capital's oldest and largest mosque evolved into one of the Islamic world's premier seats of learning.\n\nRadiating around Al-Zaytuna are traditional guild souks arranged by historical prestige — placing perfumers, booksellers, and crimson-felt chechia hatters closest to the sanctuary.\n\nInscribed as a UNESCO World Heritage Site in 1979, the medina preserves roughly 700 historic monuments including palaces, madrasas, mausoleums, fountains, and monumental city gates.",
        "698 n. Chr. vom umayyadischen Feldherrn Hasan ibn al-Nu'man gegründet, wuchs die Medina von Tunis rund um die Zitouna-Moschee („Moschee des Olivenbaums“), die älteste und größte Moschee der Hauptstadt und eine bedeutende islamische Universität.\n\nUm das Heiligtum gliedern sich bis heute die Zunft-Souks: Die angesehensten Handwerke wie Parfümhändler, Buchhändler und Chéchia-Hutmacher liegen dem Zentrum am nächsten.\n\nSeit 1979 UNESCO-Welterbe, umfasst die Altstadt rund 700 historische Denkmäler — darunter Paläste, Medresen, Mausoleen und Stadttore."
      ),
    },
    {
      slug: "kairouan",
      slugs: { fr: "kairouan", en: "kairouan", de: "kairouan", ar: "القيروان" },
      region: "Centre · UNESCO 1988",
      image: img("ribat-sousse-flags.jpg"),
      fromPrice: 60,
      name: L("Kairouan", "القيروان", "Kairouan", "Kairouan"),
      summary: L(
        "Fondée en 670 par Oqba ibn Nafi, reconstruite sous les Aghlabides (836) avec le plus ancien minbar conservé (862) — UNESCO 1988.",
        "تأسست سنة 670 م على يد عقبة بن نافع وأُعيد بناؤها في العهد الأغلبي (836 م)، وتضمّ أقدم منبر خشبي محفوظ (862 م) — اليونسكو 1988.",
        "Founded in 670 AD by Uqba ibn Nafi, rebuilt under the Aghlabids (836 AD) with the oldest surviving wooden minbar (862 AD); UNESCO 1988.",
        "670 n. Chr. von Uqba ibn Nafi gegründet, unter den Aghlabiden 836 neu errichtet mit der ältesten erhaltenen Holzkanzel (862); UNESCO 1988."
      ),
      description: L(
        "Fondée en 670 apr. J.-C. (50 de l'Hégire) par le général arabe Oqba ibn Nafi, Kairouan fut la première grande ville islamique du Maghreb et devint un foyer majeur des sciences religieuses et juridiques. Sa Grande Mosquée (mosquée d'Oqba) servit de modèle architectural à tout l'Occident musulman.\n\nL'édifice visible aujourd'hui remonte en grande partie au IXe siècle sous la dynastie aghlabide, notamment la vaste reconstruction entreprise en 836 par l'émir Ziyadat Allah Ier : cour pavée de marbre, salle de prière hypostyle rythmée d'arcs outrepassés, imposant minaret carré à trois niveaux (parmi les plus anciens du monde) et minbar en bois sculpté daté de 862 — le plus ancien conservé dans le monde islamique.\n\nLa médina historique de Kairouan et ses monuments ont été inscrits au patrimoine mondial de l'UNESCO en 1988.",
        "أسّسها القائد عقبة بن نافع سنة 670 م (50 هـ) لتكون أول حاضرة إسلامية كبرى في بلاد المغرب ومنارة للعلم والفقه. ويُعدّ الجامع الكبير بالقيروان (جامع عقبة بن نافع) النموذج المعماري الذي احتذت به مساجد الغرب الإسلامي.\n\nتعود معالمه القائمة اليوم أساسًا إلى القرن التاسع الميلادي في عهد الدولة الأغلبية، ولا سيما التوسعة الكبرى التي أمر بها الأمير زيادة الله الأول سنة 836 م: صحن مرصّع بالرخام، وقاعة صلاة فسيحة بعقود حدوة الفرس، ومئذنة مربّعة من ثلاثة طوابق تُعدّ من أقدم المآذن القائمة في العالم، ومنبر خشبي محفور يعود إلى سنة 862 م هو الأقدم من نوعه في العالم الإسلامي.\n\nوفي سنة 1988 أُدرجت مدينة القيروان العتيقة ضمن قائمة التراث العالمي لليونسكو.",
        "Founded in 670 AD (50 AH) by Arab general Uqba ibn Nafi, Kairouan became the Maghreb's first major Islamic city and a renowned center of scholarship. Its Great Mosque (Mosque of Uqba) established the architectural blueprint for mosques across the western Islamic world.\n\nThe structure seen today largely reflects its monumental 9th-century rebuilding under the Aghlabid dynasty (around 836 AD by Ziyadat Allah I): a vast marble-paved courtyard, a hypostyle prayer hall lined with early horseshoe arches, a sturdy three-tiered square minaret (among the oldest surviving in the world), and an intricately carved wooden minbar dated 862 AD — the oldest extant pulpit in Islam.\n\nKairouan's historic medina and Great Mosque were inscribed as a UNESCO World Heritage Site in 1988.",
        "670 n. Chr. (50 n. H.) vom Feldherrn Uqba ibn Nafi gegründet, entwickelte sich Kairouan zur ersten großen islamischen Stadt des Maghreb und einem führenden Wissenszentrum. Die Große Moschee prägte den Baustil im gesamten westlichen Islam.\n\nIhr heutiger Bau stammt vor allem aus dem 9. Jahrhundert unter den Aghlabiden (Wiederaufbau um 836 unter Ziyadat Allah I.): Marmorhof, Säulenhalle mit Hufeisenbögen, dreistufiges Quadratminarett (eines der ältesten der Welt) und der älteste erhaltene Holz-Minbar der islamischen Welt (862 n. Chr.).\n\nSeit 1988 gehört die historische Medina von Kairouan zum UNESCO-Welterbe."
      ),
    },
  ];
  for (const [i, d] of dests.entries()) {
    await prisma.destination.upsert({
      where: { slug: d.slug },
      update: { image: d.image, region: d.region, summary: d.summary, description: d.description, slugs: d.slugs, order: i },
      create: { ...d, order: i },
    });
  }

  const tours = [
    { slug: "carthage-sidi-bou-said", slugs: {"fr": "carthage-sidi-bou-said", "en": "carthage-sidi-bou-said", "de": "karthago-sidi-bou-said", "ar": "قرطاج-وسيدي-بوسعيد"}, destSlug: "sidi-bou-said", duration: "1 day", price: 65, image: img("sidi-bou-said-lane.jpg"),
      description: L("Une journée complète : site archéologique de Carthage le matin, déjeuner à Sidi Bou Saïd, café sur les hauteurs l'après-midi.", "يوم كامل: موقع قرطاج الأثري صباحًا، غداء في سيدي بوسعيد، ثم قهوة على المرتفعات بعد الظهر.", "A full day: the Carthage archaeological site in the morning, lunch in Sidi Bou Said, coffee on the heights in the afternoon.", "Ein ganzer Tag: morgens die Ausgrabungsstätte Karthago, mittags Essen in Sidi Bou Said, nachmittags Kaffee auf den Anhöhen."),
      title: L("Carthage & Sidi Bou Saïd", "قرطاج وسيدي بوسعيد", "Carthage & Sidi Bou Said", "Karthago & Sidi Bou Said"),
      summary: L("Une journée entre ruines antiques et village bleu.", "يوم بين الآثار القديمة والقرية الزرقاء.", "A day between ancient ruins and the blue village.", "Ein Tag zwischen antiken Ruinen und dem blauen Dorf.") },
    { slug: "sahara-2-days", slugs: {"fr": "sahara-2-jours", "en": "sahara-2-days", "de": "sahara-2-tage", "ar": "الصحراء-يومان"}, destSlug: "ksar-ghilane", duration: "2 days", price: 240, image: img("ksar-ghilane-sunset.jpg"),
      description: L("Deux jours depuis Douz : dunes, balade à dromadaire, nuit en campement et lever de soleil sur le désert.", "يومان انطلاقًا من دوز: كثبان، جولة على الجمال، مبيت في مخيّم وشروق الشمس على الصحراء.", "Two days from Douz: dunes, a camel ride, a night in camp and sunrise over the desert.", "Zwei Tage ab Douz: Dünen, Kamelritt, eine Nacht im Camp und Sonnenaufgang über der Wüste."),
      title: L("Aventure Sahara 2 jours", "مغامرة الصحراء يومان", "Sahara Adventure 2 days", "Sahara-Abenteuer 2 Tage"),
      summary: L("Dunes, chameaux et nuit sous les étoiles.", "كثبان وجمال وليلة تحت النجوم.", "Dunes, camels and a night under the stars.", "Dünen, Kamele und eine Nacht unter den Sternen.") },
    { slug: "el-jem-sousse", slugs: {"fr": "el-jem-sousse", "en": "el-jem-sousse", "de": "el-jem-sousse", "ar": "الجم-وسوسة"}, destSlug: "el-jem", duration: "1 day", price: 110, image: img("el-jem-aerial.jpg"),
      description: L("Découvrez l'amphithéâtre romain d'El Jem le matin, puis flânez dans le Ribat et la médina de Sousse et Port El Kantaoui.", "اكتشف مدرّج الجم الروماني صباحًا، ثم تجوّل في رباط سوسة ومرسى القنطاوي.", "Explore the monumental Roman amphitheatre of El Jem in the morning, followed by Sousse's Ribat and Port El Kantaoui marina.", "Morgens das römische Amphitheater von El Jem, nachmittags das Ribat von Sousse und Port El Kantaoui."),
      title: L("El Jem & Côte du Sahel", "الجم وساحل الساحل", "El Jem & Sahel Coast", "El Jem & Sahel-Küste"),
      summary: L("Amphithéâtre UNESCO, Ribat et marina méditerranéenne.", "مدرّج اليونسكو والرباط والمرسى المتوسطي.", "UNESCO amphitheatre, Ribat and coastal marina.", "UNESCO-Amphitheater, Ribat und Yachthafen.") },
    { slug: "medina-food", slugs: {"fr": "medina-gastronomie", "en": "medina-food-tour", "de": "medina-food-tour", "ar": "المدينة-والمأكولات"}, destSlug: "tunis-medina", duration: "4 h", price: 40, image: img("tozeur-medina.png"),
      description: L("Quatre heures dans la médina de Tunis : souks, artisans et dégustations de spécialités locales.", "أربع ساعات في مدينة تونس العتيقة: أسواق وحرفيون وتذوّق أطباق محلية.", "Four hours in the Tunis medina: souks, craftspeople and tastings of local specialities.", "Vier Stunden in der Medina von Tunis: Souks, Handwerker und Kostproben lokaler Spezialitäten."),
      title: L("Médina & gastronomie", "المدينة العتيقة والمأكولات", "Medina & food tour", "Medina & Food-Tour"),
      summary: L("Saveurs, artisanat et ruelles de la médina de Tunis.", "نكهات وحرف وأزقّة مدينة تونس العتيقة.", "Flavours, crafts and the alleys of the Tunis medina.", "Aromen, Handwerk und die Gassen der Medina von Tunis.") },
    { slug: "tozeur-chott-tamerza", slugs: {"fr": "tozeur-chott-tamerza", "en": "tozeur-chott-tamerza", "de": "tozeur-chott-tamerza", "ar": "توزر-وشط-الجريد-وتامغزة"}, destSlug: "tozeur-chott", duration: "1 day", price: 145, image: img("chott-el-djerid-dawn.jpg"),
      description: L("Traversez le Chott el Djerid à l'aube, explorez la palmeraie de Tozeur et terminez aux cascades de l'oasis de montagne de Tamerza.", "اعبر شط الجريد عند الفجر واستكشف واحة توزر واختم الرحلة بشلالات تمغزة الجبلية.", "Cross Chott el Djerid at sunrise, stroll Tozeur's palm groves and finish at the mountain canyon waterfalls of Tamerza.", "Überqueren Sie den Chott el Djerid im Morgenlicht, erkunden Sie Tozeurs Palmenhain und die Schluchten von Tamerza."),
      title: L("Tozeur, Chott & Tamerza", "توزر وشط الجريد وتمغزة", "Tozeur, Chott & Tamerza", "Tozeur, Chott & Tamerza"),
      summary: L("Lac salé, palmeraie et oasis de montagne.", "بحيرة مالحة وواحات نخيل وجبال.", "Salt lake, palm groves and canyon oasis.", "Salzsee, Palmenhain und Bergoase.") },
    { slug: "roman-tunisia-dougga", slugs: {"fr": "tunisie-romaine-dougga", "en": "roman-tunisia-dougga", "de": "roemisches-tunesien-dougga", "ar": "تونس-الرومانية-دقة"}, destSlug: "dougga", duration: "1 day", price: 95, image: img("thuburbo-majus-columns.jpg"),
      description: L("Partez sur les traces de l'Afrique romaine : le capitole de Dougga, les colonnes de Thuburbo Majus et les villas souterraines de Bulla Regia.", "في رحلة عبر تاريخ أفريقيا الرومانية: دقة وتوبوربو ماجوس وبولا ريجيا.", "Follow the footsteps of Roman Africa through Dougga's hilltop capitol, Thuburbo Majus columns and Bulla Regia's underground villas.", "Auf den Spuren des römischen Afrika: Dougga, Thuburbo Majus und die unterirdischen Villen von Bulla Regia."),
      title: L("Dougga & Thuburbo Majus", "دقة وتوبوربو ماجوس", "Dougga & Thuburbo Majus", "Dougga & Thuburbo Majus"),
      summary: L("Les plus beaux sites antiques d'Afrique du Nord.", "أجمل المواقع الرومانية في شمال أفريقيا.", "North Africa's finest Roman ruins.", "Die schönsten römischen Stätten Nordafrikas.") },
  ];
  for (const [i, t] of tours.entries()) {
    const { destSlug, ...rest } = t as any;
    const dest = await prisma.destination.findUnique({ where: { slug: destSlug } });
    await prisma.tour.upsert({
      where: { slug: t.slug },
      update: { image: t.image, description: t.description, slugs: t.slugs, destinationId: dest?.id ?? null, order: i },
      create: { ...rest, destinationId: dest?.id ?? null, order: i },
    });
  }

  // Curated Tunisia photography gallery (no identifiable customers -> NOT_REQUIRED)
  const galleryItems = [
    { url: img("el-jem-aerial.jpg"), destination: "Historical Landmarks", alt: L("Vue aérienne de l'amphithéâtre d'El Jem", "منظر جوي لمسرح الجم المدرّج", "Aerial view of El Jem Amphitheatre", "Luftaufnahme des Amphitheaters von El Jem"), caption: L("Amphithéâtre romain d'El Jem — Patrimoine UNESCO", "مسرح الجم الروماني — تراث اليونسكو", "Roman Amphitheatre of El Jem — UNESCO Heritage", "Römisches Amphitheater von El Jem — UNESCO") },
    { url: img("ksar-ghilane-sunset.jpg"), destination: "Sahara & Desert", alt: L("Coucher de soleil et dromadaires à Ksar Ghilane", "غروب الشمس والجمال في قصر غيلان", "Sunset and camels in Ksar Ghilane dunes", "Sonnenuntergang und Kamele in Ksar Ghilane"), caption: L("Ksar Ghilane — Dunes dorées au crépuscule", "قصر غيلان — كثبان ذهبية عند الغروب", "Ksar Ghilane — Golden dunes at dusk", "Ksar Ghilane — Goldene Dünen in der Dämmerung") },
    { url: img("port-el-kantaoui-marina.jpg"), destination: "Sea & Coast", alt: L("Marina de Port El Kantaoui à Sousse", "مرسى القنطاوي في سوسة", "Port El Kantaoui marina in Sousse", "Yachthafen Port El Kantaoui bei Sousse"), caption: L("Port El Kantaoui — Marina méditerranéenne", "مرسى القنطاوي — ساحل الساحل", "Port El Kantaoui — Mediterranean marina", "Port El Kantaoui — Mittelmeer-Yachthafen") },
    { url: img("chott-el-djerid-dawn.jpg"), destination: "Sahara & Desert", alt: L("Lever de soleil sur le Chott el Djerid", "شروق الشمس فوق شط الجريد", "Sunrise across Chott el Djerid salt lake", "Sonnenaufgang am Chott el Djerid"), caption: L("Chott el Djerid — Route du désert à l'aube", "شط الجريد — طريق الصحراء عند الفجر", "Chott el Djerid — Desert causeway at dawn", "Chott el Djerid — Wüstenstraße im Morgenlicht") },
    { url: img("thuburbo-majus-columns.jpg"), destination: "Historical Landmarks", alt: L("Colonnes romaines de Thuburbo Majus", "الأعمدة الرومانية في توبوربو ماجوس", "Roman temple columns at Thuburbo Majus", "Römische Tempelsäulen in Thuburbo Majus"), caption: L("Thuburbo Majus — Héritage de l'Afrique romaine", "توبوربو ماجوس — إرث أفريقيا الرومانية", "Thuburbo Majus — Heritage of Roman Africa", "Thuburbo Majus — Römisches Erbe") },
    { url: img("tozeur-palms.png"), destination: "Nature & Oasis", alt: L("Palmeraie de Tozeur gorgée de dattes", "واحة النخيل والتمور في توزر", "Date palm groves in Tozeur oasis", "Dattelpalmen in der Oase Tozeur"), caption: L("Oasis de Tozeur — Palmeraie de Deglet Nour", "واحة توزر — نخيل دقلة النور", "Tozeur Oasis — Deglet Nour palm groves", "Oase Tozeur — Deglet-Nour-Palmen") },
    { url: img("el-jem-tunnel.jpg"), destination: "Historical Landmarks", alt: L("Galerie voûtée sous l'arène d'El Jem", "ممر حجري مقوّس داخل مدرّج الجم", "Vaulted underground gallery inside El Jem", "Gewölbegang im Amphitheater von El Jem"), caption: L("El Jem — Galeries souterraines antiques", "الجم — أروقة تحت الأرض", "El Jem — Underground vaulted galleries", "El Jem — Unterirdische Gewölbe") },
    { url: img("douz-caravan.jpg"), destination: "Sahara & Desert", alt: L("Caravane de dromadaires dans les dunes de Douz", "قافلة جمال في كثبان دوز", "Camel caravan in Douz desert dunes", "Kamelkarawane in den Dünen von Douz"), caption: L("Douz — Porte du Grand Erg Oriental", "دوز — بوابة العرق الشرقي الكبير", "Douz — Gateway to the Grand Erg Oriental", "Douz — Tor zum Großen Östlichen Erg") },
    { url: img("tamerza-waterfall.jpg"), destination: "Nature & Oasis", alt: L("Cascade dans le canyon de Tamerza", "شلال في وادي تمغزة الجبلي", "Waterfall inside Tamerza mountain canyon", "Wasserfall in der Schlucht von Tamerza"), caption: L("Tamerza — Oasis de montagne et cascades", "تمغزة — واحة جبلية وشلالات", "Tamerza — Mountain canyon waterfall", "Tamerza — Bergoase und Wasserfall") },
    { url: img("dougga-theatre.jpg"), destination: "Historical Landmarks", alt: L("Site archéologique et théâtre de Dougga", "الموقع الأثري ومسرح دقة", "Dougga Roman theatre and ruins", "Römisches Theater von Dougga"), caption: L("Dougga — Théâtre antique et colonnades", "دقة — المسرح الروماني والأعمدة", "Dougga — Hilltop theatre and colonnades", "Dougga — Theater und Säulengänge") },
    { url: img("matmata-house.jpg"), destination: "Sahara & Desert", alt: L("Maison troglodyte traditionnelle à Matmata", "بيت كهفي تقليدي في مطماطة", "Traditional troglodyte courtyard in Matmata", "Traditionelle Höhlenwohnung in Matmata"), caption: L("Matmata — Architecture troglodyte berbère", "مطماطة — عمارة أمازيغية فريدة", "Matmata — Berber troglodyte architecture", "Matmata — Berber-Höhlenarchitektur") },
    { url: img("tabarka-coast.jpg"), destination: "Sea & Coast", alt: L("Crique émeraude de Tabarka", "خلجان طبرقة الفيروزية", "Emerald rocky cove on the Tabarka coast", "Smaragdgrüne Bucht bei Tabarka"), caption: L("Tabarka — Falaises et côte corallienne", "طبرقة — سواحل الشمال الغربي", "Tabarka — Coral coast cliffs", "Tabarka — Felsen der Korallenküste") },
    { url: img("chott-el-djerid-salt.jpg"), destination: "Sahara & Desert", alt: L("Cristaux de sel rose sur le Chott el Djerid", "بلورات الملح الوردية في شط الجريد", "Pink salt formations at Chott el Djerid", "Rosa Salzformationen im Chott el Djerid"), caption: L("Chott el Djerid — Miroirs et cristaux de sel", "شط الجريد — ألوان الملح الساحرة", "Chott el Djerid — Pink salt mirrors", "Chott el Djerid — Salzspiegel") },
    { url: img("ribat-sousse-fortress.jpg"), destination: "Historical Landmarks", alt: L("Forteresse du Ribat de Sousse", "حصن رباط سوسة التاريخي", "Ribat fortress walls in Sousse medina", "Ribat-Festung in der Medina von Sousse"), caption: L("Sousse — Le Ribat et sa tour de guet", "سوسة — الرباط وبرجه التاريخي", "Sousse — Historic Ribat fortress", "Sousse — Historische Ribat-Festung") },
    { url: img("ksar-ghilane-dunes.jpg"), destination: "Sahara & Desert", alt: L("Dune sculptée par le vent à Ksar Ghilane", "كثيب رملي في قصر غيلان", "Wind-sculpted golden sand dune at Ksar Ghilane", "Vom Wind geformte Düne in Ksar Ghilane"), caption: L("Ksar Ghilane — Le silence des dunes", "قصر غيلان — هدوء الكثبان الذهبية", "Ksar Ghilane — Silence of the Sahara", "Ksar Ghilane — Stille der Dünen") },
    { url: img("tozeur-medina.png"), destination: "Nature & Oasis", alt: L("Façades en briques et tapis berbères à Tozeur", "عمارة الطوب والزرابي في توزر", "Geometric brick facade and Berber rugs in Tozeur", "Ziegelfassade und Teppiche in Tozeur"), caption: L("Tozeur — Quartier Ouled El Hadef", "توزر — حي أولاد الهادِف", "Tozeur — Brick architecture & woven rugs", "Tozeur — Ziegelkunst und Teppiche") },
    { url: img("el-jem-arena.jpg"), destination: "Historical Landmarks", alt: L("Intérieur de l'arène d'El Jem", "داخل ساحة مدرّج الجم", "Inside the arena of El Jem amphitheatre", "Innenansicht der Arena von El Jem"), caption: L("El Jem — Arène et gradins millénaires", "الجم — الساحة والمدرّجات", "El Jem — Ancient arena & tiered seating", "El Jem — Antike Arena und Ränge") },
    { url: img("thuburbo-majus-bw.jpg"), destination: "Historical Landmarks", alt: L("Portique des Petronii en noir et blanc", "رواق بيترونيوس بالأبيض والأسود", "Portico of the Petronii at Thuburbo Majus", "Portikus der Petronii in Schwarz-Weiß"), caption: L("Thuburbo Majus — Portique des Petronii", "توبوربو ماجوس — رواق بيترونيوس", "Thuburbo Majus — Portico of the Petronii", "Thuburbo Majus — Portikus der Petronii") },
    { url: img("boukornine-view.jpg"), destination: "Nature & Oasis", alt: L("Parc national de Boukornine", "الحديقة الوطنية ببوقرنين", "Boukornine National Park hills near Tunis", "Nationalpark Boukornine bei Tunis"), caption: L("Parc national de Boukornine — Nature méditerranéenne", "حديقة بوقرنين الوطنية — طبيعة متوسطية", "Boukornine National Park — Green escape", "Boukornine — Grüne Hügellandschaft") },
    { url: img("port-el-kantaoui-harbor.jpg"), destination: "Sea & Coast", alt: L("Bateaux à quai à Port El Kantaoui", "مراكب في مرسى القنطاوي", "Sailboats moored in Port El Kantaoui harbor", "Segelboote im Hafen von Port El Kantaoui"), caption: L("Port El Kantaoui — Voiliers au soleil", "القنطاوي — مراكب شراعية", "Port El Kantaoui — Harbor yachts", "Port El Kantaoui — Hafenansicht") },
    { url: img("hammamet-medina.jpg"), destination: "Sea & Coast", alt: L("Remparts de la médina d'Hammamet sur la plage", "أسوار مدينة الحمامات على البحر", "Medina walls and beach in Hammamet", "Stadtmauer und Strand in Hammamet"), caption: L("Hammamet — La médina au bord de l'eau", "الحمامات — المدينة العتيقة على البحر", "Hammamet — Seaside medina fortress", "Hammamet — Medina direkt am Meer") },
    { url: img("ribat-sousse-flags.jpg"), destination: "Historical Landmarks", alt: L("Tour du Ribat de Sousse pavoisée", "برج رباط سوسة بأعلام تونس", "Ribat watchtower in Sousse with Tunisian flags", "Wachturm des Ribat mit tunesischen Flaggen"), caption: L("Sousse — Ambiance de la médina", "سوسة — أجواء المدينة العتيقة", "Sousse — Medina atmosphere", "Sousse — Flair der Medina") },
    { url: img("bulla-regia-ruins.jpg"), destination: "Historical Landmarks", alt: L("Ruines romaines de Bulla Regia", "الآثار الرومانية في بولا ريجيا", "Roman ruins of Bulla Regia", "Römische Ruinen von Bulla Regia"), caption: L("Bulla Regia — Villas souterraines romaines", "بولا ريجيا — الفيلات الرومانية التحتية", "Bulla Regia — Underground Roman villas", "Bulla Regia — Unterirdische Villen") },
    { url: img("tabarka-ruins.jpg"), destination: "Sea & Coast", alt: L("Vestiges côtiers de Tabarka", "آثار طبرقة المطلة على البحر", "Coastal heritage ruins overlooking Tabarka", "Küstenruinen von Tabarka"), caption: L("Tabarka — Patrimoine face à la mer", "طبرقة — تراث مطلّ على البحر", "Tabarka — Coastal heritage", "Tabarka — Küstenerbe") },
  ];

  // Replace gallery only when empty or still containing placeholder URLs
  const existingGalleryCount = await prisma.mediaItem.count();
  if (existingGalleryCount === 0) {
    await prisma.mediaItem.createMany({
      data: galleryItems.map((item, idx) => ({
        url: item.url,
        alt: item.alt,
        caption: item.caption,
        destination: item.destination,
        credit: "Archives Tunisie",
        consent: "NOT_REQUIRED",
        status: "PUBLISHED",
        order: idx,
      })),
    });
  }

  // Demo reviews: replace with real, permitted customer reviews before launch.
  if ((await prisma.review.count()) === 0) {
    await prisma.review.createMany({
      data: [
        { name: "Claire Dubois", country: "France", rating: 5, text: "Walid a rendu notre séjour inoubliable. Sa connaissance de l'histoire est exceptionnelle.", verified: true, status: "APPROVED" },
        { name: "Thomas Müller", country: "Germany", rating: 5, text: "Perfekter Guide! Sehr professionell, flexibel und mit viel Humor.", verified: true, status: "APPROVED" },
        { name: "Sarah Johnson", country: "UK", rating: 5, text: "The Sahara trip was the highlight of our holiday. Perfectly organised.", verified: true, status: "APPROVED" },
        { name: "Youssef B.", country: "Tunisia", rating: 4, text: "دليل محترف ومعلومات قيّمة عن تاريخ قرطاج", verified: false, status: "PENDING" },
      ],
    });
  }

  } // end demo content

  // Legal pages: never overwrite edits made in the back office.
  for (const [slug, p] of Object.entries(LEGAL)) {
    await prisma.legalPage.upsert({ where: { slug }, update: {}, create: { slug, title: p.title, body: p.body } });
  }

  console.log(demo ? "Seed complete (WITH demo content)." : "Seed complete (no demo content).");
  console.log(`Admin: ${adminEmail}${generated ? ` / ${adminPassword}   (generated, save it now)` : " (password from ADMIN_PASSWORD)"}`);
}

main().finally(() => prisma.$disconnect());
