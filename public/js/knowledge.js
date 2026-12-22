// How each of the illnesses in diseases-data.js tends to show itself. page | how common (1 rare … 3 very common)
// | symptoms with weight (1 sometimes, 2 typical, 3 telling) | usual length (a: days, c: weeks and longer)
// | pain kinds that fit | extra body areas. Written from general knowledge, NOT reviewed by a doctor.
export const KNOWLEDGE = `
headache|3|band3 sleep_bad1 anxious1||press,dull
migraine|2|one_side3 throbbing3 head_light3 head_nausea2||pulse
stroke|1|speech_weak3 face_droop3 high_bp1 old_age1 dizzy1|a
transientischemicattack|1|passing_weak3 high_bp1 old_age1 dizzy1|a
epilepsy|1|seizure3 memory1|c
meningitis|1|neck_stiff3 high_fever3 head_light1 head_nausea2 rash1|a
concussion|1|head_hit3 head_nausea2 memory2 dizzy2|a
dizzinessandvertigo|2|dizzy3 head_nausea1 ear_noise1|
alzheimersdisease|1|memory3 old_age2|c
parkinsonsdisease|1|tremor3 old_age2|c
multiplesclerosis|1|numb_parts2 eye_blur2 weakness2 urine_leak1|c
braintumors|1|morning_worse2 head_nausea2 seizure2 weight_loss1|c
bellspalsy|1|face_droop3 ear_noise1|a
sleepdisorders|2|sleep_bad3 weakness1 anxious1|c
anxiety|2|anxious3 sleep_bad2 palpit2|c
panicdisorder|1|anxious3 palpit3 breath_effort1|a
depression|2|sad3 sleep_bad2 weakness2|c
posttraumaticstressdisorder|1|trauma_stress3 sleep_bad2 anxious2|c
pinkeye|3|eye_red3 eye_pus3 itch1|a
cataract|2|eye_blur3 old_age2 eye_halo1|c
glaucoma|1|eye_halo3 eye_blur2 head_nausea1|
eyediseases|2|eye_dry3 eye_red1|c
refractiveerrors|3|eye_far3 band1|c
maculardegeneration|1|eye_centre3 old_age2|c
retinaldisorders|1|eye_flash3|a
eyeinfections|2|eye_red2 eye_pus2 fever1|a
earinfections|3|ear_hearing2 ear_pus2 fever2 runny1|a
hearingdisordersanddeafness|2|ear_hearing3 old_age1|c
tinnitus|2|ear_noise3|c
commoncold|3|runny3 sneeze2 throat_swallow2 throat_cough2 fever1|a|dull|throat lung nose
flu|3|high_fever3 fever2 muscle_ache3 chills2 dry_cough2 weakness2|a|dull|throat lung nose head
covid19coronavirusdisease2019|2|smell_loss3 fever2 dry_cough2 weakness2 breath_effort1|a||throat lung
sinusitis|2|face_press3 runny2 fever1 morning_worse1|a|press|head nose
hayfever|2|sneeze3 runny2 itch1|c||nose
noseinjuriesanddisorders|2|nose_bleed3 injury_before1 high_bp1|a||nose
sorethroat|3|throat_swallow3 fever1 throat_nodes1|a
tonsillitis|2|tonsil_white3 throat_swallow3 high_fever2 throat_nodes2|a
throatdisorders|2|hoarse3 dry_cough2|a
whoopingcough|1|whoop3 throat_cough2 cough_long2|c
measles|1|rash2 high_fever2 runny1 eye_red2 throat_cough1|a
chickenpox|2|blisters3 itch2 fever2 rash2|a
rubella|1|rash2 lumps1 fever1|a
mumps|1|lumps2 throat_nodes2 fever2|a
tuberculosis|1|cough_long3 sweat_night3 weight_loss3 fever1|c
pneumonia|2|high_fever3 lung_sputum2 chest_deep2 breath_effort2 throat_cough2 chills2|a
acutebronchitis|3|throat_cough3 lung_sputum2 wheeze1 fever1|a
chronicbronchitis|2|cough_long3 lung_sputum3 smoker2|c
asthma|2|wheeze3 breath_effort2 dry_cough1 sneeze1|c
copd|2|smoker3 breath_effort3 cough_long2 old_age1|c
pleuraldisorders|1|chest_deep3 fever1 breath_effort1|a|sharp
pulmonaryembolism|1|breath_effort3 chest_deep2 one_leg_swell3 palpit1|a|sharp
lungcancer|1|cough_long2 weight_loss3 smoker2 old_age1|c
sleepapnea|1|snore3 weakness2 morning_worse1|c
highbloodpressure|3|high_bp3 dizzy1 morning_worse1|c|press,pulse
lowbloodpressure|2|low_bp3 dizzy2 weakness2|
coronaryarterydisease|2|chest_effort3 breath_effort2 old_age2 high_bp1|c|press
angina|2|chest_effort3 old_age1 high_bp1|c|press,burn
heartattack|1|chest_effort1 breath_effort2 palpit1 old_age2 head_nausea1|a|press
heartfailure|1|breath_lying3 leg_swell3 breath_effort2|c
arrhythmia|2|palpit3 dizzy2|
atrialfibrillation|1|palpit3 old_age2 breath_effort1|
heartvalvediseases|1|breath_effort2 palpit2 leg_swell1|c
pericardialdisorders|1|chest_deep3 fever2 breath_lying1|a|sharp
atherosclerosis|2|walk_stop2 old_age2 high_bp1 smoker1|c
cholesterol|2|old_age1 weight_gain1|c
varicoseveins|2|vein_bulge3 leg_swell1|c|dull
deepveinthrombosis|1|one_leg_swell3 leg_swell1|a
peripheralarterialdisease|1|walk_stop3 smoker2 old_age1 cold_intol1|c
anemia|3|pale3 weakness3 dizzy2 breath_effort1|c
leukemia|1|bruises3 weakness2 fever2 lumps2 weight_loss2|c
lymphoma|1|lumps3 sweat_night3 weight_loss2 fever2|c
bleedingdisorders|1|bruises3 nose_bleed2 tooth_gum1|c
spleendiseases|1|weakness1 fever1 bruises1 pale1|
stomachdisorders|3|food_worse2 hunger_worse2 nausea2 bloating1||burn,dull
pepticulcer|2|hunger_worse3 heartburn1 nausea1|c|burn
gerd|3|heartburn3 food_worse2 throat_cough1|c|burn
indigestion|3|food_worse3 bloating2 nausea1|a|dull,press
foodborneillness|2|bad_food3 nausea3 diarrhea2 fever1|a
gastroenteritis|3|diarrhea3 nausea2 fever2 bad_food1|a
diarrhea|2|diarrhea3|a
constipation|3|constipation3 bloating2|
irritablebowelsyndrome|2|alternate3 relief_stool3 bloating2 anxious1|c
crohnsdisease|1|diarrhea2 weight_loss2 stool_blood1 fever1|c
ulcerativecolitis|1|stool_blood3 diarrhea2 weight_loss1|c
celiacdisease|1|bread_worse3 diarrhea2 bloating2 pale1|c
lactoseintolerance|2|milk_worse3 bloating2 diarrhea1|c
appendicitis|1|abd_moved3 abd_walk3 nausea2 fever2|a|sharp
hemorrhoids|2|anal_itch3 stool_blood2 constipation2|c
colorectalcancer|1|stool_blood2 weight_loss3 alternate2 old_age2|c
diverticulosisanddiverticulitis|1|old_age2 constipation1 fever2|a
hernia|2|bulge3 abd_walk2 overuse1|c|dull,press
pinworms|2|anal_itch3 sleep_bad1|c
hepatitisa|1|yellow3 dark_urine2 nausea2 fever2 bad_food1|a
hepatitisb|1|yellow2 dark_urine2 weakness2 sex_risk2|c
hepatitisc|1|weakness2 yellow1 sex_risk1|c
steatoticliverdisease|2|weight_gain2 weakness1 alcohol1 diabetes1|c|dull
cirrhosis|1|alcohol3 yellow2 leg_swell2 bruises1|c
gallstones|2|fat_worse3 nausea2 yellow1|a|sharp
gallbladderdiseases|2|fat_worse2 fever2 nausea2|a
pancreatitis|1|belt_pain3 nausea3 alcohol2 fat_worse1|a|sharp
pancreaticcancer|1|weight_loss3 yellow2 belt_pain1 old_age2|c
diabetestype1|1|thirst3 weight_loss2 weakness2|c
diabetestype2|3|thirst3 weight_gain1 weakness1 foot_wound1 diabetes1|c
hypoglycemia|1|diabetes2 dizzy2 palpit2 weakness2|a
prediabetes|2|weight_gain2 thirst1|c
obesity|3|weight_gain3 snore1|c
metabolicsyndrome|2|weight_gain2 high_bp2|c
hypothyroidism|2|cold_intol3 weight_gain2 weakness2 hair_fall1|c
hyperthyroidism|1|heat_intol3 weight_loss2 palpit2|c
thyroiddiseases|2|lumps2 swallow_hard1|c
thyroidcancer|1|lumps2 hoarse2 swallow_hard1|c
cushingsyndrome|1|weight_gain2 high_bp1 bruises2|c
gout|2|big_toe3 joint_swell2 alcohol1|a|sharp
kidneystones|2|kidney_spread3 urine_blood2 nausea1|a|sharp
urinarytractinfections|3|urine_pain3 urine_often3 fever1|a|burn
kidneydiseases|2|high_fever3 urine_pain1 chills2 nausea1|a|dull
chronickidneydisease|1|face_swell2 weakness2 high_bp2 diabetes1|c
kidneyfailure|1|face_swell3 dehydrated2 weakness2 nausea1|
kidneycysts|1|urine_blood1 high_bp1|c|dull
bladderdiseases|3|urine_pain3 urine_often2 urine_blood1|a|burn
urinaryincontinence|2|urine_leak3|c
overactivebladder|2|urine_often3 urine_leak2|c
bladdercancer|1|urine_blood3 smoker2 old_age2|c
enlargedprostatebph|2|urine_weak3 urine_often2 old_age3|c
prostatediseases|2|urine_pain2 urine_weak2 fever1|
prostatecancer|1|urine_weak2 old_age3 weight_loss1 urine_blood1|c
testiculardisorders|1|testicle3|
erectiledysfunction|2|erection3|c
menstruation|3|period_bad3|c
premenstrualsyndrome|3|period_before3 sad1|c
polycysticovarysyndrome|2|hair_hormone3 period_bad2|c
endometriosis|1|period_bad3 period_before1|c
uterinefibroids|2|period_bad2 bloating1 urine_often1|c
ovariancysts|2|period_bad1 bloating2|
vaginitis|3|discharge3 urine_pain1|a
pelvicinflammatorydisease|1|discharge2 fever2 sex_risk2|a
menopause|2|hot_flash3 sleep_bad1 old_age2|c
breastdiseases|2|breast_lump3 period_before1|
breastcancer|1|breast_lump3 weight_loss1 old_age1|c
cervicalcancer|1|discharge2 period_bad2 weight_loss1|c
highbloodpressureinpregnancy|1|pregnant_bp3 face_swell2|
backpain|3|move_worse3 overuse1||dull
herniateddisk|2|leg_shoot3 move_worse2 numb_parts2||sharp
sciatica|2|leg_shoot3 numb_parts2||sharp,burn
neckinjuriesanddisorders|3|move_worse2 band1 overuse1 dizzy1||dull,press
scoliosis|2|back_curve3|c
spinalstenosis|1|walk_stop2 leg_shoot2 old_age2|c
spineinjuriesanddisorders|1|back_curve2 injury_before2|
ankylosingspondylitis|1|rest_worse3 morning_stiff2|c
osteoarthritis|3|old_age3 move_worse2 joint_swell1|c|dull
rheumatoidarthritis|1|many_joints3 morning_stiff3 joint_swell2|c
infectiousarthritis|1|joint_swell3 high_fever2|a
osteoporosis|1|old_age3 back_curve2|c
bursitis|2|joint_swell2 move_worse2 overuse2|a
tendinitis|2|overuse3 move_worse3|
shoulderinjuriesanddisorders|2|move_worse3 overuse1 injury_before1|
carpaltunnelsyndrome|2|night_hand3 numb_parts2 overuse2|c|numb
kneeinjuriesanddisorders|2|injury_before3 joint_swell2 move_worse2|
sprainsandstrains|3|injury_before2 move_worse3 overuse2|a|dull,sharp
fractures|2|deform3 injury_before3 joint_swell1|a|sharp
dislocations|1|deform3 injury_before3|a|sharp
heelinjuriesanddisorders|2|heel_morning3|c
footinjuriesanddisorders|2|heel_morning1 overuse2|c
diabeticfoot|1|diabetes3 foot_wound3 numb_parts1|c
musclecramps|3|cramp3|a
fibromyalgia|1|muscle_ache3 sleep_bad2 weakness2 many_joints1|c
lupus|1|many_joints2 face_red2 weakness1 fever1 hair_fall1|c
chronicfatiguesyndrome|1|weakness3 sleep_bad2|c
guillainbarresyndrome|1|spread_up3 numb_parts2|a
peripheralnervedisorders|2|numb_parts3 diabetes2|c|numb,burn
shingles|2|band_rash3 blisters2|a|burn
eczema|3|itch3 dry_scaly3 rash1|c
psoriasis|2|silver_plaques3 dry_scaly2|c
acne|3|pimples3|c
hives|2|wheals3 itch2 rash2|a
anaphylaxis|1|allergy_swell3 wheals2|a
scabies|2|night_itch3 itch2 rash1|c
tineainfections|2|ring_rash3 itch1 dry_scaly1|c
impetigo|1|crust3 blisters1|a
cellulitis|1|hot_skin3 fever2|a
rosacea|1|face_red3 pimples1|c
vitiligo|1|white_spots3|c
skincancer|1|mole_change3 old_age1|c
burns|2|blisters2|a|burn
hairloss|3|hair_fall3|c
headlice|2|head_itch3|c
coldsores|3|mouth_sore3 blisters2|a|burn|mouth
toothdecay|3|tooth_cold3 tooth_bite2|
gumdisease|3|tooth_gum3|c
cankersores|3|mouth_sore3|a
oralcancer|1|sore_long3 mouth_sore1 smoker2|c
hiv|1|sex_risk3 weight_loss2 sweat_night1 lumps1|c
sexuallytransmittedinfections|2|sex_risk3 discharge3 urine_pain2|
malaria|1|travel3 high_fever3 chills3|a
bacterialinfections|1|raw_milk2 high_fever2 weakness2 sweat_night1 bad_food1|
salmonellainfections|2|bad_food2 diarrhea3 fever2|a
tetanus|1|dirty_wound3 cramp2 neck_stiff1|a
rabies|1|bite_animal3|a
sepsis|1|confused_ill3 high_fever2 chills2|a
dehydration|2|dehydrated3 diarrhea1 dizzy1|a
heatillness|1|heat_sun3 dizzy2 head_nausea1|a
hypothermia|1|cold_long3 memory1|a
fever|2|fever2 chills1|a
jaundice|1|yellow3 dark_urine2|
swallowingdisorders|1|swallow_hard3 old_age1|c
`;
