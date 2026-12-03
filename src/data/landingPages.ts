import { normalizePath } from '../utils/siteRouter';

export interface ServiceDetailBlock {
  whatWeOffer: string;
  whoIsItFor?: string;
  whatYouGet: string;
  whyChooseThis: string;
  benefitsLead?: string;
  benefits: string[];
}

export interface TrustGalleryItem {
  src: string;
  caption: string;
}

export interface LandingPageData {
  serviceName: string;
  path: string;
  unifiedContent?: boolean;
  seoTitle: string;
  metaDescription: string;
  badgeText: string;
  heroHeadline: string;
  heroHeadlineB: string;
  heroSubtitle: string;
  heroImage: string;
  sectionImage: string;
  ctaLabel:
    | 'ÉRDEKEL A FOGLALKOZÁS'
    | 'SZERETNÉK JELENTKEZNI'
    | 'ÉRDEKLŐDÖM'
    | 'KÉREK TOVÁBBI INFORMÁCIÓT';
  ctaLabelB: string;
  introHeading: string;
  introLead: string;
  details: ServiceDetailBlock;
  teacherApproach?: string;
  transparencyNote?: string;
  trustGallery: TrustGalleryItem[];
  testimonialIndices: number[];
  inquiryHeading: string;
  inquiryPromptPlaceholder: string;
}

function formatUnifiedHeroHeadline(serviceName: string): string {
  const lower =
    serviceName === '3D rajztanfolyam'
      ? '3D rajztanfolyam'
      : serviceName.charAt(0).toLowerCase() + serviceName.slice(1);
  return `Több mint egy ${lower}: kreatív találkozóhely a Városliget mellett, ahol gyerekek, felnőttek és hasonló érdeklődésű emberek között felszabadultan alkothatsz.`;
}

function formatAdultUnifiedHeroHeadline(serviceName: string): string {
  const lower = serviceName.charAt(0).toLowerCase() + serviceName.slice(1);
  return `Több mint egy ${lower}: Kreatív találkozóhely a Városliget mellett, ahol hasonló érdeklődésű emberek között felszabadultan alkothatsz.`;
}

const UNIFIED_HERO_SUBTITLE =
  'Akár teljesen az alapoktól indulsz, akár évek után vennél újra ceruzát a kezedbe, személyre szabottan segítünk a fejlődésben.';

const UNIFIED_HOW_IT_WORKS_HEADING = 'Hogyan működik?';

const UNIFIED_HOW_IT_WORKS_BODY = [
  'Nálunk nem mindenki ugyanazt a csendéletet másolja. Ehelyett egy közös nyelv és gondolkodásmód kialakítása a cél, miközben mindenki más-más, maga választotta témájú és technikájú képen dolgozik.',
  'Egyszerre rajzolnak újonnan érkezők és festenek már itt alkotók, felnőttek és gyerekek. Így egymástól is tanulhatunk.',
  'Lehet alkalmanként, de heti rendszerességgel is dolgozni a műteremben. Mindenkit megvár a készülő képe, bármikor szeretné folytatni.',
  'A folyamatos bátorítást és szakmai segítséget Varga Zsófia adja, aki maga is szívesen fogadja mások hozzászólását éppen készülő festményéhez.',
].join('\n\n');

const UNIFIED_DETAILS: ServiceDetailBlock = {
  whatWeOffer: [
    'Egyéniségednek és vágyaidnak megfelelően foglalkozhatsz rajzolással, festészettel és bármely színes technikával.',
    'Nálunk a festészet és a rajz nem különül el: mindkettő segíti a másikban való fejlődést. Akár egyszerre több képen is dolgozhatsz, rajzolhatsz, festhetsz – minden a kedvedtől függ.',
    'Van lehetőség célirányosan, gyorsabban, arányosan megtanulni rajzolni, de ez nem kötelező: sokan több év festés után fognak bele.',
    'Inspirálódhatsz a helyszínen választható fotókból, vagy csendéletet is beállíthatunk. Igyekszünk minden elképzelést és vágyat megvalósítani.',
  ].join('\n\n'),
  whatYouGet: [
    'A térábrázolást és a mélység érzékeltetését mindenképpen elsajátíthatod, akár tájkép, akár bármilyen általad választott téma feldolgozása során, képről képre haladva.',
    'Sokan a komponálásban, a saját színek és anyagok használatának felfedezésében lelik örömüket. Ők lassabban, saját tempójukban, szinte észrevétlenül tanulják meg a klasszikus, arányos rajzolást.',
    'Másoknak ez akár néhány alkalom alatt is sikerülhet: a perspektivikus ábrázolástól az arányok pontos mérésén át a szerkezetes rajzolásig.',
  ].join('\n\n'),
  whyChooseThis: [
    '2002 óta sokan már 5, 10 vagy akár 20 éve látogatják a műtermet. Számukra a rajzolás és festés életük részévé vált.',
    'Eközben hétről hétre új érdeklődők is érkeznek. Akár egyszeri alkalommal, akár rendszeresen veszel részt, megtapasztalhatod az alkotás örömét és a teljes kikapcsolódást.',
  ].join('\n\n'),
  benefitsLead:
    'Mindenki a saját szintjéről indul, és a saját tempójában fejlődik.',
  benefits: [
    'Valódi műtermi hangulat Budapest XIV. kerületében, a Városliget mellett.',
    'Rugalmas érkezés csütörtökön, pénteken és szombaton 14:00 és 21:00 között.',
  ],
};

const JOBB_AGYFELTEKES_HERO_SUBTITLE = 'Hogy ne csak másolni tanulj meg.';

const JOBB_AGYFELTEKES_INTRO_HEADING = 'Mit kapsz nálunk?';

const JOBB_AGYFELTEKES_INTRO_LEAD = [
  'Sokan azért keresnek jobb agyféltekés rajzolási módszert, mert úgy gondolják, hogy egy új látásmód segítségével bárki megtanulhat rajzolni.',
  'Ez így igaz: mi újabb és újabb ablakokat nyitunk ki a világra rajzolás és festés közben. Ezáltal nemcsak a rajzolás, hanem maga a látásmód is fejleszthető.',
].join('\n\n');

const JOBB_AGYFELTEKES_DETAILS: ServiceDetailBlock = {
  whatWeOffer: [
    'A puszta másoláson túl az arányos, élethű ábrázolás technikáját is megtanulhatod.',
    'Emellett mindenki felfedezheti saját látásmódját, nemcsak a rajzolás, hanem a képben való gondolkodás, a komponálás és az anyagok szabad használata által is.',
  ].join('\n\n'),
  whoIsItFor:
    'Azoknak, akik vágynak arra, hogy újabb és újabb látásmódokkal szemléljék a világot, és ezáltal megtanuljanak rajzolni, akár élethűen is.',
  whatYouGet: [
    'Nemcsak másolni tanulsz meg. Egy összetettebb, mégis gyors, logikus és könnyen elsajátítható módszert sajátíthatsz el, ha szeretnél arányosan rajzolni fotóról vagy akár a valóságról.',
    'Mindezt személyre szabott oktatás keretében.',
    'A pontos rajzolás mellett mindenki élvezetesen találhat rá a saját látásmódjára és egyéni technikájára.',
  ].join('\n\n'),
  whyChooseThis:
    'Nem kell egyetlen intenzív hétvégébe sűrítened a tanulást. Saját tempódban, a műtermi foglalkozások során, folyamatos szakmai segítséggel fejlődhetsz.',
  benefits: [
    'Segít feloldani a belső „nem tudok rajzolni” gátlást.',
    'Az új látásmód a festészetben is megjelenik majd.',
    'Rugalmas érkezés a Városliget mellett, 14:00 és 21:00 között.',
  ],
};

export function serviceNameToSlugPath(serviceName: string): string {
  const slug = serviceName
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return `/${slug}/`;
}

export const LANDING_PAGES: LandingPageData[] = [
  {
    serviceName: 'Rajzszakkör gyerekeknek',
    path: '/rajzszakkor-gyerekeknek/',
    seoTitle: 'Rajzszakkör gyerekeknek Budapesten – Városligeti Nyitott Műterem',
    metaDescription:
      'Kötetlen, támogató rajzszakkör gyerekeknek Budapest XIV. kerületében, az Abonyi utca 8-ban. Kis- és nagyiskolásoknak személyre szabott figyelemmel 2002 óta.',
    badgeText: 'Gyerekeknek és szülőknek • Budapest XIV. Abonyi u. 8.',
    heroHeadline: 'Rajzszakkör gyerekeknek, ahol öröm és szabadság az alkotás',
    heroHeadlineB: 'Rajzszakkör gyerekeknek személyes útmutatással a Városligetnél',
    heroSubtitle:
      'Iskolai kötöttségek és osztályzás nélkül várjuk a rajzolni vágyó kis- és nagyiskolásokat Varga Zsófia festőművész-rajztanár műtermében.',
    heroImage: '/wp-content/uploads/2024/01/1920w_1080h_7-1.jpg',
    sectionImage: '/wp-content/uploads/2024/01/1137.jpg',
    ctaLabel: 'ÉRDEKEL A FOGLALKOZÁS',
    ctaLabelB: 'SZERETNÉK ÉRDEKLŐDNI',
    introHeading: 'Mit ad a rajzszakkör gyerekeknek a nyitott műteremben?',
    introLead: [
      'A mai világban napról napra fontosabbá válik, hogy a gyerekek megőrizzék a bennük rejlő kreativitást. Nálunk az iskolai keretek helyett a szabadság adja az alapot: a foglalkozások önálló feladatválasztással indulnak, így mindenki azon dolgozhat, ami valóban érdekli.',
      'A gyerekek fantáziájára bízzuk az alkotás irányát, miközben a különböző korosztályokkal közös műtermi életben személyes, lépésről lépésre haladó szakmai segítséget kapnak.',
    ].join('\n\n'),
    details: {
      whatWeOffer: [
        'Valódi műtermi közegben zajló, kötetlen rajzszakkör gyerekeknek, ahol nem merev sablonokat másolnak, hanem saját témáikon keresztül bontakoztathatják ki önálló alkotói gondolkodásukat.',
        'Minden rajzeszköz és színes technika szabadon kipróbálható – ceruza, pasztell, akvarell és festék –, így minden gyermek megtalálhatja a saját útját.',
      ].join('\n\n'),
      whoIsItFor:
        'Kis- és nagyiskolás gyerekeknek, valamint olyan szülőknek, akik szeretnék, hogy gyermekük összehasonlítgatás nélkül, inspiráló közösségben őrizze meg az alkotás örömét.',
      whatYouGet: [
        'Elsőként önbizalmat adunk a gyerekeknek, majd az egyéni képességeikhez és helyzetükhöz igazodva segítünk abban, hogy meghaladják korábbi határaikat, és eljussanak a saját munkájukból születő valódi sikerélményig.',
        'Mivel a műteremben többféle korosztály dolgozik együtt, a gyerekek látják, hogyan készülnek el egyes festmények akár heteken vagy hónapokon át – ebből természetesen tanulják meg a türelmet, a kitartást és a koncentrációt.',
      ].join('\n\n'),
      whyChooseThis: [
        'Varga Zsófia főiskolás kora óta vezetett rajzszakköröket és gyerektáborokat, 2002 óta pedig saját nyitott műtermében kíséri a fiatalokat.',
        'Sok gimnazista és egyetemista tanítványunk 7–9 éves korában kezdte itt a rajzolást, ma pedig már önálló olajfestményeket készít – a gyerekkori szakkör hosszú évekre szóló szenvedéllyé érhet.',
      ].join('\n\n'),
      benefits: [
        'Önálló téma- és anyagválasztás kötelező sablonok és osztályzás nélkül.',
        'A vegyes korosztályú műterem természetes módon fejleszti a kitartást és a figyelmet.',
        'Önbizalom, közösségi élmény és valódi sikerélmény minden elkészült képben.',
      ],
    },
    teacherApproach: [
      'A műteremben a gyerekeket egyenrangú partnerként kezeljük: ugyanúgy részesévé válnak a műterem mindennapi életének, mint a felnőttek. Véleményüket és hozzászólásaikat meghallgatjuk és elfogadjuk.',
      'Diktátumok és merev elvárások nélkül bátorítjuk őket arra, hogy saját örömükre alkossanak, és közben észrevétlenül, a saját útjukat járva fejlődjenek.',
    ].join('\n\n'),
    transparencyNote:
      'Megjegyzés a szülőknek: a műterem jelenlegi nyilvános rendje csütörtök–péntek–szombat 14:00–21:00 közötti kötetlen érkezéssel működik. Ha külön korcsoportos vagy iskola utáni fix kezdési időpont érdekel, kérjük, jelezd az érdeklődő űrlapon.',
    trustGallery: [
      { src: '/wp-content/uploads/2024/01/1137.jpg', caption: 'Közös alkotás a műteremben' },
      { src: '/wp-content/uploads/2024/01/1138.jpg', caption: 'Fiatal és felnőtt alkotók egy térben' },
      { src: '/wp-content/uploads/2024/01/1139.jpg', caption: 'Személyre szabott szakmai útmutatás' },
      { src: '/wp-content/uploads/2024/01/1140.jpg', caption: 'Inspiráló műtermi hangulat' },
    ],
    testimonialIndices: [0, 1],
    inquiryHeading: 'Érdeklődj a gyermekednek szóló rajzszakkörről',
    inquiryPromptPlaceholder:
      'Írd meg gyermeked életkorát, mikor szeretnétek jönni csütörtök–szombat között, vagy miben segíthetünk!',
  },
  {
    serviceName: 'Művészetterápia gyerekeknek',
    path: '/muveszetterapia-gyerekeknek/',
    seoTitle: 'Művészetterápia gyerekeknek – Felszabadult alkotás szorongás nélkül',
    metaDescription:
      'Elfogadó, biztonságos alkotói tér gyerekeknek Budapest XIV. kerületében. Oldott hangulatú rajzolás és festés szigorú elvárások nélkül, Varga Zsófiával.',
    badgeText: 'Gyerekeknek elfogadó közegben • Abonyi utca 8.',
    heroHeadline: 'Művészetterápia gyerekeknek: biztonságos alkotói tér elvárások nélkül',
    heroHeadlineB: 'Felszabadult alkotás és belső egyensúly gyerekeknek a műteremben',
    heroSubtitle:
      'Ahol a gyerekek teljesítményszorongás nélkül fejezhetik ki érzéseiket színekkel és formákkal, értő és türelmes pedagógusi támogatás mellett.',
    heroImage: '/wp-content/uploads/2024/01/1920w_1080h_10.jpg',
    sectionImage: '/wp-content/uploads/2024/01/1141.jpg',
    ctaLabel: 'ÉRDEKEL A FOGLALKOZÁS',
    ctaLabelB: 'KÉREK TOVÁBBI INFORMÁCIÓT',
    introHeading: 'Amikor a rajzolás nem feladat, hanem belső megnyugvás',
    introLead: [
      'Gyakran a túl sok iskolai elvárás és összehasonlítgatás veszi el a gyerekek kedvét az önkifejezéstől. Pedig napról napra fontosabb, hogy megőrizzék a bennük rejlő kreativitást – nálunk az élmény, a belső ritmus és a nyugodt elfogadás áll az első helyen.',
      'Minden alkalom önálló feladatválasztással indul: a gyermek fantáziája határozza meg a témát és az eszközöket, miközben Varga Zsófia türelmes, lépésről lépésre kísérő szakmai támogatást ad.',
    ].join('\n\n'),
    details: {
      whatWeOffer: [
        'Bátorító, személyre figyelő műtermi foglalkozás gyerekeknek, amely az önkifejezés szabadságára és a nyugodt, nem versengő alkotói környezetre épül.',
        'A gyerekek maximális szabadsággal választhatnak rajz- és festőanyagot, így nem sablonok között mozognak, hanem saját egyéni alkotói hangjukra találhatnak rá.',
      ].join('\n\n'),
      whoIsItFor:
        'Érzékeny, visszahúzódó vagy élénk fantáziájú kis- és nagyiskolás gyerekeknek, akiknek jót tesz egy csendes, elfogadó és támogató műtermi közeg.',
      whatYouGet: [
        'Elsőként önbizalmat építünk – hiszen itt nincs „rossz” vonal vagy kötelező minta –, majd mindig a gyermek aktuális helyzetéhez és képességeihez igazodva segítjük át a saját határait, hogy megélje az elkészült munka csendes örömét.',
        'A különböző korosztályok nyugodt, egymás mellett zajló munkája megmutatja, hogy egy kép több alkalmon át is érlelődhet, így természetesen erősödik a türelem, a kitartás és a koncentráció.',
      ].join('\n\n'),
      whyChooseThis: [
        'Varga Zsófia több évtizedes pedagógiai és szabadiskolai tapasztalata biztosítja azt a békés légkört, ahol a gyerekek teázgatás és beszélgetés mellett alkothatnak.',
        'Többen 7–9 évesen egy ilyen elfogadó közegben szerettek bele a rajzolásba, és ma már gimnazistaként vagy egyetemistaként önálló olajfestményeket készítenek nálunk.',
      ].join('\n\n'),
      benefits: [
        'Teljes szabadság az anyag- és témaválasztásban, teljesítménykényszer nélkül.',
        'Nyugodt, bizalmi környezet, amely támogatja az önbizalom és a türelem növekedését.',
        'Elfogadó műtermi közösség, ahol a gyermek saját tempójában bontakozhat ki.',
      ],
    },
    teacherApproach: [
      'A gyerekeket a műterem egyenrangú tagjaiként fogadjuk: éppúgy meghallgatjuk és tiszteletben tartjuk a véleményüket, ötleteiket és hozzászólásaikat, mint a felnőtt alkotókét.',
      'Mindenféle diktátum és merev elvárás nélkül arra törekszünk, hogy a gyermek biztonságban, a saját belső öröméért alkothasson.',
    ].join('\n\n'),
    transparencyNote:
      'Fontos tudnivaló szülőknek: a műterem nem klinikai gyermekpszichológiai vagy művészetterápiás rendelő, hanem festőművész-rajztanár által vezetett alkotói tér, amely támogató, feszültségoldó légkört nyújt. Gyermekpszichoterápiás ellátás szükségessége esetén külön szakember bevonása ajánlott.',
    trustGallery: [
      { src: '/wp-content/uploads/2024/01/1141.jpg', caption: 'Elmélyült munka a műteremben' },
      { src: '/wp-content/uploads/2024/01/1142.jpg', caption: 'Barátságos, támogató légkör' },
      { src: '/wp-content/uploads/2024/01/83.jpg', caption: 'Gyermekek és fiatalok munkái' },
      { src: '/wp-content/uploads/2024/01/1.webp', caption: 'Szabadon választott témák' },
    ],
    testimonialIndices: [0, 1],
    inquiryHeading: 'Kérdezz a gyerekeknek szóló elfogadó alkotói foglalkozásokról',
    inquiryPromptPlaceholder:
      'Írd meg gyermeked életkorát és azt, miért keresel számára kreatív, feszültségoldó közeget!',
  },
  {
    serviceName: 'Rajziskola felnőtteknek',
    path: '/rajziskola-felnotteknek/',
    unifiedContent: true,
    seoTitle: 'Rajziskola felnőtteknek Budapest – Munka utáni feltöltődés',
    metaDescription:
      'Kötetlen rajziskola felnőtteknek Budapest XIV. kerületében. Kezdőknek és újrakezdőknek délután–este 14–21 óráig, korlátlan bérlettel.',
    badgeText: 'Kifejezetten felnőtteknek • Csütörtök–Szombat 14–21h',
    heroHeadline: formatAdultUnifiedHeroHeadline('Rajziskola felnőtteknek'),
    heroHeadlineB: formatAdultUnifiedHeroHeadline('Rajziskola felnőtteknek'),
    heroSubtitle: UNIFIED_HERO_SUBTITLE,
    heroImage: '/wp-content/uploads/2024/01/1920w_1080h_7.jpg',
    sectionImage: '/wp-content/uploads/2024/01/1405.jpg',
    ctaLabel: 'SZERETNÉK JELENTKEZNI',
    ctaLabelB: 'ÉRDEKEL A FOGLALKOZÁS',
    introHeading: UNIFIED_HOW_IT_WORKS_HEADING,
    introLead: UNIFIED_HOW_IT_WORKS_BODY,
    details: UNIFIED_DETAILS,
    trustGallery: [
      { src: '/wp-content/uploads/2024/01/1405.jpg', caption: 'Felnőtt résztvevők munka közben' },
      { src: '/wp-content/uploads/2024/01/1404.jpg', caption: 'Kötetlen esti műtermi hangulat' },
      { src: '/wp-content/uploads/2024/01/1338.jpg', caption: 'Kuna Zsuzsa egyik alkotása' },
      { src: '/wp-content/uploads/2024/01/1208.jpg', caption: 'Kovács Andi képe a műteremből' },
    ],
    testimonialIndices: [2, 5, 6],
    inquiryHeading: 'Kérdezz vagy jelentkezz a felnőtt rajziskolába',
    inquiryPromptPlaceholder:
      'Írd meg, melyik napon (csütörtök, péntek vagy szombat) és hány óra körül lenne ideális számodra az érkezés!',
  },
  {
    serviceName: 'Rajztanulás',
    path: '/rajztanulas/',
    unifiedContent: true,
    seoTitle: 'Rajztanulás lépésről lépésre – Városligeti Nyitott Műterem',
    metaDescription:
      'Örömteli rajztanulás kezdőknek és újrakezdőknek előképzettség nélkül Budapesten. Személyes segítség Varga Zsófiától, saját tempóban.',
    badgeText: 'Kezdőknek és újrakezdőknek • Személyes mentorálás',
    heroHeadline: formatUnifiedHeroHeadline('Rajztanulás'),
    heroHeadlineB: formatUnifiedHeroHeadline('Rajztanulás'),
    heroSubtitle: UNIFIED_HERO_SUBTITLE,
    heroImage: '/wp-content/uploads/2024/01/1920w_1080h_6.jpg',
    sectionImage: '/wp-content/uploads/2024/01/3-1.jpg',
    ctaLabel: 'ÉRDEKLŐDÖM',
    ctaLabelB: 'ÉRDEKEL A FOGLALKOZÁS',
    introHeading: UNIFIED_HOW_IT_WORKS_HEADING,
    introLead: UNIFIED_HOW_IT_WORKS_BODY,
    details: UNIFIED_DETAILS,
    trustGallery: [
      { src: '/wp-content/uploads/2024/01/3-1.jpg', caption: 'Drapéria- és fény-árnyék tanulmány' },
      { src: '/wp-content/uploads/2024/01/4-1.jpg', caption: 'Különböző látásmódok ugyanarról a témáról' },
      { src: '/wp-content/uploads/2024/01/10-1.jpg', caption: 'Sanyi fejlődése 4 év alatt' },
      { src: '/wp-content/uploads/2024/01/274.jpg', caption: 'Schweitzer Nóra egyik alkotása' },
    ],
    testimonialIndices: [2, 10, 7],
    inquiryHeading: 'Kezdd el a rajztanulást – kérj időpontot vagy infót',
    inquiryPromptPlaceholder:
      'Írd meg, mit szeretnél leginkább megtanulni rajzolni (pl. portré, csendélet, tájkép, alapok)!',
  },
  {
    serviceName: 'Jobb agyféltekés rajztanfolyam felnőtteknek',
    path: '/jobb-agyfeltekes-rajztanfolyam-felnotteknek/',
    seoTitle: 'Jobb agyféltekés rajztanfolyam felnőtteknek – Új látásmód a műteremben',
    metaDescription:
      'Új látásmód és elmélyült megfigyelő rajzolás felnőtteknek Budapesten. Előképzettség nélkül, egyéni tempóban a Városligeti Nyitott Műteremben.',
    badgeText: 'Új látásmód felnőtteknek • Budapest XIV.',
    heroHeadline: 'Jobb agyféltekés rajztanfolyam felnőtteknek: nyiss ablakot új látásmódokra',
    heroHeadlineB: 'Jobb agyféltekés rajztanfolyam felnőtteknek: nyiss ablakot új látásmódokra',
    heroSubtitle: JOBB_AGYFELTEKES_HERO_SUBTITLE,
    heroImage: '/wp-content/uploads/2024/01/1920w_1080h_8.jpg',
    sectionImage: '/wp-content/uploads/2024/01/1180.jpg',
    ctaLabel: 'KÉREK TOVÁBBI INFORMÁCIÓT',
    ctaLabelB: 'ÉRDEKEL A FOGLALKOZÁS',
    introHeading: JOBB_AGYFELTEKES_INTRO_HEADING,
    introLead: JOBB_AGYFELTEKES_INTRO_LEAD,
    details: JOBB_AGYFELTEKES_DETAILS,
    transparencyNote:
      'Fontos pontosítás: a Városligeti Nyitott Műterem nem kötött, 3–4 napos csoportos jobb agyféltekés intenzív tanfolyamot tart, hanem folyamatos nyitott műtermi rendszerben, egyéni útmutatással fejleszti a látásmódot és a rajztudást. Ha kifejezetten egybefüggő többnapos intenzív kurzust keresel, kérjük érdeklődj a lehetőségekről!',
    trustGallery: [
      { src: '/wp-content/uploads/2024/01/1180.jpg', caption: 'Elmélyült megfigyelés és tónusok' },
      { src: '/wp-content/uploads/2024/01/1181.jpg', caption: 'Felnőtt alkotók nyugodt ritmusban' },
      { src: '/wp-content/uploads/2024/01/1122.webp', caption: 'Rákóczi András alkotása' },
      { src: '/wp-content/uploads/2024/01/1097.webp', caption: 'Bajmóczi Eszter műve' },
    ],
    testimonialIndices: [2, 3, 5],
    inquiryHeading: 'Kérdezz a felnőtteknek szóló látásmód-fejlesztő rajzolásról',
    inquiryPromptPlaceholder:
      'Írd meg, próbáltál-e már jobb agyféltekés rajzolást, és mire szeretnél fókuszálni nálunk!',
  },
  {
    serviceName: 'Rajziskola',
    path: '/rajziskola/',
    unifiedContent: true,
    seoTitle: 'Rajziskola Budapest XIV. – Városligeti Nyitott Műterem 2002 óta',
    metaDescription:
      'Nyitott rajziskola Budapesten 1–100 éves korig. Kötetlen időbeosztás, minden anyag és eszköz helyben, folyamatos személyes segítség Varga Zsófiától.',
    badgeText: 'Szabad rajziskola 2002 óta • Budapest XIV.',
    heroHeadline: formatUnifiedHeroHeadline('Rajziskola'),
    heroHeadlineB: formatUnifiedHeroHeadline('Rajziskola'),
    heroSubtitle: UNIFIED_HERO_SUBTITLE,
    heroImage: '/wp-content/uploads/2024/01/1920w_1080h_9-1.jpg',
    sectionImage: '/wp-content/uploads/2024/01/1166.jpg',
    ctaLabel: 'ÉRDEKEL A FOGLALKOZÁS',
    ctaLabelB: 'SZERETNÉK JELENTKEZNI',
    introHeading: UNIFIED_HOW_IT_WORKS_HEADING,
    introLead: UNIFIED_HOW_IT_WORKS_BODY,
    details: UNIFIED_DETAILS,
    trustGallery: [
      { src: '/wp-content/uploads/2024/01/1166.jpg', caption: 'A rajziskola mindennapjai' },
      { src: '/wp-content/uploads/2024/01/1167.jpg', caption: 'Különböző technikák egy teremben' },
      { src: '/wp-content/uploads/2024/01/1168.jpg', caption: 'Közös munka és elmélyülés' },
      { src: '/wp-content/uploads/2024/01/1169.jpg', caption: 'Tanulói eredmények a falakon' },
    ],
    testimonialIndices: [4, 7, 1],
    inquiryHeading: 'Érdeklődj a Városligeti Nyitott Műterem rajziskolájáról',
    inquiryPromptPlaceholder:
      'Írd meg, melyik napon látogatnál el a rajziskolába, vagy mire vagy kíváncsi!',
  },
  {
    serviceName: 'Jobb agyféltekés rajztanfolyam gyerekeknek',
    path: '/jobb-agyfeltekes-rajztanfolyam-gyerekeknek/',
    seoTitle: 'Jobb agyféltekés rajztanfolyam gyerekeknek – Kreatív látásmód Budapest',
    metaDescription:
      'Kreatív megfigyelő rajzolás és felszabadult látásmód gyerekeknek Budapest XIV. kerületében. Szorongásmentes tanulás Varga Zsófia műtermében.',
    badgeText: 'Gyerekeknek • Kreatív megfigyelés Budapest XIV.',
    heroHeadline: 'Jobb agyféltekés rajztanfolyam gyerekeknek: önbizalom és látásfejlesztés',
    heroHeadlineB: 'Kreatív megfigyelés és biztos rajzi alapok gyerekeknek elvárások nélkül',
    heroSubtitle:
      'Segítünk a gyerekeknek megszabadulni a „nem tudok szépen rajzolni” érzéstől, és megtapasztalni, mennyire izgalmas saját szemmel felfedezni a formákat.',
    heroImage: '/wp-content/uploads/2024/01/1920w_1080h_7-1.jpg',
    sectionImage: '/wp-content/uploads/2024/01/1175.jpg',
    ctaLabel: 'ÉRDEKEL A FOGLALKOZÁS',
    ctaLabelB: 'KÉREK TOVÁBBI INFORMÁCIÓT',
    introHeading: 'Hogyan segít a szabad megfigyelés a rajzoló gyerekeknek?',
    introLead: [
      'Sok gyerek 9–12 éves kor körül azért hagyja abba a rajzolást, mert valósághűbbet szeretne alkotni, mégsem kap hozzá egyéni támpontot – pedig a bennük élő kreativitás megőrzése ebben a korban különösen értékes.',
      'Nálunk a foglalkozások önálló témaválasztással és a technikák szabad használatával indulnak: a gyerekek fantáziáját bontakoztatjuk ki, miközben a megfigyelés és képkészítés lépéseiben személyesen kísérjük őket.',
    ].join('\n\n'),
    details: {
      whatWeOffer: [
        'A látásmód fejlődését és a kreatív gondolkodást támogató, egyéni tempójú műtermi foglalkozás, ahol nem sablonokat gyakoroltatunk, hanem a szabad anyaghasználat és saját témák felől közelítjük meg a formák és fények világát.',
        'Minden gyermek a saját kíváncsiságára építve alakítja ki egyéni alkotói látásmódját.',
      ].join('\n\n'),
      whoIsItFor:
        'Olyan kis- és nagyiskolás gyerekeknek, akik szeretnének bátrabban, figyelmesebben látni és alkotni anélkül, hogy merev szabályok törnék meg a lelkesedésüket.',
      whatYouGet: [
        'Mindenekelőtt önbizalmat adunk, hogy elmúljon a „nem tudok rajzolni” gátlás; ezután képességeikhez mérten segítünk meghaladni a korábbi határokat, elvezetve őket az önálló, megérdemelt alkotás öröméhez.',
        'Látva, hogy a műteremben idősebb diákok és felnőttek akár heteken át dolgoznak egy-egy képen, a gyerekek saját élményükön keresztül értik meg a koncentráció, a türelem és a kitartás értékét.',
      ].join('\n\n'),
      whyChooseThis: [
        'Amikor a gyerekek érzik, hogy az ötleteiket komolyan veszik, a látásmódjuk és a képi gondolkodásuk látványosan megerősödik.',
        'Több gimnazista és egyetemista fiatalunk 7–9 éves korában kezdte nálunk a rajzolást, mára pedig már önálló olajfestményeket készít – a gyerekkori kíváncsiság hosszú távú alkotói úttá válhat.',
      ].join('\n\n'),
      benefits: [
        'Fejleszti a vizuális látásmódot, az önálló gondolkodást és az önbizalmat.',
        'Megerősíti a koncentrációt és a kitartást a saját tempó tiszteletével.',
        'Nincs unalmas sablonmásolás – minden gyermek saját úton halad.',
      ],
    },
    teacherApproach: [
      'A gyerekeket a műteremben egyenrangú partnerként kezeljük: kíváncsiak vagyunk a látásmódjukra, meghallgatjuk és elfogadjuk véleményüket.',
      'Diktátumok és kényszer nélkül, bátorítással és szabadsággal segítjük, hogy minden alkalom igazi kreatív felfedezés és öröm legyen.',
    ].join('\n\n'),
    transparencyNote:
      'Pontosítás szülőknek: a műterem nem standardizált 2–4 napos jobb agyféltekés gyerektábort tart, hanem heti nyitvatartásban (Csütörtök–Szombat 14–21 óra között), egyéni mentorálással fejleszti a látásmódot és rajztudást. Külön intenzív turnusok elérhetőségéről kérjük érdeklődj űrlapunkon.',
    trustGallery: [
      { src: '/wp-content/uploads/2024/01/1175.jpg', caption: 'Elmélyült rajzolás a műteremben' },
      { src: '/wp-content/uploads/2024/01/11.webp', caption: 'Állat- és formamegfigyelés' },
      { src: '/wp-content/uploads/2024/01/2.jpg', caption: 'Kreatív gyermekalkotás' },
      { src: '/wp-content/uploads/2024/01/12.jpg', caption: 'Önálló képalkotás élménye' },
    ],
    testimonialIndices: [0, 1],
    inquiryHeading: 'Érdeklődj a gyerekek látásfejlesztő rajzfoglalkozásáról',
    inquiryPromptPlaceholder:
      'Írd meg gyermeked életkorát és azt, mi érdekli leginkább a rajzolásban!',
  },
  {
    serviceName: 'Festészet oktatás',
    path: '/festeszet-oktatas/',
    unifiedContent: true,
    seoTitle: 'Festészet oktatás Budapest – Olaj, akril, akvarell a műteremben',
    metaDescription:
      'Személyre szabott festészet oktatás előképzettség nélkül és haladóknak. Színelmélet, ecsetkezelés és szabad alkotás Budapest XIV. kerületében.',
    badgeText: 'Színes technikák • Személyes mentorálás',
    heroHeadline: formatUnifiedHeroHeadline('Festészet oktatás'),
    heroHeadlineB: formatUnifiedHeroHeadline('Festészet oktatás'),
    heroSubtitle: UNIFIED_HERO_SUBTITLE,
    heroImage: '/wp-content/uploads/2024/01/1920w_1080h_9.jpg',
    sectionImage: '/wp-content/uploads/2024/01/27.jpg',
    ctaLabel: 'SZERETNÉK JELENTKEZNI',
    ctaLabelB: 'ÉRDEKEL A FOGLALKOZÁS',
    introHeading: UNIFIED_HOW_IT_WORKS_HEADING,
    introLead: UNIFIED_HOW_IT_WORKS_BODY,
    details: UNIFIED_DETAILS,
    trustGallery: [
      { src: '/wp-content/uploads/2024/01/27.jpg', caption: 'Festőanyagok és paletták a műteremben' },
      { src: '/wp-content/uploads/2024/01/25.jpg', caption: 'Ecsetek és eszközök helyben' },
      { src: '/wp-content/uploads/2024/01/1330.jpg', caption: 'Színes tanulói festmény' },
      { src: '/wp-content/uploads/2024/01/1456.jpg', caption: 'Kreatív festészeti munka' },
    ],
    testimonialIndices: [8, 12, 2],
    inquiryHeading: 'Kérdezz a festészet oktatásról és a rendelkezésre álló anyagokról',
    inquiryPromptPlaceholder:
      'Írd meg, mely festőtechnika érdekel leginkább, vagy hogy teljesen kezdőként érkeznél-e!',
  },
  {
    serviceName: 'Rajztanfolyam',
    path: '/rajztanfolyam/',
    unifiedContent: true,
    seoTitle: 'Rajztanfolyam kötöttségek nélkül – Városligeti Nyitott Műterem',
    metaDescription:
      'Rugalmas rajztanfolyam Budapesten: 1 alkalmas próba vagy korlátlan ideig érvényes 10 alkalmas bérlet. Csatlakozz bármikor előképzettség nélkül!',
    badgeText: 'Bármikor elkezdhető • Korlátlan bérletopció',
    heroHeadline: formatUnifiedHeroHeadline('Rajztanfolyam'),
    heroHeadlineB: formatUnifiedHeroHeadline('Rajztanfolyam'),
    heroSubtitle: UNIFIED_HERO_SUBTITLE,
    heroImage: '/wp-content/uploads/2024/01/footer-bgr.jpg',
    sectionImage: '/wp-content/uploads/2024/01/64.jpg',
    ctaLabel: 'ÉRDEKEL A FOGLALKOZÁS',
    ctaLabelB: 'SZERETNÉK JELENTKEZNI',
    introHeading: UNIFIED_HOW_IT_WORKS_HEADING,
    introLead: UNIFIED_HOW_IT_WORKS_BODY,
    details: UNIFIED_DETAILS,
    trustGallery: [
      { src: '/wp-content/uploads/2024/01/64.jpg', caption: 'Kötetlen tanfolyami munka' },
      { src: '/wp-content/uploads/2024/01/65.jpg', caption: 'Egyéni haladás saját témával' },
      { src: '/wp-content/uploads/2024/01/1111.jpg', caption: 'Török Ági munkája' },
      { src: '/wp-content/uploads/2024/01/1198.jpg', caption: 'Sztrecsko Rita alkotása' },
    ],
    testimonialIndices: [6, 5, 10],
    inquiryHeading: 'Próbáld ki a rajztanfolyamot egy alkalommal vagy bérlettel',
    inquiryPromptPlaceholder:
      'Írd meg, melyik héten szeretnél először bejelentkezni a rajztanfolyamra!',
  },
  {
    serviceName: 'Jobb agyféltekés rajztanfolyam',
    path: '/jobb-agyfeltekes-rajztanfolyam/',
    seoTitle: 'Jobb agyféltekés rajztanfolyam – Látásmód és önbizalom Budapesten',
    metaDescription:
      'Ha jobb agyféltekés rajztanfolyamot keresel: nálunk valódi látásmód-váltással, feszültségmentes műtermi munkával tanulsz meg jól látni és rajzolni.',
    badgeText: 'Látásfejlesztés és rajzolás • Személyes útmutatással',
    heroHeadline: 'Jobb agyféltekés rajztanfolyam: nyiss ablakot új látásmódokra',
    heroHeadlineB: 'Jobb agyféltekés rajztanfolyam: nyiss ablakot új látásmódokra',
    heroSubtitle: JOBB_AGYFELTEKES_HERO_SUBTITLE,
    heroImage: '/wp-content/uploads/2024/01/1920w_1080h_6.jpg',
    sectionImage: '/wp-content/uploads/2024/01/5-1.jpg',
    ctaLabel: 'KÉREK TOVÁBBI INFORMÁCIÓT',
    ctaLabelB: 'ÉRDEKLŐDÖM',
    introHeading: JOBB_AGYFELTEKES_INTRO_HEADING,
    introLead: JOBB_AGYFELTEKES_INTRO_LEAD,
    details: JOBB_AGYFELTEKES_DETAILS,
    transparencyNote:
      'Fontos tájékoztatás: műtermünk nem használ védett, kötött 3–4 napos „jobb agyféltekés” oktatási csomagot vagy oklevelet. Az itt leírtak a Városligeti Nyitott Műterem valódi, személyre szabott látásfejlesztő rajzoktatására vonatkoznak.',
    trustGallery: [
      { src: '/wp-content/uploads/2024/01/5-1.jpg', caption: 'Fény és árnyék megfigyelése' },
      { src: '/wp-content/uploads/2024/01/6-1.jpg', caption: 'Részletek és tónusértékek' },
      { src: '/wp-content/uploads/2024/01/1108.webp', caption: 'Mariann alkotása a műteremből' },
      { src: '/wp-content/uploads/2024/01/1111.jpg', caption: 'Török Ági grafikája' },
    ],
    testimonialIndices: [2, 3, 10],
    inquiryHeading: 'Kérdezz a látásmód-fejlesztő rajzfoglalkozásokról',
    inquiryPromptPlaceholder:
      'Írd meg, milyen céllal keresel jobb agyféltekés szemléletű rajztanfolyamot!',
  },
  {
    serviceName: 'Rajztanfolyam felnőtteknek',
    path: '/rajztanfolyam-felnotteknek/',
    unifiedContent: true,
    seoTitle: 'Rajztanfolyam felnőtteknek – Rugalmas esti alkalmak Budapesten',
    metaDescription:
      'Felnőttekre szabott rajztanfolyam munka mellett is könnyen látogatható időpontokban. Előképzettség nem szükséges. Csütörtök–szombat 14–21h.',
    badgeText: 'Munka mellett is rugalmas • Budapest XIV.',
    heroHeadline: formatAdultUnifiedHeroHeadline('Rajztanfolyam felnőtteknek'),
    heroHeadlineB: formatAdultUnifiedHeroHeadline('Rajztanfolyam felnőtteknek'),
    heroSubtitle: UNIFIED_HERO_SUBTITLE,
    heroImage: '/wp-content/uploads/2024/01/1920w_1080h_8.jpg',
    sectionImage: '/wp-content/uploads/2024/01/1178-scaled.jpg',
    ctaLabel: 'SZERETNÉK JELENTKEZNI',
    ctaLabelB: 'ÉRDEKEL A FOGLALKOZÁS',
    introHeading: UNIFIED_HOW_IT_WORKS_HEADING,
    introLead: UNIFIED_HOW_IT_WORKS_BODY,
    details: UNIFIED_DETAILS,
    trustGallery: [
      { src: '/wp-content/uploads/2024/01/1178-scaled.jpg', caption: 'Felnőtt műtermi csoportmunka' },
      { src: '/wp-content/uploads/2024/01/1179-scaled.jpg', caption: 'Nyugodt esti alkotás' },
      { src: '/wp-content/uploads/2024/01/238.jpg', caption: 'Piri Zoltán alkotása' },
      { src: '/wp-content/uploads/2024/01/243.jpg', caption: 'Fekeshazi Ilona munkája' },
    ],
    testimonialIndices: [4, 5, 6],
    inquiryHeading: 'Érdeklődj a felnőtteknek szóló rajztanfolyamról',
    inquiryPromptPlaceholder:
      'Írd meg, melyik napon (csütörtök, péntek vagy szombat) lenne a legkényelmesebb az érkezés!',
  },
  {
    serviceName: 'Festő workshop',
    path: '/festo-workshop/',
    seoTitle: 'Festő workshop Budapest XIV. – Szabad alkotás műteremben',
    metaDescription:
      'Kötetlen festő workshop Budapesten, az Abonyi utca 8-ban. Próbáld ki a színeket és festőeszközöket előképzettség nélkül, személyes szakmai segítséggel.',
    badgeText: 'Színes technikák • Eszközök a helyszínen',
    heroHeadline: 'Festő workshop, ahol nem sablonokat másolsz, hanem saját képet alkotsz',
    heroHeadlineB: 'Felszabadult festő workshop a Városliget mellett, egyéni útmutatással',
    heroSubtitle:
      'Szeretnéd kipróbálni a festést egy valódi műteremben anélkül, hogy drága készletet vásárolnál otthonra? Nálunk ecsetek, színek és szakmai segítség vár.',
    heroImage: '/wp-content/uploads/2024/01/main-bgr-2.jpg',
    sectionImage: '/wp-content/uploads/2024/01/1111.webp',
    ctaLabel: 'ÉRDEKEL A FOGLALKOZÁS',
    ctaLabelB: 'SZERETNÉK JELENTKEZNI',
    introHeading: 'Miben különleges a nyitott műtermi festő workshop?',
    introLead:
      'Ahelyett, hogy mindenki ugyanazt a képet másolná le két óra alatt, nálunk te választod meg a témát, és szakmai támogatással valósítod meg a saját elképzelésedet.',
    details: {
      whatWeOffer:
        'Rugalmasan látogatható, egyéni figyelemre épülő festő workshop, ahol az anyagismerettől a színkeverésen át a kész festményig segítjük a folyamatot.',
      whoIsItFor:
        'Teljesen kezdő felnőtteknek és fiataloknak, akik élményszerű délutáni-esti festésre vágynak, valamint haladóknak, akik szívesen alkotnak közösségben.',
      whatYouGet:
        'Helyben rendelkezésre álló festészeti anyagok és ecsetek (használatuk 1 000–2 000 Ft/alkalom), kávé-tea, zene és Varga Zsófia közvetlen iránymutatása.',
      whyChooseThis:
        'Akár egyetlen alkalomra (10 000 Ft) jössz kikapcsolódni, akár több délutánon át dolgozol egy vásznon, végig a saját tempódban haladhatsz.',
      benefits: [
        'Többféle festészeti technika kipróbálása egy helyen.',
        'Valódi színkeverési és kompozíciós tanácsok másolás helyett.',
        'Rugalmas érkezés csütörtök, péntek és szombat 14:00–21:00 között.',
      ],
    },
    transparencyNote:
      'Működési tudnivaló: a festő workshop nem fix időpontú tömegrendezvényként, hanem a nyitott műterem csütörtök–szombati (14:00–21:00) rendjében érhető el egyéni tempóban. Kisebb baráti társaság vagy csapat számára kérj egyedi egyeztetést az űrlapon!',
    trustGallery: [
      { src: '/wp-content/uploads/2024/01/1111.webp', caption: 'Színes tanulói festmények a műteremből' },
      { src: '/wp-content/uploads/2024/01/1095.webp', caption: 'Ecsetkezelés és színvilág kibontakoztatása' },
      { src: '/wp-content/uploads/2024/01/1108.webp', caption: 'Egyéni témaválasztás szabadon' },
      { src: '/wp-content/uploads/2024/01/main-bgr-1.jpg', caption: 'Alkotói tér a Városliget szomszédságában' },
    ],
    testimonialIndices: [8, 12, 5],
    inquiryHeading: 'Érdeklődj vagy jelentkezz be a festő workshopra',
    inquiryPromptPlaceholder:
      'Írd meg, melyik napon (csütörtök, péntek vagy szombat) jönnél festeni, és egyedül vagy többen érkeznétek-e!',
  },
  {
    serviceName: 'Rajzoktatás felnőtteknek',
    path: '/rajzoktatas-felnotteknek/',
    unifiedContent: true,
    seoTitle: 'Rajzoktatás felnőtteknek – Szakmai útmutatás előképzettség nélkül',
    metaDescription:
      'Egyéni rajzoktatás felnőtteknek Budapest XIV. kerületében. Kezdőknek, újrakezdőknek és haladóknak személyre szabott szakmai támogatással.',
    badgeText: 'Felnőtt tanulóknak • Egyéni szakmai fejlődés',
    heroHeadline: formatAdultUnifiedHeroHeadline('Rajzoktatás felnőtteknek'),
    heroHeadlineB: formatAdultUnifiedHeroHeadline('Rajzoktatás felnőtteknek'),
    heroSubtitle: UNIFIED_HERO_SUBTITLE,
    heroImage: '/wp-content/uploads/2024/01/1920w_1080h_11.jpg',
    sectionImage: '/wp-content/uploads/2024/01/68.jpg',
    ctaLabel: 'ÉRDEKEL A FOGLALKOZÁS',
    ctaLabelB: 'SZERETNÉK JELENTKEZNI',
    introHeading: UNIFIED_HOW_IT_WORKS_HEADING,
    introLead: UNIFIED_HOW_IT_WORKS_BODY,
    details: UNIFIED_DETAILS,
    trustGallery: [
      { src: '/wp-content/uploads/2024/01/68.jpg', caption: 'Csendélet és munkaasztalok' },
      { src: '/wp-content/uploads/2024/01/69.jpg', caption: 'Eszközök és referenciakönyvek' },
      { src: '/wp-content/uploads/2024/01/1095.jpg', caption: 'Schweitzer Nóra festménye' },
      { src: '/wp-content/uploads/2024/01/586.jpg', caption: 'Dániel Pál műtermi munkája' },
    ],
    testimonialIndices: [3, 4, 7],
    inquiryHeading: 'Kérj időpontot vagy infót a felnőtt rajzoktatásról',
    inquiryPromptPlaceholder:
      'Írd meg röviden, milyen rajzi területben szeretnél fejlődni felnőttként!',
  },
  {
    serviceName: 'Rajztanfolyam gyerekeknek',
    path: '/rajztanfolyam-gyerekeknek/',
    seoTitle: 'Rajztanfolyam gyerekeknek – Kreatív alkotás Budapest XIV.',
    metaDescription:
      'Örömteli rajztanfolyam gyerekeknek a Városligetnél: kis- és nagyiskolásoknak kötelező sablonok nélkül, minden eszközzel a helyszínen.',
    badgeText: 'Gyerekeknek • Minden eszköz biztosítva',
    heroHeadline: 'Rajztanfolyam gyerekeknek, ahol az ő fantáziájuk az iránytű',
    heroHeadlineB: 'Kreatív rajztanfolyam gyerekeknek barátságos műtermi közegben',
    heroSubtitle:
      'Nincs unalmas egyenfeladat – gyermeked a saját kedvenc témáin keresztül tanulja meg a biztos rajzolás és színhasználat alapjait.',
    heroImage: '/wp-content/uploads/2024/01/1920w_1080h_7-1.jpg',
    sectionImage: '/wp-content/uploads/2024/01/3.jpg',
    ctaLabel: 'ÉRDEKEL A FOGLALKOZÁS',
    ctaLabelB: 'SZERETNÉK JELENTKEZNI',
    introHeading: 'Mitől működik igazán jól egy rajztanfolyam gyerekeknek?',
    introLead: [
      'A gyerekek akkor fejlődnek a legszebben, ha valódi örömmel érkeznek újra és újra – mert megőrizhetik a bennük rejlő kreativitást, és nem érzik úgy, hogy az iskolai kötöttségek folytatódnak délután.',
      'A foglalkozások önálló feladatválasztással kezdődnek: a gyerekek fantáziája mutatja az irányt, miközben a technikai fogások elsajátításában lépésről lépésre, figyelmes szakmai segítséggel támogatjuk őket.',
    ].join('\n\n'),
    details: {
      whatWeOffer: [
        'Személyre szabott gyerek rajztanfolyam a nyitott műteremben, ahol a kis- és nagyiskolások maximális szabadsággal válogathatnak a papírok, ceruzák és színes festékek közül.',
        'Sablonok és kötelező egyenfeladatok helyett minden gyermek a saját kedvenc témáin keresztül léphet rá a saját alkotói útjára.',
      ].join('\n\n'),
      whoIsItFor:
        'Olyan gyerekeknek és szülőknek, akik fokozatos, mégis szabad és élményszerű alkotói fejlődést keresnek Budapesten.',
      whatYouGet: [
        'Elsőként önbizalmat adunk, majd fokozatosan, mindig a gyermek aktuális képességeihez igazodva segítünk átlépni a korábbi korlátokon – így valódi, megérdemelt sikerélmény születik minden elkészült műből.',
        'A különböző korosztályok közös terében látják, hogy egyes képek akár heteken át készülnek, ami természetes módon erősíti a kitartást és a koncentrációt.',
      ].join('\n\n'),
      whyChooseThis: [
        'A fokozatos fejlődés hosszú évekre is meghatározó élményt adhat: több gimnazista és egyetemista tanítványunk 7–9 éves korában kezdte itt a rajzolást, ma pedig már önálló olajfestményeket készít.',
        'A gyerekkori kíváncsiságból így válhat valódi tudás és élethosszig tartó szenvedély.',
      ].join('\n\n'),
      benefits: [
        'Fokozatos fejlődés személyes szakmai támogatással és valódi sikerélménnyel.',
        'Lejárat nélküli 10 alkalmas bérlettel rugalmasan illeszthető a családi napirendbe.',
        'Sablonok nélkül bátorítja az önálló alkotói gondolkodást és a kitartást.',
      ],
    },
    teacherApproach: [
      'A műteremben a gyerekeket egyenrangú partnerként kezeljük: hozzászólásaikat, kérdéseiket és véleményüket ugyanúgy meghallgatjuk és elfogadjuk, mint a felnőttekét.',
      'Nincs diktátum vagy merev számonkérés – célunk a folyamatos fejlődés, miközben a gyermek a saját örömére alkot.',
    ].join('\n\n'),
    transparencyNote:
      'Szülői tájékoztató: a foglalkozások a műterem nyitvatartási idejében (Csütörtök–Péntek–Szombat 14:00–21:00) zajlanak. Külön korosztályos turnusok vagy iskola utáni időpontok kapcsán kérjük, írj üzenetet!',
    trustGallery: [
      { src: '/wp-content/uploads/2024/01/3.jpg', caption: 'Gyermekek és fiatalok alkotásai' },
      { src: '/wp-content/uploads/2024/01/4.jpg', caption: 'Színes, képzeletgazdag munkák' },
      { src: '/wp-content/uploads/2024/01/1140.jpg', caption: 'Közös munka jó hangulatban' },
      { src: '/wp-content/uploads/2024/01/16.jpg', caption: 'Kísérletezés különböző technikákkal' },
    ],
    testimonialIndices: [0, 1],
    inquiryHeading: 'Kérj tájékoztatást a gyerekeknek szóló rajztanfolyamról',
    inquiryPromptPlaceholder:
      'Írd meg gyermeked életkorát és azt, milyen rajzos vagy festős tevékenységet szeret leginkább!',
  },
  {
    serviceName: 'Műterem',
    path: '/muterem/',
    seoTitle: 'Műterem Budapest XIV. – Városligeti Nyitott Műterem 2002 óta',
    metaDescription:
      'Nyitott alkotói műterem Budapesten, az Abonyi utca 8-ban. Csütörtök–szombat 14–21h között minden eszköz helyben, folyamatos szakmai támogatással.',
    badgeText: 'Nyitott alkotótér 2002 óta • Abonyi utca 8.',
    heroHeadline: 'Műterem, ahol végre szabadon és saját ritmusodban alkothatsz',
    heroHeadlineB: 'Városligeti Nyitott Műterem: a hely, ahol otthon érzi magát az alkotás',
    heroSubtitle:
      'Nincs otthon helyed festőállványnak, vagy hiányzik az inspiráló alkotói közösség? Ülj be hozzánk a Városliget melletti műtermünkbe!',
    heroImage: '/wp-content/uploads/2024/01/header-bgr.jpg',
    sectionImage: '/wp-content/uploads/2024/01/65.jpg',
    ctaLabel: 'ÉRDEKLŐDÖM',
    ctaLabelB: 'ÉRDEKEL A FOGLALKOZÁS',
    introHeading: 'Egy nyitott műterem 2002 óta azoknak, akik nem művészként élnek, de alkotni vágynak',
    introLead:
      'Varga Zsófia azért álmodta meg az Abonyi utca 8-ban működő műtermet, hogy legyen egy valódi hely mindazoknak, akikben él a teremtő kedv.',
    details: {
      whatWeOffer:
        'Teljesen felszerelt alkotói műteremhasználat csütörtökön, pénteken és szombaton 14:00 és 21:00 óra között, szakmai jelenléttel.',
      whoIsItFor:
        'Bárkinek, aki szeretne kiszakadni a szürke hétköznapokból, szereti a valódi festékszagú műtermi hangulatot és a kreatív társaságot.',
      whatYouGet:
        'Állványok, asztalok, polcok teli csendéleti tárgyakkal, művészeti albumok, konyhai kávé–tea–mikró és névre szóló saját tárolódoboz.',
      whyChooseThis:
        'Otthon nem kell összepakolnod az asztalt vacsorához: a műteremben félbehagyhatod a képed, és jövő héten pontosan onnan folytathatod.',
      benefits: [
        'Profi műtermi környezet Budapest XIV. kerületében.',
        'Folyamatos szakmai segítség, ha elakadsz vagy véleményre vágysz.',
        'Kedvező alkalmi (10 000 Ft) vagy örökös 10 alkalmas bérleti (85 000 Ft) belépés.',
      ],
    },
    trustGallery: [
      { src: '/wp-content/uploads/2024/01/65.jpg', caption: 'A műterem belső tere és tárgyai' },
      { src: '/wp-content/uploads/2024/01/68.jpg', caption: 'Alkotás a polcok és képek között' },
      { src: '/wp-content/uploads/2024/01/69.jpg', caption: 'Műtermi inspirációk' },
      { src: '/wp-content/uploads/2024/01/1404.jpg', caption: 'Közösségi munka az Abonyi utcában' },
    ],
    testimonialIndices: [7, 4, 5],
    inquiryHeading: 'Jelentkezz be a nyitott műterembe',
    inquiryPromptPlaceholder:
      'Írd meg, melyik napon jönnél be alkotni a műterembe (bejelentkezés legkésőbb aznap 14 óráig)!',
  },
  {
    serviceName: 'Rajzszakkör',
    path: '/rajzszakkor/',
    unifiedContent: true,
    seoTitle: 'Rajzszakkör Budapest XIV. – Kötetlen alkotás és társaság',
    metaDescription:
      'Közvetlen hangulatú rajzszakkör gyerekeknek, fiataloknak és felnőtteknek Budapesten. Nincs kötelező tananyag, van viszont tea és szakmai támogatás.',
    badgeText: 'Minden korosztálynak • Barátságos közösség',
    heroHeadline: formatUnifiedHeroHeadline('Rajzszakkör'),
    heroHeadlineB: formatUnifiedHeroHeadline('Rajzszakkör'),
    heroSubtitle: UNIFIED_HERO_SUBTITLE,
    heroImage: '/wp-content/uploads/2024/01/1920w_1080h_5.jpg',
    sectionImage: '/wp-content/uploads/2024/01/1142.jpg',
    ctaLabel: 'ÉRDEKEL A FOGLALKOZÁS',
    ctaLabelB: 'SZERETNÉK JELENTKEZNI',
    introHeading: UNIFIED_HOW_IT_WORKS_HEADING,
    introLead: UNIFIED_HOW_IT_WORKS_BODY,
    details: UNIFIED_DETAILS,
    trustGallery: [
      { src: '/wp-content/uploads/2024/01/1142.jpg', caption: 'Közvetlen műtermi rajzszakkör' },
      { src: '/wp-content/uploads/2024/01/1138.jpg', caption: 'Különböző korosztályok együtt' },
      { src: '/wp-content/uploads/2024/01/238.jpg', caption: 'Piri Zoltán munkája' },
      { src: '/wp-content/uploads/2024/01/243.jpg', caption: 'Fekesházi Ilona alkotása' },
    ],
    testimonialIndices: [6, 0, 4],
    inquiryHeading: 'Csatlakozz a rajzszakkör közösségéhez',
    inquiryPromptPlaceholder:
      'Írd meg, hány éves vagy / kinek keresel rajzszakkört, és mikor látogatnál meg minket!',
  },
  {
    serviceName: 'Rajz workshop',
    path: '/rajz-workshop/',
    seoTitle: 'Rajz workshop Budapesten – Gyakorlati műtermi rajzolás',
    metaDescription:
      'Személyre szabott rajz workshop előképzettség nélkül és újrakezdőknek a Városligetnél. Arányok, tónusozás és csendélet saját tempóban, Varga Zsófiával.',
    badgeText: 'Gyakorlati rajzolás • Kezdőknek is nyitott',
    heroHeadline: 'Rajz workshop élő szakmai visszajelzéssel, felesleges kötöttségek nélkül',
    heroHeadlineB: 'Fedezd fel a biztos vonalvezetés és tónusozás örömét rajz workshopunkon',
    heroSubtitle:
      'Akár egy délutánt szánnál a rajzolás kipróbálására, akár rendszeresen gyakorolnál, a műteremben minden rajzeszköz és azonnali szakmai segítség vár.',
    heroImage: '/wp-content/uploads/2024/01/1920w_1080h_6.jpg',
    sectionImage: '/wp-content/uploads/2024/01/1118.webp',
    ctaLabel: 'ÉRDEKLŐDÖM',
    ctaLabelB: 'KÉREK TOVÁBBI INFORMÁCIÓT',
    introHeading: 'Hogyan zajlik nálunk egy gyakorlati rajz workshop?',
    introLead:
      'Az első szabadon választott témától indulva közösen nézzük át a formák, arányok és fények működését, így valódi képi látásmódot építesz.',
    details: {
      whatWeOffer:
        'Folyamatosan elérhető, egyéni figyelemre épülő rajz workshopot, ahol grafit, szén, kréta vagy pasztell segítségével fejlesztheted a tudásodat.',
      whoIsItFor:
        'Azoknak, akik először kóstolnának bele a műtermi rajzolásba, illetve visszatérő hobbirajzolóknak, akik pontosabb térlátást és árnyékolást szeretnének.',
      whatYouGet:
        'Teljes alaprajzos eszközhasználat helyben, válogatott műtermi fotók és csendéleti tárgyak, valamint közvetlen egyéni korrekció.',
      whyChooseThis:
        'Nem futószalagos hétvégi gyorstalpalót kapsz, hanem olyan alapot, amire bármikor ráépíthetsz a korlátlan érvényű 10 alkalmas bérlettel is.',
      benefits: [
        'Már egy alkalom alatt megtapasztalod a figyelmes rajzolás logikáját.',
        'Mindenki a saját választott témáján dolgozik.',
        'Nincs felvételi vagy kötelező előképzettség.',
      ],
    },
    transparencyNote:
      'Működési tudnivaló: a rajz workshop nem előre rögzített tematikájú egyszeri csoportalakulatként működik, hanem csütörtök–péntek–szombat 14:00–21:00 között bármely nyitvatartási napon látogatható, bejelentkezéssel legkésőbb aznap 14 óráig.',
    trustGallery: [
      { src: '/wp-content/uploads/2024/01/1118.webp', caption: 'Tónusos rajzi tanulmány a műteremből' },
      { src: '/wp-content/uploads/2024/01/1122.webp', caption: 'Arányok és szerkezet gyakorlása' },
      { src: '/wp-content/uploads/2024/01/1124.webp', caption: 'Részletgazdag grafikai munka' },
      { src: '/wp-content/uploads/2024/01/600w_600h_6.jpg', caption: 'Műtermi csendéletek és kellékek' },
    ],
    testimonialIndices: [3, 6, 10],
    inquiryHeading: 'Jelentkezz be vagy kérdezz a rajz workshopról',
    inquiryPromptPlaceholder:
      'Írd meg, melyik rajztechnikát szeretnéd kipróbálni, és mikor látogatnál el a műterembe!',
  },
  {
    serviceName: 'Művészetterápia felnőtteknek',
    path: '/muveszetterapia-felnotteknek/',
    seoTitle: 'Művészetterápia felnőtteknek – Lelki megnyugvás festéssel Budapesten',
    metaDescription:
      'Felnőtteknek szóló stresszoldó festés és kreatív önkifejezés a Városligetnél. Nincs elvárás, van nyugodt zene, tea és támogató műtermi légkör.',
    badgeText: 'Felnőtteknek • Stresszoldás és önismeret',
    heroHeadline: 'Művészetterápia felnőtteknek: engedd el a heti feszültséget ecsettel a kézben',
    heroHeadlineB: 'Felnőtt lelki feltöltődés és kreatív „énidő” a nyitott műteremben',
    heroSubtitle:
      '„A festés nekem egy terápia. Az egész heti feszültséget kifestem magamból.” – Találj vissza önmagadhoz csendes, ítélkezésmentes felnőtt alkotói közegünkben.',
    heroImage: '/wp-content/uploads/2024/01/footer-bgr.jpg',
    sectionImage: '/wp-content/uploads/2024/01/600w_600h_22.jpg',
    ctaLabel: 'ÉRDEKLŐDÖM',
    ctaLabelB: 'KÉREK TOVÁBBI INFORMÁCIÓT',
    introHeading: 'Miért járnak hozzánk felnőttek kikapcsolódni a munka mellett?',
    introLead:
      'Amikor a hétköznapokban minden feladat határidőkre épül, a műteremben végre csak az érzések, a színek és a saját gondolataid számítanak.',
    details: {
      whatWeOffer:
        'Nyugodt, feszültségmentes alkotóidő felnőtteknek csütörtöktől szombatig 14:00 és 21:00 között, szakértő és figyelmes jelenléttel.',
      whoIsItFor:
        'Munkahelyi stresszel küzdő felnőtteknek, kiégésből töltődőknek és mindazoknak, akik kreatív úton szeretnének találkozni önmagukkal.',
      whatYouGet:
        'Zavarásmentes elmélyülés, választható festő- és rajzeszközök, halk zene, tea–kávé és elfogadó felnőtt közösség.',
      whyChooseThis:
        'Nálunk nem kell beszélned vagy szerepelned, ha épp csendre vágysz – az ecset és a vászon magáért dolgozik.',
      benefits: [
        'Bizonyítottan kikapcsolja a napi pörgést és pihenteti az elmét.',
        'Segít lelassulni és visszatalálni a belső egyensúlyhoz.',
        'Minden eszköz készen vár a műteremben, előképzettség sem szükséges.',
      ],
    },
    transparencyNote:
      'Szakmai átláthatóság: műtermünk művészeti szabadiskola, nem egészségügyi vagy klinikai pszichoterápia. Ha orvosi/pszichológiai javallatra keresel szakirányú művészetterapeutát, kérjük egyeztess szakorvossal vagy klinikai terapeutával.',
    trustGallery: [
      { src: '/wp-content/uploads/2024/01/600w_600h_22.jpg', caption: 'Molnár Lilla festménye – belső önkifejezés' },
      { src: '/wp-content/uploads/2024/01/artist_350w_500h_109.jpg', caption: 'Dóra alkotása – feltöltődés színekkel' },
      { src: '/wp-content/uploads/2024/01/1108.webp', caption: 'Mariann képe a műteremből' },
      { src: '/wp-content/uploads/2024/01/64.jpg', caption: 'Nyugodt műtermi csend' },
    ],
    testimonialIndices: [12, 9, 8],
    inquiryHeading: 'Kérj tájékoztatást a felnőtt kreatív kikapcsolódásról',
    inquiryPromptPlaceholder:
      'Írd meg, mikor szeretnél eljönni egy nyugodt délutánra vagy estére a műtermünkbe!',
  },
  {
    serviceName: 'Rajztanítás gyerekeknek',
    path: '/rajztanitas-gyerekeknek/',
    seoTitle: 'Rajztanítás gyerekeknek – Türelmes pedagógiai szemlélettel Budapesten',
    metaDescription:
      'Szeretetteljes rajztanítás gyerekeknek Varga Zsófia rajztanár műtermében. Iskolás gyerekeknek személyre szabott figyelemmel 2002 óta.',
    badgeText: 'Gyerekeknek • Diplomás rajztanártól',
    heroHeadline: 'Rajztanítás gyerekeknek: személyes figyelem és valódi sikerélmény',
    heroHeadlineB: 'Türelmes rajztanítás gyerekeknek iskolai szigor és osztályzás nélkül',
    heroSubtitle:
      'Gyermeked nálunk megtapasztalja, hogy nem kell tökéletesnek lennie az első vonalnak – a kíváncsiságból és a jó tanácsokból születik a biztos tudás.',
    heroImage: '/wp-content/uploads/2024/01/1920w_1080h_7-1.jpg',
    sectionImage: '/wp-content/uploads/2024/01/1137.jpg',
    ctaLabel: 'ÉRDEKEL A FOGLALKOZÁS',
    ctaLabelB: 'SZERETNÉK JELENTKEZNI',
    introHeading: 'Hogyan tanítjuk a gyerekeket úgy, hogy közben ne vesszen el a kedvük?',
    introLead: [
      'Varga Zsófia már főiskolásként is vezetett rajzszakköröket, gyerektáborokat, és dolgozott óvodás és iskolás korosztállyal – ma pedig minden erejével azon van, hogy a gyerekek megőrizzék a bennük rejlő kreativitást.',
      'Nálunk a foglalkozások önálló feladatválasztással indulnak, szabad anyag- és technikahasználattal: a képkészítés folyamatában lépésről lépésre segítjük a gyerekeket, merev sablonok nélkül.',
    ].join('\n\n'),
    details: {
      whatWeOffer: [
        'Egyéni figyelemre épülő rajztanítás gyerekeknek, ahol nem előre gyártott mintákat kell lemásolni, hanem mindenki a saját témáján és választott technikáján keresztül ismeri meg a rajzolás alapjait.',
        'Minden eszköz helyben várja a fiatalokat, hogy a saját elképzeléseik szerint bontakozhassanak ki.',
      ].join('\n\n'),
      whoIsItFor:
        'Kis- és nagyiskolás gyerekeknek, akik szeretnek alkotni, de az iskolában kevés idő vagy egyéni, támogató figyelem jut a saját ötleteikre.',
      whatYouGet: [
        'Elsőként önbizalmat adunk gyermekednek, majd a saját képességeihez igazodva kísérjük tovább, hogy túllépve korábbi korlátain megtapasztalja a jól megérdemelt munka és saját alkotás örömét.',
        'A vegyes korosztályú műteremben látja, hogyan születnek meg a festmények akár heteken át – így belülről érti meg a türelem, a kitartás és a koncentráció szerepét.',
      ].join('\n\n'),
      whyChooseThis: [
        'Felnőttek és gyerekek természetes összhangban alkotnak nálunk, ami nyugalmat és komoly alkotói kedvet ad.',
        'Sok jelenlegi gimnazista és egyetemista tanulónk 7–9 éves korában kezdte itt a rajzolást, ma pedig önálló olajfestményeket alkot – bizonyítva, hogy a gyermekkori alapokból tartós szenvedély nőhet ki.',
      ].join('\n\n'),
      benefits: [
        'Nem veszi el a gyerekek önbizalmát merev osztályzással vagy sablonokkal.',
        'Lépésről lépésre épülő rajzi és festészeti alapok saját témákon át.',
        'Fejleszti a türelmet, a koncentrációt és akár a művészeti továbbtanulást is támogatja.',
      ],
    },
    teacherApproach: [
      'A gyerekeket minden helyzetben egyenrangú partnerként kezeljük: részesévé válnak a műterem életének, véleményüket és meglátásaikat szívesen hallgatjuk meg és fogadjuk el.',
      'Diktátum és szigorú elvárások nélkül bátorítjuk őket, mert a legfontosabb, hogy örömmel és belső szabadsággal alkossanak.',
    ].join('\n\n'),
    transparencyNote:
      'Tájékoztatás: a műterem jelenleg csütörtök–péntek–szombat 14:00–21:00 között fogadja a résztvevőket. Ha kifejezetten külön gyerek-idősáv felől érdeklődsz, kérjük írj nekünk!',
    trustGallery: [
      { src: '/wp-content/uploads/2024/01/1137.jpg', caption: 'Kreatív figyelem a műteremben' },
      { src: '/wp-content/uploads/2024/01/13.jpg', caption: 'Fiatal résztvevők munkái' },
      { src: '/wp-content/uploads/2024/01/23.jpg', caption: 'Önálló alkotások öröme' },
      { src: '/wp-content/uploads/2024/01/1140.jpg', caption: 'Türelmes szakmai segítség' },
    ],
    testimonialIndices: [0, 1],
    inquiryHeading: 'Kérj tájékoztatást a gyerekek rajztanításáról',
    inquiryPromptPlaceholder:
      'Írd meg gyermeked életkorát és azt, milyen témákat rajzol a legszívesebben!',
  },
  {
    serviceName: 'Művészetterápia Budapest',
    path: '/muveszetterapia-budapest/',
    seoTitle: 'Művészetterápia Budapest – Felszabadult alkotás a Városligetnél',
    metaDescription:
      'Stresszoldó, kreatív feltöltődés és művészetterápia szemléletű szabad alkotás Budapest XIV. kerületében, az Abonyi utca 8-ban, Varga Zsófia műtermében.',
    badgeText: 'Budapest XIV. Abonyi u. 8. • Lelki felfrissülés alkotással',
    heroHeadline: 'Művészetterápia Budapest: A szabad alkotás gyógyító nyugalma',
    heroHeadlineB: 'Művészetterápia Budapest: A szabad alkotás gyógyító nyugalma',
    heroSubtitle: 'Amikor az alkotás segít megállni és önmagadra figyelni.',
    heroImage: '/wp-content/uploads/2024/01/main-1.jpg',
    sectionImage: '/wp-content/uploads/2024/01/main-bgr-2.jpg',
    ctaLabel: 'KÉREK TOVÁBBI INFORMÁCIÓT',
    ctaLabelB: 'ÉRDEKLŐDÖM',
    introHeading: 'Amikor Budapest nyüzsgéséből belépsz a csendes, elfogadó műterembe',
    introLead: [
      'Ez a műterem azok számára is menedék, akik már 5, 10 vagy akár 20 éve visszajárnak hozzánk. Otthonos légkörben élhetik meg a teljes szabadságot a rajzolás és festés által.',
      'Már egy-egy alkalmi kreatív tevékenység után is sikerélménnyel, feltöltődve és felszabadult érzéssel térhetsz haza, mintha egy rövid, de kalandos utazáson vettél volna részt.',
      'A személyes út, amelyen eljutsz a kész képig, majd a képről képre történő folyamatos fejlődés az élet más területein is segítségedre lehet. Tükröt tart eléd, új rálátást adhat az életed kérdéseire, és segíthet jobban megismerni önmagadat.',
      'Alkotás közben sokszor lehetőséged nyílik kilépni a komfortzónádból, és felfedezni saját határaidat, képességeidet, mintha egy világkörüli út kalandjait élnéd át.',
    ].join('\n\n'),
    details: {
      whatWeOffer:
        'Nyugodt, de jókedvű elmélyülést az alkotásban, az önkifejezés felszabadult örömét és végül a sikerélmény érzését.',
      whoIsItFor:
        'Mindenkinek, aki kreatív csatornán keresztül szeretne lazítani, oldani a feszültséget, kiszakadni a hétköznapokból, és részt venni egy kép elkészítésének izgalmas kalandjában.',
      whatYouGet: [
        '- Teljes szabadság az anyag- és témaválasztásban.',
        '- Alkotás közben személyre szabott szakmai segítséget kapsz, ha elakadnál a képkészítés folyamatában.',
      ].join('\n'),
      whyChooseThis:
        'Nincsenek kötelező feladatok vagy elvárások – csak a saját alkotói folyamatod, akár egyetlen alkalommal, akár lejárat nélküli bérlettel.',
      benefits: [
        'Harmóniát, kitartást és önbizalmat támogató alkotói élményt adhat a mindennapokhoz.',
        'Előképzettség nélkül is megtapasztalhatod a kreatív alkotás felszabadító örömét.',
        'Rugalmas érkezés csütörtökön, pénteken és szombaton 14:00 és 21:00 között, a Városliget mellett.',
      ],
    },
    transparencyNote:
      'Fontos szakmai tájékoztatás: a Városligeti Nyitott Műterem nem egészségügyi vagy klinikai pszichoterápiás művészetterápiás rendelő, hanem festőművész-rajztanár által vezetett szabadiskola, amely az alkotás természetes feszültségoldó hatására épít.',
    trustGallery: [
      { src: '/wp-content/uploads/2024/01/main-bgr-2.jpg', caption: 'Ecsetek és színek nyugodt világa' },
      { src: '/wp-content/uploads/2024/01/1095.webp', caption: 'Belső önkifejezés színekkel' },
      { src: '/wp-content/uploads/2024/01/1108.webp', caption: 'Elmélyült alkotás a műteremben' },
      { src: '/wp-content/uploads/2024/01/1111.webp', caption: 'Feltöltődés a saját tempódban' },
    ],
    testimonialIndices: [12, 9, 4],
    inquiryHeading: 'Kérdezz a budapesti feszültségoldó alkotói alkalmakról',
    inquiryPromptPlaceholder:
      'Írd meg, miben keresel feltöltődést, és mikor látogatnál el budapesti műtermünkbe!',
  },
  {
    serviceName: 'Képzőművészeti oktatás',
    path: '/kepzomuveszeti-oktatas/',
    seoTitle: 'Képzőművészeti oktatás Budapest – Városligeti Nyitott Műterem',
    metaDescription:
      'Átfogó képzőművészeti oktatás Varga Zsófia festőművész-rajztanár vezetésével. Rajz, festészet, portfólió és egyéni stílusfejlesztés Budapesten.',
    badgeText: 'Festőművész-rajztanár vezetésével • 1996 óta diplomával',
    heroHeadline: 'Képzőművészeti oktatás egyéni útmutatással, mesterkélt szabályok nélkül',
    heroHeadlineB: 'Komplex képzőművészeti oktatás a rajztól a festészetig Budapesten',
    heroSubtitle:
      'Varga Zsófia a Képzőművészeti Főiskola festőművész-rajztanár szakán szerzett tudását adja át érthető, közvetlen és támogató formában.',
    heroImage: '/wp-content/uploads/2024/01/1920w_1080h_8.jpg',
    sectionImage: '/wp-content/uploads/2024/01/68.jpg',
    ctaLabel: 'SZERETNÉK JELENTKEZNI',
    ctaLabelB: 'ÉRDEKEL A FOGLALKOZÁS',
    introHeading: 'Képzőművészet emberközelből: sokszínűség és szakmai rendszer egyszerre',
    introLead:
      'Már 1993-ban úgy fogalmazott az alapító: a képzőművészet az élet sokszínűségének és törvényszerűségeinek megértése – nem elefántcsonttorony.',
    details: {
      whatWeOffer:
        'A rajz és festészet különböző műfajait átfogó képzőművészeti oktatást, amely összeköti a klasszikus szakmai alapokat az egyéni önkifejezéssel.',
      whoIsItFor:
        'Művészet iránt mélyebben érdeklődőknek, felvételizőknek és olyan felnőtteknek vagy fiataloknak, akik többféle képzőművészeti technikát szeretnének megismerni.',
      whatYouGet:
        'Szerkezetes rajzolás, tónustan, színtan, csendélet-beállítás, művészeti albumok böngészése és egyéni portfólió-konzultáció.',
      whyChooseThis:
        'Salzburgi és angliai szabadiskolai tapasztalatokkal gazdagított szemlélet, amely 2002 óta Budapesten működik töretlenül.',
      benefits: [
        'Tiszta, érthető szakmai alapok anélkül, hogy elveszne az egyéniséged.',
        'Minden technika egy helyen kipróbálható a műteremben.',
        'Kortárs elidegenedéstől mentes, szerethető alkotóközeg.',
      ],
    },
    trustGallery: [
      { src: '/wp-content/uploads/2024/01/68.jpg', caption: 'Képzőművészeti munka a műteremben' },
      { src: '/wp-content/uploads/2024/01/artist_350w_500h_6.jpg', caption: 'Fábri Krisztián alkotása' },
      { src: '/wp-content/uploads/2024/01/artist_350w_500h_99.jpg', caption: 'Pethő Mariann festménye' },
      { src: '/wp-content/uploads/2024/01/266.jpg', caption: 'Varga Sándor grafikája' },
    ],
    testimonialIndices: [1, 7, 10],
    inquiryHeading: 'Kérdezz a képzőművészeti oktatásról és felkészítésről',
    inquiryPromptPlaceholder:
      'Írd meg, melyik képzőművészeti ág vagy cél (hobbi, mélyebb alapozás, felvételi) érdekel leginkább!',
  },
  {
    serviceName: 'Alkotó workshop',
    path: '/alkoto-workshop/',
    seoTitle: 'Alkotó workshop Budapest – Nyitott műtermi kreatív délutánok',
    metaDescription:
      'Sokoldalú alkotó workshop a Városligetnél: rajzolás, festés és kísérletezés többféle anyaggal, előképzettség nélkül, családias műtermi hangulatban.',
    badgeText: 'Kreatív kísérletezés • Minden eszköz egy helyen',
    heroHeadline: 'Alkotó workshop határok nélkül: kísérletezz, játssz és hozz létre saját művet',
    heroHeadlineB: 'Sokoldalú alkotó workshop, ahol a fantáziád szabja meg az irányt',
    heroSubtitle:
      'Nem tudsz dönteni a rajz és a festés között? A nyitott műteremben mindkettővel bátran kísérletezhetsz, szakértő segítséggel az ötleteléstől a befejezésig.',
    heroImage: '/wp-content/uploads/2024/01/main-4.jpg',
    sectionImage: '/wp-content/uploads/2024/01/1097.webp',
    ctaLabel: 'SZERETNÉK JELENTKEZNI',
    ctaLabelB: 'ÉRDEKEL A FOGLALKOZÁS',
    introHeading: 'Alkotó workshop egy valódi képzőművészeti műhelyben',
    introLead:
      'A polcokon lévő csendéleti tárgyak, fotóalbumok és színes technikák együtt inspirálnak arra, hogy minden alkalommal valami újat próbálj ki.',
    details: {
      whatWeOffer:
        'Szabad témaválasztású alkotó workshopot, ahol kombinálhatod a rajzos és festészeti anyagokat, vagy akár több alkalmon keresztül építhetsz fel egy összetettebb képet.',
      whoIsItFor:
        'Kreatív feltöltődésre vágyó felnőtteknek, fiataloknak és minden érdeklődőnek, aki szigorú szabályok nélküli, mégis szakmailag támogatott alkotóteret keres.',
      whatYouGet:
        'Különféle alapanyagok kipróbálása a helyszínen, művészeti albumok, tea–kávé és visszajáróként névre szóló saját eszköztároló doboz.',
      whyChooseThis:
        'Varga Zsófia 2002 óta vezeti a műtermet azzal a céllal, hogy a nem művészként élők is átélhessék az alkotás szabadságát.',
      benefits: [
        'Több művészeti eszköz és technika szabad ötvözése.',
        'Nincs sietség vagy egységes sablonfeladat.',
        'Rugalmas csütörtök–szombati látogatási lehetőség.',
      ],
    },
    transparencyNote:
      'Tájékoztatás: az alkotó workshopok nem kötött csoportos tematikájú alkalmak, hanem a csütörtök–szombat 14:00–21:00 közötti nyitott műtermi időben zajlanak. Egyedi kiscsoportos alkotódélután iránt az űrlapon tudsz érdeklődni.',
    trustGallery: [
      { src: '/wp-content/uploads/2024/01/1097.webp', caption: 'Kísérletező műtermi munkák' },
      { src: '/wp-content/uploads/2024/01/1098.webp', caption: 'Sokszínű anyaghasználat' },
      { src: '/wp-content/uploads/2024/01/1115.webp', caption: 'Saját ötletek megvalósítása' },
      { src: '/wp-content/uploads/2024/01/600w_600h_5.jpg', caption: 'Inspiráló műtermi részletek' },
    ],
    testimonialIndices: [4, 7, 10],
    inquiryHeading: 'Érdeklődj az alkotó workshop lehetőségeiről',
    inquiryPromptPlaceholder:
      'Írd meg, milyen kreatív technikát próbálnál ki szívesen, és mikor érkeznél!',
  },
  {
    serviceName: 'Kreatív élmény ajándék',
    path: '/kreativ-elmeny-ajandek/',
    seoTitle: 'Kreatív élmény ajándék Budapest – Alkotás és bérlet a műteremben',
    metaDescription:
      'Ajándékozz maradandó kreatív élményt a Városligeti Nyitott Műterembe! 1 alkalmas részvétel (10 000 Ft) vagy örökös érvényű 10 alkalmas bérlet előképzettség nélkül.',
    badgeText: 'Maradandó élmény • Lejárat nélküli bérlettel is',
    heroHeadline: 'Kreatív élmény ajándék: adj időt, figyelmet és valódi alkotásörömöt',
    heroHeadlineB: 'Ajándékozz kreatív műtermi élményt Budapesten határidők nélkül',
    heroSubtitle:
      'Tárgyak helyett adj egy olyan élményt, amelyben az ünnepelt a saját kedvenc témáját rajzolhatja vagy festheti meg egy barátságos műteremben – akár teljesen kezdőként is.',
    heroImage: '/wp-content/uploads/2024/01/1920w_1080h_10.jpg',
    sectionImage: '/wp-content/uploads/2024/01/1107.webp',
    ctaLabel: 'KÉREK TOVÁBBI INFORMÁCIÓT',
    ctaLabelB: 'ÉRDEKLŐDÖM',
    introHeading: 'Miért emlékezetesebb a kreatív élmény ajándék minden tárgyi meglepetésnél?',
    introLead:
      'Sokan vágynak rá gyerekkoruk óta, hogy kipróbálják a rajzolást vagy a festést, de maguktól sosem vágnak bele. Egy személyes meghívás megadja az első lökést.',
    details: {
      whatWeOffer:
        'Egyszeri egész délutános-esti műtermi alkalmat (10 000 Ft) vagy korlátlan ideig felhasználható 10 alkalmas bérletet (85 000 Ft), személyes szakmai támogatással.',
      whoIsItFor:
        'Születésnapra, karácsonyra, évfordulóra vagy köszönőajándékként olyan felnőtteknek, fiataloknak és gyerekeknek, akik örülnek a kreatív feltöltődésnek.',
      whatYouGet:
        'A megajándékozottnak nem kell semmit hoznia: minden rajz- és festőanyag (színes anyaghasználat +1 000–2 000 Ft), kávé–tea és Varga Zsófia figyelme a helyszínen várja.',
      whyChooseThis:
        'A 10 alkalmas bérlet örökös érvényű, így az ajándékozott sosem veszít el alkalmat időhiány vagy elfoglaltság miatt – akkor jön, amikor jólesik.',
      benefits: [
        'Előképzettség nélkül, bátran elkezdhető már az első látogatáskor.',
        'A bérlet korlátlan ideig érvényes, nincs lejárati nyomás.',
        'Valódi, saját készítésű alkotás marad az élményből.',
      ],
    },
    transparencyNote:
      'Fontos tájékoztatás: az ajándék alkalmak és bérletek egyeztetése közvetlenül telefonon vagy az alábbi űrlapon keresztül történik (nincs automatizált online utalvány-webshop); így személyesen tudunk segíteni a legmegfelelőbb forma kiválasztásában.',
    trustGallery: [
      { src: '/wp-content/uploads/2024/01/1107.webp', caption: 'Önálló alkotás élménye a műteremben' },
      { src: '/wp-content/uploads/2024/01/1099.webp', caption: 'Saját készítésű festmény és rajz' },
      { src: '/wp-content/uploads/2024/01/600w_600h_7.jpg', caption: 'Barátságos légkör, közös tea' },
      { src: '/wp-content/uploads/2024/01/footer-bgr.jpg', caption: 'Alkotás a Városliget mellett' },
    ],
    testimonialIndices: [4, 7, 11],
    inquiryHeading: 'Kérj információt a kreatív élmény ajándékozásáról',
    inquiryPromptPlaceholder:
      'Írd meg, kinek és hány alkalmas részvételt szeretnél ajándékozni, valamint hogyan egyeztethetünk!',
  },
  {
    serviceName: 'Páros élményfestés',
    path: '/paros-elmenyfestes/',
    seoTitle: 'Páros élményfestés Budapest – Közös alkotás a műteremben',
    metaDescription:
      'Közös páros élményfestés és rajzolás Budapest XIV. kerületében. Alkossatok együtt pároddal, barátoddal vagy gyermekeddel kötetlen műtermi hangulatban.',
    badgeText: 'Közös kreatív program • Csütörtök–Szombat 14–21h',
    heroHeadline: 'Páros élményfestés kötetlenül: alkossatok egymás mellett saját témával',
    heroHeadlineB: 'Közös páros élményfestés és kikapcsolódás a Városligeti Nyitott Műteremben',
    heroSubtitle:
      'Üljetek le egymás mellé egy hangulatos délutánra vagy estére: mindketten a saját kedvenc témátokon dolgozhattok, miközben együtt élitek át az alkotás örömét.',
    heroImage: '/wp-content/uploads/2024/01/footer-bgr.jpg',
    sectionImage: '/wp-content/uploads/2024/01/1080.webp',
    ctaLabel: 'SZERETNÉK JELENTKEZNI',
    ctaLabelB: 'ÉRDEKEL A FOGLALKOZÁS',
    introHeading: 'Milyen egy közös festős délután a nyitott műteremben?',
    introLead:
      'Nem kell ugyanazt a képet festenetek: mindenki a saját ötletét valósítja meg szakmai segítséggel, mégis közös marad az élmény és a műtermi feltöltődés.',
    details: {
      whatWeOffer:
        'Páros vagy közös részvételt a műterem nyitvatartási napjain (csütörtök, péntek, szombat 14:00–21:00), ahol mindkettőtök munkáját személyes útmutatás kíséri.',
      whoIsItFor:
        'Pároknak közös minőségi programként, barátoknak, testvéreknek vagy szülő–gyermek párosoknak, akik együtt szeretnének valami maradandót alkotni.',
      whatYouGet:
        'Minden szükséges rajz- és festőeszköz helyben (10 000 Ft/fő, színes festőanyagok +1 000–2 000 Ft/fő), nyugodt zene, konyhai tea–kávé és támogató légkör.',
      whyChooseThis:
        'Előképzettség nélkül is sikerélményt ad, és sokkal személyesebb, nyugodtabb közegben zajlik, mint a zsúfolt tömeges élményfestések.',
      benefits: [
        'Egymás mellett alkothattok, mégis szabadon választhattok témát.',
        'Nincs merev kétórás kapkodás: délután vagy este is maradhattok 21 óráig.',
        'Valódi szakmai támogatás Varga Zsófiától mindkettőtöknek.',
      ],
    },
    transparencyNote:
      'Fontos tájékoztatás: a páros részvétel a műterem normál nyitvatartási idejében (Csütörtök–Szombat 14:00–21:00) valósul meg, aznapi 14 óráig történő előzetes bejelentkezéssel; külön zárt körű rendezvény vagy vendéglátó csomag igénye esetén kérjük egyeztess az űrlapon!',
    trustGallery: [
      { src: '/wp-content/uploads/2024/01/1080.webp', caption: 'Színes tanulói alkotások együtt' },
      { src: '/wp-content/uploads/2024/01/1081.webp', caption: 'Közös festészeti élmény a műteremben' },
      { src: '/wp-content/uploads/2024/01/1121.webp', caption: 'Elmélyült munka inspiráló környezetben' },
      { src: '/wp-content/uploads/2024/01/header-bgr.jpg', caption: 'A Városligeti Nyitott Műterem tere' },
    ],
    testimonialIndices: [5, 11, 2],
    inquiryHeading: 'Jelentkezzetek be együtt a páros alkotásra',
    inquiryPromptPlaceholder:
      'Írd meg, melyik napon (csütörtök, péntek vagy szombat) érkeznétek ketten, és mire vágytok leginkább!',
  },
  {
    serviceName: 'Rajztanulás gyerekeknek',
    path: '/rajztanulas-gyerekeknek/',
    seoTitle: 'Rajztanulás gyerekeknek – Örömteli alapok a Városligetnél',
    metaDescription:
      'Játékos mégis valódi alapokat adó rajztanulás gyerekeknek Budapest XIV. kerületében. Személyes bátorítás és kreatív szabadság Varga Zsófiával.',
    badgeText: 'Gyerekeknek és szülőknek • Biztos alapok',
    heroHeadline: 'Rajztanulás gyerekeknek, ahol az öröm és a technikai fejlődés kéz a kézben jár',
    heroHeadlineB: 'Sikerélményt adó rajztanulás gyerekeknek iskolai szorongás nélkül',
    heroSubtitle:
      'Ha gyermeked szeret rajzolni, de néha elkeseredik, mert „nem úgy sikerül, ahogy elképzelte”, a műteremben érthető, kedves segítséget kap.',
    heroImage: '/wp-content/uploads/2024/01/1920w_1080h_7-1.jpg',
    sectionImage: '/wp-content/uploads/2024/01/83.jpg',
    ctaLabel: 'ÉRDEKEL A FOGLALKOZÁS',
    ctaLabelB: 'KÉREK TOVÁBBI INFORMÁCIÓT',
    introHeading: 'Hogyan őrizzük meg a rajzolás szeretetét gyermekkorban?',
    introLead: [
      'A szigorú javítgatás sok gyereket elbizonytalanít – pedig a mai világban napról napra fontosabb megőrizni a bennük élő kreativitást. Nálunk minden kérdésnél az erősségeikre és kíváncsiságukra építünk.',
      'Az alkalmak önálló feladatválasztással és szabad anyaghasználattal indulnak, miközben a kép megalkotásának folyamatában lépésről lépésre, kedves szakmai útmutatással kísérjük a gyerekeket.',
    ].join('\n\n'),
    details: {
      whatWeOffer: [
        'A gyerekek életkori kíváncsiságára építő, egyéni ritmusú rajztanulást – kötelező sablonok nélkül –, ahol a saját ötletekből és kedvenc technikákból formálódik meg az önálló képi világ.',
        'A helyszínen számos rajzeszköz és színes anyag kipróbálható, hogy minden gyermek felfedezhesse a hozzá legközelebb álló kifejezésmódot.',
      ].join('\n\n'),
      whoIsItFor:
        'Kis- és nagyiskolás gyerekeknek, akik szeretnek rajzolni, vagy szeretnék magabiztosabban, örömmel papírra vetni saját gondolataikat.',
      whatYouGet: [
        'Elsőként az önbizalmat erősítjük meg, majd fokozatosan, mindig a gyermek helyzetéhez igazodva segítünk átlépni a korábbi határain – míg megszületik a jól megérdemelt saját alkotás öröme.',
        'A különböző korosztályok közös műhelyében látja, hogy egy festmény akár heteken vagy hónapokon keresztül készül, így természetessé válik a koncentráció, a türelem és a kitartás.',
      ].join('\n\n'),
      whyChooseThis: [
        'A gyerekeknek itt valóban van idejük elmélyülni, és azzal foglalkozhatnak, ami igazán érdekli őket.',
        'Több mai gimnazista és egyetemista tanulónk 7–9 éves korában kezdte nálunk a rajzolást, mára pedig önálló olajfestményeket alkot – a korán megszeretett alkotás egész hosszú évek kísérőjévé válhat.',
      ].join('\n\n'),
      benefits: [
        'Bátorságot és valódi sikerélményt ad, elkerülve a kedvszegő sablonfeladatokat.',
        'Játékosan fejleszti a türelmet, a koncentrációt és a biztos rajztudást.',
        'Minden szükséges rajz- és festőeszköz helyben rendelkezésre áll.',
      ],
    },
    teacherApproach: [
      'A gyerekeket a műterem egyenrangú partnereiként kezeljük: véleményük és hozzászólásaik épp olyan értékesek, mint a felnőtteké.',
      'Minden diktátum és merev elvárás nélkül arra törekszünk, hogy a saját tempójukban, saját örömükre alkossanak és fejlődjenek.',
    ].join('\n\n'),
    transparencyNote:
      'Tájékoztatás: a foglalkozások a műterem csütörtök–péntek–szombati (14:00–21:00) nyitvatartása alatt látogathatók. Külön korosztályos időpont egyeztetéséhez írj bátran!',
    trustGallery: [
      { src: '/wp-content/uploads/2024/01/83.jpg', caption: 'Gyermekalkotások a műteremben' },
      { src: '/wp-content/uploads/2024/01/1.webp', caption: 'Kedvelt témák és saját ötletek' },
      { src: '/wp-content/uploads/2024/01/2.jpg', caption: 'Játékos kísérletezés formákkal' },
      { src: '/wp-content/uploads/2024/01/1137.jpg', caption: 'Türelmes szakmai útmutatás' },
    ],
    testimonialIndices: [0, 1],
    inquiryHeading: 'Érdeklődj gyermeked rajztanulásáról',
    inquiryPromptPlaceholder:
      'Írd meg gyermeked életkorát és azt, mi az, amit a legszívesebben rajzol!',
  },
  {
    serviceName: '3D rajztanfolyam',
    path: '/3d-rajztanfolyam/',
    unifiedContent: true,
    seoTitle: '3D rajztanfolyam: térlátás és fény-árnyék oktatás – Városliget',
    metaDescription:
      'Térlátást, szerkezetes rajzolást és élethű fény-árnyék tónusozást fejlesztő műtermi rajzoktatás Budapesten. Érthető lépések előképzettség nélkül.',
    badgeText: 'Térlátás és tónusozás • Fény-árnyék mesterfogások',
    heroHeadline: formatUnifiedHeroHeadline('3D rajztanfolyam'),
    heroHeadlineB: formatUnifiedHeroHeadline('3D rajztanfolyam'),
    heroSubtitle: UNIFIED_HERO_SUBTITLE,
    heroImage: '/wp-content/uploads/2024/01/1920w_1080h_6.jpg',
    sectionImage: '/wp-content/uploads/2024/01/1-1.jpg',
    ctaLabel: 'KÉREK TOVÁBBI INFORMÁCIÓT',
    ctaLabelB: 'ÉRDEKEL A FOGLALKOZÁS',
    introHeading: UNIFIED_HOW_IT_WORKS_HEADING,
    introLead: UNIFIED_HOW_IT_WORKS_BODY,
    details: UNIFIED_DETAILS,
    trustGallery: [
      { src: '/wp-content/uploads/2024/01/1-1.jpg', caption: 'Drapéria és térbeli redők tanulmánya' },
      { src: '/wp-content/uploads/2024/01/2-1.jpg', caption: 'Tónusozás és plasztikus formák' },
      { src: '/wp-content/uploads/2024/01/3-1.jpg', caption: 'Fény és vetett árnyék megfigyelése' },
      { src: '/wp-content/uploads/2024/01/266.jpg', caption: 'Részletes tónusos tanulói munka' },
    ],
    testimonialIndices: [4, 2, 1],
    inquiryHeading: 'Kérdezz a térbeli és fény-árnyék rajzoktatásról',
    inquiryPromptPlaceholder:
      'Írd meg, pontosan milyen 3D vagy perspektivikus rajzi technikát szeretnél megtanulni!',
  },
  {
    serviceName: 'Rajziskola gyerekeknek',
    path: '/rajziskola-gyerekeknek/',
    seoTitle: 'Rajziskola gyerekeknek Budapest – Városligeti Nyitott Műterem',
    metaDescription:
      'Gyerekbarát rajziskola Budapest XIV. kerületében, az Abonyi utca 8-ban. Sokszínű alkotási lehetőségek, biztos alapok és bátorító légkör 2002 óta.',
    badgeText: 'Gyerekeknek • Biztos rajzi és művészeti alapok',
    heroHeadline: 'Rajziskola gyerekeknek, ahol komolyan veszik a fantáziájukat',
    heroHeadlineB: 'Kreatív rajziskola gyerekeknek Budapesten, támogató légkörben',
    heroSubtitle:
      'Kis- és nagyiskolások számára olyan helyet teremtettünk, ahol a játékos felfedezésből észrevétlenül épülnek fel a komoly képalkotási alapok.',
    heroImage: '/wp-content/uploads/2024/01/1920w_1080h_7-1.jpg',
    sectionImage: '/wp-content/uploads/2024/01/1140.jpg',
    ctaLabel: 'SZERETNÉK JELENTKEZNI',
    ctaLabelB: 'ÉRDEKEL A FOGLALKOZÁS',
    introHeading: 'Több mint délutáni elfoglaltság: hosszú távra szóló művészeti alapozás',
    introLead: [
      'Ebben a rohanó világban egyre értékesebb, ha egy rajziskola megőrzi a gyerekek bennük rejlő kreativitását. Nálunk nem merev sablonok alapján tanítunk: minden gyermek a saját tempójában fejlődhet, szabadon választva feladatot, anyagot és technikát.',
      'A gyerekek fantáziája jelöli ki az irányt, miközben Varga Zsófia a képkészítés teljes folyamatán lépésről lépésre végigkíséri őket.',
    ].join('\n\n'),
    details: {
      whatWeOffer: [
        'Egyéni figyelemre épülő, sablonmentes műtermi rajziskolát kis- és nagyiskolás gyerekeknek, ahol mindenki a saját témájával és választott eszközeivel járhatja a saját alkotói útját.',
        'A helyszínen ceruzától a festékig minden kipróbálható, hogy az önkifejezésnek semmi ne szabjon korlátot.',
      ].join('\n\n'),
      whoIsItFor:
        'Olyan rajzolni szerető gyerekeknek és szüleiknek, akik az iskolai kézműves óráknál többet, valódi műtermi szabadságot és egyéni tempójú fejlődést keresnek.',
      whatYouGet: [
        'Mindenekelőtt önbizalmat építünk, majd a gyermek képességeihez és pillanatnyi helyzetéhez igazítva segítjük átlépni korábbi határait, hogy megélje a saját munkájából születő siker örömét.',
        'Különböző korosztályokkal egy térben alkotva saját szemével látja, hogyan készülnek el festmények heteken vagy hónapokon át – ebből születik meg a türelem, a koncentráció és a kitartás.',
      ].join('\n\n'),
      whyChooseThis: [
        'A haladóbb fiatalok és felnőttek munkái természetes inspirációt jelentenek a gyerekeknek.',
        'Több gimnazista és egyetemista növendékünk 7–9 éves korában kezdte itt a rajzolást, ma pedig önálló olajfestményeket készít – a korán elültetett alkotói öröm hosszú távon is kitart.',
      ].join('\n\n'),
      benefits: [
        'Nem merev sablonok szerint oktatunk – minden gyermek saját tempójában fejlődik.',
        'Bátorítja az önálló alkotói gondolkodást, a kitartást és a valódi önbizalmat.',
        'Rugalmas csütörtök–szombat nyitvatartás Budapest XIV. kerületében.',
      ],
    },
    teacherApproach: [
      'A műteremben a gyerekeket egyenrangú partnerként kezeljük: ugyanúgy részesei a műtermi közösségnek, mint a felnőttek, véleményüket és hozzászólásaikat figyelmesen elfogadjuk.',
      'Diktátumok és kényszer helyett bizalmat, szabadságot és bátorítást adunk, hogy valóban saját örömükre alkossanak.',
    ].join('\n\n'),
    transparencyNote:
      'Szülői tájékoztató: a nyitott műterem rendje szerint csütörtökön, pénteken és szombaton 14:00–21:00 óra között fogadjuk a jelentkezőket. Külön gyerekcsoportos időpontok felől bátran érdeklődj az űrlapon!',
    trustGallery: [
      { src: '/wp-content/uploads/2024/01/1140.jpg', caption: 'Fiatalok alkotás közben' },
      { src: '/wp-content/uploads/2024/01/11.webp', caption: 'Állatok és természeti formák rajza' },
      { src: '/wp-content/uploads/2024/01/13.jpg', caption: 'Kreatív gyerekmunkák' },
      { src: '/wp-content/uploads/2024/01/1137.jpg', caption: 'Segítő tanári figyelem' },
    ],
    testimonialIndices: [1, 0],
    inquiryHeading: 'Kérj tájékoztatást a gyerekeknek szóló rajziskoláról',
    inquiryPromptPlaceholder:
      'Írd meg gyermeked életkorát, és milyen rajzos tapasztalata van eddig!',
  },
  {
    serviceName: 'Rajzoktatás gyerekeknek',
    path: '/rajzoktatas-gyerekeknek/',
    seoTitle: 'Rajzoktatás gyerekeknek – Személyre szabott fejlesztés Budapesten',
    metaDescription:
      'Személyre szabott rajzoktatás gyerekeknek előképzettség nélkül és tehetséggondozással. Várjuk a kis- és nagyiskolásokat Varga Zsófia műtermében.',
    badgeText: 'Gyerekeknek • Személyes fejlesztés és élmény',
    heroHeadline: 'Rajzoktatás gyerekeknek: személyre szabott útmutatás és felszabadult alkotás',
    heroHeadlineB: 'Örömteli rajzoktatás gyerekeknek, ahol minden ötlet számít',
    heroSubtitle:
      'Megmutatjuk gyermekednek, hogyan fordítsa át fantáziáját látványos rajzokká és festményekké – szigor és teljesítménykényszer nélkül.',
    heroImage: '/wp-content/uploads/2024/01/1920w_1080h_7-1.jpg',
    sectionImage: '/wp-content/uploads/2024/01/12.jpg',
    ctaLabel: 'ÉRDEKEL A FOGLALKOZÁS',
    ctaLabelB: 'SZERETNÉK JELENTKEZNI',
    introHeading: 'Mire figyelünk a gyerekek rajzoktatásánál?',
    introLead: [
      'Minden gyerek más álmokkal érkezik – van, aki állatokat, más képregényt vagy tájképet rajzolna –, és mi mindent megteszünk azért, hogy megőrizzük ezt a kreativitást. Nem merev sablonok alapján tanítunk: minden gyermek a saját tempójában fejlődhet.',
      'A foglalkozások önálló témaválasztással és a technikák szabad használatával kezdődnek, miközben személyre szabott, lépésről lépésre haladó segítséget adunk a kép megalkotásához.',
    ].join('\n\n'),
    details: {
      whatWeOffer: [
        'Egyéni fejlesztésre épülő, sablonoktól mentes rajzoktatás gyerekeknek: szabadon választott témák, változatos eszközök és anyagok, hogy a technikai tudás mellett a saját alkotói gondolkodás is kibontakozzon.',
        'Minden fiatal a saját útját járhatja, szigorú összehasonlítás nélkül.',
      ].join('\n\n'),
      whoIsItFor:
        'Kis- és nagyiskolás gyerekeknek, akik élvezik az alkotást, vagy szeretnének magabiztosabban, a saját tempójukban fejlődni a ceruza és az ecset használatában.',
      whatYouGet: [
        'Elsőként önbizalmat adunk, majd képességeikhez igazodva kísérjük el őket oda, hogy túllépjenek korábbi határaikon, és átéljék a jól megérdemelt munka eredményének örömét.',
        'A többi korosztállyal egy térben látják a hosszabb távon, hetek vagy hónapok alatt készülő festményeket is – ez természetesen tanítja meg nekik a koncentrációt és a kitartást.',
      ].join('\n\n'),
      whyChooseThis: [
        'Varga Zsófia több évtizedes rajztanári tapasztalata biztonságot ad a szülőknek és lelkesedést a gyerekeknek.',
        'Sok gimnazista és egyetemista növendékünk 7–9 éves korában kezdte itt az első rajzait, ma pedig önálló olajfestményeket készít – a gyermekkori örömből élethosszig tartó szenvedély születhet.',
      ].join('\n\n'),
      benefits: [
        'Sablonok nélkül, egyénre szabott tempóban támogatott fejlődés.',
        'Valódi sikerélmény, kitartás és büszkeség a hazavihető alkotások miatt.',
        'Támogató, teázgatós és elfogadó műtermi közeg Budapest XIV. kerületében.',
      ],
    },
    teacherApproach: [
      'A gyerekeket a műteremben egyenrangú partnerként kezeljük: ugyanolyan fontos részei a közösségnek, mint a felnőttek, és nyitott szívvel fogadjuk véleményüket, hozzászólásaikat.',
      'Diktátumok és merev elvárások nélkül segítjük a folyamatos fejlődést, mert hisszük, hogy a legszebb munkák belső örömből születnek.',
    ].join('\n\n'),
    transparencyNote:
      'Tájékoztatás szülőknek: a műterem jelenlegi látogatási ideje csütörtök, péntek és szombat 14:00–21:00. Egyéni szülői kérdésekre vagy korosztályos időpontokra szívesen válaszolunk az űrlapon keresztül.',
    trustGallery: [
      { src: '/wp-content/uploads/2024/01/12.jpg', caption: 'Kreatív gyerekmunka' },
      { src: '/wp-content/uploads/2024/01/83.jpg', caption: 'Változatos témák a gyerekektől' },
      { src: '/wp-content/uploads/2024/01/1139.jpg', caption: 'Oktatói segítség alkotás közben' },
      { src: '/wp-content/uploads/2024/01/1142.jpg', caption: 'Nyugodt, inspiráló műtermi tér' },
    ],
    testimonialIndices: [0, 1],
    inquiryHeading: 'Érdeklődj a gyerekeknek szóló rajzoktatásról',
    inquiryPromptPlaceholder:
      'Írd meg gyermeked életkorát és érdeklődési körét, hogy személyre szabottan válaszolhassunk!',
  },
];

export function findLandingPageByPath(rawPath: string): LandingPageData | undefined {
  const normalized = normalizePath(rawPath);
  return LANDING_PAGES.find((item) => item.path === normalized);
}

export function resolveLandingVariant(
  page: LandingPageData,
  search: string
): { variant: 'a' | 'b'; headline: string; ctaLabel: string } {
  const params = new URLSearchParams(search || '');
  const raw = (params.get('v') || params.get('variant') || 'a').toLowerCase();
  if (raw === 'b') {
    return {
      variant: 'b',
      headline: page.heroHeadlineB,
      ctaLabel: page.ctaLabelB,
    };
  }
  return {
    variant: 'a',
    headline: page.heroHeadline,
    ctaLabel: page.ctaLabel,
  };
}
