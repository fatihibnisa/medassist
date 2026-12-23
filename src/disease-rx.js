// For the DOCTOR's draft only: the ICD-10 code of each illness in diseases-data.js and the medicines
// (names from drugs.js) usually considered for it, at most ten. No doses on purpose.
// Written from general knowledge. NOT reviewed by a doctor or pharmacist, NOT checked against the Uzbek
// state register. An empty list means there is no routine outpatient medicine, or it is chosen in hospital.
// Line: page|ICD-10|medicine;medicine
const RAW = `
headache|G44.2|Paratsetamol;Ibuprofen;Naproksen;Atsetilsalitsil kislotasi;Metamizol
migraine|G43.9|Paratsetamol;Ibuprofen;Sumatriptan;Zolmitriptan;Eletriptan;Rizatriptan;Naproksen;Metoklopramid;Domperidon;Propranolol
stroke|I64|
transientischemicattack|G45.9|
epilepsy|G40.9|Karbamazepin;Valproat kislotasi;Lamotrijin;Levetiratsetam;Okskarbazepin;Topiramat
meningitis|G03.9|
concussion|S06.0|Paratsetamol
dizzinessandvertigo|R42|Betagistin;Dimengidrinat;Sinnarizin
alzheimersdisease|G30.9|Donepezil;Rivastigmin;Galantamin;Memantin
parkinsonsdisease|G20|Levodopa+karbidopa;Levodopa+benserazid;Pramipeksol;Ropinirol;Razagilin;Amantadin
multiplesclerosis|G35|Metilprednizolon;Baklofen;Tizanidin
braintumors|D43.2|
bellspalsy|G51.0|Prednizolon;Metilprednizolon;Gipromelloza;Atsiklovir;Valatsiklovir
sleepdisorders|G47.0|Melatonin;Doksilamin;Valeriana;Zopiklon;Zolpidem
anxiety|F41.1|Sertralin;Essitalopram;Paroksetin;Venlafaksin;Duloksetin;Buspiron;Gidroksizin;Etifoksin
panicdisorder|F41.0|Sertralin;Essitalopram;Paroksetin;Fluoksetin;Venlafaksin
depression|F32.9|Sertralin;Essitalopram;Fluoksetin;Paroksetin;Venlafaksin;Duloksetin;Mirtazapin;Bupropion;Vortioksetin
posttraumaticstressdisorder|F43.1|Sertralin;Paroksetin;Fluoksetin;Venlafaksin
pinkeye|H10.9|Gipromelloza;Sulfatsetamid;Ofloksatsin;Moksifloksatsin;Tobramitsin;Olopatadin
cataract|H26.9|
glaucoma|H40.9|Latanoprost;Timolol;Travoprost;Bimatoprost;Dorzolamid;Brinzolamid;Brimonidin;Pilokarpin
eyediseases|H57.9|Gipromelloza;Natriy gialuronat
refractiveerrors|H52.7|
maculardegeneration|H35.3|Ranibizumab;Aflibersept
retinaldisorders|H35.9|
eyeinfections|H44.0|Ofloksatsin;Moksifloksatsin;Levofloksatsin;Tobramitsin;Sulfatsetamid
earinfections|H66.9|Paratsetamol;Ibuprofen;Amoksitsillin;Amoksitsillin+klavulan kislotasi;Sefuroksim;Azitromitsin;Ofloksatsin
hearingdisordersanddeafness|H91.9|
tinnitus|H93.1|Betagistin
commoncold|J00|Paratsetamol;Ibuprofen;Dengiz suvi;Ksilometazolin;Oksimetazolin;Benzidamin;Ambroksol
flu|J11.1|Oseltamivir;Paratsetamol;Ibuprofen;Zanamivir;Dengiz suvi;Ambroksol;Regidratatsiya tuzlari
covid19coronavirusdisease2019|U07.1|Paratsetamol;Ibuprofen;Molnupiravir;Remdesivir
sinusitis|J32.9|Dengiz suvi;Ksilometazolin;Mometazon;Paratsetamol;Ibuprofen;Amoksitsillin;Amoksitsillin+klavulan kislotasi
hayfever|J30.1|Setirizin;Loratadin;Levosetirizin;Dezloratadin;Feksofenadin;Mometazon;Flutikazon;Azelastin;Olopatadin;Montelukast
noseinjuriesanddisorders|J34.8|Paratsetamol;Dengiz suvi
sorethroat|J02.9|Paratsetamol;Ibuprofen;Benzidamin;Xlorgeksidin;Geksetidin;Ambazon;Lizotsim+piridoksin
tonsillitis|J03.9|Paratsetamol;Ibuprofen;Amoksitsillin;Fenoksimetilpenitsillin;Sefaleksin;Azitromitsin;Klaritromitsin;Benzidamin;Xlorgeksidin
throatdisorders|J39.2|Benzidamin;Xlorgeksidin;Ambazon
whoopingcough|A37.9|Azitromitsin;Klaritromitsin;Eritromitsin;Ko-trimoksazol
measles|B05.9|Paratsetamol;Retinol;Regidratatsiya tuzlari
chickenpox|B01.9|Paratsetamol;Atsiklovir;Setirizin;Brilliant yashili
rubella|B06.9|Paratsetamol
mumps|B26.9|Paratsetamol;Ibuprofen
tuberculosis|A16.9|Izoniazid;Rifampitsin;Pirazinamid;Etambutol;Piridoksin
pneumonia|J18.9|Amoksitsillin;Amoksitsillin+klavulan kislotasi;Azitromitsin;Klaritromitsin;Levofloksatsin;Moksifloksatsin;Seftriakson;Doksitsiklin;Paratsetamol
acutebronchitis|J20.9|Paratsetamol;Ambroksol;Atsetilsistein;Karbotsistein;Butamirat;Salbutamol
chronicbronchitis|J42|Atsetilsistein;Ambroksol;Karbotsistein;Salbutamol;Ipratropiy bromid;Tiotropiy bromid
asthma|J45.9|Salbutamol;Budesonid;Budesonid+formoterol;Beklometazon;Salmeterol+flutikazon;Montelukast;Fenoterol+ipratropiy
copd|J44.9|Tiotropiy bromid;Salbutamol;Ipratropiy bromid;Formoterol;Indakaterol;Glikopirroniy;Budesonid+formoterol;Roflumilast
pleuraldisorders|J94.9|
pulmonaryembolism|I26.9|
lungcancer|C34.9|
sleepapnea|G47.3|
highbloodpressure|I10|Amlodipin;Lizinopril;Enalapril;Perindopril;Lozartan;Valsartan;Telmisartan;Indapamid;Gidroxlorotiazid;Bisoprolol
lowbloodpressure|I95.9|
coronaryarterydisease|I25.9|Atsetilsalitsil kislotasi;Atorvastatin;Rozuvastatin;Bisoprolol;Nitroglitserin;Perindopril;Klopidogrel
angina|I20.9|Nitroglitserin;Bisoprolol;Metoprolol;Amlodipin;Atsetilsalitsil kislotasi;Atorvastatin;Izosorbid mononitrat;Trimetazidin;Ivabradin;Ranolazin
heartattack|I21.9|
heartfailure|I50.9|Enalapril;Perindopril;Bisoprolol;Karvedilol;Spironolakton;Furosemid;Torasemid;Dapagliflozin;Empagliflozin;Sakubitril+valsartan
arrhythmia|I49.9|Bisoprolol;Metoprolol;Amiodaron;Propafenon
atrialfibrillation|I48|Bisoprolol;Metoprolol;Apiksaban;Rivaroksaban;Dabigatran;Varfarin;Amiodaron;Digoksin
heartvalvediseases|I38|
pericardialdisorders|I31.9|Ibuprofen;Kolxitsin
atherosclerosis|I70.9|Atorvastatin;Rozuvastatin;Atsetilsalitsil kislotasi;Klopidogrel
cholesterol|E78.5|Atorvastatin;Rozuvastatin;Simvastatin;Pitavastatin;Ezetimib;Fenofibrat
varicoseveins|I83.9|Diosmin+gesperidin;Trokserutin
deepveinthrombosis|I82.9|Rivaroksaban;Apiksaban;Enoksaparin;Dabigatran;Varfarin
peripheralarterialdisease|I73.9|Atsetilsalitsil kislotasi;Klopidogrel;Atorvastatin;Silostazol
anemia|D64.9|Temir(II) sulfat;Temir(III) gidroksid polimaltozat;Temir fumarat+foliy kislota;Foliy kislotasi;Sianokobalamin
leukemia|C95.9|
lymphoma|C85.9|
bleedingdisorders|D68.9|
spleendiseases|D73.9|
stomachdisorders|K31.9|Omeprazol;Pantoprazol;Domperidon
pepticulcer|K27.9|Omeprazol;Pantoprazol;Esomeprazol;Rabeprazol;Amoksitsillin;Klaritromitsin;Metronidazol;Vismut subsitrat;Famotidin
gerd|K21.9|Omeprazol;Pantoprazol;Esomeprazol;Rabeprazol;Famotidin;Alginat natriy;Magniy gidroksid+alyuminiy gidroksid;Itoprid
indigestion|K30|Omeprazol;Famotidin;Domperidon;Itoprid;Magniy gidroksid+alyuminiy gidroksid;Simetikon;Pankreatin
foodborneillness|A05.9|Regidratatsiya tuzlari;Diosmektit;Faollashtirilgan ko‘mir;Enterosgel
gastroenteritis|A09|Regidratatsiya tuzlari;Diosmektit;Saxaromitset boulardii;Laktobakteriyalar;Ondansetron
diarrhea|K52.9|Regidratatsiya tuzlari;Diosmektit;Loperamid;Saxaromitset boulardii;Nifuroksazid;Enterosgel
constipation|K59.0|Laktuloza;Makrogol;Bisakodil;Natriy pikosulfat;Sennozidlar;Glitserin
irritablebowelsyndrome|K58.9|Mebeverin;Pinaveriy bromid;Trimebutin;Drotaverin;Loperamid;Makrogol;Simetikon
crohnsdisease|K50.9|Mesalazin;Budesonid;Prednizolon;Azatioprin;Metotreksat;Adalimumab;Infliksimab
ulcerativecolitis|K51.9|Mesalazin;Sulfasalazin;Budesonid;Prednizolon;Azatioprin;Infliksimab;Adalimumab
celiacdisease|K90.0|
lactoseintolerance|E73.9|
appendicitis|K35.8|
hemorrhoids|K64.9|Diosmin+gesperidin;Laktuloza;Makrogol;Lidokain
colorectalcancer|C18.9|
diverticulosisanddiverticulitis|K57.9|Siprofloksatsin;Metronidazol;Amoksitsillin+klavulan kislotasi;Paratsetamol
hernia|K46.9|
pinworms|B80|Mebendazol;Albendazol;Pirantel
hepatitisa|B15.9|
hepatitisb|B18.1|Entekavir;Tenofovir
hepatitisc|B18.2|Sofosbuvir;Daklatasvir;Ledipasvir+sofosbuvir;Velpatasvir+sofosbuvir
steatoticliverdisease|K76.0|
cirrhosis|K74.6|Spironolakton;Furosemid;Laktuloza;Propranolol;L-ornitin-L-aspartat;Rifaksimin
gallstones|K80.2|Ursodezoksixol kislotasi;Drotaverin;Gioskin butilbromid
gallbladderdiseases|K82.9|Drotaverin;Mebeverin;Ursodezoksixol kislotasi
pancreatitis|K85.9|Pankreatin;Drotaverin;Omeprazol
pancreaticcancer|C25.9|
diabetestype1|E10.9|Insulin glargin;Insulin aspart;Insulin lispro;Insulin degludek;Insulin detemir;Insulin glulizin;Insulin izofan
diabetestype2|E11.9|Metformin;Gliklazid;Glimepirid;Sitagliptin;Vildagliptin;Empagliflozin;Dapagliflozin;Liraglutid;Semaglutid;Pioglitazon
hypoglycemia|E16.2|Glyukoza;Glyukagon
prediabetes|R73.0|Metformin
obesity|E66.9|Orlistat;Liraglutid;Semaglutid
metabolicsyndrome|E88.8|Metformin;Atorvastatin
hypothyroidism|E03.9|Levotiroksin
hyperthyroidism|E05.9|Tiamazol;Propiltiouratsil;Propranolol
thyroiddiseases|E07.9|Levotiroksin;Kaliy yodid
thyroidcancer|C73|
cushingsyndrome|E24.9|
gout|M10.9|Kolxitsin;Naproksen;Ibuprofen;Indometatsin;Etorikoksib;Prednizolon;Allopurinol;Febuksostat
kidneystones|N20.0|Diklofenak;Ketorolak;Ibuprofen;Drotaverin;Tamsulozin;Kanefron
urinarytractinfections|N39.0|Fosfomitsin;Nitrofurantoin;Furazidin;Sefiksim;Siprofloksatsin;Levofloksatsin;Kanefron;Paratsetamol
kidneydiseases|N28.9|
chronickidneydisease|N18.9|Enalapril;Lozartan;Dapagliflozin;Empagliflozin;Furosemid
kidneyfailure|N19|
kidneycysts|N28.1|
bladderdiseases|N32.9|Kanefron;Drotaverin
urinaryincontinence|R32|Solifenatsin;Tolterodin;Oksibutinin;Mirabegron
overactivebladder|N32.8|Solifenatsin;Tolterodin;Oksibutinin;Mirabegron;Trospiy xlorid
bladdercancer|C67.9|
enlargedprostatebph|N40|Tamsulozin;Alfuzozin;Silodozin;Finasterid;Dutasterid
prostatediseases|N42.9|Tamsulozin;Siprofloksatsin;Levofloksatsin
prostatecancer|C61|
testiculardisorders|N50.9|
erectiledysfunction|N52.9|Sildenafil;Tadalafil;Vardenafil
menstruation|N92.6|Ibuprofen;Mefenam kislotasi;Naproksen;Traneksam kislotasi;Drotaverin
premenstrualsyndrome|N94.3|Ibuprofen;Magniy+B6;Fluoksetin;Sertralin
polycysticovarysyndrome|E28.2|Metformin;Letrozol;Klomifen;Etinilestradiol+drospirenon
endometriosis|N80.9|Ibuprofen;Naproksen;Dienogest;Etinilestradiol+levonorgestrel;Medroksiprogesteron
uterinefibroids|D25.9|Traneksam kislotasi;Ibuprofen;Ulipristal
ovariancysts|N83.2|Ibuprofen;Paratsetamol
vaginitis|N76.0|Metronidazol;Klindamitsin;Flukonazol;Klotrimazol;Mikonazol;Natamitsin
pelvicinflammatorydisease|N73.9|Seftriakson;Doksitsiklin;Metronidazol
menopause|N95.1|Estradiol;Estriol;Didrogesteron;Venlafaksin;Paroksetin
breastdiseases|N64.9|
breastcancer|C50.9|
cervicalcancer|C53.9|
highbloodpressureinpregnancy|O13|Metildopa;Nifedipin;Labetalol
backpain|M54.5|Paratsetamol;Ibuprofen;Naproksen;Meloksikam;Diklofenak;Etorikoksib;Tizanidin;Tolperizon
herniateddisk|M51.2|Ibuprofen;Naproksen;Meloksikam;Diklofenak;Tizanidin;Gabapentin;Pregabalin
sciatica|M54.3|Ibuprofen;Naproksen;Meloksikam;Gabapentin;Pregabalin;Tolperizon
neckinjuriesanddisorders|M54.2|Paratsetamol;Ibuprofen;Diklofenak;Tizanidin
scoliosis|M41.9|Paratsetamol;Ibuprofen
spinalstenosis|M48.0|Ibuprofen;Meloksikam;Gabapentin
spineinjuriesanddisorders|M53.9|Paratsetamol;Ibuprofen
ankylosingspondylitis|M45|Naproksen;Etorikoksib;Selekoksib;Indometatsin;Adalimumab;Etanersept
osteoarthritis|M19.9|Paratsetamol;Ibuprofen;Diklofenak;Meloksikam;Selekoksib;Etorikoksib;Glyukozamin;Xondroitin
rheumatoidarthritis|M06.9|Metotreksat;Foliy kislotasi;Leflunomid;Sulfasalazin;Gidroksixlorokin;Prednizolon;Naproksen;Adalimumab;Tofatsitinib
infectiousarthritis|M00.9|
osteoporosis|M81.9|Alendron kislotasi;Ibandron kislotasi;Zoledron kislotasi;Denosumab;Kalsiy+vitamin D3;Xolekalsiferol;Teriparatid
bursitis|M71.9|Ibuprofen;Naproksen;Diklofenak;Meloksikam
tendinitis|M77.9|Ibuprofen;Naproksen;Diklofenak;Ketoprofen
shoulderinjuriesanddisorders|M75.9|Paratsetamol;Ibuprofen;Diklofenak;Meloksikam
carpaltunnelsyndrome|G56.0|Ibuprofen;Diklofenak
kneeinjuriesanddisorders|M23.9|Paratsetamol;Ibuprofen;Diklofenak;Ketoprofen
sprainsandstrains|T14.3|Paratsetamol;Ibuprofen;Diklofenak;Ketoprofen
fractures|T14.2|Paratsetamol;Ibuprofen;Ketorolak
dislocations|T14.3|
heelinjuriesanddisorders|M77.3|Ibuprofen;Diklofenak;Naproksen
footinjuriesanddisorders|S99.9|Paratsetamol;Ibuprofen;Diklofenak
diabeticfoot|E11.5|
musclecramps|R25.2|Magniy+B6
fibromyalgia|M79.7|Duloksetin;Pregabalin;Amitriptilin;Paratsetamol
lupus|M32.9|Gidroksixlorokin;Prednizolon;Azatioprin;Metotreksat;Mikofenolat
chronicfatiguesyndrome|G93.3|
guillainbarresyndrome|G61.0|
peripheralnervedisorders|G62.9|Gabapentin;Pregabalin;Duloksetin;Amitriptilin;Alfa-lipoy kislotasi;Tiamin;Sianokobalamin
shingles|B02.9|Valatsiklovir;Atsiklovir;Famsiklovir;Paratsetamol;Ibuprofen;Gabapentin;Pregabalin
eczema|L30.9|Gidrokortizon;Mometazon;Betametazon;Takrolimus;Pimekrolimus;Vazelin;Setirizin
psoriasis|L40.9|Kalsipotriol;Betametazon;Klobetazol;Salitsil kislotasi;Metotreksat;Mochevina
acne|L70.0|Benzoil peroksid;Adapalen;Azelain kislotasi;Tretinoin;Klindamitsin;Doksitsiklin;Izotretinoin
hives|L50.9|Setirizin;Loratadin;Levosetirizin;Dezloratadin;Feksofenadin;Bilastin;Prednizolon
anaphylaxis|T78.2|
scabies|B86|Permetrin;Benzil benzoat;Ivermektin
tineainfections|B35.9|Terbinafin;Klotrimazol;Mikonazol;Ketokonazol;Bifonazol;Itrakonazol;Flukonazol
impetigo|L01.0|Mupirotsin;Fuzid kislotasi;Sefaleksin;Amoksitsillin+klavulan kislotasi
cellulitis|L03.9|Sefaleksin;Amoksitsillin+klavulan kislotasi;Klindamitsin;Sefazolin;Paratsetamol
rosacea|L71.9|Metronidazol;Azelain kislotasi;Ivermektin;Doksitsiklin
vitiligo|L80|Takrolimus;Pimekrolimus;Mometazon
skincancer|C44.9|
burns|T30.0|Dekspantenol;Sulfadiazin kumush;Paratsetamol;Ibuprofen
hairloss|L65.9|Minoksidil;Finasterid
headlice|B85.0|Permetrin;Benzil benzoat
coldsores|B00.1|Atsiklovir;Valatsiklovir
toothdecay|K02.9|Paratsetamol;Ibuprofen
gumdisease|K05.6|Xlorgeksidin;Metronidazol;Paratsetamol
cankersores|K12.0|Benzidamin;Xlorgeksidin;Lidokain
oralcancer|C06.9|
hiv|B24|Tenofovir;Lamivudin;Dolutegravir;Emtritsitabin;Efavirenz
sexuallytransmittedinfections|A64|Seftriakson;Azitromitsin;Doksitsiklin;Metronidazol;Benzatin benzilpenitsillin
malaria|B54|Artemeter+lumefantrin;Xlorokin;Primakin;Artesunat
bacterialinfections|A49.9|
salmonellainfections|A02.9|Regidratatsiya tuzlari;Siprofloksatsin;Azitromitsin;Seftriakson
tetanus|A35|
rabies|A82.9|
sepsis|A41.9|
dehydration|E86|Regidratatsiya tuzlari
heatillness|T67.9|Regidratatsiya tuzlari
hypothermia|T68|
fever|R50.9|Paratsetamol;Ibuprofen
jaundice|R17|
swallowingdisorders|R13|
`;

export const DISEASE_RX = new Map(RAW.trim().split('\n').map((line) => {
  const [page, icd10, names] = line.split('|');
  return [page, { icd10, medicines: names ? names.split(';') : [] }];
}));
