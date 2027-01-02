/**
 * Metabolic equivalents (METs): look up an activity's intensity and convert between METs, calories, time, body weight and VO2.
 *
 * 1 MET is resting energy use, taken as 3.5 mL of oxygen per kg per minute, about 1.05 kcal per kg per hour. **Not medical advice.** METs are adult averages and ignore fitness, age and skill.
 *
 * | You want | Use |
 * |---|---|
 * | Find an activity | {@link search}, {@link byCode}, {@link activities} |
 * | Calories per minute | {@link toKCal} |
 * | METs, body weight or duration from calories | {@link estimateMETs}, {@link estimateKg}, {@link estimateHours} |
 * | METs from oxygen uptake | {@link fromVO2} |
 * | A training intensity | {@link karvonen}, {@link target} |
 *
 * ## Reading MET values
 *
 * Under 3 is light, 3 to under 6 moderate, 6 and over vigorous.
 *
 * Activity data: Ainsworth et al. (2011) Compendium of Physical Activities, *Med Sci Sports Exerc* 43:1575–1581. A 2024 Compendium has since been published and is not included.
 *
 * @module
 */
import * as check from './validation.js';

/**
 * One Compendium activity: its MET value, five-digit code and description.
 *
 * This is what {@link search} and {@link byCode} return, and what {@link activities} holds. Store the `code` to refer to an activity stably.
 *
 * @example
 * const running: Readonly<met.MET>[] = search('running marathon');
 * running.every((entry) => entry.value > 6); // true
 */
export interface MET {
	/** Metabolic equivalent of the activity. */
	value: number;
	/** Five-digit compendium code. */
	code: string;
	/** Description of the activity. */
	description: string;
}

/*
MET values from the 2011 Compendium of Physical Activities: Ainsworth BE et al.,
Med Sci Sports Exerc 43(8):1575-1581.
*/

/**
 * The energy constant behind every MET conversion here: 1.05 kcal per kg per hour at 1 MET.
 *
 * It follows from 3.5 mL O2/kg/min and 5 kcal per litre of oxygen. Multiply by METs, body weight in kg and hours.
 *
 * @example
 * KCAL_PER_KG_HOUR_PER_MET * 8 * 70 * 0.5; // 294
 */
export const KCAL_PER_KG_HOUR_PER_MET = (3.5 * 5 * 60) / 1000;

/**
 * All 812 activities from the 2011 Compendium, in code order, for building pickers or filtering by intensity.
 *
 * Use {@link search} for text lookup and {@link byCode} for a known code.
 *
 * @example
 * activities.length; // 812
 * activities.filter((entry) => entry.value >= 6).length > 0; // true
 */
export const activities: MET[] = [
	{ value: 14.0, code: "01003", description: "bicycling, mountain, uphill, vigorous" },
	{ value: 16.0, code: "01004", description: "bicycling, mountain, competitive, racing" },
	{ value: 8.5, code: "01008", description: "bicycling, BMX" },
	{ value: 8.5, code: "01009", description: "bicycling, mountain, general" },
	{ value: 4.0, code: "01010", description: "bicycling, <10 mph, leisure, to work or for pleasure (Taylor Code 115)" },
	{ value: 6.8, code: "01011", description: "bicycling, to/from work, self selected pace" },
	{ value: 5.8, code: "01013", description: "bicycling, on dirt or farm road, moderate pace" },
	{ value: 7.5, code: "01015", description: "bicycling, general" },
	{ value: 3.5, code: "01018", description: "bicycling, leisure, 5.5 mph" },
	{ value: 6.8, code: "01020", description: "bicycling, 10-11.9 mph, leisure, slow, light effort" },
	{ value: 8.0, code: "01030", description: "bicycling, 12-13.9 mph, leisure, moderate effort" },
	{ value: 10.0, code: "01040", description: "bicycling, 14-15.9 mph, racing or leisure, fast, vigorous effort" },
	{ value: 12.0, code: "01050", description: "bicycling, 16-19 mph, racing/not drafting or > 19 mph drafting, very fast, racing general" },
	{ value: 15.8, code: "01060", description: "bicycling, > 20 mph, racing, not drafting" },
	{ value: 8.5, code: "01065", description: "bicycling, 12 mph, seated, hands on brake hoods or bar drops, 80 rpm" },
	{ value: 9.0, code: "01066", description: "bicycling, 12 mph, standing, hands on brake hoods, 60 rpm" },
	{ value: 5.0, code: "01070", description: "unicycling" },
	{ value: 2.3, code: "02001", description: "activity promoting video game (e.g., Wii Fit), light effort (e.g., balance, yoga)" },
	{ value: 3.8, code: "02003", description: "activity promoting video game (e.g., Wii Fit), moderate effort (e.g., aerobic, resistance)" },
	{ value: 7.2, code: "02005", description: "activity promoting video/arcade game (e.g., Exergaming, Dance Dance Revolution), vigorous effort" },
	{ value: 5.0, code: "02008", description: "army type obstacle course exercise, boot camp training program" },
	{ value: 7.0, code: "02010", description: "bicycling, stationary, general" },
	{ value: 3.5, code: "02011", description: "bicycling, stationary, 30-50 watts, very light to light effort" },
	{ value: 6.8, code: "02012", description: "bicycling, stationary, 90-100 watts, moderate to vigorous effort" },
	{ value: 8.8, code: "02013", description: "bicycling, stationary, 101-160 watts, vigorous effort" },
	{ value: 11.0, code: "02014", description: "bicycling, stationary, 161-200 watts, vigorous effort" },
	{ value: 14.0, code: "02015", description: "bicycling, stationary, 201-270 watts, very vigorous effort" },
	{ value: 4.8, code: "02017", description: "bicycling, stationary, 51-89 watts, light-to-moderate effort" },
	{ value: 8.5, code: "02019", description: "bicycling, stationary, RPM/Spin bike class" },
	{ value: 8.0, code: "02020", description: "calisthenics (e.g., push ups, sit ups, pull-ups, jumping jacks), vigorous effort" },
	{ value: 3.8, code: "02022", description: "calisthenics (e.g., push ups, sit ups, pull-ups, lunges), moderate effort" },
	{ value: 2.8, code: "02024", description: "calisthenics (e.g., situps, abdominal crunches), light effort" },
	{ value: 3.5, code: "02030", description: "calisthenics, light or moderate effort, general (example: back exercises), going up & down from floor (Taylor Code 150)" },
	{ value: 4.3, code: "02035", description: "circuit training, moderate effort" },
	{ value: 8.0, code: "02040", description: "circuit training, including kettlebells, some aerobic movement with minimal rest, general, vigorous intensity" },
	{ value: 3.5, code: "02045", description: "Curves exercise routines in women" },
	{ value: 5.0, code: "02048", description: "Elliptical trainer, moderate effort" },
	{ value: 6.0, code: "02050", description: "resistance training (weight lifting - free weight, nautilus or universal-type), power lifting or body building, vigorous effort (Taylor Code 210)" },
	{ value: 5.0, code: "02052", description: "resistance (weight) training, squats , slow or explosive effort" },
	{ value: 3.5, code: "02054", description: "resistance (weight) training, multiple exercises, 8-15 repetitions at varied resistance" },
	{ value: 5.5, code: "02060", description: "health club exercise, general (Taylor Code 160)" },
	{ value: 9.0, code: "02065", description: "stair-treadmill ergometer, general" },
	{ value: 11.0, code: "02068", description: "rope skipping, general" },
	{ value: 6.0, code: "02070", description: "rowing, stationary ergometer, general, vigorous effort" },
	{ value: 4.8, code: "02071", description: "rowing, stationary, general, moderate effort" },
	{ value: 7.0, code: "02072", description: "rowing, stationary, 100 watts, moderate effort" },
	{ value: 8.5, code: "02073", description: "rowing, stationary, 150 watts, vigorous effort" },
	{ value: 12.0, code: "02074", description: "rowing, stationary, 200 watts, very vigorous effort" },
	{ value: 6.8, code: "02080", description: "ski machine, general" },
	{ value: 11.0, code: "02085", description: "slide board exercise, general" },
	{ value: 6.0, code: "02090", description: "slimnastics, jazzercise" },
	{ value: 2.3, code: "02101", description: "stretching, mild" },
	{ value: 3.0, code: "02105", description: "pilates, general" },
	{ value: 6.8, code: "02110", description: "teaching exercise class (e.g., aerobic, water)" },
	{ value: 2.8, code: "02112", description: "therapeutic exercise ball, Fitball exercise" },
	{ value: 2.8, code: "02115", description: "upper body exercise, arm ergometer" },
	{ value: 4.3, code: "02117", description: "upper body exercise, stationary bicycle - Airdyne (arms only) 40 rpm, moderate" },
	{ value: 5.3, code: "02120", description: "water aerobics, water calisthenics, water exercise" },
	{ value: 1.3, code: "02135", description: "whirlpool, sitting" },
	{ value: 2.3, code: "02140", description: "video exercise workouts, TV conditioning programs (e.g., yoga, stretching), light effort" },
	{ value: 4.0, code: "02143", description: "video exercise workouts, TV conditioning programs (e.g., cardio-resistance), moderate effort" },
	{ value: 6.0, code: "02146", description: "video exercise workouts, TV conditioning programs (e.g., cardio-resistance), vigorous effort" },
	{ value: 2.5, code: "02150", description: "yoga, Hatha" },
	{ value: 4.0, code: "02160", description: "yoga, Power" },
	{ value: 2.0, code: "02170", description: "yoga, Nadisodhana" },
	{ value: 3.3, code: "02180", description: "yoga, Surya Namaskar" },
	{ value: 5.3, code: "02200", description: "native New Zealander physical activities (e.g., Haka Powhiri, Moteatea, Waita Tira, Whakawatea, etc.) , general, moderate effort" },
	{ value: 6.8, code: "02205", description: "native New Zealander physical activities (e.g., Haka, Taiahab), general, vigorous effort" },
	{ value: 5.0, code: "03010", description: "ballet, modern, or jazz, general, rehearsal or class" },
	{ value: 6.8, code: "03012", description: "ballet, modern, or jazz, performance, vigorous effort" },
	{ value: 4.8, code: "03014", description: "tap" },
	{ value: 7.3, code: "03015", description: "aerobic, general" },
	{ value: 7.5, code: "03016", description: "aerobic, step, with 6 - 8 inch step" },
	{ value: 9.5, code: "03017", description: "aerobic, step, with 10 - 12 inch step" },
	{ value: 5.5, code: "03018", description: "aerobic, step, with 4-inch step" },
	{ value: 8.5, code: "03019", description: "bench step class, general" },
	{ value: 5.0, code: "03020", description: "aerobic, low impact" },
	{ value: 7.3, code: "03021", description: "aerobic, high impact" },
	{ value: 10.0, code: "03022", description: "aerobic dance wearing 10-15 lb weights" },
	{ value: 4.5, code: "03025", description: "ethnic or cultural dancing (e.g., Greek, Middle Eastern, hula, salsa, merengue, bamba y plena, flamenco, belly, and swing)" },
	{ value: 5.5, code: "03030", description: "ballroom, fast (Taylor Code 125)" },
	{ value: 7.8, code: "03031", description: "general dancing (e.g., disco, folk, Irish step dancing, line dancing, polka, contra, country)" },
	{ value: 11.3, code: "03038", description: "ballroom dancing, competitive, general" },
	{ value: 3.0, code: "03040", description: "ballroom, slow (e.g., waltz, foxtrot, slow dancing, samba, tango, 19th century dance, mambo, cha cha)" },
	{ value: 5.5, code: "03050", description: "Anishinaabe Jingle Dancing" },
	{ value: 3.5, code: "03060", description: "Caribbean dance (Abakua, Beguine, Bellair, Bongo, Brukin's, Caribbean Quadrills, Dinki Mini, Gere, Gumbay, Ibo, Jonkonnu, Kumina, Oreisha, Jambu)" },
	{ value: 3.5, code: "04001", description: "fishing, general" },
	{ value: 4.5, code: "04005", description: "fishing, crab fishing" },
	{ value: 4.0, code: "04007", description: "fishing, catching fish with hands" },
	{ value: 4.3, code: "04010", description: "fishing related, digging worms, with shovel" },
	{ value: 4.0, code: "04020", description: "fishing from river bank and walking" },
	{ value: 2.0, code: "04030", description: "fishing from boat or canoe, sitting" },
	{ value: 3.5, code: "04040", description: "fishing from river bank, standing (Taylor Code 660)" },
	{ value: 6.0, code: "04050", description: "fishing in stream, in waders (Taylor Code 670)" },
	{ value: 2.0, code: "04060", description: "fishing, ice, sitting" },
	{ value: 1.8, code: "04061", description: "fishing, jog or line, standing, general" },
	{ value: 3.5, code: "04062", description: "fishing, dip net, setting net and retrieving fish, general" },
	{ value: 3.8, code: "04063", description: "fishing, set net, setting net and retrieving fish, general" },
	{ value: 3.0, code: "04064", description: "fishing, fishing wheel, setting net and retrieving fish, general" },
	{ value: 2.3, code: "04065", description: "fishing with a spear, standing" },
	{ value: 2.5, code: "04070", description: "hunting, bow and arrow, or crossbow" },
	{ value: 6.0, code: "04080", description: "hunting, deer, elk, large game (Taylor Code 170)" },
	{ value: 11.3, code: "04081", description: "hunting large game, dragging carcass" },
	{ value: 4.0, code: "04083", description: "hunting large marine animals" },
	{ value: 2.5, code: "04085", description: "hunting large game, from a hunting stand, limited walking" },
	{ value: 2.0, code: "04086", description: "hunting large game from a car, plane, or boat" },
	{ value: 2.5, code: "04090", description: "hunting, duck, wading" },
	{ value: 3.0, code: "04095", description: "hunting, flying fox, squirrel" },
	{ value: 5.0, code: "04100", description: "hunting, general" },
	{ value: 6.0, code: "04110", description: "hunting, pheasants or grouse (Taylor Code 680)" },
	{ value: 3.3, code: "04115", description: "hunting, birds" },
	{ value: 5.0, code: "04120", description: "hunting, rabbit, squirrel, prairie chick, raccoon, small game (Taylor Code 690)" },
	{ value: 3.3, code: "04123", description: "hunting, pigs, wild" },
	{ value: 2.0, code: "04124", description: "trapping game, general" },
	{ value: 9.5, code: "04125", description: "hunting, hiking with hunting gear" },
	{ value: 2.5, code: "04130", description: "pistol shooting or trap shooting, standing" },
	{ value: 2.3, code: "04140", description: "rifle exercises, shooting, lying down" },
	{ value: 2.5, code: "04145", description: "rifle exercises, shooting, kneeling or standing" },
	{ value: 3.3, code: "05010", description: "cleaning, sweeping carpet or floors, general" },
	{ value: 2.3, code: "05011", description: "cleaning, sweeping, slow, light effort" },
	{ value: 3.8, code: "05012", description: "cleaning, sweeping, slow, moderate effort" },
	{ value: 3.5, code: "05020", description: "cleaning, heavy or major (e.g. wash car, wash windows, clean garage), moderate effort" },
	{ value: 3.5, code: "05021", description: "cleaning, mopping, standing, moderate effort" },
	{ value: 3.2, code: "05022", description: "cleaning windows, washing windows, general" },
	{ value: 2.5, code: "05023", description: "mopping, standing, light effort" },
	{ value: 4.5, code: "05024", description: "polishing floors, standing, walking slowly, using electric polishing machine" },
	{ value: 2.8, code: "05025", description: "multiple household tasks all at once, light effort" },
	{ value: 3.5, code: "05026", description: "multiple household tasks all at once, moderate effort" },
	{ value: 4.3, code: "05027", description: "multiple household tasks all at once, vigorous effort" },
	{ value: 3.3, code: "05030", description: "cleaning, house or cabin, general, moderate effort" },
	{ value: 2.3, code: "05032", description: "dusting or polishing furniture, general" },
	{ value: 3.3, code: "05035", description: "kitchen activity, general, (e.g., cooking, washing dishes, cleaning up), moderate effort" },
	{ value: 2.5, code: "05040", description: "cleaning, general (straightening up, changing linen, carrying out trash, light effort" },
	{ value: 1.8, code: "05041", description: "wash dishes, standing or in general (not broken into stand/walk components)" },
	{ value: 2.5, code: "05042", description: "wash dishes, clearing dishes from table, walking, light effort" },
	{ value: 3.3, code: "05043", description: "vacuuming, general, moderate effort" },
	{ value: 3.0, code: "05044", description: "butchering animals, small" },
	{ value: 6.0, code: "05045", description: "butchering animal, large, vigorous effort" },
	{ value: 2.3, code: "05046", description: "cutting and smoking fish, drying fish or meat" },
	{ value: 4.0, code: "05048", description: "tanning hides, general" },
	{ value: 3.5, code: "05049", description: "cooking or food preparation, moderate effort" },
	{ value: 2.0, code: "05050", description: "cooking or food preparation - standing or sitting or in general (not broken into stand/walk components), manual appliances, light effort" },
	{ value: 2.5, code: "05051", description: "serving food, setting table, implied walking or standing" },
	{ value: 2.5, code: "05052", description: "cooking or food preparation, walking" },
	{ value: 2.5, code: "05053", description: "feeding household animals" },
	{ value: 2.5, code: "05055", description: "putting away groceries (e.g. carrying groceries, shopping without a grocery cart), carrying packages" },
	{ value: 7.5, code: "05056", description: "carrying groceries upstairs" },
	{ value: 3.0, code: "05057", description: "cooking Indian bread on an outside stove" },
	{ value: 2.3, code: "05060", description: "food shopping with or without a grocery cart, standing or walking" },
	{ value: 2.3, code: "05065", description: "non-food shopping, with or without a cart, standing or walking" },
	{ value: 1.8, code: "05070", description: "ironing" },
	{ value: 1.3, code: "05080", description: "knitting, sewing, light effort, wrapping presents, sitting" },
	{ value: 2.8, code: "05082", description: "sewing with a machine" },
	{ value: 2.0, code: "05090", description: "laundry, fold or hang clothes, put clothes in washer or dryer, packing suitcase, washing clothes by hand,implied standing, light effort" },
	{ value: 4.0, code: "05092", description: "laundry, hanging wash, washing clothes by hand, moderate effort" },
	{ value: 2.3, code: "05095", description: "laundry, putting away clothes, gathering clothes to pack, putting away laundry,implied walking" },
	{ value: 3.3, code: "05100", description: "making bed, changing linens" },
	{ value: 5.0, code: "05110", description: "maple syruping/sugar bushing (including carrying buckets, carrying wood)" },
	{ value: 5.8, code: "05120", description: "moving furniture, household items, carrying boxes" },
	{ value: 5.0, code: "05121", description: "moving, lifting light loads" },
	{ value: 4.8, code: "05125", description: "organizing room" },
	{ value: 3.5, code: "05130", description: "scrubbing floors, on hands and knees, scrubbing bathroom, bathtub, moderate effort" },
	{ value: 2.0, code: "05131", description: "scrubbing floors, on hands and knees, scrubbing bathroom, bathtub, light effort" },
	{ value: 6.5, code: "05132", description: "scrubbing floors, on hands and knees, scrubbing bathroom, bathtub, vigorous effort" },
	{ value: 4.0, code: "05140", description: "sweeping garage, sidewalk or outside of house" },
	{ value: 3.5, code: "05146", description: "standing, packing/unpacking boxes, occasional lifting of lightweight household items, loading or unloading items in car, moderate effort" },
	{ value: 3.0, code: "05147", description: "implied walking, putting away household items, moderate effort" },
	{ value: 2.5, code: "05148", description: "watering  plants" },
	{ value: 2.5, code: "05149", description: "building a fire inside" },
	{ value: 9.0, code: "05150", description: "moving household items upstairs, carrying boxes or furniture" },
	{ value: 2.0, code: "05160", description: "standing, light effort tasks (pump gas, change light bulb, etc.)" },
	{ value: 3.5, code: "05165", description: "walking, moderate effort tasks, non-cleaning (readying to leave, shut/lock doors, close windows, etc.)" },
	{ value: 2.2, code: "05170", description: "sitting, playing with child(ren), light effort, only active periods" },
	{ value: 2.8, code: "05171", description: "standing, playing with child(ren) light effort, only active periods" },
	{ value: 3.5, code: "05175", description: "walking/running, playing with child(ren), moderate effort, only active periods" },
	{ value: 5.8, code: "05180", description: "walking/running, playing with child(ren), vigorous effort, only active periods" },
	{ value: 3.0, code: "05181", description: "walking and carrying small child, child weighing 15 lbs or more" },
	{ value: 2.3, code: "05182", description: "walking, moderate effort tasks, non-cleaning (readying to leave, shut/lock doors, close windows, etc.)" },
	{ value: 2.0, code: "05183", description: "standing, holding child" },
	{ value: 2.5, code: "05184", description: "child care, infant, general" },
	{ value: 2.0, code: "05185", description: "child care, sitting/kneeling (e.g., dressing, bathing, grooming, feeding, occasional lifting of child), light effort, general" },
	{ value: 3.0, code: "05186", description: "child care, standing (e.g., dressing, bathing, grooming, feeding, occasional lifting of child), moderate effort" },
	{ value: 1.5, code: "05188", description: "reclining with baby" },
	{ value: 2.0, code: "05189", description: "breastfeeding, sitting or reclining" },
	{ value: 2.5, code: "05190", description: "sit, playing with animals, light effort, only active periods" },
	{ value: 2.8, code: "05191", description: "stand, playing with animals, light effort, only active periods" },
	{ value: 3.0, code: "05192", description: "walk/run, playing with animals, general, light effort, only active periods" },
	{ value: 4.0, code: "05193", description: "walk/run, playing with animals, moderate effort, only active periods" },
	{ value: 5.0, code: "05194", description: "walk/run, playing with animals, vigorous effort, only active periods" },
	{ value: 3.5, code: "05195", description: "standing, bathing dog" },
	{ value: 2.3, code: "05197", description: "animal care, household animals, general" },
	{ value: 4.0, code: "05200", description: "elder care, disabled adult, bathing, dressing, moving into and out of bed, only active periods " },
	{ value: 2.3, code: "05205", description: "elder care, disabled adult, feeding, combing hair, light effort, only active periods" },
	{ value: 3.0, code: "06010", description: "airplane repair" },
	{ value: 4.0, code: "06020", description: "automobile body work" },
	{ value: 3.3, code: "06030", description: "automobile repair, light or moderate effort" },
	{ value: 3.0, code: "06040", description: "carpentry, general, workshop (Taylor Code 620)" },
	{ value: 6.0, code: "06050", description: "carpentry, outside house, installing rain gutters (Taylor Code 640),carpentry, outside house, building a fence" },
	{ value: 3.8, code: "06052", description: "carpentry, outside house, building a fence" },
	{ value: 3.3, code: "06060", description: "carpentry, finishing or refinishing cabinets or furniture" },
	{ value: 6.0, code: "06070", description: "carpentry, sawing hardwood" },
	{ value: 4.0, code: "06072", description: "carpentry, home remodeling tasks, moderate effort" },
	{ value: 2.3, code: "06074", description: "carpentry, home remodeling tasks, light effort" },
	{ value: 5.0, code: "06080", description: "caulking, chinking log cabin" },
	{ value: 4.5, code: "06090", description: "caulking, except log cabin" },
	{ value: 5.0, code: "06100", description: "cleaning gutters" },
	{ value: 5.0, code: "06110", description: "excavating garage" },
	{ value: 5.0, code: "06120", description: "hanging storm windows" },
	{ value: 5.0, code: "06122", description: "hanging sheet rock inside house" },
	{ value: 3.0, code: "06124", description: "hammering nails" },
	{ value: 2.5, code: "06126", description: "home repair, general, light effort" },
	{ value: 4.5, code: "06127", description: "home repair, general, moderate effort" },
	{ value: 6.0, code: "06128", description: "home repair, general, vigorous effort" },
	{ value: 4.5, code: "06130", description: "laying or removing carpet" },
	{ value: 3.8, code: "06140", description: "laying tile or linoleum,repairing appliances" },
	{ value: 3.0, code: "06144", description: "repairing appliances" },
	{ value: 5.0, code: "06150", description: "painting, outside home (Taylor Code 650)" },
	{ value: 3.3, code: "06160", description: "painting inside house,wallpapering, scraping paint" },
	{ value: 4.5, code: "06165", description: "painting, (Taylor Code 630)" },
	{ value: 3.0, code: "06167", description: "plumbing, general" },
	{ value: 3.0, code: "06170", description: "put on and removal of tarp - sailboat" },
	{ value: 6.0, code: "06180", description: "roofing" },
	{ value: 4.5, code: "06190", description: "sanding floors with a power sander" },
	{ value: 4.5, code: "06200", description: "scraping and painting sailboat or powerboat" },
	{ value: 2.0, code: "06205", description: "sharpening tools" },
	{ value: 5.0, code: "06210", description: "spreading dirt with a shovel" },
	{ value: 4.5, code: "06220", description: "washing and waxing hull of sailboat or airplane" },
	{ value: 2.0, code: "06225", description: "washing and waxing car" },
	{ value: 4.5, code: "06230", description: "washing fence, painting fence, moderate effort" },
	{ value: 3.3, code: "06240", description: "wiring, tapping-splicing" },
	{ value: 1.0, code: "07010", description: "lying quietly and watching television" },
	{ value: 1.3, code: "07011", description: "lying quietly, doing nothing, lying in bed awake, listening to music (not talking or reading)" },
	{ value: 1.3, code: "07020", description: "sitting quietly and watching television" },
	{ value: 1.3, code: "07021", description: "sitting quietly, general" },
	{ value: 1.5, code: "07022", description: "sitting quietly, fidgeting, general, fidgeting hands" },
	{ value: 1.8, code: "07023", description: "sitting, fidgeting feet" },
	{ value: 1.3, code: "07024", description: "sitting, smoking" },
	{ value: 1.5, code: "07025", description: "sitting, listening to music (not talking or reading) or watching a movie in a theater" },
	{ value: 1.3, code: "07026", description: "sitting at a desk, resting head in hands" },
	{ value: 1.3, code: "07040", description: "standing quietly, standing in a line" },
	{ value: 1.8, code: "07041", description: "standing, fidgeting" },
	{ value: 1.3, code: "07050", description: "reclining, writing" },
	{ value: 1.3, code: "07060", description: "reclining, talking or talking on phone" },
	{ value: 1.3, code: "07070", description: "reclining, reading" },
	{ value: 1.0, code: "07075", description: "meditating" },
	{ value: 3.3, code: "08009", description: "carrying, loading or stacking wood, loading/unloading or carrying lumber, light-to-moderate effort" },
	{ value: 5.5, code: "08010", description: "carrying, loading or stacking wood, loading/unloading or carrying lumber" },
	{ value: 4.5, code: "08019", description: "chopping wood, splitting logs, moderate effort" },
	{ value: 6.3, code: "08020", description: "chopping wood, splitting logs, vigorous effort" },
	{ value: 3.5, code: "08025", description: "clearing light brush, thinning garden, moderate effort" },
	{ value: 6.3, code: "08030", description: "clearing brush/land, undergrowth, or ground, hauling branches, wheelbarrow chores, vigorous effort" },
	{ value: 5.0, code: "08040", description: "digging sandbox, shoveling sand" },
	{ value: 3.5, code: "08045", description: "digging, spading, filling garden, composting, light-to-moderate effort" },
	{ value: 5.0, code: "08050", description: "digging, spading, filling garden, compositing, (Taylor Code 590)" },
	{ value: 7.8, code: "08052", description: "digging, spading, filling garden, composting, vigorous effort" },
	{ value: 2.8, code: "08055", description: "driving tractor" },
	{ value: 8.3, code: "08057", description: "felling trees, large size" },
	{ value: 5.3, code: "08058", description: "felling trees, small-medium size" },
	{ value: 5.8, code: "08060", description: "gardening with heavy power tools, tilling a garden, chain saw" },
	{ value: 2.3, code: "08065", description: "gardening, using containers, older adults > 60 years" },
	{ value: 4.0, code: "08070", description: "irrigation channels, opening and closing ports" },
	{ value: 6.3, code: "08080", description: "laying crushed rock" },
	{ value: 5.0, code: "08090", description: "laying sod" },
	{ value: 5.5, code: "08095", description: "mowing lawn, general" },
	{ value: 2.5, code: "08100", description: "mowing lawn, riding mower (Taylor Code 550)" },
	{ value: 6.0, code: "08110", description: "mowing lawn, walk, hand mower (Taylor Code 570)" },
	{ value: 5.0, code: "08120", description: "mowing lawn, walk, power mower, moderate or vigorous effort" },
	{ value: 4.5, code: "08125", description: "mowing lawn, power mower, light or moderate effort (Taylor Code 590)" },
	{ value: 2.5, code: "08130", description: "operating snow blower, walking" },
	{ value: 2.0, code: "08135", description: "planting, potting, transplanting seedlings or plants, light effort" },
	{ value: 4.3, code: "08140", description: "planting seedlings, shrub, stooping, moderate effort" },
	{ value: 4.3, code: "08145", description: "planting crops or garden, stooping, moderate effort" },
	{ value: 4.5, code: "08150", description: "planting trees" },
	{ value: 3.8, code: "08160", description: "raking lawn or leaves, moderate effort" },
	{ value: 4.0, code: "08165", description: "raking lawn (Taylor Code 600)" },
	{ value: 4.0, code: "08170", description: "raking roof with snow rake" },
	{ value: 3.0, code: "08180", description: "riding snow blower" },
	{ value: 4.0, code: "08190", description: "sacking grass, leaves" },
	{ value: 5.5, code: "08192", description: "shoveling dirt or mud" },
	{ value: 5.3, code: "08195", description: "shoveling snow, by hand, moderate effort" },
	{ value: 6.0, code: "08200", description: "shovelling snow, by hand (Taylor Code 610)" },
	{ value: 7.5, code: "08202", description: "shoveling snow, by hand, vigorous effort" },
	{ value: 4.0, code: "08210", description: "trimming shrubs or trees, manual cutter" },
	{ value: 3.5, code: "08215", description: "trimming shrubs or trees, power cutter, using leaf blower, edge, moderate effort" },
	{ value: 3.0, code: "08220", description: "walking, applying fertilizer or seeding a lawn, push applicator" },
	{ value: 1.5, code: "08230", description: "watering lawn or garden, standing or walking" },
	{ value: 3.5, code: "08239", description: "weeding, cultivating garden, light-to-moderate effort" },
	{ value: 4.5, code: "08240", description: "weeding, cultivating garden (Taylor Code 580)" },
	{ value: 5.0, code: "08241", description: "weeding, cultivating garden, using a hoe, moderate-to-vigorous effort" },
	{ value: 3.8, code: "08245", description: "gardening, general, moderate effort" },
	{ value: 3.5, code: "08246", description: "picking fruit off trees, picking fruits/vegetables, moderate effort" },
	{ value: 4.5, code: "08248", description: "picking fruit off trees, gleaning fruits, picking fruits/vegetables, climbing ladder to pick fruit, vigorous effort" },
	{ value: 3.3, code: "08250", description: "implied walking/standing - picking up yard, light, picking flowers or vegetables" },
	{ value: 3.0, code: "08251", description: "walking, gathering gardening tools" },
	{ value: 5.5, code: "08255", description: "wheelbarrow, pushing garden cart or wheelbarrow" },
	{ value: 3.0, code: "08260", description: "yard work, general, light effort" },
	{ value: 4.0, code: "08261", description: "yard work, general, moderate effort" },
	{ value: 6.0, code: "08262", description: "yard work, general, vigorous effort" },
	{ value: 1.5, code: "09000", description: "board game playing, sitting" },
	{ value: 2.5, code: "09005", description: "casino gambling, standing" },
	{ value: 1.5, code: "09010", description: "card playing, sitting" },
	{ value: 1.5, code: "09013", description: "chess game, sitting" },
	{ value: 1.5, code: "09015", description: "copying documents, standing" },
	{ value: 1.8, code: "09020", description: "drawing, writing, painting, standing" },
	{ value: 1.0, code: "09025", description: "laughing, sitting" },
	{ value: 1.3, code: "09030", description: "sitting, reading, book, newspaper, etc." },
	{ value: 1.3, code: "09040", description: "sitting, writing, desk work, typing" },
	{ value: 1.0, code: "09045", description: "sitting, playing traditional video game, computer game" },
	{ value: 1.8, code: "09050", description: "standing, talking in person, on the phone, computer, or text messaging, light effort" },
	{ value: 1.5, code: "09055", description: "sitting, talking in person, on the phone, computer, or text messaging, light effort" },
	{ value: 1.3, code: "09060", description: "sitting, studying, general, including reading and/or writing, light effort" },
	{ value: 1.8, code: "09065", description: "sitting, in class, general, including note-taking or class discussion" },
	{ value: 1.8, code: "09070", description: "standing, reading" },
	{ value: 2.5, code: "09071", description: "standing, miscellaneous" },
	{ value: 1.8, code: "09075", description: "sitting, arts and crafts, carving wood, weaving, spinning wool, light effort" },
	{ value: 3.0, code: "09080", description: "sitting, arts and crafts, carving wood, weaving, spinning wool, moderate effort" },
	{ value: 2.5, code: "09085", description: "standing, arts and crafts, sand painting, carving, weaving, light effort" },
	{ value: 3.3, code: "09090", description: "standing, arts and crafts, sand painting, carving, weaving, moderate effort" },
	{ value: 3.5, code: "09095", description: "standing, arts and crafts, sand painting, carving, weaving, vigorous effort" },
	{ value: 1.8, code: "09100", description: "retreat/family reunion activities involving sitting, relaxing, talking, eating" },
	{ value: 3.0, code: "09101", description: "retreat/family reunion activities involving playing games with children" },
	{ value: 2.0, code: "09105", description: "touring/traveling/vacation involving riding in a vehicle" },
	{ value: 3.5, code: "09106", description: "touring/traveling/vacation involving walking" },
	{ value: 2.5, code: "09110", description: "camping involving standing, walking, sitting, light-to-moderate effort" },
	{ value: 1.5, code: "09115", description: "sitting at a sporting event, spectator" },
	{ value: 1.8, code: "10010", description: "accordion, sitting" },
	{ value: 2.3, code: "10020", description: "cello, sitting" },
	{ value: 2.3, code: "10030", description: "conducting orchestra, standing" },
	{ value: 3.8, code: "10040", description: "drums, sitting" },
	{ value: 3.0, code: "10045", description: "drumming (e.g., bongo, conga, benbe), moderate, sitting" },
	{ value: 2.0, code: "10050", description: "flute, sitting" },
	{ value: 1.8, code: "10060", description: "horn, standing" },
	{ value: 2.3, code: "10070", description: "piano, sitting" },
	{ value: 3.5, code: "10080", description: "trombone, standing" },
	{ value: 1.8, code: "10090", description: "trumpet, standing" },
	{ value: 2.5, code: "10100", description: "violin, sitting" },
	{ value: 1.8, code: "10110", description: "woodwind, sitting" },
	{ value: 2.0, code: "10120", description: "guitar, classical, folk, sitting" },
	{ value: 3.0, code: "10125", description: "guitar, rock and roll band, standing" },
	{ value: 4.0, code: "10130", description: "marching band, baton twirling, walking, moderate pace, general" },
	{ value: 5.5, code: "10131", description: "marching band, playing an instrument, walking, brisk pace, general" },
	{ value: 3.5, code: "10135", description: "marching band, drum major, walking" },
	{ value: 2.3, code: "11003", description: "active workstation, treadmill desk, walking" },
	{ value: 3.0, code: "11006", description: "airline flight attendant" },
	{ value: 4.0, code: "11010", description: "bakery, general, moderate effort" },
	{ value: 2.0, code: "11015", description: "bakery, light effort" },
	{ value: 2.3, code: "11020", description: "bookbinding" },
	{ value: 6.0, code: "11030", description: "building road, driving heavy machinery" },
	{ value: 2.0, code: "11035", description: "building road, directing traffic, standing" },
	{ value: 2.5, code: "11038", description: "carpentry, general, light effort" },
	{ value: 4.3, code: "11040", description: "carpentry, general, moderate effort" },
	{ value: 7.0, code: "11042", description: "carpentry, general, heavy or vigorous effort" },
	{ value: 8.0, code: "11050", description: "carrying heavy loads (e.g., bricks, tools)" },
	{ value: 8.0, code: "11060", description: "carrying moderate loads up stairs, moving boxes 25-49 lbs" },
	{ value: 4.0, code: "11070", description: "chambermaid, hotel housekeeper, making bed, cleaning bathroom, pushing cart" },
	{ value: 5.3, code: "11080", description: "coal mining, drilling coal, rock" },
	{ value: 5.0, code: "11090", description: "coal mining, erecting supports" },
	{ value: 5.5, code: "11100", description: "coal mining, general" },
	{ value: 6.3, code: "11110", description: "coal mining, shoveling coal" },
	{ value: 2.5, code: "11115", description: "cook, chef" },
	{ value: 4.0, code: "11120", description: "construction, outside, remodeling, new structures (e.g., roof repair, miscellaneous" },
	{ value: 2.3, code: "11125", description: "custodial work, light effort (e.g., cleaning sink and toilet, dusting, vacuuming, light cleaning)" },
	{ value: 3.8, code: "11126", description: "custodial work, moderate effort (e.g., electric buffer, feathering arena floors, mopping, taking out trash, vacuuming)" },
	{ value: 2.0, code: "11128", description: "driving delivery truck, taxi, shuttle bus, school bus" },
	{ value: 3.3, code: "11130", description: "electrical work (e.g., hook up wire, tapping-splicing)" },
	{ value: 1.8, code: "11135", description: "engineer (e.g., mechanical or electrical)" },
	{ value: 7.8, code: "11145", description: "farming, vigorous effort (e.g., baling hay, cleaning barn)" },
	{ value: 4.8, code: "11146", description: "farming, moderate effort (e.g., feeding animals, chasing cattle by walking and/or horseback, spreading manure, harvesting crops)" },
	{ value: 2.0, code: "11147", description: "farming, light effort (e.g., cleaning animal sheds, preparing animal feed)" },
	{ value: 2.8, code: "11170", description: "farming, driving tasks (e.g., driving tractor or harvester)" },
	{ value: 3.5, code: "11180", description: "farming, feeding small animals" },
	{ value: 4.3, code: "11190", description: "farming, feeding cattle, horses" },
	{ value: 4.3, code: "11191", description: "farming, hauling water for animals, general hauling water" },
	{ value: 4.5, code: "11192", description: "farming, taking care of animals (e.g., grooming, brushing, shearing sheep, assisting with birthing, medical care, branding), general" },
	{ value: 3.8, code: "11195", description: "farming, rice, planting, grain milling activities" },
	{ value: 3.5, code: "11210", description: "farming, milking by hand, cleaning pails, moderate effort" },
	{ value: 1.3, code: "11220", description: "farming, milking by machine, light effort" },
	{ value: 8.0, code: "11240", description: "fire fighter, general" },
	{ value: 6.8, code: "11244", description: "fire fighter, rescue victim, automobile accident, using pike pole" },
	{ value: 8.0, code: "11245", description: "fire fighter, raising and climbing ladder with full gear, simulated fire suppression" },
	{ value: 9.0, code: "11246", description: "fire fighter, hauling hoses on ground, carrying/hoisting equipment, breaking down walls, wearing full gear" },
	{ value: 3.5, code: "11247", description: "fishing, commercial, light effort" },
	{ value: 5.0, code: "11248", description: "fishing, commercial, moderate effort" },
	{ value: 7.0, code: "11249", description: "fishing, commercial, vigorous effort" },
	{ value: 17.5, code: "11250", description: "forestry, ax chopping, very fast, 1.25 kg axe, 51 blows/min, extremely vigorous effort" },
	{ value: 5.0, code: "11260", description: "forestry, ax chopping, slow, 1.25 kg axe, 19 blows/min, moderate effort" },
	{ value: 8.0, code: "11262", description: "forestry, ax chopping, fast, 1.25 kg axe, 35 blows/min, vigorous effort" },
	{ value: 4.5, code: "11264", description: "forestry, moderate effort (e.g., sawing wood with power saw, weeding, hoeing)" },
	{ value: 8.0, code: "11266", description: "forestry, vigorous effort (e.g., barking, felling, or trimming trees, carrying or stacking logs, felling trees, planting seeds, sawing lumber by hand )" },
	{ value: 4.5, code: "11370", description: "furriery" },
	{ value: 4.0, code: "11375", description: "garbage collector, walking, dumping bins into truck" },
	{ value: 1.8, code: "11378", description: "hairstylist (e.g., plaiting hair, manicure, make-up artist)" },
	{ value: 7.3, code: "11380", description: "horse grooming, including feeding, cleaning stalls, bathing, brushing, clipping, longeing and exercising horses." },
	{ value: 4.3, code: "11381", description: "horse, feeding, watering, cleaning stalls, implied walking and lifting loads" },
	{ value: 7.3, code: "11390", description: "horse racing, galloping" },
	{ value: 5.8, code: "11400", description: "horse racing, trotting" },
	{ value: 3.8, code: "11410", description: "horse racing, walking" },
	{ value: 3.0, code: "11413", description: "kitchen maid" },
	{ value: 4.0, code: "11415", description: "lawn keeper, yard work, general" },
	{ value: 3.3, code: "11418", description: "laundry worker" },
	{ value: 3.0, code: "11420", description: "locksmith" },
	{ value: 3.0, code: "11430", description: "machine tooling (e.g., machining, working sheet metal, machine fitter, operating lathe, welding) light-to-moderate effort" },
	{ value: 5.0, code: "11450", description: "machine tooling, operating punch press, moderate effort" },
	{ value: 1.8, code: "11472", description: "manager, property" },
	{ value: 2.8, code: "11475", description: "manual or unskilled labor, general, light effort" },
	{ value: 4.5, code: "11476", description: "manual or unskilled labor, general, moderate effort" },
	{ value: 6.5, code: "11477", description: "manual or unskilled labor, general, vigorous effort" },
	{ value: 4.3, code: "11480", description: "masonry, concrete, moderate effort" },
	{ value: 2.5, code: "11482", description: "masonry, concrete, light effort" },
	{ value: 4.0, code: "11485", description: "massage therapist, standing" },
	{ value: 7.5, code: "11490", description: "moving, carrying or pushing heavy objects, 75 lbs or more, only active time (e.g., desks, moving van work)" },
	{ value: 12.0, code: "11495", description: "skindiving or SCUBA diving as a frogman, Navy Seal" },
	{ value: 2.5, code: "11500", description: "operating heavy duty equipment, automated, not driving" },
	{ value: 4.5, code: "11510", description: "orange grove work, picking fruit" },
	{ value: 3.3, code: "11514", description: "painting,house, furniture, moderate effort" },
	{ value: 3.0, code: "11516", description: "plumbing activities" },
	{ value: 2.0, code: "11520", description: "printing, paper industry worker, standing" },
	{ value: 2.5, code: "11525", description: "police, directing traffic, standing" },
	{ value: 2.5, code: "11526", description: "police, driving a squad car, sitting" },
	{ value: 1.3, code: "11527", description: "police, riding in a squad car, sitting" },
	{ value: 4.0, code: "11528", description: "police, making an arrest, standing" },
	{ value: 2.3, code: "11529", description: "postal carrier, walking to deliver mail" },
	{ value: 2.0, code: "11530", description: "shoe repair, general" },
	{ value: 7.8, code: "11540", description: "shoveling, digging ditches" },
	{ value: 8.8, code: "11550", description: "shoveling, more than 16 pounds/minute, deep digging, vigorous effort" },
	{ value: 5.0, code: "11560", description: "shoveling, less than 10 pounds/minute, moderate effort" },
	{ value: 6.5, code: "11570", description: "shoveling, 10 to 15 pounds/minute, vigorous effort" },
	{ value: 1.5, code: "11580", description: "sitting tasks, light effort (e.g., office work, chemistry lab work, computer work, light assembly repair, watch repair, reading, desk work)" },
	{ value: 1.5, code: "11585", description: "sitting meetings, light effort, general, and/or with talking involved (e.g., eating at a business meeting)" },
	{ value: 2.5, code: "11590", description: "sitting tasks, moderate effort (e.g., pushing heavy levers, riding mower/forklift, crane operation)" },
	{ value: 2.8, code: "11593", description: "sitting, teaching stretching or yoga, or light effort exercise class" },
	{ value: 3.0, code: "11600", description: "standing tasks, light effort (e.g., bartending, store clerk, assembling, filing, duplicating, librarian, putting up a Christmas tree, standing and talking at work, changing clothes when teaching physical education,standing)" },
	{ value: 3.0, code: "11610", description: "standing, light/moderate effort (e.g., assemble/repair heavy parts, welding,stocking parts,auto repair,standing, packing boxes, nursing patient care)" },
	{ value: 4.5, code: "11615", description: "standing, moderate effort, lifting items continuously, 10 \\u2013 20 lbs, with limited walking or resting" },
	{ value: 3.5, code: "11620", description: "standing, moderate effort, intermittent lifting 50 lbs, hitch/twisting ropes" },
	{ value: 4.5, code: "11630", description: "standing, moderate/heavy tasks (e.g., lifting more than 50 lbs, masonry, painting, paper hanging)" },
	{ value: 5.3, code: "11708", description: "steel mill, moderate effort (e.g., fettling, forging, tipping molds)" },
	{ value: 8.3, code: "11710", description: "steel mill, vigorous effort (e.g., hand rolling, merchant mill rolling, removing slag, tending furnace)" },
	{ value: 2.3, code: "11720", description: "tailoring, cutting fabric" },
	{ value: 2.5, code: "11730", description: "tailoring, general" },
	{ value: 1.8, code: "11740", description: "tailoring, hand sewing" },
	{ value: 2.5, code: "11750", description: "tailoring, machine sewing" },
	{ value: 3.5, code: "11760", description: "tailoring, pressing" },
	{ value: 2.0, code: "11763", description: "tailoring, weaving, light effort (e.g., finishing operations, washing, dyeing, inspecting cloth, counting yards, paperwork)" },
	{ value: 4.0, code: "11765", description: "tailoring, weaving, moderate effort (e.g., spinning and weaving operations, delivering boxes of yam to spinners, loading of warp bean, pinwinding, conewinding, warping, cloth cutting)" },
	{ value: 6.5, code: "11766", description: "truck driving, loading and unloading truck, tying down load, standing, walking and carrying heavy loads" },
	{ value: 1.3, code: "11770", description: "typing, electric, manual or computer" },
	{ value: 6.3, code: "11780", description: "using heavy power tools such as pneumatic tools (e.g., jackhammers, drills)" },
	{ value: 8.0, code: "11790", description: "using heavy tools (not power) such as shovel, pick, tunnel bar, spade" },
	{ value: 2.0, code: "11791", description: "walking on job, less than 2.0 mph, very slow speed, in office or lab area" },
	{ value: 3.5, code: "11792", description: "walking on job, 3.0 mph, in office, moderate speed, not carrying anything" },
	{ value: 4.3, code: "11793", description: "walking on job, 3.5 mph, in office, brisk speed, not carrying anything" },
	{ value: 3.5, code: "11795", description: "walking on job, 2.5 mph, slow speed and carrying light objects less than 25 pounds" },
	{ value: 3.0, code: "11796", description: "walking, gathering things at work, ready to leave" },
	{ value: 3.8, code: "11797", description: "walking, 2.5 mph, slow speed, carrying heavy objects more than 25 lbs" },
	{ value: 4.5, code: "11800", description: "walking, 3.0 mph, moderately and carrying light objects less than 25 lbs" },
	{ value: 3.5, code: "11805", description: "walking, pushing a wheelchair" },
	{ value: 4.8, code: "11810", description: "walking, 3.5 mph, briskly and carrying objects less than 25 pounds" },
	{ value: 5.0, code: "11820", description: "walking or walk downstairs or standing, carrying objects about 25 to 49 pounds" },
	{ value: 6.5, code: "11830", description: "walking or walk downstairs or standing, carrying objects about 50 to 74 pounds" },
	{ value: 7.5, code: "11840", description: "walking or walk downstairs or standing, carrying objects about 75 to 99 pounds" },
	{ value: 8.5, code: "11850", description: "walking or walk downstairs or standing, carrying objects about 100 pounds or over" },
	{ value: 3.0, code: "11870", description: "working in scene shop, theater actor, backstage employee" },
	{ value: 6.0, code: "12010", description: "jog/walk combination (jogging component of less than 10 minutes) (Taylor Code 180)" },
	{ value: 7.0, code: "12020", description: "jogging, general" },
	{ value: 8.0, code: "12025", description: "jogging, in place" },
	{ value: 4.5, code: "12027", description: "jogging, on a mini-tramp" },
	{ value: 6.0, code: "12029", description: "running, 4 mph (15 min/mile)" },
	{ value: 8.3, code: "12030", description: "running, 5 mph (12 min/mile)" },
	{ value: 9.0, code: "12040", description: "running, 5.2 mph (11.5 min/mile)" },
	{ value: 9.8, code: "12050", description: "running, 6 mph (10 min/mile)" },
	{ value: 10.5, code: "12060", description: "running, 6.7 mph (9 min/mile)" },
	{ value: 11.0, code: "12070", description: "running, 7 mph (8.5 min/mile)" },
	{ value: 11.8, code: "12080", description: "running, 7.5 mph (8 min/mile)" },
	{ value: 11.8, code: "12090", description: "running, 8 mph (7.5 min/mile)" },
	{ value: 12.3, code: "12100", description: "running, 8.6 mph (7 min/mile)" },
	{ value: 12.8, code: "12110", description: "running, 9 mph (6.5 min/mile)" },
	{ value: 14.5, code: "12120", description: "running, 10 mph (6 min/mile)" },
	{ value: 16.0, code: "12130", description: "running, 11 mph (5.5 min/mile)" },
	{ value: 19.0, code: "12132", description: "running, 12 mph (5 min/mile)" },
	{ value: 19.8, code: "12134", description: "running, 13 mph (4.6 min/mile)" },
	{ value: 23.0, code: "12135", description: "running, 14 mph (4.3 min/mile)" },
	{ value: 9.0, code: "12140", description: "running, cross country" },
	{ value: 8.0, code: "12150", description: "running, (Taylor code 200)" },
	{ value: 15.0, code: "12170", description: "running, stairs, up" },
	{ value: 10.0, code: "12180", description: "running, on a track, team practice" },
	{ value: 8.0, code: "12190", description: "running, training, pushing a wheelchair or baby carrier" },
	{ value: 13.3, code: "12200", description: "running, marathon" },
	{ value: 2.3, code: "13000", description: "getting ready for bed, general, standing" },
	{ value: 1.8, code: "13009", description: "sitting on toilet, eliminating while standing or squating" },
	{ value: 1.5, code: "13010", description: "bathing, sitting" },
	{ value: 2.5, code: "13020", description: "dressing, undressing, standing or sitting" },
	{ value: 1.5, code: "13030", description: "eating, sitting" },
	{ value: 2.0, code: "13035", description: "talking and eating or eating only, standing" },
	{ value: 1.5, code: "13036", description: "taking medication, sitting or standing" },
	{ value: 2.0, code: "13040", description: "grooming, washing hands, shaving, brushing teeth, putting on make-up, sitting or standing" },
	{ value: 2.5, code: "13045", description: "hairstyling, standing" },
	{ value: 1.3, code: "13046", description: "having hair or nails done by someone else, sitting" },
	{ value: 2.0, code: "13050", description: "showering, toweling off, standing" },
	{ value: 2.8, code: "14010", description: "active, vigorous effort" },
	{ value: 1.8, code: "14020", description: "general, moderate effort" },
	{ value: 1.3, code: "14030", description: "passive, light effort, kissing, hugging" },
	{ value: 5.5, code: "15000", description: "Alaska Native Games, Eskimo Olympics, general" },
	{ value: 4.3, code: "15010", description: "archery, non-hunting" },
	{ value: 7.0, code: "15020", description: "badminton, competitive (Taylor Code 450)" },
	{ value: 5.5, code: "15030", description: "badminton, social singles and doubles, general" },
	{ value: 8.0, code: "15040", description: "basketball, game (Taylor Code 490)" },
	{ value: 6.0, code: "15050", description: "basketball, non-game, general (Taylor Code 480)" },
	{ value: 6.5, code: "15055", description: "basketball, general" },
	{ value: 7.0, code: "15060", description: "basketball, officiating (Taylor Code 500)" },
	{ value: 4.5, code: "15070", description: "basketball, shooting baskets" },
	{ value: 9.3, code: "15072", description: "basketball, drills, practice" },
	{ value: 7.8, code: "15075", description: "basketball, wheelchair" },
	{ value: 2.5, code: "15080", description: "billiards" },
	{ value: 3.0, code: "15090", description: "bowling (Taylor Code 390)" },
	{ value: 3.8, code: "15092", description: "bowling, indoor, bowling alley" },
	{ value: 12.8, code: "15100", description: "boxing, in ring, general" },
	{ value: 5.5, code: "15110", description: "boxing, punching bag" },
	{ value: 7.8, code: "15120", description: "boxing, sparring" },
	{ value: 7.0, code: "15130", description: "broomball" },
	{ value: 5.8, code: "15135", description: "children\\u2019s games, adults playing (e.g., hopscotch, 4-square, dodge ball, playground apparatus, t-ball, tetherball, marbles, jacks, arcade games), moderate effort" },
	{ value: 6.0, code: "15138", description: "cheerleading, gymnastic moves, competitive" },
	{ value: 4.0, code: "15140", description: "coaching, football, soccer, basketball, baseball, swimming, etc." },
	{ value: 8.0, code: "15142", description: "coaching, actively playing sport with players" },
	{ value: 4.8, code: "15150", description: "cricket, batting, bowling, fielding" },
	{ value: 3.3, code: "15160", description: "croquet" },
	{ value: 4.0, code: "15170", description: "curling" },
	{ value: 2.5, code: "15180", description: "darts, wall or lawn" },
	{ value: 6.0, code: "15190", description: "drag racing, pushing or driving a car" },
	{ value: 8.5, code: "15192", description: "auto racing, open wheel" },
	{ value: 6.0, code: "15200", description: "fencing" },
	{ value: 8.0, code: "15210", description: "football, competitive" },
	{ value: 8.0, code: "15230", description: "football, touch, flag, general (Taylor Code 510)" },
	{ value: 4.0, code: "15232", description: "football, touch, flag, light effort" },
	{ value: 2.5, code: "15235", description: "football or baseball, playing catch" },
	{ value: 3.0, code: "15240", description: "frisbee playing, general" },
	{ value: 8.0, code: "15250", description: "frisbee, ultimate" },
	{ value: 4.8, code: "15255", description: "golf, general" },
	{ value: 4.3, code: "15265", description: "golf, walking, carrying clubs" },
	{ value: 3.0, code: "15270", description: "golf, miniature, driving range" },
	{ value: 5.3, code: "15285", description: "golf, walking, pulling clubs" },
	{ value: 3.5, code: "15290", description: "golf, using power cart (Taylor Code 070)" },
	{ value: 3.8, code: "15300", description: "gymnastics, general" },
	{ value: 4.0, code: "15310", description: "hacky sack" },
	{ value: 12.0, code: "15320", description: "handball, general (Taylor Code 520)" },
	{ value: 8.0, code: "15330", description: "handball, team" },
	{ value: 4.0, code: "15335", description: "high ropes course, multiple elements" },
	{ value: 3.5, code: "15340", description: "hang gliding" },
	{ value: 7.8, code: "15350", description: "hockey, field" },
	{ value: 8.0, code: "15360", description: "hockey, ice, general" },
	{ value: 10.0, code: "15362", description: "hockey, ice, competitive" },
	{ value: 5.5, code: "15370", description: "horseback riding, general" },
	{ value: 4.3, code: "15375", description: "horse chores, feeding, watering, cleaning stalls, implied walking and lifting loads" },
	{ value: 4.5, code: "15380", description: "saddling, cleaning, grooming, harnessing and unharnessing horse" },
	{ value: 5.8, code: "15390", description: "horseback riding, trotting" },
	{ value: 7.3, code: "15395", description: "horseback riding, canter or gallop" },
	{ value: 3.8, code: "15400", description: "horseback riding,walking" },
	{ value: 9.0, code: "15402", description: "horseback riding, jumping" },
	{ value: 1.8, code: "15408", description: "horse cart, driving, standing or sitting" },
	{ value: 3.0, code: "15410", description: "horseshoe pitching, quoits" },
	{ value: 12.0, code: "15420", description: "jai alai" },
	{ value: 5.3, code: "15425", description: "martial arts, different types, slower pace, novice performers, practice" },
	{ value: 10.3, code: "15430", description: "martial arts, different types, moderate pace (e.g., judo, jujitsu, karate, kick boxing, tae kwan do, tai-bo, Muay Thai boxing)" },
	{ value: 4.0, code: "15440", description: "juggling" },
	{ value: 7.0, code: "15450", description: "kickball" },
	{ value: 8.0, code: "15460", description: "lacrosse" },
	{ value: 3.3, code: "15465", description: "lawn bowling, bocce ball, outdoor" },
	{ value: 4.0, code: "15470", description: "moto-cross, off-road motor sports, all-terrain vehicle, general" },
	{ value: 9.0, code: "15480", description: "orienteering" },
	{ value: 10.0, code: "15490", description: "paddleball, competitive" },
	{ value: 6.0, code: "15500", description: "paddleball, casual, general (Taylor Code 460)" },
	{ value: 8.0, code: "15510", description: "polo, on horseback" },
	{ value: 10.0, code: "15520", description: "racquetball, competitive" },
	{ value: 7.0, code: "15530", description: "racquetball, general (Taylor Code 470)" },
	{ value: 8.0, code: "15533", description: "rock or mountain climbing (Taylor Code 470) " },
	{ value: 7.5, code: "15535", description: "rock climbing, ascending rock, high difficulty" },
	{ value: 5.8, code: "15537", description: "rock climbing, ascending or traversing rock, low-to-moderate difficulty" },
	{ value: 5.0, code: "15540", description: "rock climbing, rappelling" },
	{ value: 4.0, code: "15542", description: "rodeo sports, general, light effort" },
	{ value: 5.5, code: "15544", description: "rodeo sports, general, moderate effort" },
	{ value: 7.0, code: "15546", description: "rodeo sports, general, vigorous effort" },
	{ value: 12.3, code: "15550", description: "rope jumping, fast pace, 120-160 skips/min" },
	{ value: 11.8, code: "15551", description: "rope jumping, moderate pace, 100-120 skips/min, general, 2 foot skip, plain bounce" },
	{ value: 8.8, code: "15552", description: "rope jumping, slow pace, < 100 skips/min, 2 foot skip, rhythm bounce" },
	{ value: 8.3, code: "15560", description: "rugby, union, team, competitive" },
	{ value: 6.3, code: "15562", description: "rugby, touch, non-competitive" },
	{ value: 3.0, code: "15570", description: "shuffleboard" },
	{ value: 5.0, code: "15580", description: "skateboarding, general, moderate effort" },
	{ value: 6.0, code: "15582", description: "skateboarding, competitive, vigorous effort" },
	{ value: 7.0, code: "15590", description: "skating, roller (Taylor Code 360)" },
	{ value: 7.5, code: "15591", description: "rollerblading, in-line skating, 14.4 km/h (9.0 mph), recreational pace" },
	{ value: 9.8, code: "15592", description: "rollerblading, in-line skating, 17.7 km/h (11.0 mph), moderate pace, exercise training" },
	{ value: 12.3, code: "15593", description: "rollerblading, in-line skating, 21.0 to 21.7 km/h (13.0 to 13.6 mph), fast pace, exercise training" },
	{ value: 14.0, code: "15594", description: "rollerblading, in-line skating, 24.0 km/h (15.0 mph), maximal effort" },
	{ value: 3.5, code: "15600", description: "skydiving, base jumping, bungee jumping" },
	{ value: 10.0, code: "15605", description: "soccer, competitive" },
	{ value: 7.0, code: "15610", description: "soccer, casual, general (Taylor Code 540)" },
	{ value: 5.0, code: "15620", description: "softball or baseball, fast or slow pitch, general (Taylor Code 440)" },
	{ value: 4.0, code: "15625", description: "softball, practice" },
	{ value: 4.0, code: "15630", description: "softball, officiating" },
	{ value: 6.0, code: "15640", description: "softball,pitching" },
	{ value: 3.3, code: "15645", description: "sports spectator, very excited, emotional, physically moving" },
	{ value: 12.0, code: "15650", description: "squash (Taylor Code 530)" },
	{ value: 7.3, code: "15652", description: "squash, general" },
	{ value: 4.0, code: "15660", description: "table tennis, ping pong (Taylor Code 410)" },
	{ value: 3.0, code: "15670", description: "tai chi, qi gong, general" },
	{ value: 1.5, code: "15672", description: "tai chi, qi gong, sitting, light effort" },
	{ value: 7.3, code: "15675", description: "tennis, general" },
	{ value: 6.0, code: "15680", description: "tennis, doubles (Taylor Code 430)" },
	{ value: 4.5, code: "15685", description: "tennis, doubles" },
	{ value: 8.0, code: "15690", description: "tennis, singles (Taylor Code 420)" },
	{ value: 5.0, code: "15695", description: "tennis, hitting balls, non-game play, moderate effort" },
	{ value: 3.5, code: "15700", description: "trampoline, recreational" },
	{ value: 4.5, code: "15702", description: "trampoline, competitive" },
	{ value: 4.0, code: "15710", description: "volleyball (Taylor Code 400)" },
	{ value: 6.0, code: "15711", description: "volleyball, competitive, in gymnasium" },
	{ value: 3.0, code: "15720", description: "volleyball, non-competitive, 6 - 9 member team, general" },
	{ value: 8.0, code: "15725", description: "volleyball, beach, in sand" },
	{ value: 6.0, code: "15730", description: "wrestling (one match = 5 minutes)" },
	{ value: 7.0, code: "15731", description: "wallyball, general" },
	{ value: 4.0, code: "15732", description: "track and field (e.g., shot, discus, hammer throw)" },
	{ value: 6.0, code: "15733", description: "track and field (e.g., high jump, long jump, triple jump, javelin, pole vault)" },
	{ value: 10.0, code: "15734", description: "track and field (e.g., steeplechase, hurdles)" },
	{ value: 2.5, code: "16010", description: "automobile or light truck (not a semi) driving" },
	{ value: 1.3, code: "16015", description: "riding in a car or truck" },
	{ value: 1.3, code: "16016", description: "riding in a bus or train" },
	{ value: 1.8, code: "16020", description: "flying airplane or helicopter" },
	{ value: 3.5, code: "16030", description: "motor scooter, motorcycle" },
	{ value: 6.3, code: "16035", description: "pulling rickshaw" },
	{ value: 6.0, code: "16040", description: "pushing plane in and out of hangar" },
	{ value: 2.5, code: "16050", description: "truck, semi, tractor, > 1 ton, or bus, driving" },
	{ value: 3.5, code: "16060", description: "walking for transportation, 2.8-3.2 mph, level, moderate pace, firm surface" },
	{ value: 7.0, code: "17010", description: "backpacking (Taylor Code 050)" },
	{ value: 7.8, code: "17012", description: "backpacking, hiking or organized walking with a daypack" },
	{ value: 5.0, code: "17020", description: "carrying 15 pound load (e.g. suitcase), level ground or downstairs" },
	{ value: 2.3, code: "17021", description: "carrying 15 lb child, slow walking" },
	{ value: 8.3, code: "17025", description: "carrying load upstairs, general" },
	{ value: 5.0, code: "17026", description: "carrying 1 to 15 lb load, upstairs" },
	{ value: 6.0, code: "17027", description: "carrying 16 to 24 lb load, upstairs" },
	{ value: 8.0, code: "17028", description: "carrying 25 to 49 lb load, upstairs" },
	{ value: 10.0, code: "17029", description: "carrying 50 to 74 lb load, upstairs" },
	{ value: 12.0, code: "17030", description: "carrying > 74 lb load, upstairs" },
	{ value: 3.5, code: "17031", description: "loading /unloading a car, implied walking" },
	{ value: 6.3, code: "17033", description: "climbing hills, no load" },
	{ value: 6.5, code: "17035", description: "climbing hills with 0 to 9 lb load" },
	{ value: 7.3, code: "17040", description: "climbing hills with 10 to 20 lb load" },
	{ value: 8.3, code: "17050", description: "climbing hills with 21 to 42 lb load" },
	{ value: 9.0, code: "17060", description: "climbing hills with 42+ lb load" },
	{ value: 3.5, code: "17070", description: "descending stairs" },
	{ value: 6.0, code: "17080", description: "hiking, cross country (Taylor Code 040)" },
	{ value: 5.3, code: "17082", description: "hiking or walking at a normal pace through fields and hillsides" },
	{ value: 2.5, code: "17085", description: "bird watching, slow walk" },
	{ value: 4.5, code: "17088", description: "marching, moderate speed, military, no pack" },
	{ value: 8.0, code: "17090", description: "marching rapidly, military, no pack" },
	{ value: 4.0, code: "17100", description: "pushing or pulling stroller with child or walking with children, 2.5 to 3.1 mph" },
	{ value: 3.8, code: "17105", description: "pushing a wheelchair, non-occupational" },
	{ value: 6.5, code: "17110", description: "race walking" },
	{ value: 8.0, code: "17130", description: "stair climbing, using or climbing up ladder (Taylor Code 030)" },
	{ value: 4.0, code: "17133", description: "stair climbing, slow pace" },
	{ value: 8.8, code: "17134", description: "stair climbing, fast pace" },
	{ value: 5.0, code: "17140", description: "using crutches" },
	{ value: 2.0, code: "17150", description: "walking, household" },
	{ value: 2.0, code: "17151", description: "walking, less than 2.0 mph, level, strolling, very slow" },
	{ value: 2.8, code: "17152", description: "walking, 2.0 mph, level, slow pace, firm surface" },
	{ value: 3.5, code: "17160", description: "walking for pleasure (Taylor Code 010)" },
	{ value: 2.5, code: "17161", description: "walking from house to car or bus, from car or bus to go places, from car or bus to and from the worksite" },
	{ value: 2.5, code: "17162", description: "walking to neighbor\\u2019s house or family\\u2019s house for social reasons" },
	{ value: 3.0, code: "17165", description: "walking the dog" },
	{ value: 3.0, code: "17170", description: "walking, 2.5 mph, level, firm surface" },
	{ value: 3.3, code: "17180", description: "walking, 2.5 mph, downhill" },
	{ value: 3.5, code: "17190", description: "walking, 2.8 to 3.2 mph, level, moderate pace, firm surface" },
	{ value: 4.3, code: "17200", description: "walking, 3.5 mph, level, brisk, firm surface, walking for exercise" },
	{ value: 5.3, code: "17210", description: "walking, 2.9 to 3.5 mph, uphill, 1 to 5% grade" },
	{ value: 8.0, code: "17211", description: "walking, 2.9 to 3.5 mph, uphill, 6% to 15% grade" },
	{ value: 5.0, code: "17220", description: "walking, 4.0 mph, level, firm surface, very brisk pace" },
	{ value: 7.0, code: "17230", description: "walking, 4.5 mph, level, firm surface, very, very brisk" },
	{ value: 8.3, code: "17231", description: "walking, 5.0 mph, level, firm surface" },
	{ value: 9.8, code: "17235", description: "walking, 5.0 mph, uphill, 3% grade" },
	{ value: 3.5, code: "17250", description: "walking, for pleasure, work break" },
	{ value: 4.8, code: "17260", description: "walking, grass track" },
	{ value: 4.5, code: "17262", description: "walking, normal pace, plowed field or sand" },
	{ value: 4.0, code: "17270", description: "walking, to work or class (Taylor Code 015)" },
	{ value: 2.5, code: "17280", description: "walking, to and from an outhouse" },
	{ value: 4.8, code: "17302", description: "walking, for exercise, 3.5 to 4 mph, with ski poles, Nordic walking, level, moderate pace" },
	{ value: 9.5, code: "17305", description: "walking, for exercise, 5.0 mph, with ski poles, Nordic walking, level, fast pace" },
	{ value: 6.8, code: "17310", description: "walking, for exercise, with ski poles, Nordic walking, uphill" },
	{ value: 6.0, code: "17320", description: "walking, backwards, 3.5 mph, level" },
	{ value: 8.0, code: "17325", description: "walking, backwards, 3.5 mph, uphill, 5% grade" },
	{ value: 2.5, code: "18010", description: "boating, power, driving" },
	{ value: 1.3, code: "18012", description: "boating, power, passenger, light" },
	{ value: 4.0, code: "18020", description: "canoeing, on camping trip (Taylor Code 270)" },
	{ value: 3.3, code: "18025", description: "canoeing, harvesting wild rice, knocking rice off the stalks" },
	{ value: 7.0, code: "18030", description: "canoeing, portaging" },
	{ value: 2.8, code: "18040", description: "canoeing, rowing, 2.0-3.9 mph, light effort" },
	{ value: 5.8, code: "18050", description: "canoeing, rowing, 4.0-5.9 mph, moderate effort" },
	{ value: 12.5, code: "18060", description: "canoeing, rowing, kayaking, competition, >6 mph, vigorous effort" },
	{ value: 3.5, code: "18070", description: "canoeing, rowing, for pleasure, general (Taylor Code 250)" },
	{ value: 12.0, code: "18080", description: "canoeing, rowing, in competition, or crew or sculling (Taylor Code 260)" },
	{ value: 3.0, code: "18090", description: "diving, springboard or platform" },
	{ value: 5.0, code: "18100", description: "kayaking, moderate effort" },
	{ value: 4.0, code: "18110", description: "paddle boat" },
	{ value: 3.0, code: "18120", description: "sailing, boat and board sailing, windsurfing, ice sailing, general (Taylor Code 235)" },
	{ value: 4.5, code: "18130", description: "sailing, in competition" },
	{ value: 3.3, code: "18140", description: "sailing, Sunfish/Laser/Hobby Cat, Keel boats, ocean sailing, yachting, leisure" },
	{ value: 6.0, code: "18150", description: "skiing, water or wakeboarding (Taylor Code 220)" },
	{ value: 7.0, code: "18160", description: "jet skiing, driving, in water" },
	{ value: 15.8, code: "18180", description: "skindiving, fast" },
	{ value: 11.8, code: "18190", description: "skindiving, moderate" },
	{ value: 7.0, code: "18200", description: "skindiving, scuba diving, general (Taylor Code 310)" },
	{ value: 5.0, code: "18210", description: "snorkeling (Taylor Code 310)" },
	{ value: 3.0, code: "18220", description: "surfing, body or board, general" },
	{ value: 5.0, code: "18222", description: "surfing, body or board, competitive" },
	{ value: 6.0, code: "18225", description: "paddle boarding, standing" },
	{ value: 9.8, code: "18230", description: "swimming laps, freestyle, fast, vigorous effort" },
	{ value: 5.8, code: "18240", description: "swimming laps, freestyle, front crawl, slow, light or moderate effort" },
	{ value: 9.5, code: "18250", description: "swimming, backstroke, general, training or competition" },
	{ value: 4.8, code: "18255", description: "swimming, backstroke, recreational" },
	{ value: 10.3, code: "18260", description: "swimming, breaststroke, general, training or competition" },
	{ value: 5.3, code: "18265", description: "swimming, breaststroke, recreational" },
	{ value: 13.8, code: "18270", description: "swimming, butterfly, general" },
	{ value: 10.0, code: "18280", description: "swimming, crawl, fast speed, ~75 yards/minute, vigorous effort" },
	{ value: 8.3, code: "18290", description: "swimming, crawl, medium speed, ~50 yards/minute, vigorous effort" },
	{ value: 6.0, code: "18300", description: "swimming, lake, ocean, river (Taylor Codes 280, 295)" },
	{ value: 6.0, code: "18310", description: "swimming, leisurely, not lap swimming, general" },
	{ value: 7.0, code: "18320", description: "swimming, sidestroke, general" },
	{ value: 8.0, code: "18330", description: "swimming, synchronized" },
	{ value: 9.8, code: "18340", description: "swimming, treading water, fast, vigorous effort" },
	{ value: 3.5, code: "18350", description: "swimming, treading water, moderate effort, general" },
	{ value: 2.3, code: "18352", description: "tubing, floating on a river, general" },
	{ value: 5.5, code: "18355", description: "water aerobics, water calisthenics" },
	{ value: 10.0, code: "18360", description: "water polo" },
	{ value: 3.0, code: "18365", description: "water volleyball" },
	{ value: 2.5, code: "18367", description: "water walking, light effort, slow pace" },
	{ value: 4.5, code: "18368", description: "water walking, moderate effort, moderate pace" },
	{ value: 6.8, code: "18369", description: "water walking, vigorous effort, brisk pace" },
	{ value: 5.0, code: "18370", description: "whitewater rafting, kayaking, or canoeing" },
	{ value: 5.0, code: "18380", description: "windsurfing, not pumping for speed" },
	{ value: 11.0, code: "18385", description: "windsurfing or kitesurfing, crossing trial" },
	{ value: 13.5, code: "18390", description: "windsurfing, competition, pumping for speed" },
	{ value: 7.5, code: "19005", description: "dog sledding, mushing" },
	{ value: 2.5, code: "19006", description: "dog sledding, passenger" },
	{ value: 6.0, code: "19010", description: "moving ice house, set up/drill holes" },
	{ value: 2.0, code: "19011", description: "ice fishing, sitting" },
	{ value: 14.0, code: "19018", description: "skating, ice dancing" },
	{ value: 5.5, code: "19020", description: "skating, ice, 9 mph or less" },
	{ value: 7.0, code: "19030", description: "skating, ice, general (Taylor Code 360)" },
	{ value: 9.0, code: "19040", description: "skating, ice, rapidly, more than 9 mph, not competitive" },
	{ value: 13.3, code: "19050", description: "skating, speed, competitive" },
	{ value: 7.0, code: "19060", description: "ski jumping, climb up carrying skis" },
	{ value: 7.0, code: "19075", description: "skiing, general" },
	{ value: 6.8, code: "19080", description: "skiing, cross country, 2.5 mph, slow or light effort, ski walking" },
	{ value: 9.0, code: "19090", description: "skiing, cross country, 4.0-4.9 mph, moderate speed and effort, general" },
	{ value: 12.5, code: "19100", description: "skiing, cross country, 5.0-7.9 mph, brisk speed, vigorous effort" },
	{ value: 15.0, code: "19110", description: "skiing, cross country, >8.0 mph, elite skier, racing" },
	{ value: 15.5, code: "19130", description: "skiing, cross country, hard snow, uphill, maximum, snow mountaineering" },
	{ value: 13.3, code: "19135", description: "skiing, cross-country, skating" },
	{ value: 13.5, code: "19140", description: "skiing, cross-country, biathlon, skating technique" },
	{ value: 4.3, code: "19150", description: "skiing, downhill, alpine or snowboarding, light effort, active time only" },
	{ value: 5.3, code: "19160", description: "skiing, downhill, alpine or snowboarding, moderate effort, general, active time only" },
	{ value: 8.0, code: "19170", description: "skiing, downhill, vigorous effort, racing" },
	{ value: 12.5, code: "19175", description: "skiing, roller, elite racers" },
	{ value: 7.0, code: "19180", description: "sledding, tobogganing, bobsledding, luge (Taylor Code 370)" },
	{ value: 5.3, code: "19190", description: "snow shoeing, moderate effort" },
	{ value: 10.0, code: "19192", description: "snow shoeing, vigorous effort" },
	{ value: 3.5, code: "19200", description: "snowmobiling, driving, moderate" },
	{ value: 2.0, code: "19202", description: "snowmobiling, passenger" },
	{ value: 5.3, code: "19252", description: "snow shoveling, by hand, moderate effort" },
	{ value: 7.5, code: "19254", description: "snow shoveling, by hand, vigorous effort" },
	{ value: 2.5, code: "19260", description: "snow blower, walking and pushing" },
	{ value: 1.3, code: "20000", description: "sitting in church, in service, attending a ceremony, sitting quietly" },
	{ value: 2.0, code: "20001", description: "sitting, playing an instrument at church" },
	{ value: 1.8, code: "20005", description: "sitting in church, talking or singing, attending a ceremony, sitting, active participation" },
	{ value: 1.3, code: "20010", description: "sitting, reading religious materials at home" },
	{ value: 1.3, code: "20015", description: "standing quietly in church, attending a ceremony" },
	{ value: 2.0, code: "20020", description: "standing, singing in church, attending a ceremony, standing, active participation" },
	{ value: 1.3, code: "20025", description: "kneeling in church or at home, praying" },
	{ value: 1.8, code: "20030", description: "standing, talking in church" },
	{ value: 2.0, code: "20035", description: "walking in church" },
	{ value: 2.0, code: "20036", description: "walking, less than 2.0 mph, very slow" },
	{ value: 3.5, code: "20037", description: "walking, 3.0 mph, moderate speed, not carrying anything" },
	{ value: 4.3, code: "20038", description: "walking, 3.5 mph, brisk speed, not carrying anything" },
	{ value: 2.0, code: "20039", description: "walk/stand combination for religious purposes, usher" },
	{ value: 5.0, code: "20040", description: "praise with dance or run, spiritual dancing in church" },
	{ value: 2.5, code: "20045", description: "serving food at church" },
	{ value: 2.0, code: "20046", description: "preparing food at church" },
	{ value: 3.3, code: "20047", description: "washing dishes, cleaning kitchen at church" },
	{ value: 1.5, code: "20050", description: "eating at church" },
	{ value: 2.0, code: "20055", description: "eating/talking at church or standing eating, American Indian Feast days" },
	{ value: 3.3, code: "20060", description: "cleaning church" },
	{ value: 4.0, code: "20061", description: "general yard work at church" },
	{ value: 3.5, code: "20065", description: "standing, moderate effort (e.g., lifting heavy objects, assembling at fast rate)" },
	{ value: 4.5, code: "20095", description: "standing, moderate-to-heavy effort, manual labor, lifting \\u2265 50 lbs, heavy maintenance" },
	{ value: 1.3, code: "20100", description: "typing, electric, manual, or computer" },
	{ value: 1.5, code: "21000", description: "sitting, meeting, general, and/or with talking involved" },
	{ value: 1.5, code: "21005", description: "sitting, light office work, in general" },
	{ value: 2.5, code: "21010", description: "sitting, moderate work" },
	{ value: 2.3, code: "21015", description: "standing, light work (filing, talking, assembling)" },
	{ value: 2.0, code: "21016", description: "sitting, child care, only active periods" },
	{ value: 3.0, code: "21017", description: "standing, child care, only active periods" },
	{ value: 3.5, code: "21018", description: "walk/run play with children, moderate, only active periods" },
	{ value: 5.8, code: "21019", description: "walk/run play with children, vigorous, only active periods" },
	{ value: 3.0, code: "21020", description: "standing, light/moderate work (e.g., pack boxes, assemble/repair, set up chairs/furniture)" },
	{ value: 3.5, code: "21025", description: "standing, moderate (lifting 50 lbs., assembling at fast rate)" },
	{ value: 4.5, code: "21030", description: "standing, moderate/heavy work" },
	{ value: 1.3, code: "21035", description: "typing, electric, manual, or computer" },
	{ value: 2.0, code: "21040", description: "walking, less than 2.0 mph, very slow" },
	{ value: 3.5, code: "21045", description: "walking, 3.0 mph, moderate speed, not carrying anything" },
	{ value: 4.3, code: "21050", description: "walking, 3.5 mph, brisk speed, not carrying anything" },
	{ value: 3.5, code: "21055", description: "walking, 2.5 mph slowly and carrying objects less than 25 pounds" },
	{ value: 4.5, code: "21060", description: "walking, 3.0 mph moderately and carrying objects less than 25 pounds, pushing something" },
	{ value: 4.8, code: "21065", description: "walking, 3.5 mph, briskly and carrying objects less than 25 pounds" },
	{ value: 3.0, code: "21070", description: "walk/stand combination, for volunteer purposes" }
] as const;

const byCodeIndex = new Map<string, Readonly<MET>>(activities.map((entry) => [entry.code, entry]));

/**
 * The Compendium activity with a given five-digit code, or `null` if there is none.
 *
 * Codes are strings with leading zeros: `'01008'`, not `1008`.
 *
 * @param code - Compendium activity code.
 * @returns The activity, or `null`.
 *
 * @example
 * byCode('01008')?.value; // 8.5
 * byCode('00000'); // null
 */
export function byCode(code: string): Readonly<MET> | null {
	return byCodeIndex.get(code) ?? null;
}

/**
 * Activities whose description contains every word of a query, ignoring case.
 *
 * Words match anywhere, so `'run'` also matches "running". An empty query returns nothing.
 *
 * @param query - Words such as `"bicycling mountain"`.
 * @returns Matches in Compendium order.
 *
 * @example
 * search('bicycling mountain').length; // 3
 */
export function search(query: string): Readonly<MET>[] {
	const words = query.toLowerCase().split(/\s+/).filter(Boolean);
	if (words.length === 0) return [];
	return activities.filter((entry) => {
		const description = entry.description.toLowerCase();
		return words.every((word) => description.includes(word));
	});
}

/**
 * The average intensity of a session, from calories burned, body weight and duration.
 *
 * `METs = kcal / (1.05 × kg × hours)`. The calories should include resting metabolism (gross, not "active" calories).
 *
 * @param kcal - Energy expended in kcal.
 * @param kg - Body mass in kg.
 * @param hours - Duration in hours.
 * @returns METs.
 * @throws {RangeError} If `kg` or `hours` is not above 0, or `kcal` is negative.
 *
 * @example
 * estimateMETs(500, 70, 1); // ≈ 6.8
 */
export function estimateMETs(kcal: number, kg: number, hours: number): number {
	check.nonNegative(kcal, 'kcal');
	check.positive(kg, 'kg');
	check.positive(hours, 'hours');
	return kcal / (KCAL_PER_KG_HOUR_PER_MET * kg * hours);
}

/**
 * The body weight implied by a calorie figure, intensity and duration.
 *
 * `kg = kcal / (1.05 × METs × hours)`. Useful mainly to check the assumption inside a calorie figure from a device.
 *
 * @param kcal - Energy expended in kcal.
 * @param mets - MET value.
 * @param hours - Duration in hours.
 * @returns Body mass in kg.
 *
 * @example
 * estimateKg(500, 8, 1); // ≈ 59.52
 */
export function estimateKg(kcal: number, mets: number, hours: number): number {
	check.nonNegative(kcal, 'kcal');
	check.positive(mets, 'mets');
	check.positive(hours, 'hours');
	return kcal / (KCAL_PER_KG_HOUR_PER_MET * mets * hours);
}

/**
 * How long an activity takes to burn a number of calories.
 *
 * `hours = kcal / (1.05 × METs × kg)`.
 *
 * @param kcal - Energy to expend in kcal.
 * @param mets - MET value.
 * @param kg - Body mass in kg.
 * @returns Duration in hours.
 *
 * @example
 * estimateHours(500, 8, 70); // ≈ 0.8503
 */
export function estimateHours(kcal: number, mets: number, kg: number): number {
	check.nonNegative(kcal, 'kcal');
	check.positive(mets, 'mets');
	check.positive(kg, 'kg');
	return kcal / (KCAL_PER_KG_HOUR_PER_MET * mets * kg);
}

/**
 * Energy burned per minute at a given MET value and body weight.
 *
 * `kcal/min = 1.05 × METs × kg / 60`. Multiply by minutes for a session total.
 *
 * @param mets - MET value.
 * @param weight - Body mass in kg.
 * @returns kcal per minute.
 *
 * @example
 * toKCal(8, 70); // 9.8
 */
export function toKCal(mets: number, weight: number): number {
	check.positive(mets, 'mets');
	check.positive(weight, 'weight (kg)');
	return (KCAL_PER_KG_HOUR_PER_MET * mets * weight) / 60;
}

/**
 * Converts oxygen uptake to METs by dividing by 3.5.
 *
 * Use it to express a VO2max from {@link cardiovascular.vo2} on the MET scale.
 *
 * @param vO2 - Oxygen uptake in mL/kg/min.
 * @returns METs.
 *
 * @example
 * fromVO2(35); // 10
 */
export function fromVO2(vO2: number): number {
	return check.nonNegative(vO2, 'vO2') / 3.5;
}

/**
 * Target METs at a fraction of the MET reserve, the Karvonen method applied to METs.
 *
 * `target = intensity × (max − 1) + 1`, where 1 MET is rest.
 *
 * @param mets - Maximum METs, 1 to 30.
 * @param intensity - Fraction of reserve, 0 to 1.
 * @returns Target METs.
 *
 * @example
 * karvonen(12, 0.7); // 8.7
 */
export function karvonen(mets: number, intensity: number): number {
	check.inRange(mets, 1, 30, 'mets');
	check.fraction(intensity, 'intensity');
	return intensity * (mets - 1) + 1;
}

/**
 * Target METs at a fraction of reserve, starting from VO2max.
 *
 * Equivalent to `karvonen(fromVO2(vO2Max), intensity)`. Use it to pick activities: search for those near the returned value.
 *
 * @param vO2Max - mL/kg/min.
 * @param intensity - Fraction of reserve, 0 to 1.
 * @returns Target METs.
 *
 * @example
 * target(45, 0.7); // 9.3
 */
export function target(vO2Max: number, intensity: number): number {
	return karvonen(fromVO2(vO2Max), intensity);
}
