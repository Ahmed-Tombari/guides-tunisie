import { Locale } from "@/types";

export interface FaqItem {
  q: string;
  a: string;
}

const FAQS: Record<Locale, FaqItem[]> = {
  fr: [
    {
      q: "Comment réserver un circuit ou une visite guidée avec Walid ?",
      a: "Envoyez une demande via le formulaire de contact ou réservez un appel (WhatsApp, téléphone, Google Meet ou Zoom). Nous définissons ensemble vos dates, votre rythme et vos étapes, puis Walid vous confirme l'itinéraire et le tarif final par écrit.",
    },
    {
      q: "Les visites sont-elles privées et personnalisables ?",
      a: "Oui. Chaque circuit est privé pour vous, votre famille ou votre groupe d'amis. Vous pouvez ajuster la durée, les visites culturelles, les pauses gastronomiques ou l'hébergement selon vos envies.",
    },
    {
      q: "Dans quelles langues Walid guide-t-il ?",
      a: "Walid est guide touristique agréé et parle couramment le français, l'arabe, l'anglais et l'allemand.",
    },
    {
      q: "Que comprend le tarif indiqué « à partir de » ?",
      a: "Les tarifs affichés sont indicatifs par personne selon la saison et la taille du groupe. Avant toute confirmation, vous recevez un devis clair détaillant l'accompagnement, le transport privé éventuel et les prestations incluses.",
    },
    {
      q: "Puis-je combiner Tunis, Carthage, Kairouan et le Sahara dans un même séjour ?",
      a: "Tout à fait. Nous concevons aussi bien des journées autour de Tunis et Sidi Bou Saïd que des itinéraires multi-jours reliant le Nord, le Centre historique et le Grand Sud jusqu'à Douz et les oasis.",
    },
    {
      q: "Comment fonctionnent les avis vérifiés sur le site ?",
      a: "Les voyageurs ayant créé un compte avec adresse e-mail confirmée peuvent publier un avis après modération. La mention « Client vérifié » confirme une prestation réellement réalisée avec Walid.",
    },
  ],
  en: [
    {
      q: "How do I book a private tour with Walid?",
      a: "Send a message through the contact form or schedule a quick call (Phone, WhatsApp, Google Meet, or Zoom). Together we shape your route and dates, and your booking is confirmed in writing once every detail is agreed.",
    },
    {
      q: "Are all tours private and customizable?",
      a: "Yes. Every itinerary is private for you, your partner, family, or small group. Departure times, pace, cultural stops, and desert camp stays are tailored around your preferences.",
    },
    {
      q: "Which languages are available during tours?",
      a: "Walid is a licensed Tunisian tourist guide fluent in English, French, Arabic, and German.",
    },
    {
      q: "What is included in the starting (“from”) prices?",
      a: "Displayed prices are starting estimates based on group size and season. You always receive a transparent breakdown covering guiding, optional private transport, and entrance or camp arrangements before confirming.",
    },
    {
      q: "Can I combine northern sites like Carthage with the Sahara desert?",
      a: "Yes. You can book single-day walks in Tunis, Carthage, and Sidi Bou Said or multi-day journeys extending south to Kairouan, Tozeur, and Douz in the Grand Erg Oriental.",
    },
    {
      q: "How are verified traveler reviews checked?",
      a: "Travelers register with a confirmed email and submit reviews through moderation. The Verified customer badge indicates a completed trip arranged with Walid.",
    },
  ],
  de: [
    {
      q: "Wie buche ich eine private Tour mit Walid?",
      a: "Senden Sie eine Nachricht über das Kontaktformular oder buchen Sie ein kurzes Gespräch (Telefon, WhatsApp, Google Meet oder Zoom). Gemeinsam legen wir Route und Termine fest, danach erhalten Sie die schriftliche Bestätigung.",
    },
    {
      q: "Sind alle Touren privat und individuell anpassbar?",
      a: "Ja. Jede Reise findet exklusiv für Sie, Ihre Familie oder Ihre Gruppe statt. Tempo, Stopps, Kulturprogramm und Wüstencamps richten sich ganz nach Ihren Wünschen.",
    },
    {
      q: "In welchen Sprachen führt Walid?",
      a: "Walid ist lizenzierter Reiseführer und spricht fließend Deutsch, Französisch, Englisch und Arabisch.",
    },
    {
      q: "Was bedeuten die „Ab“-Preise?",
      a: "Die angezeigten Preise sind Richtwerte je nach Gruppengröße und Saison. Vor der verbindlichen Buchung erhalten Sie ein klares, transparentes Angebot.",
    },
    {
      q: "Lassen sich Karthago, Tunis und die Sahara kombinieren?",
      a: "Selbstverständlich. Neben Tagestouren in Tunis, Karthago und Sidi Bou Said plant Walid auch mehrtägige Rundreisen über Kairouan bis nach Douz in die Sahara.",
    },
    {
      q: "Wie werden verifizierte Bewertungen geprüft?",
      a: "Reisende bestätigen ihre E-Mail-Adresse und reichen Bewertungen zur Prüfung ein. Das Siegel „Verifizierter Kunde“ kennzeichnet abgeschlossene Reisen mit Walid.",
    },
  ],
  ar: [
    {
      q: "كيف أحجز جولة خاصة مع وليد؟",
      a: "أرسل طلبًا عبر نموذج التواصل أو احجز مكالمة سريعة (هاتف أو واتساب أو Google Meet أو Zoom). نحدّد معًا المواعيد والمسار، ثم تتلقى تأكيدًا كتابيًا بكافة التفاصيل.",
    },
    {
      q: "هل الجولات خاصة وقابلة للتخصيص؟",
      a: "نعم، كل جولة خاصة بك وبعائلتك أو مجموعتك فقط، ويمكن تعديل التوقيت والمحطات والتجارب بما يناسب اهتماماتك.",
    },
    {
      q: "ما اللغات التي يتحدث بها وليد أثناء الجولات؟",
      a: "وليد دليل سياحي مرخّص ويتقن العربية والفرنسية والإنجليزية والألمانية بطلاقة.",
    },
    {
      q: "ما المقصود بالأسعار الابتدائية المعروضة؟",
      a: "الأسعار المعروضة استرشادية وتعتمد على حجم المجموعة والموسم. قبل أي تأكيد، تحصل على عرض واضح ومفصّل للتكلفة النهائية.",
    },
    {
      q: "هل يمكن الجمع بين قرطاج وتونس والصحراء في رحلة واحدة؟",
      a: "بالتأكيد. ننظّم جولات ليوم واحد في قرطاج وسيدي بوسعيد والمدينة العتيقة، وكذلك رحلات لعدّة أيام نحو القيروان ودوز والجنوب التونسي.",
    },
    {
      q: "كيف يتم التحقق من آراء العملاء الموثّقين؟",
      a: "ينشئ المسافرون حسابًا ببريد مؤكد وتُراجع الآراء قبل نشرها، وتشير شارة «عميل موثّق» إلى تجربة حقيقية مكتملة مع وليد.",
    },
  ],
};

export const faqsFor = (lang: Locale): FaqItem[] => FAQS[lang] ?? FAQS.fr;
