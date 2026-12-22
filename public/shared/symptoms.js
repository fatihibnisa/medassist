// Every symptom the app can ask about, beyond the first safety questions in questions.js.
// id | question. "!" in front: a "Yes" makes the case urgent. NOT reviewed by a doctor.
const RAW = `
fever|Isitma bormi?
high_fever|Isitma 39 °C dan yuqorimi?
chills|Qaltirash, et uvishishi bormi?
sweat_night|Kechasi ko‘p terlaysizmi?
weakness|Holsizlik yoki tez charchash bormi?
weight_loss|Sababsiz ozib ketyapsizmi?
weight_gain|Vazningiz tez ortyaptimi?
thirst|Ko‘p chanqash va tez-tez siyish bormi?
heat_intol|Issiqni ko‘tara olmaysizmi, qo‘l titraydimi?
cold_intol|Doim sovqotasizmi, teri quruqlashdimi?
sleep_bad|Uyqu buzilganmi?
anxious|Xavotir, yurak o‘ynashi yoki qo‘rquv xurujlari bo‘ladimi?
sad|Kayfiyat tushishi, hech narsaga qiziqmaslik bormi?
trauma_stress|Qo‘rqinchli voqeadan keyin boshlandimi?
muscle_ache|Butun tana, mushaklar qaqshayaptimi?
runny|Burun oqishi yoki bitishi bormi?
sneeze|Aksirish, burun va ko‘z qichishi bormi?
face_press|Peshona yoki yonoqda bosim, og‘irlik bormi?
smell_loss|Hid yoki ta’m sezmay qoldingizmi?
throat_swallow|Yutinganda og‘riq kuchayadimi?
tonsil_white|Bodom bezlarida oq karash yoki yiring bormi?
hoarse|Ovoz bo‘g‘ilganmi?
throat_nodes|Bo‘yindagi bezlar shishganmi?
throat_cough|Yo‘tal bormi?
dry_cough|Yo‘tal quruqmi?
lung_sputum|Balg‘am ajralyaptimi?
cough_long|Yo‘tal 3 haftadan oshdimi?
whoop|Yo‘tal xuruj bilan kelib, nafas olganda hushtak chiqadimi?
wheeze|Ko‘krakda xirillash yoki hushtak ovozi bormi?
breath_effort|Harakatda nafas qisadimi?
breath_lying|Yotganda nafas qisib, o‘tirsangiz yengillashadimi?
smoker|Uzoq vaqt chekasizmi?
snore|Uyquda qattiq xurrak yoki nafas to‘xtashi bormi?
chest_effort|Yurganda yoki zo‘riqqanda kuchayadimi?
chest_deep|Chuqur nafas olganda kuchayadimi?
palpit|Yurak tez yoki notekis uradimi?
leg_swell|Oyoqlar shishadimi?
high_bp|Qon bosimingiz yuqori bo‘ladimi?
low_bp|Qon bosimingiz past, o‘rningizdan turganda ko‘z tinadimi?
dizzy|Bosh aylanishi bormi?
one_side|Og‘riq bir tomondami?
throbbing|Og‘riq lo‘qillaydimi?
band|Boshni siqib turgandek og‘riqmi?
head_light|Yorug‘lik va shovqin bezovta qiladimi?
head_nausea|Ko‘ngil aynishi yoki qusish bormi?
morning_worse|Ertalab kuchliroqmi?
neck_stiff|!Bo‘yin qotib, iyakni ko‘krakka tekkiza olmayapsizmi?
face_droop|!Yuz bir tomonga qiyshaydimi?
speech_weak|!Qo‘l-oyoqda holsizlik yoki nutq buzilishi bo‘ldimi?
passing_weak|!Qisqa vaqtga holsizlik yoki ko‘rish yo‘qolib, o‘tib ketdimi?
seizure|Tutqanoq yoki hushdan ketish bo‘ldimi?
head_hit|Boshga zarba tegdimi?
memory|Xotira pasaygan yoki chalkashlik bormi?
tremor|Qo‘llar titrab, harakat sekinlashganmi?
numb_parts|Uvishish yoki “chumoli yurishi” bormi?
spread_up|!Holsizlik oyoqdan yuqoriga tez ko‘tarilyaptimi?
eye_red|Ko‘z qizarganmi?
eye_pus|Ko‘zdan ajralma kelyaptimi?
eye_dry|Ko‘z quruqlashib, achishadimi?
eye_blur|Ko‘rish asta-sekin xiralashyaptimi?
eye_far|Uzoq yoki yaqinni yaxshi ko‘rmayapsizmi?
eye_centre|Ko‘rish markazida dog‘ yoki egri chiziqlar bormi?
eye_flash|!Ko‘z oldida parda, chaqnash yoki ko‘p qora dog‘ paydo bo‘ldimi?
eye_halo|Chiroq atrofida halqalar ko‘rasizmi?
ear_hearing|Eshitish pasayganmi?
ear_pus|Quloqdan suyuqlik kelyaptimi?
ear_noise|Quloqda shovqin bormi?
nose_bleed|Burundan qon ketyaptimi?
tooth_cold|Sovuq yoki issiqdan og‘riq kuchayadimi?
tooth_bite|Tishlaganda og‘riydimi?
tooth_gum|Milk shishgan yoki qonayaptimi?
mouth_sore|Og‘iz ichida yoki labda yara, pufakcha bormi?
sore_long|Og‘izdagi yara 3 haftadan beri bitmayaptimi?
swallow_hard|Ovqat tiqilib, yutish qiyinmi?
heartburn|Jig‘ildon qaynashi bormi?
food_worse|Ovqatdan keyin kuchayadimi?
hunger_worse|Och qoringa kuchayadimi?
fat_worse|Yog‘li ovqatdan keyin kuchayadimi?
belt_pain|Og‘riq belbog‘dek orqaga o‘tadimi?
bloating|Qorin dam bo‘ladimi?
nausea|Ko‘ngil aynishi yoki qusish bormi?
diarrhea|Ich ketishi bormi?
constipation|Qabziyat bormi?
alternate|Ich ketishi va qabziyat almashib turadimi?
relief_stool|Ich kelgandan keyin og‘riq yengillashadimi?
stool_blood|Najasda qon bormi?
anal_itch|Orqa teshik atrofida qichishish yoki og‘riq bormi?
bad_food|Shubhali ovqatdan keyin boshlandimi?
milk_worse|Sutli mahsulotdan keyin kuchayadimi?
bread_worse|Non va un mahsulotidan keyin kuchayadimi?
bulge|Qorin yoki chovda bo‘rtma chiqib turadimi?
yellow|Ko‘z oqi yoki teri sarg‘ayganmi?
dark_urine|Siydik to‘q rangdami?
alcohol|Ko‘p spirtli ichimlik ichasizmi?
pale|Rangingiz oqargan, lablar rangsizmi?
bruises|Sababsiz ko‘karish yoki qon ketish ko‘payganmi?
lumps|Bezlar kattalashib, og‘riqsiz shish paydo bo‘ldimi?
abd_moved|Og‘riq avval kindik atrofida boshlanganmidi?
abd_walk|Yurganda yoki yo‘talganda kuchayadimi?
urine_pain|Siyganda achishish bormi?
urine_often|Tez-tez siyasizmi?
urine_blood|Siydikda qon bormi?
urine_leak|Siydikni tutib tura olmaysizmi?
urine_weak|Siydik oqimi sust, qiyin chiqadimi?
kidney_spread|Og‘riq to‘lqinsimon kelib, chovga tarqaladimi?
face_swell|Ertalab yuz va ko‘z atrofi shishadimi?
period_bad|Hayz tartibsiz, juda ko‘p yoki og‘riqlimi?
period_before|Alomatlar hayzdan oldin kuchayadimi?
discharge|G‘ayrioddiy ajralma yoki qichishish bormi?
sex_risk|Himoyasiz jinsiy aloqa bo‘lganmi?
hot_flash|Issiq bosishi, hayz to‘xtashi kuzatilyaptimi?
breast_lump|Ko‘krak bezida tugun yoki og‘riq bormi?
pregnant_bp|Homiladorlikda bosim ko‘tarildimi?
erection|Erektsiya bilan muammo bormi?
testicle|Moyakda og‘riq yoki shish bormi?
hair_hormone|Ortiqcha tuk, husnbuzar yoki semirish bormi?
move_worse|Harakatlantirganda yoki egilganda kuchayadimi?
rest_worse|Dam olganda kuchayib, harakatda yengillashadimi?
morning_stiff|Ertalab bo‘g‘imlar qotib qoladimi?
joint_swell|Bo‘g‘im shishib, qizarganmi?
many_joints|Bir nechta bo‘g‘im og‘riydimi?
big_toe|Oyoq bosh barmog‘i to‘satdan qattiq og‘riydimi?
leg_shoot|Og‘riq oyoqqa otib tarqaladimi?
walk_stop|Yurganda boldir og‘rib, to‘xtasangiz o‘tadimi?
vein_bulge|Oyoqda kengaygan, bo‘rtgan tomirlar bormi?
one_leg_swell|Bitta oyoq shishib, qizib og‘riyaptimi?
night_hand|Kechasi qo‘l barmoqlari uvishadimi?
heel_morning|Ertalab birinchi qadamda tovon og‘riydimi?
back_curve|Qomat qiyshaygan yoki bukchaygan ko‘rinadimi?
cramp|Mushak to‘satdan tirishib qoladimi?
injury_before|Yiqilish yoki zarbadan keyin boshlandimi?
deform|Shakli o‘zgargan yoki qimirlata olmaysizmi?
overuse|Bir xil harakatni ko‘p takrorlaganmisiz?
old_age|Yoshingiz 50 dan oshganmi?
diabetes|Qandli diabetingiz bormi?
foot_wound|Oyoqda bitmayotgan yara bormi?
rash|Terida toshma bormi?
itch|Qichishadimi?
blisters|Suvli pufakchalar bormi?
dry_scaly|Teri quruq, qipiqlanadimi?
silver_plaques|Kumushsimon qipiqli qizil pilakchalar bormi?
pimples|Husnbuzar, yiringli toshmalar bormi?
wheals|Toshma shishib chiqib, tez yo‘qolib turadimi?
night_itch|Qichishish kechasi kuchayadimi, uydagilarda ham bormi?
ring_rash|Toshma halqa shaklidami yoki tirnoqlar o‘zgarganmi?
crust|Sariq qasmoqli yaralar bormi?
hot_skin|Terining bir joyi qizib, shishib, tez kengayyaptimi?
face_red|Yuz doim qizarib turadimi?
white_spots|Terida oq dog‘lar paydo bo‘ldimi?
mole_change|Xol yoki dog‘ kattalashib, rangi o‘zgardimi?
hair_fall|Soch ko‘p to‘kilyaptimi?
head_itch|Bosh terisi qichib, sirka ko‘rinadimi?
band_rash|Toshma bir tomonda tasma bo‘lib chiqib, achishadimi?
bite_animal|Hayvon tishlaganmi?
dirty_wound|Iflos yoki zang narsadan yara bo‘lganmi?
heat_sun|Issiqda yoki quyoshda uzoq bo‘ldingizmi?
cold_long|Sovuqda uzoq qolib ketdingizmi?
travel|Yaqinda boshqa davlatga safar qildingizmi?
raw_milk|Qaynatilmagan sut yoki chorva bilan aloqa bo‘lganmi?
dehydrated|Og‘iz qurib, kam siyyapsizmi?
confused_ill|!Ong xiralashib, nafas tezlashdimi?
allergy_swell|!Yuz, til yoki tomoq shishib, nafas qisyaptimi?
`;
export const SYMPTOM_QUESTIONS = Object.fromEntries(RAW.trim().split('\n').map((l) => {
  const [id, text] = l.split('|');
  return [id, { id, text: text.replace('!', ''), danger: text[0] === '!' }];
}));
