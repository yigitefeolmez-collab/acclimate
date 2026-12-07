<p align="center">
  <img src="./assets/banner.png" alt="AccliMate Banner" width="100%" />
</p>

<p align="center">
  <img src="./assets/icon.png" alt="AccliMate Logo" width="110" />
</p>

<h1 align="center">AccliMate</h1>
<p align="center">
  <strong>Yüksek İrtifa Aklimatizasyon Farkındalığı, Uyku &amp; Beslenme Rutini ve Hibrit AI Dağcılık Rehberi</strong><br/>
  <em>High-Altitude Acclimatization Awareness, Biometrics, Sleep &amp; Nutrition Planner with Hybrid Gemini + Offline AI</em>
</p>

---

> [!WARNING]
> **Önemli Farkındalık & Tıbbi Olmayan Kullanım Bildirimi (Non-Medical Disclaimer):**
> **AccliMate** yalnızca yüksek irtifa tırmanışlarında kişisel farkındalık oluşturmak amacıyla geliştirilmiş bilgilendirici bir uygulamadır. Uygulama içindeki değerlendirmeler, yapay zeka yanıtları, uyku ve beslenme önerileri **herhangi bir tıbbi veya klinik çalışmayla desteklenmemektedir** ve tıbbi tanı, tedavi veya profesyonel sağlık tavsiyesi yerine geçmez.
> Dinlenme halinde nefes darlığı, denge kaybı (ataksi) veya bilinç bulanıklığı gibi kritik işaretlerde derhal yükselmeyi durdurun, daha düşük irtifaya inin ve profesyonel tıbbi yardım alın.

---

## Özellikler / Features

- **Çoklu Parametre Farkındalık Motoru (`src/engine/acclimatizationEngine.ts`):**
  - **VKİ (BMI) Analizi:** Boy/kilo oranına göre soğuk stresi ve oksijen talebi farkındalığı, enerji ve hidrasyon ölçeklemesi.
  - **Geçmiş İrtifa Deneyimi:** Dağcılık tecrübe seviyesi, geçmiş en yüksek irtifa rekoru ve önceki tırmanışlardaki irtifa hassasiyeti.
  - **Coğrafi Konum & Canlı Dağ Hava Durumu:** Open-Meteo entegrasyonu (`src/services/weatherService.ts`) ile sıcaklık, hissedilen rüzgar soğuğu, rüzgar hızı, nem, basınç ve 3 günlük tahmin + çadırda internet yokken kullanılmak üzere otomatik çevrimdışı önbellek.
  - **Biyometri & Semptom Takibi:** Nabız, SpO₂, uyku süresi/kalitesi, 24 saatlik irtifa kazancı, 4 alanlı semptom öz-değerlendirmesi ve acil farkındalık bayrakları.
- **Kişisel Uyku & Beslenme Rutini (`src/screens/RoutineScreen.tsx`):**
  - İrtifa, soğuk stresi ve uyku açığına göre uyarlanan uyku saati aralığı ve kamp hijyeni kontrol listesi.
  - Karbonhidrat ağırlıklı makro dağılımı, etkileşimli günlük sıvı sayacı (`+250ml` / `+500ml`) ve 5 beslenme tercihine (`Standart`, `Vejetaryen`, `Vegan`, `Glutensiz`, `Yüksek Protein`) uyarlı öğün planı.
- **Hibrit Yapay Zeka Botu (`src/services/geminiService.ts`):**
  - Kullanıcının VKİ, geçmiş tecrübe, dağ konumu, hava durumu ve son biyometri/semptom bağlamını doğrudan sistem istemine aktarır.
  - Gemini API anahtarı tanımlıysa **Google Gemini** üzerinden yanıt üretir; internet veya API anahtarı yoksa otomatik olarak cihaz içi **Çevrimdışı Farkındalık Motoru**na geçer.
- **Çift Dilli Arayüz (TR / EN):** İlk açılışta zorunlu farkındalık onay ekranı (`DisclaimerModal`) ve tüm ekranlarda TR/EN dil desteği.

## Proje Yapısı / Architecture

```text
acclimate/
├── App.tsx                             # Root navigation, SafeArea & DisclaimerModal gate
├── app.json                            # Expo configuration (Android/iOS/Web)
├── eas.json                            # EAS Build profiles (preview APK & production AAB)
├── assets/                             # App icon (1024x1024), adaptive icon, banner, SVG logo
├── store-assets/                       # Google Play Store 512x512 icon & 1024x500 feature graphic
├── docs/
│   ├── PRIVACY_POLICY.md               # Bilingual local-first privacy policy
│   └── PLAY_STORE_LISTING.md           # Play Store listing copy, declarations & EAS steps
├── scripts/
│   └── test-engine.mjs                 # Node.js unit tests for acclimatization engine
└── src/
    ├── components/                     # DisclaimerModal, DisclaimerBanner, TrendChart (SVG)
    ├── context/AppContext.tsx          # Local-first state + AsyncStorage persistence
    ├── data/mountains.ts               # 14 curated Turkish & global peaks
    ├── engine/acclimatizationEngine.ts # Pure TypeScript multi-parameter engine
    ├── i18n/translations.ts            # Full TR / EN dictionary & disclaimers
    ├── screens/                        # Dashboard, CheckIn, Routine, AiCoach, Profile
    ├── services/                       # Open-Meteo weather cache, Wearable bridge, Gemini AI
    ├── theme/colors.ts                 # Alpine dark palette
    └── types/models.ts                 # Strict TypeScript domain models
```

## Kurulum ve Çalıştırma / Local Development

```bash
# Bağımlılıkları yükle
npm install

# İsteğe bağlı Gemini API anahtarı için .env oluştur (.env.example referansıyla)
cp .env.example .env

# Geliştirme sunucusunu başlat (telefonda Expo Go ile test için)
npx expo start

# Web sürümünü oluştur
npm run export:web

# Tip kontrolü ve motor testleri
npm run typecheck
node --test scripts/test-engine.mjs
```

## Google Play Store'da Yayınlama / Play Store Release

Detaylı mağaza açıklamaları, veri güvenliği cevapları ve adım adım derleme komutları için [docs/PLAY_STORE_LISTING.md](./docs/PLAY_STORE_LISTING.md) dosyasına bakın:

```bash
npx eas build --platform android --profile preview     # Test APK
npx eas build --platform android --profile production  # Play Store AAB
```
