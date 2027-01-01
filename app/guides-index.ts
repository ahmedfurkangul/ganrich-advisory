import type { Lang } from "./content";

// Light index of the long-form guides for client components (the library). Full text lives in content/guides/ (loaded by guides-content.ts).
export type GuideIndexEntry = { key: string; updated: string; solution: string; group?: "strategy"; topic: Record<Lang, string> } & Record<Lang, { h1: string; description: string }>;
export const guideIndex: GuideIndexEntry[] = [
 {
  "key": "guideEudrCertWaste",
  "solution": "solutionEudr",
  "updated": "2026-12-23",
  "topic": {
   "en": "EUDR",
   "tr": "EUDR"
  },
  "en": {
   "h1": "EUDR certificates and waste exemption: checks for Turkish exporters now that EUDR applies",
   "description": "The EU announced an EUDR certification schemes repository on 4 Dec 2026 and published a non-binding waste exemption note. What a certificate or sawdust changes."
  },
  "tr": {
   "h1": "EUDR'de sertifika ve atık muafiyeti: uygulama başladı, Türk ihracatçı neyi kontrol etmeli?",
   "description": "Komisyon 4 Aralık 2026'da EUDR sertifika şemaları deposunu duyurdu; atık muafiyeti için bağlayıcı olmayan belge yayımladı. Sertifika ve talaş neyi değiştirir?"
  }
 },
 {
  "key": "guideEuMarketEntry2027",
  "solution": "serviceMarket",
  "updated": "2026-12-18",
  "group": "strategy",
  "topic": {
   "en": "EU market entry",
   "tr": "AB pazarına giriş"
  },
  "en": {
   "h1": "EU market entry in 2027: how to put compliance cost into the entry decision",
   "description": "The EU took 39.5% of Türkiye's exports in November 2026, but entry now carries rule costs. How to price CBAM, product and data duties into the entry decision."
  },
  "tr": {
   "h1": "Avrupa pazarına giriş 2027: Uyum maliyetini giriş kararına katmak",
   "description": "AB, Kasım 2026'da ihracatımızın %39,5'ini aldı; ama pazara giriş artık mevzuat maliyeti taşıyor. SKDM, ürün ve veri yükümlülüklerini karara nasıl katarsınız?"
  }
 },
 {
  "key": "guideMachinery2027",
  "solution": "solutionMachinery",
  "updated": "2026-12-21",
  "topic": {
   "en": "Machinery Regulation",
   "tr": "Makine Tüzüğü"
  },
  "en": {
   "h1": "Machinery Regulation 2027: what Turkish machinery makers should check before 20 January",
   "description": "The EU Machinery Regulation and Türkiye's new machinery safety rules apply from 20 January 2027. Standards status, notified bodies and what to fix before then."
  },
  "tr": {
   "h1": "Makine Emniyeti Yönetmeliği 2027: Türk makine imalatçısı 20 Ocak'tan önce neyi kontrol etmeli?",
   "description": "AB Makine Tüzüğü ve yeni Makine Emniyeti Yönetmeliği 20 Ocak 2027'de uygulanıyor. Standart listesi, onaylanmış kuruluş ve teknik dosyada kalan işler neler?"
  }
 },
 {
  "key": "guideTrEtsAllocation",
  "solution": "solutionTrEts",
  "updated": "2026-12-10",
  "topic": {
   "en": "Türkiye ETS",
   "tr": "TR ETS"
  },
  "en": {
   "h1": "Türkiye ETS free allocation guides: how to build sub-installations and fill in the İMP",
   "description": "Türkiye ETS free allocation guides published 2 Dec 2026: sub-installation types, six iron-steel benchmarks, İMP due 27 Jan 2027, first FSR due 30 Apr 2027."
  },
  "tr": {
   "h1": "TR ETS ücretsiz tahsisat kılavuzları: alt tesislerinizi nasıl kurarsınız, İMP'ye ne yazarsınız?",
   "description": "TR ETS kılavuzları yayımlandı: alt tesis türleri, demir-çelikte 6 ürün kıyası, İMP için 27 Ocak 2027 ve FSR için 30 Nisan 2027 tarihleri. Tesis ne yapmalı?"
  }
 },
 {
  "key": "guideDppRegistry",
  "solution": "solutionBattery",
  "updated": "2026-12-02",
  "topic": {
   "en": "Digital Product Passport",
   "tr": "Dijital Ürün Pasaportu"
  },
  "en": {
   "h1": "The EU DPP Registry is live: what Turkish exporters should prepare before 18 February 2027",
   "description": "The EU DPP Registry is live; batteries first on 18 Feb 2027. Who registers, when an eIDAS e-seal is needed, and what Turkish exporters should prepare."
  },
  "tr": {
   "h1": "DPP Kayıt Sistemi açıldı: Türk ihracatçı 18 Şubat 2027 öncesinde neyi hazırlamalı?",
   "description": "DPP Kayıt Sistemi açıldı; batarya pasaportu 18 Şubat 2027'de başlıyor. Kaydı kim yapar, eIDAS e-mühür ne zaman gerekir, Türk ihracatçı neyi hazırlamalı?"
  }
 },
 {
  "key": "guideCbamDeclaration",
  "solution": "solutionCbam",
  "updated": "2026-11-25",
  "topic": {
   "en": "CBAM",
   "tr": "SKDM (CBAM)"
  },
  "en": {
   "h1": "CBAM declaration 2027: what the Commission's draft rules mean for Turkish suppliers",
   "description": "The feedback period on the Commission's draft CBAM declaration rules closed on 17 Dec 2026: what changes for 2027 and the data Turkish suppliers will need."
  },
  "tr": {
   "h1": "SKDM beyanı 2027: Komisyon'un taslak kuralları Türk tedarikçiye ne söylüyor?",
   "description": "SKDM beyanı uygulama tüzüğü taslağında görüş süresi 17 Aralık 2026'da kapandı. 2027'deki ilk beyanda ne değişiyor, Türk tedarikçi hangi veriyi hazırlamalı?"
  }
 },
 {
  "key": "guideSupplierData",
  "solution": "solutionSupplierData",
  "updated": "2026-11-22",
  "topic": {
   "en": "Supplier data",
   "tr": "Tedarikçi verisi"
  },
  "en": {
   "h1": "Supplier sustainability data after the EU Omnibus: what EU customers can still ask Turkish suppliers for",
   "description": "From 2027, EU customers may not ask suppliers with up to 1,000 staff for more than the voluntary standard. CBAM and EUDR data sit outside that cap."
  },
  "tr": {
   "h1": "Omnibus sonrası tedarikçi sürdürülebilirlik verisi: AB müşterisi Türk tedarikçiden hâlâ ne isteyebilir?",
   "description": "2027'den itibaren AB müşterisi 1.000'e kadar çalışanı olan tedarikçiden gönüllü standarttan fazlasını isteyemez. SKDM ve EUDR verisi bu sınırın dışında."
  }
 },
 {
  "key": "guideCbamDownstream",
  "solution": "solutionCbam",
  "updated": "2026-12-15",
  "topic": {
   "en": "CBAM",
   "tr": "SKDM (CBAM)"
  },
  "en": {
   "h1": "CBAM's 2028 extension to downstream goods after the provisional deal: what Turkish makers of machinery, parts and appliances should prepare",
   "description": "The EU's 1 December provisional deal extends CBAM to 417 downstream goods from 2028. The final CN list awaits adoption: what Turkish makers should prepare."
  },
  "tr": {
   "h1": "SKDM'nin 2028'de aşağı akış ürünlere genişlemesi: geçici uzlaşmadan sonra makine, parça ve beyaz eşya üreticisi neyi hazırlamalı?",
   "description": "1 Aralık geçici uzlaşması: SKDM 1 Ocak 2028'den itibaren 417 ürüne genişliyor. Nihai KN listesi kabul bekliyor; makine ve parça üreticisi neyi hazırlamalı?"
  }
 },
 {
  "key": "guideCbamVerifier",
  "solution": "solutionCbam",
  "updated": "2026-11-18",
  "topic": {
   "en": "CBAM",
   "tr": "SKDM (CBAM)"
  },
  "en": {
   "h1": "Choosing a CBAM verifier in 2026: a guide for Turkish installations",
   "description": "Your EU importer needs a verification report for actual emissions. How Turkish installations can pick an accredited CBAM verifier and plan 2026 verification."
  },
  "tr": {
   "h1": "2026 gerçek emisyonları için SKDM doğrulayıcısı: Türk tesisi neye bakmalı?",
   "description": "AB ithalatçınız gerçek emisyon için doğrulama raporu isteyecek. Türk tesisleri akredite SKDM doğrulayıcısını nasıl seçer, 2026 doğrulamasını nasıl planlar?"
  }
 },
 {
  "key": "guideGreenDeal",
  "solution": "solutionCbam",
  "updated": "2026-11-11",
  "topic": {
   "en": "Green Deal",
   "tr": "Yeşil Mutabakat"
  },
  "en": {
   "h1": "Türkiye's Green Deal Action Plan 2026–2030: what changes for exporters to the EU",
   "description": "Türkiye's Green Deal Action Plan 2026-2030 is out. What its CBAM, TR ETS, national CBAM, Digital Product Passport and EUDR actions mean for exporters to the EU."
  },
  "tr": {
   "h1": "Yeşil Mutabakat Eylem Planı (2026–2030): ihracatçı için ne değişiyor, ne değişmiyor?",
   "description": "Yeşil Mutabakat Eylem Planı (2026-2030) yayımlandı. SKDM, Türkiye ETS, ulusal SKDM, Dijital Ürün Pasaportu ve EUDR eylemleri ihracatçı için ne anlama geliyor?"
  }
 },
 {
  "key": "guideTrEtsMarket",
  "solution": "solutionTrEts",
  "updated": "2026-11-10",
  "topic": {
   "en": "Türkiye ETS",
   "tr": "TR ETS"
  },
  "en": {
   "h1": "Türkiye's ETS Market Rules: Registry Account, 2026 Top-Up and CBAM",
   "description": "Türkiye's ETS market regulation is in force: EPİAŞ, the İKS registry account, the 2026 top-up mechanism and what the CBAM Article 9 deduction may mean."
  },
  "tr": {
   "h1": "TR ETS Piyasa Yönetmeliği: İKS Hesabı, 2026 Tamamlayıcı Tahsisat ve SKDM İndirimi",
   "description": "TR ETS piyasa yönetmeliği yürürlükte: EPİAŞ, İKS hesabı, 2026 tamamlayıcı tahsisat mekanizması ve SKDM Madde 9 indirimine olası etkisi; tesisler için rehber."
  }
 },
 {
  "key": "guideCbamDefaults",
  "solution": "solutionCbam",
  "updated": "2026-11-09",
  "topic": {
   "en": "CBAM",
   "tr": "SKDM (CBAM)"
  },
  "en": {
   "h1": "CBAM default values 2026: what the mark-up means for Turkish steel and aluminium exporters",
   "description": "CBAM default values for 2026, the 10–30% mark-up and Türkiye values for rebar, hot-rolled steel and aluminium, with a worked example and verification rules."
  },
  "tr": {
   "h1": "SKDM varsayılan değerleri 2026: ek pay Türk çelik ve alüminyum ihracatçısı için ne anlama geliyor?",
   "description": "SKDM (CBAM) 2026 varsayılan değerleri, %10–30 ek pay; inşaat demiri, sıcak haddelenmiş çelik ve alüminyum için Türkiye değerleri, örnek hesap ve doğrulama."
  }
 },
 {
  "key": "guideUkCbam",
  "solution": "solutionCbam",
  "updated": "2026-11-23",
  "topic": {
   "en": "UK CBAM",
   "tr": "İngiltere SKDM"
  },
  "en": {
   "h1": "UK CBAM from 1 January 2027: what Turkish steel and aluminium exporters must prepare",
   "description": "UK CBAM starts on 1 January 2027. What Turkish steel and aluminium exporters must prepare, how it differs from EU CBAM and which emissions data UK buyers need."
  },
  "tr": {
   "h1": "İngiltere SKDM'si 1 Ocak 2027'de başlıyor: Türk çelik ve alüminyum ihracatçısı neyi hazırlamalı?",
   "description": "İngiltere SKDM'si 1 Ocak 2027'de başlıyor. Türk çelik ve alüminyum ihracatçısı için AB SKDM'den farkları, İngiliz alıcının isteyeceği veri ve eylem planı."
  }
 },
 {
  "key": "guideGulfEntry",
  "solution": "serviceMarket",
  "updated": "2026-11-09",
  "group": "strategy",
  "topic": {
   "en": "Gulf market entry",
   "tr": "Körfez'e giriş"
  },
  "en": {
   "h1": "Gulf market entry: UAE or Saudi Arabia first? A decision framework for Turkish companies",
   "description": "UAE or Saudi Arabia; free zone, distributor or local partner? A Gulf entry framework for Turkish companies, with the tests that matter before you commit."
  },
  "tr": {
   "h1": "Körfez pazarına giriş: Önce BAE mi, Suudi Arabistan mı? Türk şirketleri için karar çerçevesi",
   "description": "BAE mi Suudi Arabistan mı; serbest bölge, distribütör mü yerel ortak mı? Türk şirketleri için Körfez'e giriş çerçevesi ve taahhütten önce yapılacak testler."
  }
 },
 {
  "key": "guideCraReporting",
  "solution": "solutionCra",
  "updated": "2026-11-07",
  "topic": {
   "en": "CRA",
   "tr": "CRA"
  },
  "en": {
   "h1": "CRA Reporting for Refrigeration and White-Goods Exporters",
   "description": "ENISA and the Commission’s 4 Nov 2026 joint statement on refrigeration cyber incidents: CRA Art. 14 reporting since 11 Sep. What Turkish exporters must do."
  },
  "tr": {
   "h1": "CRA Bildirimi: Beyaz Eşya ve Soğutma İhracatçısı",
   "description": "ENISA ve Komisyon’un 4 Kasım 2026 ortak açıklaması: ticari soğutma siber olayları ve CRA Madde 14 bildirimi. Beyaz eşya ve soğutma ihracatçısı için özet."
  }
 },
 {
  "key": "guideCbam2026",
  "solution": "solutionCbam",
  "updated": "2026-11-13",
  "topic": {
   "en": "CBAM",
   "tr": "SKDM (CBAM)"
  },
  "en": {
   "h1": "CBAM 2026 update: what Turkish producers should know before COP31 in Antalya",
   "description": "CBAM 2026 for Turkish producers: Q1–Q3 certificate prices, the 30 Sep 2027 declaration, verification, the 50-tonne rule and how the new TR ETS pilot fits in."
  },
  "tr": {
   "h1": "SKDM 2026 güncellemesi: COP31 öncesinde Türk sanayicisinin bilmesi gerekenler",
   "description": "SKDM 2026'da neler değişti? 1.-3. çeyrek sertifika fiyatları, 30 Eylül 2027 beyanı, doğrulama, 50 ton eşiği ve yeni TR ETS pilot dönemi ihracatçıya tek yazıda."
  }
 },
 {
  "key": "guideCraStandards",
  "solution": "solutionCra",
  "updated": "2026-12-21",
  "topic": {
   "en": "CRA",
   "tr": "CRA"
  },
  "en": {
   "h1": "CRA compliance without harmonised standards: what can a Turkish manufacturer rely on?",
   "description": "No CRA harmonised standard is cited yet and the deadlines are moving. What the Cyber Resilience Act lets Turkish manufacturers rely on until 11 December 2027."
  },
  "tr": {
   "h1": "CRA uyumu: standart yokken Türk üretici neye dayanacak?",
   "description": "CRA için henüz atfı yayımlanmış uyumlaştırılmış standart yok, tarihler kayıyor. Siber Dayanıklılık Yasası 11 Aralık 2027'ye dek üreticiye hangi yolları açıyor?"
  }
 },
 {
  "key": "guideEudr2026",
  "solution": "solutionEudr",
  "updated": "2026-12-21",
  "topic": {
   "en": "EUDR",
   "tr": "EUDR"
  },
  "en": {
   "h1": "EUDR 30 December 2026: what your EU buyer will ask you to send, and by when",
   "description": "EUDR applies to large and medium operators from 30 December 2026. What your EU buyer will ask you for: DDS reference, plot geolocation and legality proof."
  },
  "tr": {
   "h1": "EUDR 30 Aralık 2026: AB alıcınız sizden hangi belgeyi, ne zamana kadar isteyecek?",
   "description": "EUDR 30 Aralık 2026'da büyük ve orta ölçekli işletmecilere uygulanıyor. AB alıcınızın sizden isteyeceği DDS referansı, parsel konumu ve yasallık kanıtı."
  }
 },
 {
  "key": "guideSteelDpp",
  "solution": "solutionCbam",
  "updated": "2026-11-02",
  "topic": {
   "en": "ESPR · Digital Product Passport",
   "tr": "ESPR · Dijital Ürün Pasaportu"
  },
  "en": {
   "h1": "The steel Digital Product Passport: what ESPR means for Turkish mills, and what is still open",
   "description": "Iron and steel is first in line among ESPR product groups on the Commission's DPP timeline. What a steel passport may ask of Turkish mills, and what is open."
  },
  "tr": {
   "h1": "Çelik Dijital Ürün Pasaportu: ESPR Türk çelik üreticisinden ne isteyecek, ne hâlâ belirsiz?",
   "description": "Demir-çelik, Komisyon'un DPP takviminde ESPR ürün grupları arasında ilk sırada. Çelik Dijital Ürün Pasaportu Türk üreticiden ne isteyebilir, ne hâlâ belirsiz?"
  }
 }
];
