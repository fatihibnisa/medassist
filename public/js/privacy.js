// Privacy policy text, shown on #/privacy and inline on the registration form.
// Keep it true to the code: update it whenever data collection or an outside service changes.
import { lang } from './i18n.js';

const TEXT = {
  uz: {
    title: 'Maxfiylik siyosati',
    note: 'Bu dastlabki matn: ishga tushirishdan oldin yurist tekshirishi kerak.',
    parts: [
      ['Qanday ma’lumot yig‘iladi', 'Ism-familiya, telefon raqami, tug‘ilgan yil, jins, qon guruhi, allergiya va surunkali kasalliklar, homiladorlik holati, manzil, yaqin kishi telefoni, murojaatlar, yozishmalar, yuklangan rasm va hujjatlar, retseptlar. Shifokorlardan litsenziya ma’lumoti ham olinadi.'],
      ['Nima uchun', 'Shifokor maslahati, retsept berish va tekshirish, qabulga yozish, dori eslatmalari va akkaunt xavfsizligi uchun.'],
      ['Kim ko‘radi', 'Tibbiy yozuvlarni siz va sizga xizmat ko‘rsatayotgan shifokorlar ko‘radi. Dorixona QR kod orqali retseptni tekshiradi. Administrator akkauntlar va shikoyatlar bilan ishlaydi.'],
      ['Tashqi xizmatlar', 'SMS yuborish uchun telefon raqami va xabar matni Eskiz.uz ga beriladi. AI yoqilgan bo‘lsa, yosh, jins, homiladorlik, allergiya, surunkali kasallik, harorat, belgilar va shikoyat matni ism va telefonsiz Anthropic (Claude) ga yuboriladi. Shikoyat matniga ism yoki raqam yozmang. Yandex yoki Google xaritasini ochsangiz, o‘sha xizmat qoidalari amal qiladi.'],
      ['18 yoshga to‘lmaganlar', '18 yoshga to‘lmagan bemor faqat ota-onasi yoki qonuniy vakili roziligi bilan ro‘yxatdan o‘tadi.'],
      ['Huquqlaringiz', 'Ma’lumotlaringizni Profil bo‘limida tuzatishingiz mumkin. Nusxasini olish yoki o‘chirishni ilovadagi “Yordam va shikoyat” bo‘limi orqali so‘rang.']
    ]
  },
  ru: {
    title: 'Политика конфиденциальности',
    note: 'Это черновик: до запуска его должен проверить юрист.',
    parts: [
      ['Какие данные собираются', 'Имя, номер телефона, год рождения, пол, группа крови, аллергии и хронические болезни, беременность, адрес, телефон близкого человека, обращения, переписка, загруженные фото и документы, рецепты. У врачей также данные лицензии.'],
      ['Зачем', 'Для консультации врача, выдачи и проверки рецептов, записи на приём, напоминаний о лекарствах и защиты аккаунта.'],
      ['Кто видит', 'Медицинские записи видите вы и врачи, которые вас обслуживают. Аптека проверяет рецепт по QR-коду. Администратор работает с аккаунтами и жалобами.'],
      ['Внешние сервисы', 'Для SMS номер и текст сообщения передаются Eskiz.uz. Если включён ИИ, возраст, пол, беременность, аллергии, хронические болезни, температура, симптомы и текст жалобы без имени и телефона отправляются в Anthropic (Claude). Не пишите имя или номер в тексте жалобы. Карты Яндекс и Google работают по своим правилам.'],
      ['Несовершеннолетние', 'Пациент младше 18 лет регистрируется только с согласия родителя или законного представителя.'],
      ['Ваши права', 'Данные можно исправить в профиле. Копию или удаление запросите через раздел «Помощь и жалобы».']
    ]
  },
  en: {
    title: 'Privacy policy',
    note: 'This is a draft: a lawyer should review it before launch.',
    parts: [
      ['What we collect', 'Name, phone number, birth year, sex, blood type, allergies and chronic conditions, pregnancy, address, emergency contact, consultations, messages, uploaded photos and documents, prescriptions. From doctors, also licence details.'],
      ['Why', 'For medical consultations, issuing and checking prescriptions, booking visits, medicine reminders and account security.'],
      ['Who sees it', 'You and the doctors treating you see your medical records. A pharmacy checks a prescription by its QR code. Administrators handle accounts and complaints.'],
      ['Outside services', 'To send SMS, your number and the message text go to Eskiz.uz. If AI is on, age, sex, pregnancy, allergies, chronic conditions, temperature, symptoms and complaint text are sent to Anthropic (Claude) without your name or phone. Do not put names or numbers in the complaint. Yandex and Google maps follow their own rules.'],
      ['Under 18', 'A patient under 18 can register only with the consent of a parent or legal guardian.'],
      ['Your rights', 'You can correct your data in your profile. Ask for a copy or deletion through “Help and complaints”.']
    ]
  }
};

export const privacy = () => TEXT[lang()] || TEXT.uz;

/** The policy body as HTML. The strings above are trusted constants, so nothing needs escaping. */
export const privacyHtml = () => privacy().parts.map(([h, p]) => '<h3>' + h + '</h3><p class="muted">' + p + '</p>').join('') + '<p class="xs faint">' + privacy().note + '</p>';
