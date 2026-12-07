# AccliMate — Google Play Store & App Store Publishing Guide

## 1. Store Visual Assets Ready in `store-assets/`
- **App Icon (512×512 PNG):** `store-assets/play-store-icon-512.png`
- **Feature Graphic (1024×500 PNG):** `store-assets/feature-graphic.png`
- **Adaptive Icon / Splash (1024×1024 PNG):** `assets/icon.png`, `assets/adaptive-icon.png`

---

## 2. Play Store Listing Copy (Türkçe)
- **Uygulama Adı (App Name):** AccliMate — İrtifa & Aklimatizasyon Rehberi
- **Kısa Açıklama (Short Description, ≤80 karakter):**
  `Yüksek irtifa aklimatizasyon farkındalığı, uyku, beslenme ve hibrit AI rehberi.`
- **Tam Açıklama (Full Description):**
  AccliMate, yüksek irtifa tırmanışları ve dağcılık faaliyetleri sırasında aklimatizasyon sürecine dair kişisel farkındalık kazanmanıza yardımcı olan hibrit (çevrimdışı + Gemini AI) bir dijital yol arkadaşıdır.

  Öne Çıkan Özellikler:
  • Çoklu Parametre Farkındalık Motoru: VKİ (BMI), geçmiş irtifa deneyimleri, önceki irtifa hassasiyeti, seçilen dağın coğrafi konumu ve Open-Meteo hava durumu verilerini birlikte değerlendirir.
  • Günlük Semptom & Biyometri Takibi: Dinlenme nabzı, SpO₂, uyku süresi/kalitesi, 24 saatlik irtifa kazancı ve semptom skorlarını kaydedip grafiklerle takip edin.
  • Kişiselleştirilmiş Uyku & Beslenme Rutini: İrtifa, soğuk stresi ve beslenme tercihinize (Standart, Vejetaryen, Vegan, Glutensiz, Yüksek Protein) göre günlük kalori, sıvı hedefi ve kamp uyku önerileri alın.
  • Hibrit Yapay Zeka Botu: İsteğe bağlı Gemini API entegrasyonu ve dağda internet olmayan ortamlar için yerleşik Çevrimdışı Farkındalık Motoru.
  • Türkiye ve Dünya Dağları Kataloğu: Ağrı, Kaçkar, Erciyes, Süphan, Aladağlar, Cilo, Mont Blanc, Kilimanjaro, Elbrus, Everest Ana Kampı ve GPS ile özel konum ekleme.

  ÖNEMLİ UYARI / TIBBİ OLMAYAN KULLANIM BİLDİRİMİ:
  AccliMate yalnızca farkındalık oluşturmak amacıyla tasarlanmış bilgilendirici bir araçtır. Uygulamadaki değerlendirmeler, yapay zeka yanıtları, uyku ve beslenme önerileri herhangi bir tıbbi veya klinik çalışmayla desteklenmemektedir; tıbbi tanı, tedavi veya profesyonel sağlık tavsiyesi yerine geçmez. Kritik belirtilerde (dinlenme halinde nefes darlığı, denge kaybı, bilinç bulanıklığı) derhal alçalın ve profesyonel tıbbi yardım alın.

---

## 3. Play Store Listing Copy (English)
- **App Name:** AccliMate — Altitude Awareness
- **Short Description (≤80 chars):**
  `High-altitude acclimatization awareness, sleep, nutrition & hybrid AI guide.`
- **Full Description:**
  AccliMate is a local-first mountaineering companion designed to build personal awareness during high-altitude acclimatization, combining offline rule-based guidance with optional Gemini AI chat.

  Key Features:
  • Multi-Parameter Awareness Engine: Evaluates BMI, past altitude experience, target peak coordinates, and live/cached mountain weather (Open-Meteo).
  • Symptom & Biometric Check-Ins: Log resting HR, SpO₂, sleep duration/quality, 24h elevation gain, and daily symptoms with interactive SVG trend charts.
  • Tailored Sleep & Nutrition Routines: Altitude- and cold-adjusted sleep hours, hydration tracker, and carb-forward meal schedules across dietary preferences.
  • Hybrid AI Companion: Works offline on the mountain with the built-in awareness engine or connects to Google Gemini when you add an API key.

  IMPORTANT NON-MEDICAL DISCLAIMER:
  AccliMate is intended strictly for personal awareness and educational reflection. Its assessments, AI outputs, and routines are NOT backed by clinical or medical studies and do not constitute medical diagnosis, treatment, or professional medical advice.

---

## 4. Google Play Console Declarations Checklist
- **Health Apps Declaration (Sağlık Uygulamaları Beyanı):**
  Select *"Education and awareness / Wellness tracking (non-medical)"* or *"No regulated medical device / clinical claim"*. Explicitly disclose in store description and inside the first-launch modal that the app is not a medical device and is not backed by medical studies.
- **Data Safety (Veri Güvenliği):**
  - Data collected & shared with external backend: **None** (local `AsyncStorage` only; optional Open-Meteo coordinate query & optional user-supplied Gemini API key).
  - Encrypted in transit: **Yes** (HTTPS for Open-Meteo and Gemini REST API).
  - Data deletion mechanism: Profile reset + app uninstall.

---

## 5. Build & Publish Commands (EAS Build)
```bash
# 1. Install EAS CLI & sign in to Expo
npm install -g eas-cli
eas login

# 2. Build Android APK for internal testing on your phone
eas build --platform android --profile preview

# 3. Build signed Android App Bundle (.aab) for Google Play Store
eas build --platform android --profile production

# 4. (Optional) Submit directly to Play Console
eas submit --platform android --profile production
```
