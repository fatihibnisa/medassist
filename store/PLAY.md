# Google Play'ga chiqarish

## Do'kon tavsifi (nomi: MedAssist)

Qisqa tavsif (80 belgigacha):

    Belgilarni tanada belgilang, shifokorga yuboring, dorilaringizni kuzating

To'liq tavsif:

    MedAssist sog'ligingizdagi shikoyatni tartibli yozib, shifokorga yetkazishga yordam beradi.

    - Tanangizning 3D xaritasida og'rigan joyni belgilang va savollarga javob bering
    - Murojaatni shifokorga yuboring va u bilan yozishing
    - Shifokor yozgan retsept va dori ichish eslatmalari
    - Tibbiy karta: allergiya, surunkali kasalliklar, murojaatlar tarixi
    - Yaqin dorixona va klinikalar xaritasi

    MUHIM: MedAssist tibbiy qurilma emas. U kasallikni tashxis qilmaydi, davolamaydi
    va oldini olmaydi. Ilovadagi ma'lumot shifokor ko'rigining o'rnini bosmaydi.
    Xavfli holatda 103 ga qo'ng'iroq qiling.

Inglizcha tavsifga shu gapni qo'shing:

    MedAssist is not a medical device and does not diagnose, treat, cure, or prevent any medical condition.

Shifokorlar haqiqatda javob bermaguncha "shifokorga yuboring" va'dasini do'konga yozmang.

## Havolalar

- Maxfiylik siyosati: https://medassist.medassist.workers.dev/privacy.html
- Akkauntni o'chirish: https://medassist.medassist.workers.dev/delete-account.html

## Imzolash kaliti (bir marta)

Kalitni o'zingiz yarating, parolni o'zingiz o'ylab toping (PowerShell, Java kerak):

    keytool -genkeypair -v -keystore medassist-upload.jks -alias medassist -keyalg RSA -keysize 2048 -validity 10000

Fayl va parolni ishonchli joyda saqlang, GitHub'ga fayl sifatida qo'shmang.

GitHub → Settings → Secrets and variables → Actions:

- PLAY_STORE_PASSWORD — kalit paroli
- PLAY_KEYSTORE_BASE64 — quyidagi buyruq natijasi:

    [Convert]::ToBase64String([IO.File]::ReadAllBytes("medassist-upload.jks")) | Set-Clipboard

Keyin Actions → Android APK → Run workflow. "medassist-play-aab" ichida yuklanadigan .aab fayl bo'ladi.

## Play Console'da o'zingiz bajaradiganlar

- Tashkilot hisobi (D-U-N-S raqami bilan)
- App content → Health apps declaration
- Data safety: ism, telefon, manzil, tug'ilgan yil, jins, sog'liq ma'lumotlari, xabarlar,
  rasm va fayllar, ovozli xabar, joylashuv (saqlanmasa ham so'raladi). Uzatishda shifrlanadi (HTTPS).
  Foydalanuvchi o'chirishni so'rashi mumkin: ha.
- Aloqa uchun elektron pochta
