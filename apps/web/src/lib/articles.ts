import { Locale } from "@/types";

export interface Article {
  slug: string;
  image: string;
  date: string;
  readMin: number;
  category: Record<Locale, string>;
  title: Record<Locale, string>;
  excerpt: Record<Locale, string>;
  facts: { label: Record<Locale, string>; value: string }[];
  body: Record<Locale, string[]>;
  sources: { label: string; url: string }[];
}

export const ARTICLES: Article[] = [
  {
    slug: "carthage-sidi-bou-said-golden-hour",
    image: "/tunisia/sidi-bou-said-lane.jpg",
    date: "2026-07-28",
    readMin: 6,
    category: {
      fr: "UNESCO & Patrimoine",
      en: "UNESCO & Heritage",
      de: "UNESCO & Kulturerbe",
      ar: "اليونسكو والتراث",
    },
    title: {
      fr: "Carthage (814 av. J.-C.) et Sidi Bou Saïd (UNESCO 2026) : 3 000 ans face à la mer",
      en: "Carthage (814 BC) & Sidi Bou Said (UNESCO 2026): 3,000 Years by the Sea",
      de: "Karthago (814 v. Chr.) & Sidi Bou Said (UNESCO 2026): 3.000 Jahre am Meer",
      ar: "قرطاج (814 ق.م) وسيدي بوسعيد (اليونسكو 2026): ثلاثة آلاف عام على المتوسط",
    },
    excerpt: {
      fr: "Des thermes d'Antonin (145–162 apr. J.-C.) au village bleu et blanc inscrit à l'UNESCO le 25 juillet 2026 autour du saint Abou Saïd al-Béji.",
      en: "From the Antonine Baths (145–162 AD) to the blue-and-white village inscribed by UNESCO on July 25, 2026 around Abu Said al-Baji.",
      de: "Von den Antoninus-Thermen (145–162 n. Chr.) bis zum am 25. Juli 2026 in die UNESCO-Liste aufgenommenen Dorf Sidi Bou Said.",
      ar: "من حمّامات أنطونينوس (145–162 م) إلى القرية البيضاء والزرقاء المُدرجة لدى اليونسكو في 25 يوليو 2026.",
    },
    facts: [
      { label: { fr: "Fondation Carthage", en: "Carthage Founded", de: "Gründung Karthagos", ar: "تأسيس قرطاج" }, value: "814 BC" },
      { label: { fr: "UNESCO Carthage", en: "Carthage UNESCO", de: "UNESCO Karthago", ar: "اليونسكو قرطاج" }, value: "1979" },
      { label: { fr: "UNESCO Sidi Bou Saïd", en: "Sidi Bou Said UNESCO", de: "UNESCO Sidi Bou Said", ar: "اليونسكو سيدي بوسعيد" }, value: "2026" },
      { label: { fr: "Thermes d'Antonin", en: "Antonine Baths", de: "Antoninus-Thermen", ar: "حمّامات أنطونينوس" }, value: "145–162 AD" },
    ],
    body: {
      fr: [
        "Selon la tradition antique, Carthage fut fondée en 814 av. J.-C. par des colons phéniciens venus de Tyr conduits par la reine Didon (Élyssa). Devenue la grande puissance maritime de la Méditerranée occidentale, elle affronta Rome au cours des trois guerres puniques (264–146 av. J.-C.), illustrées par la traversée des Alpes d'Hannibal, avant d'être détruite en 146 av. J.-C.",
        "Reconstruite un siècle plus tard par Rome, Carthage érigea entre 145 et 162 apr. J.-C. les thermes d'Antonin : construits directement au bord de la mer sous Antonin le Pieux, ils constituaient le plus vaste complexe thermal d'Afrique romaine. Inscrit à l'UNESCO en 1979, le site conserve aussi la colline de Byrsa, les ports puniques circulaires et le sanctuaire du Tophet.",
        "À quelques minutes au-dessus du golfe de Tunis, l'ancien promontoire de Jabal el-Menar prit le nom du maître soufi Abou Saïd ibn Khalef ibn Yahya al-Tamimi al-Béji (1156–1231). Entre 1912 et 1922, le baron Rodolphe d'Erlanger y bâtit le palais Ennejma Ezzahra — aujourd'hui Centre des Musiques Arabes et Méditerranéennes (depuis 1991) — et contribua à fixer l'harmonie blanche et bleue qui inspira Paul Klee et August Macke.",
        "Le 25 juillet 2026, lors de la 48e session du Comité du patrimoine mondial à Busan, le village de Sidi Bou Saïd (76,54 ha, critère iii) a été inscrit à titre indépendant au patrimoine mondial de l'UNESCO.",
      ],
      en: [
        "By ancient tradition, Carthage was founded in 814 BC by Phoenician settlers from Tyre led by Queen Dido (Elissa). Rising into a maritime superpower of the western Mediterranean, it clashed with Rome in the three Punic Wars (264–146 BC) — defined by Hannibal's campaign — before Rome razed the city in 146 BC.",
        "Rebuilt a century later under Rome, Carthage erected the seaside Antonine Baths between 145 and 162 AD under Emperor Antoninus Pius: the largest Roman bath complex in Africa. Listed by UNESCO in 1979, the archaeological park also preserves Byrsa Hill, the circular Punic harbors, and the Tophet sanctuary.",
        "Just above the cliff, ancient Jabal el-Menar took its name from Sufi scholar Abu Said ibn Khalef al-Tamimi al-Baji (1156–1231). Between 1912 and 1922, Baron Rodolphe d'Erlanger built the Ennejma Ezzahra palace — since 1991 the Centre for Arabic and Mediterranean Music — and helped establish the iconic white-and-blue aesthetic that inspired Paul Klee and August Macke.",
        "On July 25, 2026, at the 48th session of the World Heritage Committee in Busan, the village of Sidi Bou Said (76.54 ha, Criterion iii) was independently inscribed on the UNESCO World Heritage List.",
      ],
      de: [
        "Nach antiker Überlieferung wurde Karthago 814 v. Chr. von phönizischen Siedlern aus Tyros unter Königin Dido (Elissa) gegründet. Als führende Seemacht führte es die drei Punischen Kriege (264–146 v. Chr.) gegen Rom bis zur Zerstörung 146 v. Chr.",
        "Ein Jahrhundert später von Rom neu errichtet, entstanden zwischen 145 und 162 n. Chr. die Antoninus-Thermen direkt am Meer — der größte Thermenkomplex Afrikas. Seit 1979 UNESCO-Welterbe, bewahrt die Stätte auch den Byrsa-Hügel, die punischen Häfen und das Tophet.",
        "Hoch über dem Golf von Tunis erhielt Dschebel el-Menar seinen Namen vom Sufi-Gelehrten Abu Said al-Baji (1156–1231). Zwischen 1912 und 1922 erbaute Baron Rodolphe d'Erlanger den Palast Ennejma Ezzahra (seit 1991 Musikzentrum) und prägte das berühmte weiß-blaue Ortsbild.",
        "Am 25. Juli 2026 wurde Sidi Bou Said (76,54 ha, Kriterium iii) auf der 48. Sitzung des Welterbekomitees in Busan eigenständig zum UNESCO-Welterbe erklärt.",
      ],
      ar: [
        "تأسست قرطاج سنة 814 ق.م على يد مهاجرين فينيقيين من صور بقيادة الملكة عليسة (ديدون)، قبل أن تخوض الحروب البونيقية الثلاث (264–146 ق.م) ضد روما ويُدمَّر مجدها البونيقي سنة 146 ق.م.",
        "أعادت روما بناءها بعد قرن، فشيّدت بين 145 و162 م حمّامات أنطونينوس مباشرة على البحر كأكبر مجمّع حمّامات رومانية في أفريقيا. وقد أُدرجت قرطاج في التراث العالمي لليونسكو سنة 1979.",
        "أما قرية سيدي بوسعيد فحملت اسم الولي الصوفي أبي سعيد الباجي (1156–1231). وبين 1912 و1922 شيّد البارون رودولف ديرلانجي قصر النجمة الزهراء الذي أصبح سنة 1991 مركز الموسيقى العربية والمتوسطية.",
        "وفي 25 يوليو 2026 أُدرجت قرية سيدي بوسعيد (76,54 هكتارًا، المعيار الثالث) بشكل مستقل في قائمة التراث العالمي لليونسكو.",
      ],
    },
    sources: [
      { label: "Wikipedia — Carthage", url: "https://en.wikipedia.org/wiki/Carthage" },
      { label: "Wikipedia — Sidi Bou Said", url: "https://en.wikipedia.org/wiki/Sidi_Bou_Said" },
      { label: "UNESCO World Heritage", url: "https://whc.unesco.org/" },
    ],
  },
  {
    slug: "el-jem-amphitheatre-thysdrus",
    image: "/tunisia/el-jem-aerial.jpg",
    date: "2026-06-14",
    readMin: 5,
    category: {
      fr: "Histoire antique",
      en: "Ancient History",
      de: "Antike Geschichte",
      ar: "التاريخ القديم",
    },
    title: {
      fr: "El Jem : les chiffres exacts du plus grand amphithéâtre romain d'Afrique",
      en: "El Jem: The Exact Facts Behind Africa's Greatest Roman Amphitheatre",
      de: "El Jem: Fakten zum größten römischen Amphitheater Afrikas",
      ar: "الجم: الحقائق والأرقام الدقيقة لأعظم مدرّج روماني في أفريقيا",
    },
    excerpt: {
      fr: "Bâti vers 238 apr. J.-C. dans l'antique Thysdrus : 148 m de long, 122 m de large, 36 m de haut et près de 35 000 places assises.",
      en: "Built around 238 AD in ancient Thysdrus: 148 m long, 122 m wide, 36 m high, and seating roughly 35,000 spectators.",
      de: "Um 238 n. Chr. in Thysdrus erbaut: 148 m lang, 122 m breit, 36 m hoch und Platz für bis zu 35.000 Zuschauer.",
      ar: "شُيّد نحو سنة 238 م في مدينة ثيسدروس: بطول 148 م وعرض 122 م وارتفاع 36 م وسعة نحو 35,000 متفرّج.",
    },
    facts: [
      { label: { fr: "Construction", en: "Built", de: "Bauzeit", ar: "سنة البناء" }, value: "~238 AD" },
      { label: { fr: "Dimensions", en: "Outer Axes", de: "Außenmaße", ar: "الأبعاد الخارجية" }, value: "148 × 122 m" },
      { label: { fr: "Hauteur", en: "Height", de: "Höhe", ar: "الارتفاع" }, value: "36 m" },
      { label: { fr: "Capacité", en: "Capacity", de: "Kapazität", ar: "الطاقة" }, value: "~35,000" },
    ],
    body: {
      fr: [
        "Érigé vers 238 apr. J.-C. dans la cité romaine de Thysdrus (l'actuelle El Jem), l'amphithéâtre doit son existence à l'extraordinaire richesse générée par la culture et l'exportation de l'huile d'olive dans le Sahel antique. Sa construction est associée au proconsul et empereur Gordien III.",
        "Contrairement aux théâtres adossés à un relief naturel, l'édifice s'élève en pierre de taille sur un terrain plat, directement inspiré du Colisée de Rome. Ses axes extérieurs atteignent environ 148 mètres de long sur 122 mètres de large, pour une hauteur de 36 mètres et une arène centrale de 64–65 × 39 mètres.",
        "Pouvant accueillir jusqu'à 35 000 spectateurs, le monument fut transformé en citadelle au Moyen Âge. En 1695, une brèche fut ouverte au canon dans son mur extérieur pour déloger des rebelles — mais le reste de ses trois niveaux d'arcades et de ses galeries souterraines demeura remarquablement intact. Il est classé au patrimoine mondial de l'UNESCO depuis 1979.",
      ],
      en: [
        "Built around 238 AD in the Roman city of Thysdrus (modern El Jem), the amphitheatre reflects the immense olive-oil wealth of Roman North Africa. Its construction is closely associated with Emperor Gordian III.",
        "Rather than resting against a hillside, the massive ashlar structure stands free on flat ground, modeled directly on Rome's Colosseum. Its outer ellipse measures approximately 148 meters long by 122 meters wide and stands about 36 meters tall, framing a central arena of roughly 64–65 by 39 meters.",
        "Designed for around 35,000 spectators, it served as a fortress in later centuries; cannon fire breached one section in 1695 during local unrest. Even so, its tiered arcades and subterranean vaulted galleries remain among the finest in the Roman world, earning UNESCO World Heritage status in 1979.",
      ],
      de: [
        "Das um 238 n. Chr. in der antiken Stadt Thysdrus errichtete Amphitheater zeugt vom enormen Reichtum der Region durch den Olivenölhandel und wird mit Kaiser Gordian III. in Verbindung gebracht.",
        "Frei stehend auf flachem Boden erbaut, folgt es dem Vorbild des Kolosseums in Rom: ca. 148 m lang, 122 m breit, rund 36 m hoch, mit einer Arena von etwa 64–65 × 39 Metern.",
        "Bis zu 35.000 Zuschauer verfolgten hier einst Spiele. 1695 riss Kanonenbeschuss eine Bresche in die Außenmauer; dennoch zählt der Bau mit seinen Gewölbegängen seit 1979 zum UNESCO-Welterbe.",
      ],
      ar: [
        "شُيّد مسرح الجم نحو سنة 238 م في مدينة ثيسدروس الرومانية التي ازدهرت بفضل إنتاج وتصدير زيت الزيتون، ويرتبط بناؤه باسم الإمبراطور غورديان الثالث.",
        "بُني المسرح بحجارة ضخمة فوق أرض مستوية محاكيًا نموذج الكولوسيوم في روما: بطول 148 مترًا وعرض 122 مترًا وارتفاع 36 مترًا وساحة داخلية بنحو 64–65 × 39 مترًا.",
        "كان يتسع لقرابة 35,000 متفرّج. وقد استُعمل كقلعة في العصور اللاحقة وتضرّر جزء من جداره سنة 1695 إثر قصف مدفعي، ومع ذلك ظلّ من أفضل المدرّجات الرومانية حفظًا وأُدرج لدى اليونسكو سنة 1979.",
      ],
    },
    sources: [
      { label: "Wikipedia — Amphitheatre of El Jem", url: "https://en.wikipedia.org/wiki/Amphitheatre_of_El_Jem" },
      { label: "UNESCO — El Jem", url: "https://whc.unesco.org/en/list/38/" },
    ],
  },
  {
    slug: "tunis-medina-artisans-and-souks",
    image: "/tunisia/tozeur-medina.png",
    date: "2026-04-18",
    readMin: 6,
    category: {
      fr: "Médina & Culture",
      en: "Medina & Culture",
      de: "Medina & Kultur",
      ar: "المدينة العتيقة",
    },
    title: {
      fr: "Médina de Tunis (698) & Grande Mosquée de Kairouan (670) : deux cœurs de l'UNESCO",
      en: "Tunis Medina (698) & Great Mosque of Kairouan (670): Twin Pillars of Ifriqiya",
      de: "Medina von Tunis (698) & Große Moschee von Kairouan (670)",
      ar: "مدينة تونس العتيقة (698 م) وجامع القيروان (670 م): منارتان في التراث الإسلامي",
    },
    excerpt: {
      fr: "De la fondation de Kairouan par Oqba ibn Nafi (minbar de 862) à la mosquée Zitouna et aux ~700 monuments de la médina de Tunis.",
      en: "From Uqba ibn Nafi's Kairouan (with its 862 AD wooden minbar) to Al-Zaytuna Mosque and Tunis's ~700 historic monuments.",
      de: "Von Kairouans Gründung 670 (Minbar von 862) bis zur Zitouna-Moschee und den rund 700 Denkmälern in Tunis.",
      ar: "من تأسيس القيروان سنة 670 م (أقدم منبر خشبي سنة 862 م) إلى جامع الزيتونة ونحو 700 معلم تاريخي بتونس.",
    },
    facts: [
      { label: { fr: "Kairouan fondée", en: "Kairouan Founded", de: "Gründung Kairouan", ar: "تأسيس القيروان" }, value: "670 AD" },
      { label: { fr: "Médina de Tunis", en: "Tunis Medina", de: "Medina von Tunis", ar: "تونس العتيقة" }, value: "698 AD" },
      { label: { fr: "Monuments (Tunis)", en: "Tunis Monuments", de: "Denkmäler Tunis", ar: "معالم تونس" }, value: "~700" },
      { label: { fr: "Minbar Kairouan", en: "Kairouan Minbar", de: "Minbar Kairouan", ar: "منبر القيروان" }, value: "862 AD" },
    ],
    body: {
      fr: [
        "Fondée en 670 apr. J.-C. (50 de l'Hégire) par Oqba ibn Nafi, Kairouan fut le premier grand foyer islamique du Maghreb. Rebâtie en grande partie vers 836 sous l'émir aghlabide Ziyadat Allah Ier, sa Grande Mosquée possède l'un des plus anciens minarets carrés à trois étages encore debout ainsi que le plus ancien minbar en bois sculpté conservé du monde islamique (862 apr. J.-C.).",
        "Vingt-huit ans plus tard, en 698 apr. J.-C., le général omeyyade Hassan ibn al-Nu'man fonda la médina de Tunis autour de la mosquée Zitouna (« mosquée de l'Olivier »), rapidement devenue une grande université islamique.",
        "Les souks rayonnent autour de la Zitouna selon la hiérarchie historique des métiers : parfumeurs, libraires et fabricants de chéchias tout près du sanctuaire. Classée à l'UNESCO en 1979, la médina de Tunis rassemble environ 700 monuments (palais, médersas, fontaines, mausolées et portes fortifiées), tandis que Kairouan fut inscrite en 1988.",
      ],
      en: [
        "Founded in 670 AD (50 AH) by Uqba ibn Nafi, Kairouan became the Maghreb's earliest major Islamic city. Largely rebuilt around 836 AD under Aghlabid emir Ziyadat Allah I, its Great Mosque boasts a famous three-tiered square minaret and the oldest surviving wooden pulpit (minbar) in the Islamic world, dated 862 AD.",
        "Twenty-eight years later, in 698 AD, Umayyad general Hasan ibn al-Nu'man established the Medina of Tunis around Al-Zaytuna Mosque ('Mosque of the Olive Tree'), which matured into a prestigious university.",
        "Historic guild souks fan out from Al-Zaytuna, placing esteemed crafts like perfumery and crimson chechia hats nearest the sanctuary. UNESCO listed Tunis's medina (~700 monuments) in 1979 and Kairouan in 1988.",
      ],
      de: [
        "670 n. Chr. von Uqba ibn Nafi gegründet, wurde Kairouan das erste große islamische Zentrum des Maghreb. Die um 836 unter den Aghlabiden neu erbaute Große Moschee birgt ein berühmtes dreistufiges Minarett und den ältesten erhaltenen Holz-Minbar der islamischen Welt (862).",
        "698 n. Chr. folgte die Gründung der Medina von Tunis rund um die Zitouna-Moschee, von der die traditionellen Zunft-Souks strahlenförmig ausgehen.",
        "Die Medina von Tunis (ca. 700 Denkmäler) wurde 1979 und Kairouan 1988 in die UNESCO-Welterbeliste aufgenommen.",
      ],
      ar: [
        "تأسست القيروان سنة 670 م (50 هـ) على يد عقبة بن نافع، وأُعيد بناء جامعها الكبير أساسًا سنة 836 م في العهد الأغلبي. ويحتفظ الجامع بمئذنة مربّعة من ثلاثة طوابق وبأقدم منبر خشبي منحوت محفوظ في العالم الإسلامي (862 م).",
        "وبعد 28 سنة، أي سنة 698 م، تأسست مدينة تونس العتيقة حول جامع الزيتونة الذي غدا منارة علمية وجامعة عريقة.",
        "تتفرّع الأسواق الحرفية حول الزيتونة، وتضمّ المدينة نحو 700 معلم تاريخي. وقد أُدرجت مدينة تونس العتيقة سنة 1979 والقيروان سنة 1988 لدى اليونسكو.",
      ],
    },
    sources: [
      { label: "Wikipedia — Medina of Tunis", url: "https://en.wikipedia.org/wiki/Medina_of_Tunis" },
      { label: "Wikipedia — Great Mosque of Kairouan", url: "https://en.wikipedia.org/wiki/Great_Mosque_of_Kairouan" },
    ],
  },
  {
    slug: "tozeur-chott-el-djerid-matmata",
    image: "/tunisia/tozeur-chebika-waterfall.jpg",
    date: "2026-05-05",
    readMin: 6,
    category: {
      fr: "Oasis & Génie hydraulique",
      en: "Oasis & Desert",
      de: "Oasen & Wüste",
      ar: "الواحات والصحراء",
    },
    title: {
      fr: "Tozeur, Chott el Djerid et Matmata : les secrets d'architecture du Sud tunisien",
      en: "Tozeur, Chott el Djerid & Matmata: Engineering Secrets of Southern Tunisia",
      de: "Tozeur, Chott el Djerid & Matmata: Baukunst im Süden Tunesiens",
      ar: "توزر وشط الجريد ومطماطة: أسرار العمارة والريّ في الجنوب التونسي",
    },
    excerpt: {
      fr: "Le partage d'eau d'Ibn Chabbat (XIIIe s.), les 5 000–7 000 km² du Chott el Djerid et les maisons troglodytes berbères de 6–7 m de profondeur.",
      en: "Ibn Chabbat's 13th-century oasis canals, Chott el Djerid's 5,000–7,000 km² salt pan, and Matmata's 6–7 m deep Berber pit houses.",
      de: "Ibn Chabbats Kanäle (13. Jh.), 5.000–7.000 km² Salzfläche am Chott el Djerid und Matmatas 6–7 m tiefe Höhlenhäuser.",
      ar: "نظام ريّ ابن الشباط (القرن 13)، وشط الجريد (5,000–7,000 كم²)، والبيوت الكهفية بمطماطة (عمق 6–7 م).",
    },
    facts: [
      { label: { fr: "Chott el Djerid", en: "Chott el Djerid", de: "Chott el Djerid", ar: "مساحة شط الجريد" }, value: "5,360 km²" },
      { label: { fr: "Ingénieur (Tozeur)", en: "Hydraulic Scholar", de: "Wasserbau-Gelehrter", ar: "مهندس الواحة" }, value: "Ibn Chabbat" },
      { label: { fr: "Profondeur Matmata", en: "Matmata Pit Depth", de: "Grubentiefe Matmata", ar: "عمق بيوت مطماطة" }, value: "6–7 m" },
      { label: { fr: "Tournage Star Wars", en: "Star Wars Filming", de: "Star-Wars-Dreh", ar: "تصوير حرب النجوم" }, value: "1977 & 2002" },
    ],
    body: {
      fr: [
        "Mentionnée par Ptolémée sous le nom de Tisouros puis romanisée en Thusuros, l'oasis de Tozeur doit sa vitalité au génie d'Ibn Chabbat (XIIIe siècle). Ce savant et mathématicien local rationalisa le réseau de séguias en peigne afin de répartir équitablement l'eau rare des sources entre chaque jardin de dattiers.",
        "La datte Deglet Nour (« doigt de lumière »), introduite dans la région à la fin du XVIIe siècle par Sidi Touati, prospère aujourd'hui aux côtés des ruelles en briques géométriques d'Ouled El Hadef.",
        "Juste au sud-est s'étend le Chott el Djerid, plus grand lac salé du Sahara (estimé entre 5 000 et 7 000 km², souvent cité à ~5 360 km²). Plus à l'est, dans les monts du Dahar, la tribu berbère des Matmata creusa des cours circulaires de 6 à 7 mètres de profondeur dans le grès tendre pour échapper à des étés dépassant 45 °C — un décor immortalisé à l'hôtel Sidi Driss dans Star Wars (1977 et 2002).",
      ],
      en: [
        "Known to Ptolemy as Tisouros and to Rome as Thusuros, Tozeur flourished thanks to 13th-century scholar and engineer Ibn Chabbat, who formalized a comb-like distribution canal network sharing precious spring water proportionally by volume and time.",
        "Today hundreds of thousands of date palms yield Tunisia's celebrated Deglet Nour ('Finger of Light') dates, cultivated widely since the late 17th century beside the sand-brick geometry of Ouled El Hadef.",
        "Just southeast stretches Chott el Djerid, the Sahara's largest salt pan (5,000–7,000 km², commonly cited at ~5,360 km²). Further east in the Dahar hills, the Amazigh Matmata tribe hollowed 6–7 m deep courtyard pits into sandstone for natural climate control — famously doubling as Luke Skywalker's home at Hotel Sidi Driss in Star Wars (1977 & 2002).",
      ],
      de: [
        "Das antike Thusuros (Tozeur) verdankt sein Überleben dem Gelehrten Ibn Chabbat (13. Jh.), der das Wasser der Oasenquellen mit kammartigen Kanälen exakt nach Zeit und Volumen verteilte.",
        "Rund um das Ziegelviertel Ouled El Hadef wachsen Hunderttausende Deglet-Nour-Palmen. Direkt daneben erstreckt sich der Chott el Djerid (5.000–7.000 km², ca. 5.360 km²).",
        "Östlich im Dahar-Gebirge schufen die Berber von Matmata 6–7 m tiefe Innenhöfe gegen über 45 °C Sommerhitze — weltbekannt durch das Hotel Sidi Driss in Star Wars (1977 & 2002).",
      ],
      ar: [
        "عُرفت توزر قديمًا باسم توسوروس، وازدهرت واحاتها بفضل نظام توزيع المياه الذي هندسه العالِم ابن الشباط في القرن الثالث عشر لتقسيم المياه بدقّة بين بساتين النخيل.",
        "ويحيط بحي أولاد الهادِف المعماري مئات الآلاف من نخيل دقلة النور، فيما يمتدّ شط الجريد جنوب شرقها على مساحة تقارب 5,360 كم² كأكبر سبخة في الصحراء الكبرى.",
        "وفي جبال الظاهر، حفرت قبيلة مطماطة الأمازيغية أفنية دائرية بعمق 6–7 أمتار للحماية من حرّ الصيف، وخلّدت السينما فندق سيدي إدريس في سلسلة حرب النجوم (1977 و2002).",
      ],
    },
    sources: [
      { label: "Wikipedia — Tozeur", url: "https://en.wikipedia.org/wiki/Tozeur" },
      { label: "Wikipedia — Chott el Djerid", url: "https://en.wikipedia.org/wiki/Chott_el_Djerid" },
      { label: "Wikipedia — Matmata", url: "https://en.wikipedia.org/wiki/Matmata,_Tunisia" },
    ],
  },
  {
    slug: "roman-tunisia-dougga-bulla-regia-thuburbo",
    image: "/tunisia/thuburbo-majus-columns.jpg",
    date: "2026-04-02",
    readMin: 6,
    category: {
      fr: "Archéologie romaine",
      en: "Roman Archaeology",
      de: "Römische Archäologie",
      ar: "الآثار الرومانية",
    },
    title: {
      fr: "Dougga, Bulla Regia et Thuburbo Majus : le triangle d'or de l'Afrique romaine",
      en: "Dougga, Bulla Regia & Thuburbo Majus: Tunisia's Roman Golden Triangle",
      de: "Dougga, Bulla Regia & Thuburbo Majus: Das römische Tunesien",
      ar: "دقة وبولا ريجيا وتوبوربو ماجوس: مثلث أفريقيا الرومانية الذهبي",
    },
    excerpt: {
      fr: "Le Capitole de Dougga (166–167), les villas souterraines climatisées de Bulla Regia et le forum antique de Thuburbo Majus (40 ha).",
      en: "Dougga's Capitol (166–167 AD), Bulla Regia's unique underground villas cooled to ~20 °C, and Thuburbo Majus (40 ha).",
      de: "Das Kapitol von Dougga (166–167), die unterirdischen Villen von Bulla Regia und Thuburbo Majus (40 ha).",
      ar: "معبد الكابيتول في دقة (166–167 م)، والفيلات التحتية في بولا ريجيا، وموقع توبوربو ماجوس (40 هكتارًا).",
    },
    facts: [
      { label: { fr: "UNESCO Dougga", en: "Dougga UNESCO", de: "UNESCO Dougga", ar: "اليونسكو دقة" }, value: "1997" },
      { label: { fr: "Théâtre de Dougga", en: "Dougga Theatre", de: "Theater Dougga", ar: "مسرح دقة" }, value: "3,500 seats" },
      { label: { fr: "Bulla Regia (été)", en: "Underground Temp", de: "Keller-Temperatur", ar: "حرارة الفيلات التحتية" }, value: "~20 °C" },
      { label: { fr: "Thuburbo Majus", en: "Thuburbo Capitol", de: "Kapitol Thuburbo", ar: "كابيتول توبوربو" }, value: "168 AD" },
    ],
    body: {
      fr: [
        "Dougga (ancienne Thugga, 75 ha) fut fondée dès le VIe siècle av. J.-C. par les Berbères puis devint un haut lieu du royaume numide. Inscrite à l'UNESCO en 1997, elle préserve son Capitole de 166–167 apr. J.-C., son théâtre romain de plus de 3 500 places (168–169 apr. J.-C.) et son rare mausolée libyco-punique du IIe siècle av. J.-C.",
        "Dans la vallée de la Medjerda, Bulla Regia (ancienne résidence royale numide de Massinissa) est unique dans tout le monde romain : ses notables bâtirent leurs pièces de réception sous terre pour supporter des étés dépassant 45 °C, conservant ainsi une fraîcheur naturelle d'environ 20 °C et protégeant d'extraordinaires mosaïques in situ (Maison de la Chasse, Maison d'Amphitrite).",
        "À 60 km au sud-ouest de Carthage, Thuburbo Majus — refondée en colonie romaine de vétérans par Auguste en 27 av. J.-C. — déploie sur 40 hectares son Capitole de 168 apr. J.-C., son forum, ses palestres et ses thermes.",
      ],
      en: [
        "Spanning 75 hectares in northern Tunisia, Dougga (ancient Thugga) began as a 6th-century BC Berber settlement and Numidian stronghold. Inscribed by UNESCO in 1997, its highlights include the 166–167 AD Capitolium, the 3,500-seat Roman theatre (168–169 AD), and the rare 2nd-century BC Libyco-Punic Mausoleum.",
        "Further west in the Medjerda Valley, Bulla Regia — once a royal seat of Numidian King Masinissa — stands unique in the entire Roman Empire for building subterranean dining and living floors beneath peristyle courtyards. Shielding residents from 45 °C summer heat at a natural ~20 °C, these underground levels also preserved remarkable in situ mosaics like the House of the Hunt and House of Amphitrite.",
        "About 60 km southwest of Carthage, Thuburbo Majus — refounded as a Roman veteran colony by Augustus in 27 BC — stretches across 40 hectares featuring its 168 AD Capitolium, forum, baths, and palaestras.",
      ],
      de: [
        "Dougga (Thugga, 75 ha) entstand im 6. Jh. v. Chr. als Berbersiedlung und numidische Festung. Seit 1997 UNESCO-Welterbe, umfasst es das Kapitol (166–167 n. Chr.), das Theater (3.500 Plätze) und das libysch-punische Mausoleum.",
        "Bulla Regia ist weltweit einzigartig für seine unterirdischen römischen Villen, die selbst bei über 45 °C Außentemperatur rund 20 °C kühl blieben und prächtige Mosaike (Haus der Jagd, Amphitrite) schützten.",
        "Thuburbo Majus (40 ha), 27 v. Chr. von Augustus als Veteranenkolonie neu gegründet, beeindruckt mit seinem Kapitol (168 n. Chr.), Forum und Thermen.",
      ],
      ar: [
        "تمتدّ دقة (ثوغا) على 75 هكتارًا وأُدرجت لدى اليونسكو سنة 1997، وتضمّ معبد الكابيتول (166–167 م) والمسرح الروماني (3,500 متفرّج) والضريح الليبي-البونيقي.",
        "أما بولا ريجيا — إحدى عواصم الملك النوميدي ماسينيسا — فتُعدّ فريدة في العالم الروماني بفضل فيلاتها المبنية تحت الأرض لتوفير برودة طبيعية نحو 20 درجة مئوية وحفظ لوحات الفسيفساء في موضعها الأصلي.",
        "كما يمتدّ موقع توبوربو ماجوس على 40 هكتارًا جنوب غرب قرطاج بأعمدة الكابيتول المؤرّخة بسنة 168 م وساحة الفوروم والحمّامات.",
      ],
    },
    sources: [
      { label: "Wikipedia — Dougga", url: "https://en.wikipedia.org/wiki/Dougga" },
      { label: "Wikipedia — Bulla Regia", url: "https://en.wikipedia.org/wiki/Bulla_Regia" },
      { label: "Wikipedia — Thuburbo Majus", url: "https://en.wikipedia.org/wiki/Thuburbo_Majus" },
    ],
  },
  {
    slug: "sahara-douz-grand-erg-oriental",
    image: "/tunisia/ksar-ghilane-sunset.jpg",
    date: "2026-04-25",
    readMin: 5,
    category: {
      fr: "Sahara & Limes",
      en: "Sahara & History",
      de: "Sahara & Geschichte",
      ar: "الصحراء والتاريخ",
    },
    title: {
      fr: "Douz, Ksar Ghilane et le Limes romain : sur les traces des caravanes du Grand Erg",
      en: "Douz, Ksar Ghilane & the Roman Limes: Caravans of the Grand Erg Oriental",
      de: "Douz, Ksar Ghilane & der römische Limes im Großen Östlichen Erg",
      ar: "دوز وقصر غيلان والليمس الروماني: على خطى قوافل العرق الشرقي الكبير",
    },
    excerpt: {
      fr: "Des 500 000 palmiers et du Festival international du Sahara (1910) au fort romain de Castellum Tisavar (IIe s.) face aux dunes de Ksar Ghilane.",
      en: "From Douz's 500,000 date palms and 1910 Sahara Festival to the 2nd-century Roman desert fort of Castellum Tisavar at Ksar Ghilane.",
      de: "Von Douz' 500.000 Palmen und dem Sahara-Festival (1910) bis zum römischen Kastell Tisavar (2. Jh.) bei Ksar Ghilane.",
      ar: "من 500 ألف نخلة ومهرجان الصحراء بدوز (1910) إلى حصن تيسافار الروماني (القرن 2 م) في قصر غيلان.",
    },
    facts: [
      { label: { fr: "Palmeraie de Douz", en: "Douz Date Palms", de: "Palmen in Douz", ar: "نخيل دوز" }, value: "500,000+" },
      { label: { fr: "Festival du Sahara", en: "Sahara Festival", de: "Sahara-Festival", ar: "مهرجان الصحراء" }, value: "Since 1910" },
      { label: { fr: "Castellum Tisavar", en: "Roman Fort", de: "Römisches Kastell", ar: "حصن تيسافار" }, value: "180–192 AD" },
      { label: { fr: "Frontière antique", en: "Imperial Border", de: "Röm. Grenzlinie", ar: "الحدود الرومانية" }, value: "Limes" },
    ],
    body: {
      fr: [
        "À la lisière du Grand Erg Oriental, Douz rassemble plus de 500 000 palmiers et demeure le bastion historique des Mrazig. Initié en 1910 sous la forme d'un festival de dromadaires et internationalisé en 1967 sous Habib Bourguiba, le Festival international du Sahara anime chaque fin décembre courses de méharis, fantasias, chasse au sloughi et poésie orale.",
        "Plus au sud, l'oasis thermale de Ksar Ghilane conserve à un kilomètre des palmiers le fort romain de Castellum Tisavar, érigé au plus tard sous l'empereur Commode (180–192 apr. J.-C.) par la Legio III Augusta pour surveiller le Limes Tripolitanus.",
        "D'octobre à avril, la douceur diurne et la pureté nocturne du ciel offrent des conditions idéales pour associer méharée, baignade thermale et exploration archéologique.",
      ],
      en: [
        "Standing at the edge of the Grand Erg Oriental, Douz encompasses over 500,000 date palms and serves as the homeland of the Mrazig tribe. Launched in 1910 as a camel festival and made international in 1967 under President Habib Bourguiba, the International Festival of the Sahara celebrates mehari races, cavalry fantasias, sloughi hunting demonstrations, and Bedouin poetry every late December.",
        "Deeper in the dunes, the thermal oasis of Ksar Ghilane guards the ruins of Castellum Tisavar — a Roman frontier fort constructed no later than Emperor Commodus (180–192 AD) along the Limes Tripolitanus.",
        "From October to April, mild daytime warmth and unpolluted starlight make this route ideal for combining Saharan camp life with Roman frontier history.",
      ],
      de: [
        "Douz zählt über 500.000 Dattelpalmen und ist Heimat der Mrazig. Das 1910 gegründete und 1967 internationalisierte Sahara-Festival feiert jeden Dezember Mehari-Rennen, Fantasias und Wüstenpoesie.",
        "Tiefer im Grand Erg Oriental wacht bei der Thermalquelle von Ksar Ghilane das römische Kastell Castellum Tisavar (spätestens unter Kaiser Commodus, 180–192 n. Chr.) am Limes Tripolitanus.",
        "Von Oktober bis April bietet die Region angenehme Temperaturen und einen beeindruckenden Sternenhimmel.",
      ],
      ar: [
        "تضمّ دوز أكثر من 500 ألف نخلة وهي معقل قبيلة المرازيق. وتحتضن في أواخر ديسمبر المهرجان الدولي للصحراء الذي انطلق سنة 1910 وتحوّل إلى مهرجان دولي سنة 1967.",
        "وفي قلب كثبان قصر غيلان، تنتصب أطلال حصن «تيسافار» الروماني (في موعد أقصاه عهد كومودوس 180–192 م) الذي كان يحرس خط الليمس التريبوليتاني.",
        "ومن أكتوبر إلى أبريل، يكون الطقس مثاليًا للجمع بين عبق التاريخ الروماني وهدوء المخيمات الصحراوية.",
      ],
    },
    sources: [
      { label: "Wikipedia — Douz", url: "https://en.wikipedia.org/wiki/Douz" },
      { label: "Wikipedia — Ksar Ghilane", url: "https://en.wikipedia.org/wiki/Ksar_Ghilane" },
    ],
  },
];
