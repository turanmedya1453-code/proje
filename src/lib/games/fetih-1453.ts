export type MapFocusNode =
  | "constantinople"
  | "rumeli-hisari"
  | "siege-cannons"
  | "golden-horn"
  | "grand-assault";

export interface FetihOption {
  id: "A" | "B" | "C";
  title: string;
  subtitle: string;
  isCorrect: boolean;
  points: number;
  feedbackTitle: string;
  historicalExplanation: string;
}

export interface FetihMission {
  id: number;
  code: string;
  title: string;
  dateLabel: string;
  locationLabel: string;
  mapFocus: MapFocusNode;
  imagePath: string;
  imageAlt: string;
  briefingParagraphs: string[];
  question: string;
  options: FetihOption[];
}

export interface FetihChapterConfig {
  id: string;
  gameTitle: string;
  chapterTitle: string;
  chapterSubtitle: string;
  maxScore: number;
  prologueTitle: string;
  prologueQuote: string;
  prologueParagraphs: string[];
  missions: FetihMission[];
}

export interface MissionOutcomeRecord {
  missionId: number;
  selectedOptionId: "A" | "B" | "C";
  isCorrect: boolean;
  pointsEarned: number;
}

export interface EvaluationRank {
  title: string;
  badge: string;
  summary: string;
}

export const FETIH_CHAPTER_1: FetihChapterConfig = {
  id: "bolum-1-fetih-hazirligi",
  gameTitle: "1453 – Fetih Yolunda",
  chapterTitle: "Bölüm 1: Fetih Hazırlığı",
  chapterSubtitle: "Rumeli ve Anadolu arasında yeni bir çağın kapısı aralanıyor",
  maxScore: 1000,
  prologueTitle: "Sultan II. Mehmed’in Kararı",
  prologueQuote:
    "Ya ben İstanbul’u alırım, ya İstanbul beni.",
  prologueParagraphs: [
    "Yıl 1451. Genç Osmanlı Padişahı II. Mehmed, henüz yirmi yaşına yaklaşırken devletin geleceğini kökünden değiştirecek büyük hedefini belirlemiştir: asırlardır kuşatılıp alınamayan Konstantinopolis’i fethetmek.",
    "Bizans şehri artık eski gücünde değildir; ancak Anadolu ve Rumeli topraklarının tam ortasında durmakta, Boğaz geçişini tehdit etmekte ve dış güçlerden gelecek ittifaklara üs oluşturmaktadır. Fethin anahtarı yalnızca cesaret değil; mühendislik, diplomasi, lojistik ve kusursuz stratejidir.",
    "Bu bölümde Fatih Sultan Mehmet olarak beş tarihî karar verecek, orduyu ve donanmayı büyük kuşatmaya hazırlayacaksınız.",
  ],
  missions: [
    {
      id: 1,
      code: "GÖREV I",
      title: "İstanbul’un Stratejik Önemi",
      dateLabel: "1451 Sonbaharı • Edirne Divanı",
      locationLabel: "Boğaziçi & Marmara Kilidi",
      mapFocus: "constantinople",
      imagePath: "/images/games/map-1453.jpg",
      imageAlt: "1453 İstanbul ve Boğaz Stratejik Haritası",
      briefingParagraphs: [
        "Osmanlı Devleti batıda Balkanlar’a, doğuda Anadolu içlerine kadar genişlemiştir. Ancak bu iki büyük kara parçasının tam kalbinde Bizans’ın elindeki İstanbul yer almaktadır.",
        "Divanda bazı devlet adamları şehri kuşatmanın Avrupa’dan yeni bir Haçlı seferi tetikleyebileceğinden çekinirken, genç Sultan II. Mehmed haritaya bakarak temel stratejik gerçeği ortaya koyar.",
      ],
      question:
        "İstanbul’un fethini Osmanlı Devleti için vazgeçilmez kılan en temel jeopolitik ve stratejik neden nedir?",
      options: [
        {
          id: "A",
          title: "Toprak bütünlüğünü sağlamak ve Boğaz ticaretine hâkim olmak",
          subtitle: "Anadolu–Rumeli geçişini güvence altına alıp imparatorluğa gerçek bir merkez kazandırmak.",
          isCorrect: true,
          points: 200,
          feedbackTitle: "İsabetli Stratejik Değerlendirme",
          historicalExplanation:
            "Doğru. İstanbul fethedilmedikçe Osmanlı Devleti’nin Anadolu ve Rumeli toprakları arasındaki askeri geçişler her zaman tehdit altındaydı. Ayrıca Karadeniz ile Akdeniz arasındaki deniz ticareti ve boğaz hâkimiyeti İstanbul’un kontrolüne bağlıydı.",
        },
        {
          id: "B",
          title: "Sadece Edirne’deki yazlık saray masraflarını azaltmak",
          subtitle: "İdari merkezi geçici olarak kıyıya taşımak.",
          isCorrect: false,
          points: 0,
          feedbackTitle: "Tarihî Gerçekle Örtüşmüyor",
          historicalExplanation:
            "Yanlış. Fethin amacı idari tasarruf değil, iki kıtadaki Osmanlı topraklarını birleştirmek, Karadeniz–Akdeniz ticaret yollarını kontrol altına almak ve şehzade isyanlarında Bizans’ın koz kullanmasını önlemekti.",
        },
        {
          id: "C",
          title: "Kuzey Avrupa’ya doğrudan karayolu seferi başlatmak",
          subtitle: "Balkan kalelerini boşaltıp orduyu tek noktaya yığmak.",
          isCorrect: false,
          points: 0,
          feedbackTitle: "Stratejik Açıdan Hatalı",
          historicalExplanation:
            "Yanlış. İstanbul, kuzeye doğrudan karayolu açmak için değil; Anadolu ve Rumeli arasındaki kopukluğu gidermek ve Karadeniz–Marmara deniz kilidini ele geçirmek için kritik bir merkezdi.",
        },
      ],
    },
    {
      id: 2,
      code: "GÖREV II",
      title: "Boğazkesen: Rumeli Hisarı",
      dateLabel: "1452 Baharı • İstanbul Boğazı",
      locationLabel: "Boğaz’ın En Dar Noktası",
      mapFocus: "rumeli-hisari",
      imagePath: "/images/games/map-1453.jpg",
      imageAlt: "Rumeli Hisarı ve Boğaziçi Kilit Hattı",
      briefingParagraphs: [
        "Daha önce Yıldırım Bayezid tarafından Anadolu yakasında Güzelcehisar (Anadolu Hisarı) yaptırılmıştı. Ancak Boğaz’ın Avrupa yakası hâlâ açıktı ve Karadeniz kolonilerinden İstanbul’a erzak ile asker taşıyan gemiler rahatça geçebiliyordu.",
        "1452 baharında II. Mehmed, bizzat mühendislik planlarını inceleyerek Boğaz’ın en dar yerinde yaklaşık dört ay gibi rekor bir sürede Rumeli Hisarı’nın inşa edilmesini emretti.",
      ],
      question:
        "Rumeli Hisarı’nı (Boğazkesen) tam Anadolu Hisarı’nın karşısına inşa etmedeki ana hedefiniz nedir?",
      options: [
        {
          id: "A",
          title: "Karadeniz’den Bizans’a gelecek deniz yardımını ve ikmali kesmek",
          subtitle: "İki hisar arasındaki top menziliyle Boğaz geçişini tamamen kontrol altına almak.",
          isCorrect: true,
          points: 200,
          feedbackTitle: "Boğaz Kilidi Başarıyla Kuruldu",
          historicalExplanation:
            "Doğru. Anadolu Hisarı ile Rumeli Hisarı arasındaki mesafe yaklaşık 700 metreydi. İki hisara yerleştirilen toplar sayesinde Karadeniz’den Bizans’a gelecek her türlü yardım, asker ve erzak gemisinin geçişi engellendi.",
        },
        {
          id: "B",
          title: "Yalnızca Marmara Denizi’ndeki balıkçı teknelerini vergilendirmek",
          subtitle: "Askerî kuşatmadan bağımsız ticari gümrük noktası kurmak.",
          isCorrect: false,
          points: 0,
          feedbackTitle: "Eksik ve Hatalı Hedef",
          historicalExplanation:
            "Yanlış. Elbette geçen gemilerden kontrol ve harç alınıyordu; ancak Rumeli Hisarı’nın asıl varlık sebebi Karadeniz (özellikle Ceneviz kolonileri ve Kırım hattı) üzerinden Bizans’a gelebilecek yardımları kesmekti.",
        },
        {
          id: "C",
          title: "Kuşatma boyunca Osmanlı ordusunun kışlık dinlenme kampı yapmak",
          subtitle: "Kuşatma toplarını surlardan uzak tutmak.",
          isCorrect: false,
          points: 0,
          feedbackTitle: "Tarihî Amacı Yansıtmıyor",
          historicalExplanation:
            "Yanlış. Rumeli Hisarı pasif bir kamp değil, Boğaz’ı kilitleyen aktif bir kıyı savunma ve kuşatma üssüydü. Nitekim inşasından hemen sonra geçiş izni almayan gemiler top atışıyla durduruldu.",
        },
      ],
    },
    {
      id: 3,
      code: "GÖREV III",
      title: "Surları Yıkacak Kuşatma Hazırlığı",
      dateLabel: "1452 Kışı • Edirne Tophanesi",
      locationLabel: "Edirne Dökümhaneleri & Kara Surları",
      mapFocus: "siege-cannons",
      imagePath: "/images/games/sultan-mehmed-camp.jpg",
      imageAlt: "Sultan II. Mehmed ve Şahi Kuşatma Topları",
      briefingParagraphs: [
        "İstanbul’un Theodosius döneminden kalma üç katlı kara surları ve önlerindeki derin hendekler, o güne dek hiçbir kuşatmada tam olarak yıkılamamıştı. Klasik mancınıklar ve küçük toplar bu kalın taş duvarlara işlemiyordu.",
        "Sultan II. Mehmed, balistik hesaplamalar üzerinde bizzat çalışarak dev boyutlu topların, tekerlekli ahşap kuşatma kulelerinin ve surların altından ilerleyecek lağım birliklerinin hazırlanmasını yönetti.",
      ],
      question:
        "Bin yıllık üç katlı Konstantinopolis kara surlarını aşmak için hangi kuşatma kararını onaylarsınız?",
      options: [
        {
          id: "A",
          title: "Dev Şahi topları döktürüp eşzamanlı lağım ve kule hazırlığı yapmak",
          subtitle: "Yüzlerce kiloluk taş gülle atan toplar, yürüyen kuleler ve mühendis birlikleriyle surları dövmek.",
          isCorrect: true,
          points: 200,
          feedbackTitle: "Askerî Mühendislikte Çığır Açıldı",
          historicalExplanation:
            "Doğru. Edirne’de Saruca Sekban, Mimar Muslihiddin ve Urban’ın katkılarıyla döktürülen dev Şahi topları yüzlerce kiloluk gülleler fırlatarak surlarda gedikler açtı. Osmanlı bu kuşatmayla ateşli silahların kale savaşlarındaki kaderini değiştirdi.",
        },
        {
          id: "B",
          title: "Ağır topçudan vazgeçip yalnızca süvari hücumuyla surlara saldırmak",
          subtitle: "Ağır malzemeyi Edirne’de bırakıp hızlıca sur kapılarına yüklenmek.",
          isCorrect: false,
          points: 0,
          feedbackTitle: "Ağır Kayıp Riski",
          historicalExplanation:
            "Yanlış. Süvariler açık meydan savaşlarında etkilidir; ancak üç katlı taş surlar ve derin hendekler karşısında ağır topçu ateşi olmadan yapılacak doğrudan hücum yalnızca büyük kayıplara yol açardı.",
        },
        {
          id: "C",
          title: "Şehrin yalnızca barış yoluyla açlık çekmesini bekleyip surlara hiç ateş açmamak",
          subtitle: "Batı’dan yardım donanması gelse bile savunmada kalmak.",
          isCorrect: false,
          points: 0,
          feedbackTitle: "Zaman Rakibin Lehine İşler",
          historicalExplanation:
            "Yanlış. Kuşatma uzadıkça Avrupa’dan ve Venedik’ten yeni yardım kuvvetlerinin gelme ihtimali artıyordu. Fatih, zamanın önemini bildiği için surları aktif biçimde yıkmaya karar verdi.",
        },
      ],
    },
    {
      id: 4,
      code: "GÖREV IV",
      title: "Haliç ve Deniz Stratejisi",
      dateLabel: "21–22 Nisan 1453 • Tophane – Kasımpaşa Hattı",
      locationLabel: "Haliç Zinciri & Kuzey Surları",
      mapFocus: "golden-horn",
      imagePath: "/images/games/golden-horn-fleet.jpg",
      imageAlt: "Haliç’e Karadan İndirilen Osmanlı Donanması",
      briefingParagraphs: [
        "Kuşatma kara surlarında şiddetlenirken, şehrin Haliç tarafındaki surları tek katlı ve çok daha zayıftır. Ancak Bizans, Sarayburnu ile Galata arasına kalın bir demir zincir gererek Osmanlı donanmasının Haliç’e girişini engellemiştir.",
        "Zinciri denizden zorlamak hem kıyı bataryalarının hem de içeride bekleyen Bizans–Venedik gemilerinin çapraz ateşi altında donanmayı tehlikeye atacaktır. Tarih bir gecede verilecek olağanüstü bir karar beklemektedir.",
      ],
      question:
        "Haliç ağzındaki zinciri aşıp Bizans savunmasını ikiye bölmek için hangi hamleyi emredersiniz?",
      options: [
        {
          id: "A",
          title: "Donanmayı zincire karşı doğrudan çarpıştırıp her gemiyi feda etmek",
          subtitle: "Kıyı ateşi altında dar geçide zorla girmek.",
          isCorrect: false,
          points: 0,
          feedbackTitle: "Donanma İçin Yüksek Tehlike",
          historicalExplanation:
            "Yanlış. Gerili demir zincir ve gerisindeki savunma gemileri dar alanda Osmanlı gemilerini kıskaç altına alabilirdi. Bu yüzden zincire karşı körü körüne yüklenmek yerine dahiyane bir manevra geliştirildi.",
        },
        {
          id: "B",
          title: "Gemileri yağlı kızaklar üzerinden karadan geçirerek bir gecede Haliç’e indirmek",
          subtitle: "Tophane–Kasımpaşa sırtlarından ahşap raylar döşeyip 70’e yakın gemiyi arkadan sulara indirmek.",
          isCorrect: true,
          points: 200,
          feedbackTitle: "Tarihe Geçen Gece Manevrası",
          historicalExplanation:
            "Doğru. 21–22 Nisan 1453 gecesi yaklaşık 70 Osmanlı gemisi, yağlanmış ahşap kızaklar ve makaralar yardımıyla Galata sırtlarından geçirilerek Kasımpaşa’dan Haliç’e indirildi. Bizans savunması ertesi sabah Haliç’te Osmanlı donanmasını görünce kuvvetlerini bölmek zorunda kaldı.",
        },
        {
          id: "C",
          title: "Donanmayı tamamen Çanakkale’ye çekip Haliç cephesinden vazgeçmek",
          subtitle: "Yalnızca kara surlarındaki tek cepheyle yetinmek.",
          isCorrect: false,
          points: 0,
          feedbackTitle: "Stratejik Fırsat Kaybı",
          historicalExplanation:
            "Yanlış. Haliç’e girilmeseydi Bizans tüm savunma askerlerini sadece kara surlarında tutabilecek, ayrıca Haliç’teki gemileriyle ikmal yapmaya devam edecekti.",
        },
      ],
    },
    {
      id: 5,
      code: "GÖREV V",
      title: "Büyük Taarruz Öncesi Son Sınav",
      dateLabel: "28–29 Mayıs 1453 • Otağ-ı Hümayun",
      locationLabel: "Topkapı & Haliç Genel Cephesi",
      mapFocus: "grand-assault",
      imagePath: "/images/games/sultan-mehmed-camp.jpg",
      imageAlt: "Fetih Öncesi Son Stratejik Karar",
      briefingParagraphs: [
        "Kuşatmanın elli üçüncü günü yaklaşırken ordu içinde hem yorgunluk hem de Batı’dan yardım geleceği yönünde söylentiler dolaşmaktadır. Surlarda önemli gedikler açılmış, Haliç’ten de baskı kurulmuştur.",
        "Bu son sınavda hem tarihî bilginizi hem de Fatih Sultan Mehmet’in komuta stratejisini bir arada kanıtlamanız gerekiyor.",
      ],
      question:
        "Büyük taarruz öncesinde kara, deniz ve ordu morali açısından zaferi getiren en doğru stratejik bütünlük hangisidir?",
      options: [
        {
          id: "A",
          title: "Orduyu dinlendirip kara surları ile Haliç’ten eşzamanlı ve dalgalı taarruz başlatmak",
          subtitle: "Gediklerde baskıyı artırmak, Haliç donanmasıyla savunmayı dağıtmak ve askerin kararlılığını pekiştirmek.",
          isCorrect: true,
          points: 200,
          feedbackTitle: "Fethin Kapısı Açıldı!",
          historicalExplanation:
            "Mükemmel. 29 Mayıs 1453 sabahı öncesinde orduya bir günlük dinlenme ve moral hazırlığı verildi; ardından hem Topkapı–Edirnekapı kara surlarından hem de Haliç tarafından eşzamanlı ve kademeli taarruz dalgalarıyla savunma tamamen çökertilerek şehir fethedildi.",
        },
        {
          id: "B",
          title: "Topçu bataryalarını susturup yalnızca gece baskınına tek bir birlik göndermek",
          subtitle: "Genel taarruzu erteleyip surlardaki gediklerin onarılmasına zaman tanımak.",
          isCorrect: false,
          points: 0,
          feedbackTitle: "Gediklerin Kapanmasına Fırsat Verir",
          historicalExplanation:
            "Yanlış. Taarruzu ertelemek savunmacıların gece boyunca açılan gedikleri ahşap ve toprakla yeniden örmesine fırsat tanırdı. Fetih, topçu ateşiyle yıpratılmış noktalara kesintisiz koordineli taarruzla kazanıldı.",
        },
        {
          id: "C",
          title: "Kuşatmayı kaldırıp yalnızca ticari antlaşmayla geri dönmek",
          subtitle: "53 günlük bütün mühendislik ve lojistik hazırlığı yarıda bırakmak.",
          isCorrect: false,
          points: 0,
          feedbackTitle: "Fatih’in Kararlılığıyla Bağdaşmıyor",
          historicalExplanation:
            "Yanlış. Divanda çekilme görüşleri dile getirildiğinde II. Mehmed geri adım atmadı; bütün kuşatma unsurlarını koordine ederek 29 Mayıs 1453’te fethi gerçekleştirdi.",
        },
      ],
    },
  ],
};

export function evaluateChapterScore(
  outcomes: MissionOutcomeRecord[],
  maxScore: number
): EvaluationRank {
  const total = outcomes.reduce((acc, o) => acc + o.pointsEarned, 0);
  const ratio = maxScore > 0 ? total / maxScore : 0;

  if (ratio >= 0.9) {
    return {
      title: "Fatih’in Başkomutanı",
      badge: "ÜSTÜN STRATEJİ • 1453",
      summary:
        "Tüm stratejik kararları eksiksiz aldınız. Boğaz kilidinden Şahi toplarına, Haliç manevrasından büyük taarruza kadar fethin tüm hazırlıklarını kusursuz yönettiniz.",
    };
  }
  if (ratio >= 0.6) {
    return {
      title: "Kuşatma Kumandanı",
      badge: "BAŞARILI HAZIRLIK",
      summary:
        "Kuşatmanın temel taşlarını doğru kurdunuz. Birkaç tarihî ayrıntıyı gözden geçirerek tam puanla fethe hazırlanabilirsiniz.",
    };
  }
  return {
    title: "Tarih Yolcusu",
    badge: "YENİDEN DENE",
    summary:
      "İstanbul’un fethi yüksek mühendislik ve çok cepheli strateji gerektirir. Açıklamaları inceleyip bölümü yeniden oynayarak ordunuzu zafere taşıyabilirsiniz.",
  };
}
