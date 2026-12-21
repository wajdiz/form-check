/* Exercise data: reference figures, movement definitions, programs, categories. No page access, so it can be tested in Node. */
export const IDX = {L:{s:11,e:13,w:15,h:23,k:25,a:27}, R:{s:12,e:14,w:16,h:24,k:26,a:28}};
export const TRACK = ['knee','elbow','hip','body','lean','lift','drift','raise','tilt','valgus'];
export const REF = {
  squat:{ground:null, startLabel:"Standing", workLabel:"Bottom",
    start:{H:[100,36],S:[100,62],P:[100,112],K:[126,150],A:[112,186]},
    work:{H:[124,70],S:[128,94],P:[88,126],K:[126,150],A:[112,186]}},
  pushup:{ground:142, startLabel:"Arms straight", workLabel:"Chest low",
    start:{H:[62,56],S:[80,70],E:[72,105],W:[66,140],P:[130,96],K:[170,118],A:[196,140]},
    work:{H:[64,92],S:[84,104],E:[108,126],W:[66,140],P:[130,110],K:[170,122],A:[196,140]}},
  lunge:{ground:188, startLabel:"Standing", workLabel:"Bottom",
    start:{H:[100,34],S:[100,58],P:[100,104],K:[104,146],A:[106,186],K2:[96,146],A2:[94,186]},
    work:{H:[100,52],S:[104,76],P:[100,108],K:[130,142],A:[128,186],K2:[78,178],A2:[52,186]}},
  bridge:{ground:162, startLabel:"Lying", workLabel:"Top",
    start:{H:[38,150],S:[56,152],P:[120,158],K:[160,116],A:[178,160]},
    work:{H:[38,150],S:[56,152],P:[120,92],K:[160,118],A:[178,160]}},
  hinge:{ground:188, startLabel:"Standing", workLabel:"Hips back",
    start:{H:[100,30],S:[100,54],P:[100,104],K:[104,146],A:[104,186]},
    work:{H:[160,66],S:[140,80],P:[72,112],K:[104,146],A:[104,186]}},
  curl:{ground:188, startLabel:"Arms down", workLabel:"Curled up",
    start:{H:[100,30],S:[100,56],E:[102,98],W:[104,142],P:[100,108],K:[104,146],A:[104,186]},
    work:{H:[100,30],S:[100,56],E:[102,98],W:[134,84],P:[100,108],K:[104,146],A:[104,186]}},
  press:{ground:188, startLabel:"Shoulder height", workLabel:"Overhead",
    start:{H:[100,30],S:[100,58],E:[118,78],W:[118,40],P:[100,108],K:[104,146],A:[104,186]},
    work:{H:[100,30],S:[100,58],E:[112,40],W:[118,10],P:[100,108],K:[104,146],A:[104,186]}},
  raise:{ground:188, startLabel:"Arms down", workLabel:"Shoulder height",
    start:{H:[100,30],S:[100,58],E:[98,100],W:[98,140],P:[100,108],K:[104,146],A:[104,186]},
    work:{H:[100,30],S:[100,58],E:[56,60],W:[14,60],P:[100,108],K:[104,146],A:[104,186]}},
  row:{ground:178, startLabel:"Arms out", workLabel:"Pulled in",
    start:{H:[60,50],S:[80,70],E:[132,74],W:[168,82],P:[90,126],K:[150,120],A:[160,176]},
    work:{H:[52,54],S:[70,72],E:[60,96],W:[92,94],P:[90,126],K:[150,120],A:[160,176]}},
  pulldown:{ground:182, startLabel:"Arms up", workLabel:"Bar to chest",
    start:{H:[100,40],S:[100,70],E:[120,36],W:[140,14],P:[100,120],K:[150,120],A:[152,180]},
    work:{H:[100,40],S:[100,70],E:[84,88],W:[92,60],P:[100,120],K:[150,120],A:[152,180]}},
  legpress:{ground:165, startLabel:"Knees bent", workLabel:"Pressed out",
    start:{H:[52,70],S:[64,96],P:[104,120],K:[150,90],A:[196,130]},
    work:{H:[52,70],S:[64,96],P:[104,120],K:[196,116],A:[200,160]}},
  chestpress:{ground:182, startLabel:"Hands at chest", workLabel:"Arms forward",
    start:{H:[88,44],S:[90,72],E:[110,96],W:[124,82],P:[100,124],K:[150,124],A:[150,180]},
    work:{H:[88,44],S:[90,72],E:[150,82],W:[196,82],P:[100,124],K:[150,124],A:[150,180]}}
};

Object.assign(REF, {
  pushdown:{ground:188, startLabel:"Elbows bent", workLabel:"Arms straight",
    start:{H:[100,30],S:[100,58],E:[104,98],W:[122,122],P:[100,108],K:[104,146],A:[104,186]},
    work:{H:[100,30],S:[100,58],E:[100,104],W:[100,150],P:[100,108],K:[104,146],A:[104,186]}},
  overhead:{ground:188, startLabel:"Hands behind head", workLabel:"Arms overhead",
    start:{H:[100,40],S:[100,64],E:[120,40],W:[106,14],P:[100,108],K:[104,146],A:[104,186]},
    work:{H:[100,40],S:[100,64],E:[112,24],W:[120,4],P:[100,108],K:[104,146],A:[104,186]}},
  facepull:{ground:null, startLabel:"Arms forward", workLabel:"Rope to face",
    start:{H:[80,40],S:[80,70],E:[130,74],W:[168,78],P:[80,120],K:[120,150],A:[130,186]},
    work:{H:[80,40],S:[80,70],E:[64,58],W:[96,50],P:[80,120],K:[120,150],A:[130,186]}},
  reverse:{ground:null, startLabel:"Arms forward", workLabel:"Arms wide",
    start:{H:[100,36],S:[100,62],E:[104,96],W:[120,100],P:[100,112],K:[104,150],A:[104,186]},
    work:{H:[100,36],S:[100,62],E:[60,84],W:[30,84],P:[100,112],K:[104,150],A:[104,186]}},
  legext:{ground:null, startLabel:"Knees bent", workLabel:"Legs straight",
    start:{H:[70,40],S:[80,70],P:[100,120],K:[170,120],A:[160,176]},
    work:{H:[70,40],S:[80,70],P:[100,120],K:[170,120],A:[212,120]}},
  legcurl:{ground:null, startLabel:"Legs straight", workLabel:"Heels to hips",
    start:{H:[70,40],S:[80,70],P:[100,120],K:[160,120],A:[210,130]},
    work:{H:[70,40],S:[80,70],P:[100,120],K:[160,120],A:[136,140]}},
  crunch:{ground:null, startLabel:"Sitting tall", workLabel:"Crunched",
    start:{H:[100,30],S:[100,60],P:[100,130],K:[150,120],A:[160,180]},
    work:{H:[120,50],S:[124,80],P:[100,130],K:[150,120],A:[160,180]}}
});
REF.hammer = REF.curl;
REF.incline = REF.curl;
REF.diamond = REF.pushup;

export const EX = {
  squat:{name:"Squat", group:"Body", range:[170,90], engage:v=>v<110, release:v=>v>160, primary:m=>m.knee,
    tip:"Stand sideways. Sit back and down, keep your chest up.",
    live:m=> m.lean>50 ? {text:"Keep your chest up", joints:["S","P"]} : null,
    checks:w=>[{ok:w.min.knee<=100, text:"Go a little lower"},{ok:w.max.lean<=45, text:"Keep your chest up"},{ok:w.max.valgus<=0.12, text:"Keep your knees from caving in"}]},
  pushup:{name:"Push-up", group:"Body", range:[165,85], engage:v=>v<100, release:v=>v>155, primary:m=>m.elbow,
    tip:"Stand sideways to the camera. Keep your body in one straight line.",
    live:m=> m.body<150 ? {text:"Keep your hips in line with your body", joints:["P"]} : null,
    checks:w=>[{ok:w.min.elbow<=100, text:"Lower your chest a little more"},{ok:w.min.body>=155, text:"Keep your hips in line with your body"}]},
  lunge:{name:"Lunge", group:"Body", range:[170,90], engage:v=>v<110, release:v=>v>160, primary:m=>m.knee,
    tip:"Step forward and lower until your back knee nearly touches the floor.",
    live:m=> m.lean>35 ? {text:"Keep your torso upright", joints:["S","P"]} : null,
    checks:w=>[{ok:w.min.knee<=100, text:"Go a little lower"},{ok:w.max.lean<=35, text:"Keep your torso upright"},{ok:w.max.valgus<=0.12, text:"Keep your knees from caving in"}]},
  bridge:{name:"Glute bridge", group:"Body", range:[0,0.6], engage:v=>v>0.35, release:v=>v<0.2, primary:m=>m.lift,
    tip:"Lie on your back with your feet flat. Lift your hips and squeeze at the top.",
    live:()=>null,
    checks:w=>[{ok:w.max.lift>=0.5, text:"Lift your hips higher"},{ok:w.min.knee<=120, text:"Bring your feet closer to you"}]},
  hinge:{name:"Hip hinge (deadlift or RDL)", group:"Body", range:[170,95], engage:v=>v<120, release:v=>v>160, primary:m=>m.hip,
    tip:"Push your hips back and keep your back flat. Keep the weight close to your legs.",
    live:m=> m.knee<120 ? {text:"Bend your knees less and hinge at the hips", joints:["K"]} : null,
    checks:w=>[{ok:w.min.hip<=110, text:"Hinge lower at the hips"},{ok:w.min.knee>=120, text:"Bend your knees less"}]},
  curl:{name:"Dumbbell curl", group:"Dumbbells", range:[160,40], engage:v=>v<60, release:v=>v>140, primary:m=>m.elbow,
    tip:"Keep your elbows at your sides. Curl up, then lower slowly.",
    live:m=> m.drift>0.35 ? {text:"Keep your elbows at your sides", joints:["E"]} : null,
    checks:w=>[{ok:w.min.elbow<=60, text:"Curl all the way up"},{ok:w.max.drift<=0.3, text:"Keep your elbows still at your sides"}]},
  press:{name:"Shoulder press", group:"Dumbbells", range:[90,170], engage:v=>v>160, release:v=>v<120, primary:m=>m.elbow,
    tip:"Press up until your arms are straight overhead, then lower to shoulder height.",
    live:m=> m.lean>20 ? {text:"Sit tall and keep your back upright", joints:["S","P"]} : null,
    checks:w=>[{ok:w.max.elbow>=160, text:"Press all the way up"},{ok:w.max.lean<=15, text:"Keep your back upright"}]},
  raise:{name:"Lateral raise", group:"Dumbbells", range:[15,90], engage:v=>v>70, release:v=>v<30, primary:m=>m.raise,
    tip:"Raise your arms out to the sides to shoulder height. Keep a slight bend in your elbows.",
    live:m=> m.raise>100 ? {text:"Stop at shoulder height", joints:["S"]} : null,
    checks:w=>[{ok:w.max.raise>=75, text:"Raise your arms to shoulder height"},{ok:w.min.elbow>=150, text:"Keep a slight bend in your elbows"}]},
  row:{name:"Seated row", group:"Machines", range:[160,70], engage:v=>v<95, release:v=>v>150, primary:m=>m.elbow,
    tip:"Sit tall. Pull the handle to your waist and squeeze your shoulder blades.",
    live:()=>null,
    checks:w=>[{ok:w.min.elbow<=95, text:"Pull the handle further back"},{ok:(w.max.lean-w.min.lean)<=15, text:"Keep your torso still, don't rock"}]},
  pulldown:{name:"Lat pulldown", group:"Machines", range:[160,70], engage:v=>v<95, release:v=>v>150, primary:m=>m.elbow,
    tip:"Pull the bar down to your upper chest. Keep your torso upright.",
    live:m=> m.lean>25 ? {text:"Keep your torso upright", joints:["S","P"]} : null,
    checks:w=>[{ok:w.min.elbow<=95, text:"Pull the bar down further"},{ok:w.max.lean<=20, text:"Don't lean back so far"}]},
  legpress:{name:"Leg press", group:"Machines", range:[85,165], engage:v=>v>150, release:v=>v<110, primary:m=>m.knee,
    tip:"Keep your back on the pad. Press out until your legs are nearly straight, without locking your knees.",
    live:()=>null,
    checks:w=>[{ok:w.max.valgus<=0.12, text:"Keep your knees from caving in"},{ok:w.max.knee>=155, text:"Press all the way out"},{ok:(w.max.lean-w.min.lean)<=10, text:"Keep your back on the pad"}]},
  chestpress:{name:"Chest press", group:"Machines", range:[90,170], engage:v=>v>160, release:v=>v<110, primary:m=>m.elbow,
    tip:"Keep your back on the pad. Press forward until your arms are almost straight.",
    live:()=>null,
    checks:w=>[{ok:w.max.elbow>=160, text:"Press all the way forward"},{ok:(w.max.lean-w.min.lean)<=10, text:"Keep your back on the pad"}]}
};

Object.assign(EX, {
  pushdown:{name:"Triceps rope pushdown", group:"Machines", range:[70,170], engage:v=>v>160, release:v=>v<100, primary:m=>m.elbow,
    tip:"Keep your elbows pinned at your sides. Push the rope down until your arms are straight, then return slowly.",
    live:m=> m.drift>0.35 ? {text:"Keep your elbows at your sides", joints:["E"]} : null,
    checks:w=>[{ok:w.max.elbow>=160, text:"Push all the way down until your arms are straight"},{ok:w.max.drift<=0.3, text:"Keep your elbows still at your sides"}]},
  overhead:{name:"Overhead rope triceps extension", group:"Machines", range:[60,170], engage:v=>v>160, release:v=>v<100, primary:m=>m.elbow,
    tip:"Keep your elbows close to your head. Straighten your arms overhead, then lower slowly behind your head.",
    live:m=> m.drift>0.4 ? {text:"Keep your elbows close to your head", joints:["E"]} : null,
    checks:w=>[{ok:w.max.elbow>=160, text:"Straighten your arms fully overhead"},{ok:w.max.drift<=0.35, text:"Keep your elbows close to your head"}]},
  facepull:{name:"Rope face pull", group:"Machines", range:[160,80], engage:v=>v<100, release:v=>v>150, primary:m=>m.elbow,
    tip:"Pull the rope to eye level. Keep your elbows high and wide.",
    live:()=>null,
    checks:w=>[{ok:w.min.elbow<=100, text:"Pull the rope in to your face"},{ok:w.max.drift>=0.3, text:"Keep your elbows high and wide"}]},
  reverse:{name:"Reverse cable fly", group:"Machines", range:[20,90], engage:v=>v>70, release:v=>v<35, primary:m=>m.raise,
    tip:"Keep your arms nearly straight. Sweep out to shoulder height, then return slowly.",
    live:m=> m.raise>100 ? {text:"Stop at shoulder height", joints:["S"]} : null,
    checks:w=>[{ok:w.max.raise>=75, text:"Sweep your arms out to shoulder height"},{ok:w.min.elbow>=150, text:"Keep your arms nearly straight"}]},
  legext:{name:"Leg extension", group:"Machines", range:[90,170], engage:v=>v>155, release:v=>v<120, primary:m=>m.knee,
    tip:"Sit with your back on the pad. Straighten your legs fully, pause, then lower slowly.",
    live:()=>null,
    checks:w=>[{ok:w.max.knee>=160, text:"Straighten your legs fully"},{ok:(w.max.lean-w.min.lean)<=10, text:"Keep your back on the pad"}]},
  legcurl:{name:"Seated leg curl", group:"Machines", range:[170,60], engage:v=>v<100, release:v=>v>160, primary:m=>m.knee,
    tip:"Lean forward slightly. Curl your heels back toward your seat, then return slowly.",
    live:()=>null,
    checks:w=>[{ok:w.min.knee<=70, text:"Curl your heels further back"},{ok:(w.max.lean-w.min.lean)<=12, text:"Keep your hips still on the pad"}]},
  crunch:{name:"Ab crunch machine", group:"Machines", range:[0,35], engage:v=>v>20, release:v=>v<8, primary:m=>m.lean,
    tip:"Round your spine and crunch forward. Return slowly without letting the weight drop.",
    live:()=>null,
    checks:w=>[{ok:w.max.lean>=25, text:"Crunch further forward"}]}
});
EX.hammer = {...EX.curl, name:"Hammer curl (rope or dumbbell)", tip:"Palms face each other. Keep your elbows still at your sides and curl up slowly."};
EX.incline = {...EX.curl, name:"Incline dumbbell curl", tip:"Lie back on an incline bench with arms hanging. Curl up without moving your elbows forward."};
EX.diamond = {...EX.pushup, name:"Diamond push-up", tip:"Hands close under your chest. Lower until your chest nearly touches the floor."};

/* Bodyweight library: [key, name, base movement pattern]. Each uses the base pattern's checks and stick figure. */
export const BW = [
  ["bw_bodyweight","Bodyweight squat","squat"],["bw_sumo","Sumo squat","squat"],["bw_wide","Wide-stance squat","squat"],
  ["bw_narrow","Narrow squat","squat"],["bw_tempo","Tempo squat (slow down)","squat"],["bw_pause","Squat with pause","squat"],
  ["bw_jumpsquat","Jump squat","squat"],["bw_pulse","Pulse squat","squat"],["bw_chair","Chair squat","squat"],
  ["bw_cossack","Cossack squat","squat"],["bw_pistol","Assisted pistol squat","squat"],["bw_reach","Squat with overhead reach","squat"],
  ["bw_wallsquat","Wall squat (rep version)","squat"],["bw_burpee","Burpee","squat"],["bw_tuckjump","Tuck jump","squat"],
  ["bw_boxjump","Box jump","squat"],["bw_broadjump","Broad jump","squat"],["bw_highknee","High knees","squat"],
  ["bw_reverselunge","Reverse lunge","lunge"],["bw_walklunge","Walking lunge","lunge"],["bw_splitsquat","Split squat","lunge"],
  ["bw_bulgarian","Bulgarian split squat","lunge"],["bw_lateral","Lateral lunge","lunge"],["bw_curtsy","Curtsy lunge","lunge"],
  ["bw_jumplunge","Jump lunge","lunge"],["bw_lungepulse","Lunge pulse","lunge"],["bw_stepup","Step-up","lunge"],
  ["bw_stepdown","Step-down","lunge"],["bw_skater","Skater jump","lunge"],
  ["bw_pushup","Push-up","pushup"],["bw_widepu","Wide push-up","pushup"],["bw_closepu","Close-grip push-up","pushup"],
  ["bw_decline","Decline push-up","pushup"],["bw_incline","Incline push-up","pushup"],["bw_archer","Archer push-up","pushup"],
  ["bw_clap","Clap push-up","pushup"],["bw_spider","Spiderman push-up","pushup"],["bw_shouldertap","Shoulder tap push-up","pushup"],
  ["bw_benchdip","Bench dip","pushup"],["bw_chairdip","Chair dip","pushup"],["bw_kneepu","Knee push-up","pushup"],
  ["bw_eccentric","Slow eccentric push-up","pushup"],["bw_plankpu","Plank to push-up","pushup"],["bw_handrelease","Hand-release push-up","pushup"],
  ["bw_staggered","Staggered push-up","pushup"],["bw_tuckpu","Tuck push-up","pushup"],["bw_pausepu","Push-up with pause","pushup"],
  ["bw_scappu","Scapular push-up","pushup"],["bw_bear","Bear crawl","pushup"],["bw_sprawl","Sprawl","pushup"],
  ["bw_pike","Pike push-up","press"],["bw_wallhspu","Wall handstand push-up","press"],["bw_wallpress","Wall press","press"],
  ["bw_wallslide","Wall slide","press"],
  ["bw_singlebridge","Single-leg glute bridge","bridge"],["bw_hipthrust","Hip thrust","bridge"],["bw_bridgemarch","Bridge march","bridge"],
  ["bw_donkey","Donkey kick","bridge"],["bw_fire","Fire hydrant","bridge"],["bw_kickback","Glute kickback","bridge"],
  ["bw_frogpump","Frog pump","bridge"],["bw_sidelegraise","Side-lying leg raise","bridge"],
  ["bw_goodmorning","Good morning","hinge"],["bw_srdl","Single-leg Romanian deadlift","hinge"],["bw_superman","Superman","hinge"],
  ["bw_backext","Back extension","hinge"],["bw_sumohinge","Sumo hinge","hinge"],["bw_inchworm","Inchworm","hinge"],
  ["bw_pullup","Pull-up","pulldown"],["bw_chinup","Chin-up","pulldown"],["bw_widepullup","Wide-grip pull-up","pulldown"],
  ["bw_neutralpullup","Neutral-grip pull-up","pulldown"],["bw_negpullup","Negative pull-up","pulldown"],["bw_scappull","Scapular pull-up","pulldown"],
  ["bw_invrow","Inverted row","row"],["bw_towelrow","Towel row","row"],["bw_doorrow","Door row","row"],
  ["bw_singlerow","Single-arm towel row","row"],["bw_australian","Australian pull-up","row"],["bw_bandpull","Band pull-apart","raise"],
  ["bw_yraise","Y-raise","raise"],["bw_traise","T-raise","raise"],
  ["bw_crunch","Ab crunch","crunch"],["bw_bicycle","Bicycle crunch","crunch"],["bw_reversecrunch","Reverse crunch","crunch"],
  ["bw_situp","Sit-up","crunch"],["bw_vup","V-up","crunch"],["bw_russian","Russian twist","crunch"],
  ["bw_legraise","Lying leg raise","crunch"],["bw_crosscrunch","Cross-body crunch","crunch"],["bw_toetouch","Toe touch crunch","crunch"],
  ["bw_heeltouch","Heel touch","crunch"],["bw_flutter","Flutter kick","crunch"],["bw_deadbug","Dead bug","crunch"],
  ["bw_kneetuck","Knee tuck","crunch"],["bw_sidecrunch","Side crunch","crunch"],["bw_sidebend","Side bend","crunch"],
  ["bw_hangknee","Hanging knee raise","crunch"],["bw_mountain","Mountain climber","pushup"],["bw_jumpingjack","Jumping jack","raise"],
  ["bw_starjump","Star jump","raise"],["bw_squatpress","Squat to overhead press","squat"],["bw_thruster","Bodyweight thruster","squat"]
];
export const BWBASE={};
for(const [k,name,base] of BW){
  EX[k]={...EX[base], name, group:"Bodyweight"};
  REF[k]=REF[base];
  BWBASE[k]=base;
}

/* Equipment variants: [key, name, base movement, equipment]. Each is judged with its base movement's checks, and the app says so. */
export const VARIANTS = [
  ["bb_backsquat","Barbell back squat","squat","Barbell"],["bb_frontsquat","Barbell front squat","squat","Barbell"],["bb_boxsquat","Barbell box squat","squat","Barbell"],
  ["bb_deadlift","Barbell deadlift","hinge","Barbell"],["bb_rdl","Barbell Romanian deadlift","hinge","Barbell"],["bb_sumodl","Sumo deadlift","hinge","Barbell"],
  ["bb_goodmorning","Barbell good morning","hinge","Barbell"],["bb_hipthrust","Barbell hip thrust","bridge","Barbell"],["bb_glutebridge","Barbell glute bridge","bridge","Barbell"],
  ["bb_lunge","Barbell lunge","lunge","Barbell"],["bb_splitsquat","Barbell split squat","lunge","Barbell"],["bb_ohp","Barbell overhead press","press","Barbell"],
  ["bb_pushpress","Push press","press","Barbell"],["bb_curl","Barbell curl","curl","Barbell"],["bb_ezcurl","EZ-bar curl","curl","Barbell"],
  ["bb_row","Barbell bent-over row","row","Barbell"],["bb_bench","Barbell bench press","chestpress","Barbell"],["bb_inclinebench","Incline barbell bench press","chestpress","Barbell"],
  ["bb_closegrip","Close-grip bench press","chestpress","Barbell"],["bb_skull","Skull crusher","overhead","Barbell"],
  ["db_goblet","Goblet squat","squat","Dumbbells"],["db_squat","Dumbbell squat","squat","Dumbbells"],["db_rdl","Dumbbell Romanian deadlift","hinge","Dumbbells"],
  ["db_deadlift","Dumbbell deadlift","hinge","Dumbbells"],["db_lunge","Dumbbell lunge","lunge","Dumbbells"],["db_reverselunge","Dumbbell reverse lunge","lunge","Dumbbells"],
  ["db_walklunge","Dumbbell walking lunge","lunge","Dumbbells"],["db_bulgarian","Dumbbell Bulgarian split squat","lunge","Dumbbells"],["db_stepup","Dumbbell step-up","lunge","Dumbbells"],
  ["db_bench","Dumbbell bench press","chestpress","Dumbbells"],["db_inclinebench","Incline dumbbell press","chestpress","Dumbbells"],["db_floorpress","Dumbbell floor press","chestpress","Dumbbells"],
  ["db_arnold","Arnold press","press","Dumbbells"],["db_seatedpress","Seated dumbbell press","press","Dumbbells"],["db_frontraise","Dumbbell front raise","raise","Dumbbells"],
  ["db_rearfly","Rear delt fly","reverse","Dumbbells"],["db_row","One-arm dumbbell row","row","Dumbbells"],["db_concentration","Concentration curl","curl","Dumbbells"],
  ["db_preacher","Dumbbell preacher curl","curl","Dumbbells"],["db_zottman","Zottman curl","curl","Dumbbells"],["db_kickback","Triceps kickback","pushdown","Dumbbells"],
  ["db_overheadext","Dumbbell overhead triceps extension","overhead","Dumbbells"],["db_hipthrust","Dumbbell hip thrust","bridge","Dumbbells"],
  ["cb_curl","Cable curl","curl","Cables"],["cb_barpushdown","Straight-bar pushdown","pushdown","Cables"],["cb_overhead","Cable overhead extension","overhead","Cables"],
  ["cb_row","Cable row","row","Cables"],["cb_highrow","High cable row","row","Cables"],["cb_lateral","Cable lateral raise","raise","Cables"],
  ["cb_frontraise","Cable front raise","raise","Cables"],["cb_pullthrough","Cable pull-through","hinge","Cables"],["cb_crunch","Cable crunch","crunch","Cables"],
  ["cb_press","Standing cable press","chestpress","Cables"],["cb_closepulldown","Close-grip pulldown","pulldown","Cables"],["cb_widepulldown","Wide-grip pulldown","pulldown","Cables"],
  ["cb_singlepulldown","Single-arm pulldown","pulldown","Cables"],
  ["kb_goblet","Kettlebell goblet squat","squat","Kettlebell"],["kb_sumo","Kettlebell sumo squat","squat","Kettlebell"],["kb_deadlift","Kettlebell deadlift","hinge","Kettlebell"],
  ["kb_rdl","Kettlebell Romanian deadlift","hinge","Kettlebell"],["kb_swing","Kettlebell swing","hinge","Kettlebell"],["kb_press","Kettlebell press","press","Kettlebell"],
  ["kb_row","Kettlebell row","row","Kettlebell"],["kb_lunge","Kettlebell lunge","lunge","Kettlebell"],
  ["bd_squat","Band squat","squat","Bands"],["bd_row","Band row","row","Bands"],["bd_press","Band overhead press","press","Bands"],["bd_curl","Band curl","curl","Bands"],
  ["bd_pushdown","Band pushdown","pushdown","Bands"],["bd_lateral","Band lateral raise","raise","Bands"],["bd_facepull","Band face pull","facepull","Bands"],
  ["bd_pulldown","Band pulldown","pulldown","Bands"],["bd_goodmorning","Band good morning","hinge","Bands"],["bd_chestpress","Band chest press","chestpress","Bands"],
  ["bd_glutebridge","Band glute bridge","bridge","Bands"],
  ["mc_hack","Hack squat machine","legpress","Machines"],["mc_smithsquat","Smith machine squat","squat","Machines"],["mc_smithbench","Smith machine bench press","chestpress","Machines"],
  ["mc_shoulderpress","Shoulder press machine","press","Machines"],["mc_inclinepress","Incline chest press machine","chestpress","Machines"],["mc_assistedpullup","Assisted pull-up machine","pulldown","Machines"],
  ["mc_lowrow","Low row machine","row","Machines"],["mc_tbar","T-bar row","row","Machines"],["mc_lyinglegcurl","Lying leg curl","legcurl","Machines"],
  ["mc_preacher","Preacher curl machine","curl","Machines"],["mc_backext","Back extension machine","hinge","Machines"],["mc_latraise","Lateral raise machine","raise","Machines"],
  ["mc_reardelt","Rear delt machine","reverse","Machines"]
];
for(const [k,name,base,group] of VARIANTS){
  EX[k]={...EX[base], name, group};
  REF[k]=REF[base];
  BWBASE[k]=base;
}

export const GOALS={
  muscle:{label:"Build muscle", sets:3, reps:10, rest:75, minRep:1.5},
  strength:{label:"Get stronger", sets:4, reps:5, rest:150, minRep:1.2},
  lean:{label:"Lose fat and build stamina", sets:3, reps:15, rest:40, minRep:1.0},
  general:{label:"General fitness", sets:3, reps:12, rest:60, minRep:1.2},
  technique:{label:"Learn good technique", sets:2, reps:8, rest:60, minRep:2.0}
};
export const LEVELS={beginner:"New to training", intermediate:"Training regularly", advanced:"Experienced"};
export const PLACES={gym:"Gym with machines and dumbbells", home:"Home, bodyweight only"};
/* Checks that ask for more range. Skipped when the user picks a comfortable range. */
export const ROM=/a little lower|little more|higher|Hinge lower|all the way|to shoulder height|further|fully|in to your face/;
/* Moves that are meant to be quick. No tempo check on these. */
export const FAST=/jump|burpee|high knees|jack|skater|mountain|clap|sprawl|flutter|pulse|bear crawl|swing|push press/i;

export const PROGRAMS=[
  {id:"push", place:"gym", name:"Push day", about:"Chest, shoulders and triceps.", ex:["chestpress","press","raise","pushdown"]},
  {id:"pull", place:"gym", name:"Pull day", about:"Back, rear shoulders and biceps.", ex:["pulldown","row","facepull","curl"]},
  {id:"legs", place:"gym", name:"Leg day", about:"Quads, hamstrings and glutes.", ex:["squat","legpress","hinge","legext","legcurl"]},
  {id:"fullgym", place:"gym", name:"Full body in the gym", about:"One big move per body area.", ex:["legpress","chestpress","pulldown","press","crunch"]},
  {id:"fullhome", place:"home", name:"Full body at home", about:"No equipment needed.", ex:["bw_bodyweight","bw_pushup","bw_hipthrust","bw_reverselunge","bw_crunch"]},
  {id:"lowerhome", place:"home", name:"Lower body at home", about:"Legs and glutes with bodyweight.", ex:["bw_bodyweight","bw_splitsquat","bw_goodmorning","bw_singlebridge"]},
  {id:"upperhome", place:"home", name:"Upper body at home", about:"Chest, shoulders, triceps and back.", ex:["bw_pushup","bw_pike","bw_benchdip","bw_superman"]},
  {id:"starter", place:"home", name:"First week starter", about:"Gentle versions to learn the patterns.", ex:["bw_chair","bw_kneepu","bridge","bw_deadbug"]},
  {id:"cardio", place:"home", name:"Quick conditioning", about:"Fast moves to raise your heart rate.", ex:["bw_jumpsquat","bw_mountain","bw_jumpingjack","bw_burpee"]}
];
export const EQUIP_LABEL={Body:"Bodyweight",Bodyweight:"Bodyweight",Dumbbells:"Dumbbell",Machines:"Machine",Barbell:"Barbell",Cables:"Cable",Kettlebell:"Kettlebell",Bands:"Band"};
export const CAT_OF={squat:"Legs & glutes",lunge:"Legs & glutes",bridge:"Legs & glutes",hinge:"Legs & glutes",legpress:"Legs & glutes",legext:"Legs & glutes",legcurl:"Legs & glutes",
  pushup:"Chest & triceps",chestpress:"Chest & triceps",diamond:"Chest & triceps",pushdown:"Arms",overhead:"Arms",curl:"Arms",hammer:"Arms",incline:"Arms",
  pulldown:"Back",row:"Back",press:"Shoulders",raise:"Shoulders",facepull:"Shoulders",reverse:"Shoulders",crunch:"Core"};
export const CAT_FIX={bw_superman:"Back",bw_backext:"Back",bw_scappull:"Back",bw_pike:"Shoulders",bw_wallhspu:"Shoulders",bw_wallpress:"Shoulders",bw_wallslide:"Shoulders",
  bw_bandpull:"Shoulders",bw_yraise:"Shoulders",bw_traise:"Shoulders",bw_benchdip:"Chest & triceps",bw_chairdip:"Chest & triceps",bw_scappu:"Chest & triceps",
  bw_jumpingjack:"Full body & cardio",bw_starjump:"Full body & cardio",bw_burpee:"Full body & cardio",bw_tuckjump:"Full body & cardio",bw_boxjump:"Full body & cardio",
  bw_broadjump:"Full body & cardio",bw_highknee:"Full body & cardio",bw_jumpsquat:"Full body & cardio",bw_skater:"Full body & cardio",bw_jumplunge:"Full body & cardio",
  bw_thruster:"Full body & cardio",bw_squatpress:"Full body & cardio",bw_mountain:"Full body & cardio",bw_bear:"Full body & cardio",bw_sprawl:"Full body & cardio",bw_inchworm:"Full body & cardio"};
export const TIER1=new Set(["squat","hinge","lunge","pushup","pulldown","row","press","legpress","chestpress","bridge",
  "bw_bodyweight","bw_sumo","bw_wide","bw_narrow","bw_tempo","bw_pause","bw_reverselunge","bw_walklunge","bw_splitsquat","bw_bulgarian","bw_stepup",
  "bw_pushup","bw_widepu","bw_closepu","bw_decline","bw_incline","bw_pausepu","bw_eccentric","bw_pullup","bw_chinup","bw_widepullup","bw_neutralpullup",
  "bw_negpullup","bw_invrow","bw_towelrow","bw_singlerow","bw_hipthrust","bw_singlebridge","bw_goodmorning","bw_srdl","bw_sumohinge","bw_backext","bw_pike"]);
export const TIER3=new Set(["crunch","bw_crunch","bw_bicycle","bw_russian","bw_toetouch","bw_heeltouch","bw_flutter","bw_crosscrunch","bw_sidebend","bw_sidecrunch",
  "bw_situp","bw_vup","bw_reversecrunch","bw_legraise","bw_kneetuck","bw_hangknee","bw_burpee","bw_tuckjump","bw_boxjump","bw_broadjump","bw_highknee",
  "bw_jumpingjack","bw_starjump","bw_mountain","bw_bear","bw_sprawl","bw_clap","bw_shouldertap","bw_jumpsquat","bw_jumplunge","bw_skater",
  "bw_donkey","bw_fire","bw_kickback","bw_inchworm"]);
export const tierOf=k=>TIER1.has(k)?1:TIER3.has(k)?3:(BWBASE[k] && EX[k].group!=="Bodyweight" ? (TIER1.has(BWBASE[k])?1:TIER3.has(BWBASE[k])?3:2) : 2);
export const catOf=k=>CAT_FIX[k]||CAT_OF[k]||CAT_OF[BWBASE[k]]||"Other";
export const eqOf=k=>EQUIP_LABEL[EX[k].group]||"Bodyweight";
/* Bodyweight moves that still need something: a bar, bench, chair, box, towel or band. A wall does not count. */
export const GEAR=new Set(["hinge","bw_pullup","bw_chinup","bw_widepullup","bw_neutralpullup","bw_negpullup","bw_scappull","bw_hangknee","bw_invrow","bw_australian",
  "bw_towelrow","bw_doorrow","bw_singlerow","bw_bandpull","bw_benchdip","bw_chairdip","bw_chair","bw_stepup","bw_stepdown","bw_boxjump",
  "bw_bulgarian","bw_hipthrust","bw_decline","bw_incline","bw_backext"]);
export const noGear=k=>eqOf(k)==="Bodyweight" && !GEAR.has(k);
export const eqLabel=k=>noGear(k) ? "No equipment" : eqOf(k);
export const CATS=[...new Set(Object.keys(EX).map(catOf))].sort();
