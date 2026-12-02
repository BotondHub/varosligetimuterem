import { normalizePath } from '../utils/siteRouter';

export interface ServiceDetailBlock {
  whatWeOffer: string;
  whoIsItFor: string;
  whatYouGet: string;
  whyChooseThis: string;
  benefits: string[];
}

export interface TrustGalleryItem {
  src: string;
  caption: string;
}

export interface LandingPageData {
  serviceName: string;
  path: string;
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
  transparencyNote?: string;
  trustGallery: TrustGalleryItem[];
  testimonialIndices: number[];
  inquiryHeading: string;
  inquiryPromptPlaceholder: string;
}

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
    introLead:
      'Sok gyerek azért szeretne máshogy rajzolni, mert az iskolai keretek túl szűkek. Nálunk mindenki a saját ötletén, a saját tempójában dolgozhat folyamatos szakmai támogatással.',
    details: {
      whatWeOffer:
        'Valódi műtermi közegben zajló, kötetlen rajzszakkör gyerekeknek, ahol Varga Zsófia folyamatos személyre szóló segítséget ad az ötleteléstől a kész alkotásig.',
      whoIsItFor:
        'Kis- és nagyiskolás gyerekeknek, valamint olyan szülőknek, akik szeretnék, hogy gyermekük nyomás és összehasonlítgatás nélkül bontakoztassa ki a kreativitását.',
      whatYouGet:
        'A műteremben minden rajzeszköz és többféle színes technika kipróbálható; egy-egy képen akár több alkalmon keresztül is lehet dolgozni.',
      whyChooseThis:
        'Varga Zsófia főiskolás kora óta vezetett rajzszakköröket, gyerektáborokat, dolgozott magánóvodában és iskolákban is, 2002 óta pedig saját műtermében fogadja a gyerekeket.',
      benefits: [
        'Nincs kötelező feladat vagy iskolás számonkérés.',
        'Gyermeked azt rajzolhatja és festheti, ami igazán érdekli (például állatokat, épületeket, saját történeteket).',
        'A térlátás, a finommotorika és az önálló képalkotási alapok játékosan, élményen keresztül fejlődnek.',
      ],
    },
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
    introLead:
      'Gyakran a túl sok iskolai elvárás veszi el a gyerekek kedvét az önkifejezéstől. Nálunk az élmény, a belső ritmus és az elfogadás van az első helyen.',
    details: {
      whatWeOffer:
        'Bátorító, személyre figyelő műtermi foglalkozás gyerekeknek, amely az alkotás felszabadító, feszültségoldó erejére épít.',
      whoIsItFor:
        'Érzékeny, visszahúzódó vagy kreatív kis- és nagyiskolás gyerekeknek, akiknek jót tesz egy nyugodt, nem versengő alkotói közeg.',
      whatYouGet:
        'Különböző rajz- és festőanyagok szabad kipróbálása, nyugodt hangulat, teázgatás és folyamatos, gyengéd bátorítás Varga Zsófiától.',
      whyChooseThis:
        'Varga Zsófia több évtizedes gyermekpedagógiai és szabadiskolai tapasztalattal segíti, hogy a gyerekek örömmel és sikerélménnyel dolgozzanak.',
      benefits: [
        'Erősíti az önbizalmat, hiszen nincs „rossz” rajz vagy kötelező minta.',
        'Segít lelassulni és képekben megfogalmazni a gondolatokat, érzéseket.',
        'Barátságos, családias műtermi közeg a Városliget közelében.',
      ],
    },
    transparencyNote:
      'Fontos tudnivaló szülőknek: a műterem nem klinikai gyermekpszichológiai vagy művészetterápiás rendelő, hanem festőművész-rajztanár által vezetett alkotói tér, amely támogató, feszültségoldó légkört nyújt. Gyermekpszichoterápiás ellátás szükségessége esetén külön szakember bevonása ajánlott.',
    trustGallery: [
      { src: '/wp-content/uploads/2024/01/1141.jpg', caption: 'Elmélyült munka a műteremben' },
      { src: '/wp-content/uploads/2024/01/1142.jpg', caption: 'Barátságos, támogató légkör' },
      { src: '/wp-content/uploads/2024/01/83.jpg', caption: 'Gyermekek és fiatalok munkái' },
      { src: '/wp-content/uploads/2024/01/1.jpg', caption: 'Szabadon választott témák' },
    ],
    testimonialIndices: [0, 1],
    inquiryHeading: 'Kérdezz a gyerekeknek szóló elfogadó alkotói foglalkozásokról',
    inquiryPromptPlaceholder:
      'Írd meg gyermeked életkorát és azt, miért keresel számára kreatív, feszültségoldó közeget!',
  },
  {
    serviceName: 'Rajziskola felnőtteknek',
    path: '/rajziskola-felnotteknek/',
    seoTitle: 'Rajziskola felnőtteknek Budapest – Munka utáni feltöltődés',
    metaDescription:
      'Kötetlen rajziskola felnőtteknek Budapest XIV. kerületében. Kezdőknek és újrakezdőknek délután–este 14–21 óráig, korlátlan bérlettel.',
    badgeText: 'Kifejezetten felnőtteknek • Csütörtök–Szombat 14–21h',
    heroHeadline: 'Rajziskola felnőtteknek: kreatív feltöltődés munka és teendők után',
    heroHeadlineB: 'Rajziskola felnőtteknek, ahol sosem késő újra ceruzát fogni',
    heroSubtitle:
      'Orvosok, informatikusok, tanárok, vállalkozók és nagyszülők találkoznak nálunk hétről hétre, hogy valódi szakmai támogatással alkossanak.',
    heroImage: '/wp-content/uploads/2024/01/1920w_1080h_7.jpg',
    sectionImage: '/wp-content/uploads/2024/01/1405.jpg',
    ctaLabel: 'SZERETNÉK JELENTKEZNI',
    ctaLabelB: 'ÉRDEKEL A FOGLALKOZÁS',
    introHeading: 'Felnőtt rajziskola merev órarend és teljesítménykényszer nélkül',
    introLead:
      'Sok felnőtt azért halogatja a rajzolást, mert attól tart, hogy kezdőként lemarad vagy nem illik be egy csoportba. Nálunk mindenki a saját ütemében halad.',
    details: {
      whatWeOffer:
        'Nyitott műtermi rajz- és festőiskola felnőtteknek, ahol rugalmas időbeosztással, munka után is kényelmesen alkothatsz este 21 óráig.',
      whoIsItFor:
        'Teljesen kezdő felnőtteknek, akik először próbálnák ki a rajzolást, illetve azoknak, akik hosszú évek kihagyása után térnének vissza az alkotáshoz.',
      whatYouGet:
        'Teljes körű eszköz- és anyagellátás, névvel ellátott saját tárolódoboz visszajáróként, konyhai kávé-tea lehetőség és támogató társaság.',
      whyChooseThis:
        'A 10 alkalmas bérlet örökös érvényű, így egy utazás vagy sűrűbb munkahét miatt sem vész el egyetlen befizetett alkalmad sem.',
      benefits: [
        'Munka után akár 17–18 órától is érkezhetsz 21 óráig, előzetes bejelentkezéssel.',
        'Valódi sikerélmény már az első szabadon választott rajztól.',
        'Barátságos felnőtt közösség, inspiráló beszélgetések, jó zene.',
      ],
    },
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
    seoTitle: 'Rajztanulás lépésről lépésre – Városligeti Nyitott Műterem',
    metaDescription:
      'Örömteli rajztanulás kezdőknek és újrakezdőknek előképzettség nélkül Budapesten. Személyes segítség Varga Zsófiától, saját tempóban.',
    badgeText: 'Kezdőknek és újrakezdőknek • Személyes mentorálás',
    heroHeadline: 'Rajztanulás félelem és előképzettség nélkül, a saját tempódban',
    heroHeadlineB: 'Rajztanulás lépésről lépésre, hogy lásd a saját fejlődésedet',
    heroSubtitle:
      'Nem kell „született tehetségnek” lenned az induláshoz: megmutatjuk, hogyan nézd a formákat, fényeket és arányokat, hogy biztosabb legyen a vonalvezetésed.',
    heroImage: '/wp-content/uploads/2024/01/1920w_1080h_6.jpg',
    sectionImage: '/wp-content/uploads/2024/01/3-1.jpg',
    ctaLabel: 'ÉRDEKLŐDÖM',
    ctaLabelB: 'ÉRDEKEL A FOGLALKOZÁS',
    introHeading: 'Hogyan érdemes belevágni a rajztanulásba felnőttként vagy fiatalként?',
    introLead:
      'Az első néhány alkalommal egy szabadon választott rajzzal indítunk, így közös nyelvet találunk, és pontosan ott kapsz segítséget, ahol elakadnál.',
    details: {
      whatWeOffer:
        'Gyakorlati alapú, személyre szabott rajztanulás a megfigyeléstől a tónusozáson át a saját képi világod kialakításáig.',
      whoIsItFor:
        'Bárkinek, aki gyerekkora óta vágyik rá, hogy megtanuljon szépen rajzolni, vagy szeretné új alapokra helyezni eddigi próbálkozásait.',
      whatYouGet:
        'Folyamatos szakmai visszajelzés, többféle rajzeszköz kipróbálása, valamint csendéletek és referenciafotók használata a másolás nélküli tanuláshoz.',
      whyChooseThis:
        'A kötetlen műtermi közegben nincs lámpaláz: bátran kérdezhetsz, kísérletezhetsz, és hónapokig is finomíthatsz egy munkát.',
      benefits: [
        'Gyorsan látható fejlődés az arányokban és az árnyékolásban.',
        'Minden elakadásnál személyre szabott magyarázatot kapsz.',
        'Azonnal használható minden alaprajzos eszköz a műteremben.',
      ],
    },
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
    heroHeadline: 'Jobb agyféltekés rajztanfolyam felnőtteknek: tanulj meg új szemmel látni',
    heroHeadlineB: 'Felnőtt rajztanulás a belső látásmód és a szabad figyelem felszabadításával',
    heroSubtitle:
      'Sokan azért keresnek jobb agyféltekés módszert, mert hiszik, hogy felnőttként új látásmóddal bárki megtanulhat rajzolni. Nálunk pontosan ezt a felszabadult megfigyelést élheted át.',
    heroImage: '/wp-content/uploads/2024/01/1920w_1080h_8.jpg',
    sectionImage: '/wp-content/uploads/2024/01/1180-scaled.jpg',
    ctaLabel: 'KÉREK TOVÁBBI INFORMÁCIÓT',
    ctaLabelB: 'ÉRDEKEL A FOGLALKOZÁS',
    introHeading: 'Mit kapsz nálunk, ha jobb agyféltekés rajztanfolyamot keresel felnőttként?',
    introLead:
      'Tanulóink is arról számolnak be, hogy a műteremben elsajátított „új látásmód” átformálja, hogyan veszik észre a fényeket, árnyékokat és formákat.',
    details: {
      whatWeOffer:
        'A merev sablonok helyett a közvetlen látás, az arányok, a fények és árnyékok tudatos megfigyelését fejlesztő műtermi munkát.',
      whoIsItFor:
        'Azoknak a felnőtteknek, akik úgy érzik, eddig a belső kritikájuk akadályozta őket a rajzolásban, és nyitott, stresszmentes módon szeretnének sikerélményt szerezni.',
      whatYouGet:
        'Folyamatos egyéni visszajelzés, szabad témaválasztás, nyugodt, zenés műtermi légkör és korlátlan bérleti rugalmasság.',
      whyChooseThis:
        'Nem kell egyetlen intenzív hétvégébe sűrítened a tanulást: nálunk hetről hétre, elmélyülten építheted fel a rajzi biztonságodat.',
      benefits: [
        'Segít kikapcsolni a belső „nem tudok rajzolni” gátlást.',
        'Valódi, tartós látásmódbeli váltás, amely a későbbi festéshez is erős alapot ad.',
        'Kezdőknek és évek óta nem rajzoló felnőtteknek is biztonságos indulás.',
      ],
    },
    transparencyNote:
      'Fontos pontosítás: a Városligeti Nyitott Műterem nem kötött, 3–4 napos csoportos jobb agyféltekés intenzív tanfolyamot tart, hanem folyamatos nyitott műtermi rendszerben, egyéni útmutatással fejleszti a látásmódot és a rajztudást. Ha kifejezetten egybefüggő többnapos intenzív kurzust keresel, kérjük érdeklődj a lehetőségekről!',
    trustGallery: [
      { src: '/wp-content/uploads/2024/01/1180-scaled.jpg', caption: 'Elmélyült megfigyelés és tónusok' },
      { src: '/wp-content/uploads/2024/01/1181-scaled.jpg', caption: 'Felnőtt alkotók nyugodt ritmusban' },
      { src: '/wp-content/uploads/2024/01/1460.jpg', caption: 'Rákóczi András alkotása' },
      { src: '/wp-content/uploads/2024/01/1322.jpg', caption: 'Bajmóczi Eszter műve' },
    ],
    testimonialIndices: [2, 3, 5],
    inquiryHeading: 'Kérdezz a felnőtteknek szóló látásmód-fejlesztő rajzolásról',
    inquiryPromptPlaceholder:
      'Írd meg, próbáltál-e már jobb agyféltekés rajzolást, és mire szeretnél fókuszálni nálunk!',
  },
  {
    serviceName: 'Rajziskola',
    path: '/rajziskola/',
    seoTitle: 'Rajziskola Budapest XIV. – Városligeti Nyitott Műterem 2002 óta',
    metaDescription:
      'Nyitott rajziskola Budapesten 1–100 éves korig. Kötetlen időbeosztás, minden anyag és eszköz helyben, folyamatos személyes segítség Varga Zsófiától.',
    badgeText: 'Szabad rajziskola 2002 óta • Budapest XIV.',
    heroHeadline: 'Rajziskola másképp: szabad alkotás és személyes figyelem egy helyen',
    heroHeadlineB: 'Városligeti Rajziskola: több mint két évtizedes tapasztalat az Abonyi utcában',
    heroSubtitle:
      '2002 óta működő szabadiskola a Városliget közelében, ahol gyermekek, diákok, dolgozó felnőttek és idősebbek közösen, mégis egyéni figyelemmel fejlődnek.',
    heroImage: '/wp-content/uploads/2024/01/1920w_1080h_9-1.jpg',
    sectionImage: '/wp-content/uploads/2024/01/1166.jpg',
    ctaLabel: 'ÉRDEKEL A FOGLALKOZÁS',
    ctaLabelB: 'SZERETNÉK JELENTKEZNI',
    introHeading: 'Miért nevezik sokan az ország egyik legszabadabb rajziskolájának?',
    introLead:
      'Varga Zsófia festőművész-rajztanár célja az volt, hogy olyan rajziskolát hozzon létre, ahová jólesik megérkezni – ahol a tanulás öröm és párbeszéd.',
    details: {
      whatWeOffer:
        'Hagyományos órarend helyett rugalmasan látogatható rajziskolai műhelyt, ahol egyszerre tanulhatsz rajzolni és festeni professzionális útmutatással.',
      whoIsItFor:
        'Minden korosztálynak 1–100 éves korig: hobbirajzolóknak, újrakezdőknek, fiatal tehetségeknek és művészeti pályára készülőknek egyaránt.',
      whatYouGet:
        'Széles technikai választék, minden alapanyag kipróbálási lehetősége, csendes inspiráló tér és személyes törődés.',
      whyChooseThis:
        'Több mint 20 évnyi tapasztalat az Abonyi utca 8-ban, rengeteg kiállított és megosztott tanulói alkotással és hiteles ajánlással.',
      benefits: [
        'Nincs kötelező kezdési vagy zárási kényszer a nyitvatartási napon belül.',
        'Egyszerre több képen is dolgozhatsz, akár hónapokon át.',
        'Barátságos, teázós-beszélgetős alkotói közösség.',
      ],
    },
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
    introLead:
      'Sok gyerek azért hagyja abba a rajzolást 9–12 éves kor körül, mert valósághűbbet szeretne rajzolni, de az iskolában nem kap rá egyéni támpontot.',
    details: {
      whatWeOffer:
        'A szem és a kéz összehangolását, a tónusok és formák nyugodt megfigyelését segítő, egyéni tempójú műtermi foglalkozás.',
      whoIsItFor:
        'Olyan kis- és nagyiskolás gyerekeknek, akik szeretnének ügyesebben, élethűbben vagy bátrabban rajzolni anélkül, hogy közben kedvüket szegnék a szigorú szabályok.',
      whatYouGet:
        'Játékos mégis valódi szakmai visszajelzések, a gyerek által választott témák (állatok, épületek, szereplők), és türelmes támogatás.',
      whyChooseThis:
        'A sikeres képek azonnali önbizalmat adnak, miközben a gyerekek úgy érzik, végre komolyan veszik az ötleteiket.',
      benefits: [
        'Javítja a megfigyelőképességet, a koncentrációt és a térlátást.',
        'Minden gyerek a saját ritmusában kap útmutatást.',
        'Nincs unalmas sablonmásolás.',
      ],
    },
    transparencyNote:
      'Pontosítás szülőknek: a műterem nem standardizált 2–4 napos jobb agyféltekés gyerektábort tart, hanem heti nyitvatartásban (Csütörtök–Szombat 14–21 óra között), egyéni mentorálással fejleszti a látásmódot és rajztudást. Külön intenzív turnusok elérhetőségéről kérjük érdeklődj űrlapunkon.',
    trustGallery: [
      { src: '/wp-content/uploads/2024/01/1175.jpg', caption: 'Elmélyült rajzolás a műteremben' },
      { src: '/wp-content/uploads/2024/01/11.jpg', caption: 'Állat- és formamegfigyelés' },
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
    seoTitle: 'Festészet oktatás Budapest – Olaj, akril, akvarell a műteremben',
    metaDescription:
      'Személyre szabott festészet oktatás előképzettség nélkül és haladóknak. Színelmélet, ecsetkezelés és szabad alkotás Budapest XIV. kerületében.',
    badgeText: 'Színes technikák • Személyes mentorálás',
    heroHeadline: 'Festészet oktatás: fedezd fel a színek, fények és ecsetkezelés örömét',
    heroHeadlineB: 'Festészet oktatás teljesen kezdőknek és gyakorló alkotóknak',
    heroSubtitle:
      'Próbáld ki a legkülönbözőbb festészeti anyagokat és technikákat egy valódi festőművész-rajztanár műtermében, kötelező tanmenet nélkül.',
    heroImage: '/wp-content/uploads/2024/01/1920w_1080h_9.jpg',
    sectionImage: '/wp-content/uploads/2024/01/27.jpg',
    ctaLabel: 'SZERETNÉK JELENTKEZNI',
    ctaLabelB: 'ÉRDEKEL A FOGLALKOZÁS',
    introHeading: 'Festészet oktatás szabadon, de biztos szakmai háttérrel',
    introLead:
      'Akár még sosem fogtál ecsetet, akár évek óta festesz otthon, a műteremben mindent kipróbálhatsz, és minden ecsetvonásnál ott a szakmai segítség.',
    details: {
      whatWeOffer:
        'Sokoldalú festészet oktatás, ahol az alapozó kompozíciótól a színkeverésen és fény-árnyék játékon át a komplett vásznakig kísérjük a munkádat.',
      whoIsItFor:
        'Kezdőknek, akik kipróbálnák a festést hobbiként, illetve festőknek, akik szívesen alkotnak közösségben és kérik Varga Zsófia szakmai szemét.',
      whatYouGet:
        'A műteremben rendelkezésre állnak az eszközök és színes anyagok (használatuk 1 000–2 000 Ft/alkalom), visszajárók pedig saját dobozt tarthatnak nálunk.',
      whyChooseThis:
        'Varga Zsófia 1988–96 között a Képzőművészeti Főiskola festőművész-rajztanár szakán végzett, és 2002 óta kísér festőket a saját útjukon.',
      benefits: [
        'Egy festményen akár több hónapon át, nyugodt tempóban is dolgozhatsz.',
        'Kipróbálhatsz új anyagokat, mielőtt drága készletet vásárolnál otthonra.',
        'Színes, inspiráló alkotásokkal ajándékozhatod meg magadat vagy szeretteidet.',
      ],
    },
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
    seoTitle: 'Rajztanfolyam kötöttségek nélkül – Városligeti Nyitott Műterem',
    metaDescription:
      'Rugalmas rajztanfolyam Budapesten: 1 alkalmas próba vagy korlátlan ideig érvényes 10 alkalmas bérlet. Csatlakozz bármikor előképzettség nélkül!',
    badgeText: 'Bármikor elkezdhető • Korlátlan bérletopció',
    heroHeadline: 'Rajztanfolyam merev határidők nélkül: haladj a saját ritmusodban',
    heroHeadlineB: 'Csatlakozz bármikor rugalmas rajztanfolyamunkhoz Budapesten',
    heroSubtitle:
      'Nem kell megvárnod a következő félév indulását! Nálunk bármelyik héten bekapcsolódhatsz csütörtöktől szombatig, és sosem vész el egyetlen alkalmad sem.',
    heroImage: '/wp-content/uploads/2024/01/footer-bgr.jpg',
    sectionImage: '/wp-content/uploads/2024/01/64.jpg',
    ctaLabel: 'ÉRDEKEL A FOGLALKOZÁS',
    ctaLabelB: 'SZERETNÉK JELENTKEZNI',
    introHeading: 'Miért jobb a nyitott műtermi rajztanfolyam a merev csoportoknál?',
    introLead:
      'A hagyományos tanfolyamokon lemaradsz, ha közbejön egy utazás vagy munka. Nálunk akkor folytatod, amikor ráérsz – és mindig ott, ahol tartasz.',
    details: {
      whatWeOffer:
        'Folyamatosan induló, egyénre szabott rajztanfolyam, ahol a 10 alkalmas bérlet végtelen ideig felhasználható.',
      whoIsItFor:
        'Elfogyott a szabadidőd a fix tanfolyamokhoz? Pontosan neked szól: akkor érkezel 14:00 és 21:00 között, amikor számodra kényelmes.',
      whatYouGet:
        'Egyéni tanulási ív, teljes rajzeszköz-használat, szakmai visszajelzés minden látogatáson, és barátságos közösség.',
      whyChooseThis:
        'Kipróbálhatod egyetlen alkalommal is (10 000 Ft), és ha megtetszik a hangulat, korlátlan bérlettel (85 000 Ft / 10 alkalom) folytathatod.',
      benefits: [
        'Nincs lemaradás vagy elveszett bérletes alkalom.',
        'Előképzettség nélkül, az alapoktól indulhatsz.',
        'Valódi alkotói szabadság a téma és az eszköz megválasztásában.',
      ],
    },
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
    heroHeadline: 'Jobb agyféltekés rajztanfolyam szemléletében: tanulj meg bátran látni',
    heroHeadlineB: 'Jobb agyféltekés rajzolás iránt érdeklődsz? Éld át a látásmód váltását',
    heroSubtitle:
      'A rajzolás nem varázslat, hanem tanulható látásmód. Segítünk átkapcsolni a megszokott sémákból a valódi formák, tónusok és fények érzékelésébe.',
    heroImage: '/wp-content/uploads/2024/01/1920w_1080h_6.jpg',
    sectionImage: '/wp-content/uploads/2024/01/5-1.jpg',
    ctaLabel: 'KÉREK TOVÁBBI INFORMÁCIÓT',
    ctaLabelB: 'ÉRDEKLŐDÖM',
    introHeading: 'Valódi vizuális látásmód gyorsított sémák helyett',
    introLead:
      'Sokan egy gyors hétvégi kurzus után elakadnak otthon, mert hiányzik a folytatás. Nálunk az alapoktól a haladó munkákig végig van kihez fordulnod.',
    details: {
      whatWeOffer:
        'A látásmód átformálására és az analitikus belső kritika elcsendesítésére épülő egyéni rajzi támogatás a Városligeti Nyitott Műteremben.',
      whoIsItFor:
        'Mindenkinek, aki jobb agyféltekés rajztanfolyamot keres, mert biztos benne, hogy nem tud rajzolni, mégis szeretné megtapasztalni a sikerélményt.',
      whatYouGet:
        'Személyes magyarázatok az arányokról, negatív terekről, fény-árnyék hatásokról – mindez a saját témáidon keresztül gyakorolva.',
      whyChooseThis:
        'Műtermünkben az első óra nem kötelező sémák másolásáról szól, hanem a saját képi gondolkodásod kibontakoztatásáról.',
      benefits: [
        'Túlmutat egy egyszeri hétvégi élményen: tartós rajztudást épít.',
        'Nyugodt, bizalmi közeg, ahol senki sem siettet.',
        'Már néhány alkalom után látványosan tisztul a látásmódod.',
      ],
    },
    transparencyNote:
      'Fontos tájékoztatás: műtermünk nem használ védett, kötött 3–4 napos „jobb agyféltekés” oktatási csomagot vagy oklevelet. Az itt leírtak a Városligeti Nyitott Műterem valódi, személyre szabott látásfejlesztő rajzoktatására vonatkoznak.',
    trustGallery: [
      { src: '/wp-content/uploads/2024/01/5-1.jpg', caption: 'Fény és árnyék megfigyelése' },
      { src: '/wp-content/uploads/2024/01/6-1.jpg', caption: 'Részletek és tónusértékek' },
      { src: '/wp-content/uploads/2024/01/1108.jpg', caption: 'Mariann alkotása a műteremből' },
      { src: '/wp-content/uploads/2024/01/1361.jpg', caption: 'Rozs Lotti rajza' },
    ],
    testimonialIndices: [2, 3, 10],
    inquiryHeading: 'Kérdezz a látásmód-fejlesztő rajzfoglalkozásokról',
    inquiryPromptPlaceholder:
      'Írd meg, milyen céllal keresel jobb agyféltekés szemléletű rajztanfolyamot!',
  },
  {
    serviceName: 'Rajztanfolyam felnőtteknek',
    path: '/rajztanfolyam-felnotteknek/',
    seoTitle: 'Rajztanfolyam felnőtteknek – Rugalmas esti alkalmak Budapesten',
    metaDescription:
      'Felnőttekre szabott rajztanfolyam munka mellett is könnyen látogatható időpontokban. Előképzettség nem szükséges. Csütörtök–szombat 14–21h.',
    badgeText: 'Munka mellett is rugalmas • Budapest XIV.',
    heroHeadline: 'Rajztanfolyam felnőtteknek, amely alkalmazkodik a naptáradhoz',
    heroHeadlineB: 'Esti és délutáni rajztanfolyam felnőtteknek előképzettség nélkül',
    heroSubtitle:
      'Felnőttként sokszor nehéz fix esti kurzusokhoz igazodni. Nálunk 14 és 21 óra között bármikor érkezhetsz, és annyit maradsz, amennyit jólesik.',
    heroImage: '/wp-content/uploads/2024/01/1920w_1080h_8.jpg',
    sectionImage: '/wp-content/uploads/2024/01/1178-scaled.jpg',
    ctaLabel: 'SZERETNÉK JELENTKEZNI',
    ctaLabelB: 'ÉRDEKEL A FOGLALKOZÁS',
    introHeading: 'Valódi felnőtt énidő és kreatív fejlődés kötöttségek nélkül',
    introLead:
      'A műteremben olyan felnőttek alkotnak együtt, akik a mindennapi munkájuk mellett itt találnak csendes elmélyülést és új készségeket.',
    details: {
      whatWeOffer:
        'Felnőtt életritmusra szabott rajztanfolyam, ahol akár hetente másfél órára, akár egy teljes 7 órás délutánra-estére is beülhetsz.',
      whoIsItFor:
        'Dolgozó felnőtteknek, egyetemistáknak, szülőknek és nyugdíjasoknak, akik valódi szellemi kikapcsolódást és kreatív sikerélményt keresnek.',
      whatYouGet:
        'Minden szükséges rajz- és festőeszköz helyben, konyhai kávé-tea, személyes visszajelzés Varga Zsófiától, és lejárat nélküli 10 alkalmas bérlet.',
      whyChooseThis:
        'Nem kell választanod a család, a munka és a hobbid között: a végtelen érvényű bérlettel egyetlen alkalom sem vész kárba.',
      benefits: [
        'Teljes stresszlevezetés kellemes zene és támogató társaság mellett.',
        'Már az első órától a saját kedvenc témádon dolgozhatsz.',
        'Saját névre szóló dobozban tárolhatod műtermi eszközeidet.',
      ],
    },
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
    seoTitle: 'Rajzoktatás felnőtteknek – Szakmai útmutatás előképzettség nélkül',
    metaDescription:
      'Egyéni rajzoktatás felnőtteknek Budapest XIV. kerületében. Kezdőknek, újrakezdőknek és haladóknak személyre szabott szakmai támogatással.',
    badgeText: 'Felnőtt tanulóknak • Egyéni szakmai fejlődés',
    heroHeadline: 'Rajzoktatás felnőtteknek: komoly szakmai segítség barátságos légkörben',
    heroHeadlineB: 'Személyre szabott rajzoktatás felnőtteknek, a te céljaidhoz igazítva',
    heroSubtitle:
      'Szeretnéd végre valóban érteni a perspektívát, a tónusozást és az arányokat? Felnőttként a leghatékonyabb az egyéni visszajelzésre épülő műtermi tanulás.',
    heroImage: '/wp-content/uploads/2024/01/1920w_1080h_11.jpg',
    sectionImage: '/wp-content/uploads/2024/01/68.jpg',
    ctaLabel: 'ÉRDEKEL A FOGLALKOZÁS',
    ctaLabelB: 'SZERETNÉK JELENTKEZNI',
    introHeading: 'Felnőtt rajzoktatás, ahol felnőttként és egyenrangú partnerként kezelünk',
    introLead:
      'Akár hobbiként szeretnél magasabb szintre lépni, akár portfóliót építesz, közvetlen tegeződő légkörben kapsz világos szakmai iránymutatást.',
    details: {
      whatWeOffer:
        'Koncentrált, felnőtt gondolkodásra épülő rajzoktatás, ahol pontosan megértjük, miért nem áll össze egy rajz, és hogyan javítható.',
      whoIsItFor:
        'Minden felnőttnek a teljesen kezdőtől a már gyakorlott, de szakmai visszajelzést kereső alkotóig.',
      whatYouGet:
        'Arány- és szerkezeti ismeretek, árnyékolási technikák, szabadon választott feladatok és portfólió-támogatás.',
      whyChooseThis:
        'A különböző foglalkozású felnőttek közös műhelyében valódi feltöltődést és elismerő, mégis őszinte szakmai kritikát kapsz.',
      benefits: [
        'Megtanulod önállóan is látni a hibákat és a jó megoldásokat.',
        'Többféle technikában (grafit, szén, pasztell, festékek) kipróbálhatod magad.',
        'Rugalmas csütörtök–szombat esti nyitvatartás.',
      ],
    },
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
    introLead:
      'A gyerekek akkor tanulnak a legtöbbet, ha örömmel jönnek a következő alkalomra is, és nem érzik úgy, hogy az iskolai rajzóra folytatódik délután.',
    details: {
      whatWeOffer:
        'Személyre figyelő gyerekfoglalkozások a nyitott műteremben, ahol a kis- és nagyiskolások szabadon kísérletezhetnek ceruzával, festékkel.',
      whoIsItFor:
        'Olyan gyerekeknek és szülőknek, akik rendszeres vagy rugalmasan látogatható rajzos délutánokat keresnek Budapesten.',
      whatYouGet:
        'Helyben rendelkezésre álló papírok, rajzeszközök és színes anyagok, folyamatos szakmai segítség és közvetlen hangulat.',
      whyChooseThis:
        'Eszter példája mutatja: aki gyerekkorától kedvére rajzol állatokat és épületeket a műteremben, erős képalkotási alapokat szerez későbbre is.',
      benefits: [
        'Bátorítja az önálló ötleteket és a kitartást.',
        'Lejárat nélküli 10 alkalmas bérlettel is látogatható.',
        'Szülői egyeztetéssel könnyen illeszthető a családi programhoz csütörtöktől szombatig.',
      ],
    },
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
    sectionImage: '/wp-content/uploads/2024/01/70.jpg',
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
      { src: '/wp-content/uploads/2024/01/70.jpg', caption: 'A műterem belső tere és tárgyai' },
      { src: '/wp-content/uploads/2024/01/71.jpg', caption: 'Alkotás a polcok és képek között' },
      { src: '/wp-content/uploads/2024/01/73.jpg', caption: 'Műtermi inspirációk' },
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
    seoTitle: 'Rajzszakkör Budapest XIV. – Kötetlen alkotás és társaság',
    metaDescription:
      'Közvetlen hangulatú rajzszakkör gyerekeknek, fiataloknak és felnőtteknek Budapesten. Nincs kötelező tananyag, van viszont tea és szakmai támogatás.',
    badgeText: 'Minden korosztálynak • Barátságos közösség',
    heroHeadline: 'Rajzszakkör újragondolva: jó társaság, tea és szabad alkotás',
    heroHeadlineB: 'Rajzszakkör az Abonyi utcában: ahol az alkotás közösségi élmény',
    heroSubtitle:
      'Egy hely, ahová az emberek nem csak tanulni, hanem feltöltődni, beszélgetni és együtt alkotni járnak hétről hétre.',
    heroImage: '/wp-content/uploads/2024/01/1920w_1080h_5.jpg',
    sectionImage: '/wp-content/uploads/2024/01/1142.jpg',
    ctaLabel: 'ÉRDEKEL A FOGLALKOZÁS',
    ctaLabelB: 'SZERETNÉK JELENTKEZNI',
    introHeading: 'Több mint rajzszakkör: kreatív találkozóhely a Városliget mellett',
    introLead:
      'Akár diák vagy, akár felnőtt, a rajzszakkör hangulata nálunk arról szól, hogy hasonló érdeklődésű emberek között felszabadultan alkothatsz.',
    details: {
      whatWeOffer:
        'Kötetlen rajz- és festőszakkör mindenkinek, aki közösségben szeret rajzolni, mégis egyéni figyelemre vágyik.',
      whoIsItFor:
        'Kis- és nagyiskolásoknak, középiskolásoknak, felnőtteknek és nyugdíjasoknak, akik szeretik a közvetlen tegeződő légkört.',
      whatYouGet:
        'Szabadon választható témák, egymás munkáiból való inspirálódás, őszinte barátságos visszajelzés, kávé–tea és zene.',
      whyChooseThis:
        'Varga Sándor szavai mindent elmondanak: a pár alkalomból gyakran hónapok és évek lesznek a jó társaság miatt.',
      benefits: [
        'Inspiráló beszélgetések más alkotókkal.',
        'Rugalmas csütörtök–szombat délutáni–esti részvétel.',
        'Folyamatos szakmai segítség minden egyes alkalmon.',
      ],
    },
    trustGallery: [
      { src: '/wp-content/uploads/2024/01/1142.jpg', caption: 'Közvetlen műtermi rajzszakkör' },
      { src: '/wp-content/uploads/2024/01/1138.jpg', caption: 'Különböző korosztályok együtt' },
      { src: '/wp-content/uploads/2024/01/1445.jpg', caption: 'Fejes Dani munkája' },
      { src: '/wp-content/uploads/2024/01/1442.jpg', caption: 'Kassai Zsuzsa alkotása' },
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
    sectionImage: '/wp-content/uploads/2024/01/1459.jpg',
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
      { src: '/wp-content/uploads/2024/01/1459.jpg', caption: 'Molnár Lilla festménye – belső önkifejezés' },
      { src: '/wp-content/uploads/2024/01/1300.jpg', caption: 'Dóra alkotása – feltöltődés színekkel' },
      { src: '/wp-content/uploads/2024/01/1108.jpg', caption: 'Mariann képe a műteremből' },
      { src: '/wp-content/uploads/2024/01/63.jpg', caption: 'Nyugodt műtermi csend' },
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
    introLead:
      'Varga Zsófia már főiskolásként is vezetett rajzszakköröket, gyerektáborokat és dolgozott óvodás korosztállyal is – tudja, hogyan szólítsa meg a fiatalokat.',
    details: {
      whatWeOffer:
        'Egyéni figyelemre épülő rajztanítás gyerekeknek, ahol mindenki az általa választott témán dolgozik és közben sajátítja el a technikákat.',
      whoIsItFor:
        'Kis- és nagyiskolás gyerekeknek, akik szívesen rajzolnak, de az iskolában túl kevés idő vagy egyéni segítség jut rá.',
      whatYouGet:
        'Türelmes útmutatás a formákhoz, tónusokhoz és színekhez, többféle kipróbálható anyag, és bátorító műtermi közeg.',
      whyChooseThis:
        'Nálunk a felnőttek és gyerekek természetes összhangban alkotnak, ami nyugalmat és komoly alkotói kedvet ad a fiataloknak is.',
      benefits: [
        'Nem veszi el a gyerekek önbizalmát merev értékeléssel.',
        'Valódi képalkotási alapokat épít a játékosság megőrzésével.',
        'Kiváló előkészítő lehetőség művészeti középiskolai irányba is.',
      ],
    },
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
    heroHeadline: 'Művészetterápia Budapest szívében: engedd el a feszültséget az alkotás örömével',
    heroHeadlineB: 'Feszültségoldó alkotás Budapesten: színek, formák és belső csend a műteremben',
    heroSubtitle:
      '„Teljes kikapcsolódás, testi-lelki felfrissülés, napi gondok félretétele.” Találj vissza az egyensúlyodhoz Budapest XIV. kerületében, a Városliget szomszédságában.',
    heroImage: '/wp-content/uploads/2024/01/main-1.jpg',
    sectionImage: '/wp-content/uploads/2024/01/main-bgr-2.jpg',
    ctaLabel: 'KÉREK TOVÁBBI INFORMÁCIÓT',
    ctaLabelB: 'ÉRDEKLŐDÖM',
    introHeading: 'Amikor Budapest nyüzsgéséből belépsz a csendes, elfogadó műterembe',
    introLead:
      'Sok budapesti tanulónk számol be arról, hogy a heti rohanás után egy itt töltött délután vagy este valóságos lelki megnyugvást és feltöltődést ad.',
    details: {
      whatWeOffer:
        'Elmélyülést támogató, ítélkezésmentes budapesti műtermi alkalmakat biztosítunk, ahol az alkotás felszabadító folyamata és a személyes figyelem kerül előtérbe.',
      whoIsItFor:
        'Mindenkinek Budapesten és környékén, aki a rajzolás és festés kreatív csatornáján keresztül szeretne lelassulni, stresszt oldani és új inspirációt gyűjteni.',
      whatYouGet:
        'Teljes szabadság az anyag- és témaválasztásban, halk zene, konyhai tea- és kávélehetőség, valamint nyugodt közösség az Abonyi utca 8-ban.',
      whyChooseThis:
        'Nincsenek kötelező feladatok vagy elvárások – csak a saját alkotói folyamatod, akár egyetlen alkalommal, akár lejárat nélküli bérlettel.',
      benefits: [
        'Központi, mégis csendes elhelyezkedés a Városliget mellett.',
        'Előképzettség nélkül is azonnal átélhető a kreatív áramlat.',
        'Rugalmas csütörtök–szombat 14:00–21:00 közötti nyitvatartás.',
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
    heroImage: '/wp-content/uploads/2024/01/1920w_1080h_3.jpg',
    sectionImage: '/wp-content/uploads/2024/01/71.jpg',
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
      { src: '/wp-content/uploads/2024/01/71.jpg', caption: 'Képzőművészeti munka a műteremben' },
      { src: '/wp-content/uploads/2024/01/21-1.jpg', caption: 'Fábri Krisztián alkotása' },
      { src: '/wp-content/uploads/2024/01/1243.jpg', caption: 'Pethő Mariann festménye' },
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
    introLead:
      'A szigorú javítgatás sok gyereket elbizonytalanít. Nálunk minden kérdésnél az erősségeikre építve mutatjuk meg a következő lépést.',
    details: {
      whatWeOffer:
        'A gyerekek életkori kíváncsiságára építő, egyéni ritmusú rajztanulást, ahol a saját képi világuk bontakozhat ki.',
      whoIsItFor:
        'Kis- és nagyiskolás gyerekeknek, akik szeretnek rajzolni, vagy szeretnék ügyesebben kifejezni az ötleteiket papíron.',
      whatYouGet:
        'Különböző rajz- és színes technikák kipróbálása, kedves és figyelmes oktatói támogatás, jó hangulat.',
      whyChooseThis:
        'Mint Jázmin és Eszter ajánlásából is látszik: itt van idejük a gyerekeknek, és azt rajzolhatnak, ami igazán érdekli őket.',
      benefits: [
        'Fejleszti a kézügyességet, a figyelmet és a türelmet.',
        'Valódi, tartós rajzi alapokat ad anélkül, hogy kötelező feladatokkal untatna.',
        'Minden szükséges eszközt helyben biztosítunk.',
      ],
    },
    transparencyNote:
      'Tájékoztatás: a foglalkozások a műterem csütörtök–péntek–szombati (14:00–21:00) nyitvatartása alatt látogathatók. Külön korosztályos időpont egyeztetéséhez írj bátran!',
    trustGallery: [
      { src: '/wp-content/uploads/2024/01/83.jpg', caption: 'Gyermekalkotások a műteremben' },
      { src: '/wp-content/uploads/2024/01/1.jpg', caption: 'Kedvelt témák és saját ötletek' },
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
    seoTitle: '3D rajztanfolyam: térlátás és fény-árnyék oktatás – Városliget',
    metaDescription:
      'Térlátást, szerkezetes rajzolást és élethű fény-árnyék tónusozást fejlesztő műtermi rajzoktatás Budapesten. Érthető lépések előképzettség nélkül.',
    badgeText: 'Térlátás és tónusozás • Fény-árnyék mesterfogások',
    heroHeadline: '3D rajztanfolyam iránt érdeklődsz? Tanuld meg a térbeliség és fény-árnyék titkát',
    heroHeadlineB: 'Térhatású rajzolás: szerkezet, perspektíva és tónusok személyes segítséggel',
    heroSubtitle:
      'Attól lesz egy rajz „kiugróan élethű”, hogy érted a szerkezetet, a vetett árnyékot és a tónusok fokozatait. Nálunk pontosan ezeket az alapokat sajátítod el.',
    heroImage: '/wp-content/uploads/2024/01/1920w_1080h_6.jpg',
    sectionImage: '/wp-content/uploads/2024/01/1-1.jpg',
    ctaLabel: 'KÉREK TOVÁBBI INFORMÁCIÓT',
    ctaLabelB: 'ÉRDEKEL A FOGLALKOZÁS',
    introHeading: 'Mitől válik háromdimenzióssá és plasztikussá egy rajz?',
    introLead:
      'A drapériák, csendéleti tárgyak és tónustanulmányok segítségével megtanulod meglátni, hogyan fordulnak el a felületek a fényben.',
    details: {
      whatWeOffer:
        'A térlátást, a szerkezetes rajzolást és a finom tónusátmeneteket fejlesztő egyéni rajzi foglalkozásokat.',
      whoIsItFor:
        'Azoknak, akik szeretnék, hogy lapos körvonalak helyett életszerű, mélységgel és térhatással bíró rajzokat készítsenek.',
      whatYouGet:
        'Valós tárgyakból (drapéria, geometriai és használati tárgyak) állított csendéletek, szerkezeti vázolás és tónusozási gyakorlatok.',
      whyChooseThis:
        'Kuna Zsuzsa is kiemelte: mekkora öröm az első valódi vetett árnyék és térbeli hegy megrajzolása! Szakmai vezetésünkkel hamar átéled ezt a pillanatot.',
      benefits: [
        'Fejleszti a térbeli gondolkodást és a fény-árnyék érzéket.',
        'Erős alapokat ad műszaki, építészeti vagy művészeti felvételihez is.',
        'Saját tempóban, élő korrekcióval gyakorolhatsz.',
      ],
    },
    transparencyNote:
      'Fontos szakmai tájékoztatás: a műterem nem tart külön „anamorfikus / 3D utcai illúziórajz” vagy digitális 3D modellező tanfolyamot; a térbeliségre, térlátásra, szerkezetes rajzolásra és fény-árnyék tónusozásra fókuszáló rajzpedagógiát kínáljuk. Ha kifejezetten optikai illúziós 3D rajztematikát keresel, kérdezz rá az űrlapon!',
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
    introLead:
      'Többen kisgyerekként kezdtek el hozzánk járni, és évekkel később erős művészeti alapokkal vágtak neki komolyabb céljaiknak.',
    details: {
      whatWeOffer:
        'Egyéni figyelemre épülő műtermi rajziskolát kis- és nagyiskolás gyerekeknek, minden eszközzel helyben.',
      whoIsItFor:
        'Olyan rajzolni szerető gyerekeknek, akik többre vágynak az iskolai kézműves óráknál, és szeretnének valódi műtermi technikákat tanulni.',
      whatYouGet:
        'Személyes vezetés Varga Zsófiától, többféle anyag és eszköz kipróbálása, nyugodt alkotótársak és rendszeres sikerélmény.',
      whyChooseThis:
        'A gyerekek látják a haladóbb felnőttek és társaik munkáit is, ami természetes módon inspirálja őket.',
      benefits: [
        'Bátorítja az önálló látásmódot és a kreatív gondolkodást.',
        'Nem büntet hibázásért – minden vonal tanulási lehetőség.',
        'Rugalmas csütörtök–szombat nyitvatartás Budapest XIV. kerületében.',
      ],
    },
    transparencyNote:
      'Szülői tájékoztató: a nyitott műterem rendje szerint csütörtökön, pénteken és szombaton 14:00–21:00 óra között fogadjuk a jelentkezőket. Külön gyerekcsoportos időpontok felől bátran érdeklődj az űrlapon!',
    trustGallery: [
      { src: '/wp-content/uploads/2024/01/1140.jpg', caption: 'Fiatalok alkotás közben' },
      { src: '/wp-content/uploads/2024/01/11.jpg', caption: 'Állatok és természeti formák rajza' },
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
    introLead:
      'Minden gyerek más: van, aki állatokat rajzolna, más képregényt vagy tájképet. Nálunk ebből a belső lelkesedésből indul ki a tanulás.',
    details: {
      whatWeOffer:
        'Egyéni fejlesztésre épülő gyerek rajzoktatás, ahol egyszerre fejlődik a kézügyesség, a térlátás és a kreatív önbizalom.',
      whoIsItFor:
        'Kis- és nagyiskolás gyerekeknek, akik élvezik az alkotást vagy szeretnének biztosabban bánni a ceruzával és ecsettel.',
      whatYouGet:
        'Folyamatos visszajelzés, minden rajz- és festőeszköz helyben, valamint barátságos műtermi hangulat.',
      whyChooseThis:
        'Varga Zsófia több évtizedes rajztanári tapasztalata garancia arra, hogy gyermeked értő és szerető kezekben fejlődjön.',
      benefits: [
        'Egyénre szabott tempó, nincs sürgetés vagy versengés.',
        'Valódi sikerélmény és büszkeség a hazavihető alkotások miatt.',
        'Jó hangulat, tea és elfogadó környezet Budapest XIV. kerületében.',
      ],
    },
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
