# AccliMate — Privacy Policy / Gizlilik Politikası

**Effective Date / Yürürlük Tarihi:** 2026-12-07

---

## Türkçe (TR)

### 1. Genel Bakış ve Tıbbi Olmayan Kullanım Bildirimi
**AccliMate**, yüksek irtifa aklimatizasyonu sürecinde dağcılara farkındalık kazandırmak amacıyla geliştirilmiş bir dijital rehberdir. Uygulama içi değerlendirmeler, yapay zeka yanıtları, uyku ve beslenme önerileri **herhangi bir tıbbi veya klinik çalışmayla desteklenmemektedir** ve tıbbi tanı, tedavi veya profesyonel sağlık tavsiyesi yerine geçmez.

### 2. Cihaz İçi (Local-First) Veri Saklama
Profil bilgileriniz (yaş, boy, kilo/VKİ, geçmiş tırmanış deneyimleri, beslenme tercihi), günlük semptom ve biyometri kayıtlarınız, sohbet geçmişiniz ve isteğe bağlı Gemini API anahtarınız **yalnızca kendi cihazınızda** (`AsyncStorage`) saklanır. AccliMate geliştiricileri tarafından işletilen harici bir sunucuya kişisel sağlık veya konum veritabanı gönderilmez.

### 3. Üçüncü Taraf Servisler
- **Open-Meteo API:** Seçtiğiniz dağın veya isteğe bağlı olarak paylaştığınız GPS koordinatlarının rakım ve hava durumu tahminini almak için koordinatlar `api.open-meteo.com` servisine iletilir. Kişisel kimlik bilgisi gönderilmez.
- **Google Gemini API (İsteğe Bağlı):** Ayarlar bölümüne kendi Gemini API anahtarınızı eklerseniz, yapay zeka sohbeti sırasında mesajınız ve uygulama içi bağlam (VKİ, irtifa, hava durumu, semptom özeti) doğrudan Google Gemini API'ye (`generativelanguage.googleapis.com`) iletilir. Anahtar girmezseniz tüm değerlendirmeler tamamen çevrimdışı olarak cihazınızda çalışır.

### 4. Konum ve Sağlık Verileri
- **Konum (GPS):** Yalnızca profil ekranında "GPS Konumumu Özel Dağ Olarak Kullan" butonuna bastığınızda istenir ve yalnızca dağ hava durumu sorgulamak için kullanılır.
- **Reklam ve İzleme:** Uygulamada reklam SDK'sı veya kullanıcı takip analitiği bulunmaz.

### 5. Veri Silme
Uygulamayı cihazınızdan kaldırdığınızda veya Profil ekranındaki sıfırlama seçeneğini kullandığınızda tüm yerel veriler cihazınızdan kalıcı olarak silinir.

---

## English (EN)

### 1. Overview & Non-Medical Disclaimer
**AccliMate** is an informational companion created strictly to raise personal awareness during high-altitude acclimatization. Its assessments, AI chat outputs, and sleep/nutrition routines are **not backed by clinical or medical studies** and do not constitute medical diagnosis, treatment, or professional medical advice.

### 2. Local-First Data Storage
Your profile (age, height, weight/BMI, past altitude experience, dietary preference), daily symptom and biometric logs, chat history, and optional Gemini API key are stored **locally on your device** (`AsyncStorage`). AccliMate does not operate any remote backend server collecting your personal or health data.

### 3. Third-Party Services
- **Open-Meteo API:** Mountain coordinates (or optional GPS coordinates) are queried on `api.open-meteo.com` solely to retrieve elevation weather forecasts. No personal identifiers are transmitted.
- **Google Gemini API (Optional):** Only if you supply your own Gemini API key does the app send chat prompts and live acclimatization context directly to Google's Gemini REST API. Without a key, all evaluations run 100% offline on-device.

### 4. Location & Tracking
- **Location:** Requested only when you explicitly tap "Use My GPS Location as Custom Mountain."
- **Ads & Analytics:** AccliMate contains zero ad networks and zero behavioral tracking SDKs.

### 5. Data Deletion
All locally stored data can be reset inside the Profile screen or removed permanently by uninstalling the application.
