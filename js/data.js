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
/* Pictures drawn for moves whose base pattern looks different. Generated by tools/figures.py. */
export const FIGS={"bench":{"ground":190,"props":[[49,141,146,141],[60,141,60,190],[135,141,135,190]],"front":false,"startLabel":"Bar at chest","workLabel":"Arms straight","start":{"S":[72,130],"P":[129,130],"H":[44,130],"W":[95,123],"E":[99,164],"A":[175,190],"K":[176,141]},"work":{"S":[72,130],"P":[129,130],"H":[44,130],"W":[72,45],"E":[72,86],"A":[175,190],"K":[176,141]}},"inclinebench":{"ground":190,"props":[[132,143,65,106],[121,143,121,190],[74,111,74,190]],"front":false,"startLabel":"Bar at chest","workLabel":"Arms straight","start":{"S":[74,102],"P":[123,131],"H":[51,89],"W":[96,96],"E":[101,136],"A":[166,190],"K":[169,143]},"work":{"S":[74,102],"P":[123,131],"H":[51,89],"W":[72,21],"E":[63,61],"A":[166,190],"K":[169,143]}},"floorpress":{"ground":190,"props":[],"front":false,"startLabel":"Elbows on floor","workLabel":"Arms straight","start":{"S":[72,183],"P":[130,183],"H":[44,183],"W":[113,148],"E":[113,190],"A":[176,190],"K":[159,144]},"work":{"S":[72,183],"P":[130,183],"H":[44,183],"W":[72,98],"E":[72,139],"A":[176,190],"K":[159,144]}},"skull":{"ground":190,"props":[[49,141,146,141],[60,141,60,190],[135,141,135,190]],"front":false,"startLabel":"Bar to forehead","workLabel":"Arms straight","start":{"S":[72,130],"P":[129,130],"H":[44,130],"W":[46,116],"E":[65,87],"A":[175,190],"K":[176,141]},"work":{"S":[72,130],"P":[129,130],"H":[44,130],"W":[76,45],"E":[74,86],"A":[175,190],"K":[176,141]}},"bentrow":{"ground":190,"props":[],"front":false,"startLabel":"Arms hanging","workLabel":"Pulled to hip","start":{"S":[125,75],"P":[70,98],"H":[150,64],"W":[127,160],"E":[126,118],"A":[79,190],"K":[88,142]},"work":{"S":[125,75],"P":[70,98],"H":[150,64],"W":[83,98],"E":[86,59],"A":[79,190],"K":[88,142]}},"kickback":{"ground":190,"props":[],"front":false,"startLabel":"Elbow bent","workLabel":"Arm straight back","start":{"S":[139,75],"P":[83,98],"H":[164,64],"W":[106,130],"E":[97,102],"A":[93,190],"K":[102,142]},"work":{"S":[139,75],"P":[83,98],"H":[164,64],"W":[56,86],"E":[97,102],"A":[93,190],"K":[102,142]}},"rearfly":{"ground":190,"props":[],"front":true,"startLabel":"Arms down","workLabel":"Arms out","start":{"S":[90,90],"S2":[130,90],"P":[98,106],"P2":[122,106],"W":[94,162],"W2":[126,162],"A":[94,190],"A2":[126,190],"H":[110,78],"E":[84,127],"E2":[136,127],"K":[96,148],"K2":[124,148]},"work":{"S":[90,90],"S2":[130,90],"P":[98,106],"P2":[122,106],"W":[22,92],"W2":[198,92],"A":[94,190],"A2":[126,190],"H":[110,78],"E":[54,76],"E2":[166,76],"K":[96,148],"K2":[124,148]}},"raise":{"ground":190,"props":[],"front":true,"startLabel":"Arms down","workLabel":"Shoulder height","start":{"S":[89,64],"S2":[131,64],"P":[98,111],"P2":[122,111],"W":[85,132],"W2":[135,132],"A":[96,190],"A2":[124,190],"H":[110,41],"E":[79,98],"E2":[141,98],"K":[97,150],"K2":[123,150]},"work":{"S":[89,64],"S2":[131,64],"P":[98,111],"P2":[122,111],"W":[21,67],"W2":[199,67],"A":[96,190],"A2":[124,190],"H":[110,41],"E":[54,58],"E2":[166,58],"K":[97,150],"K2":[123,150]}},"yraise":{"ground":190,"props":[],"front":true,"startLabel":"Arms down","workLabel":"Arms in a Y","start":{"S":[91,73],"S2":[129,73],"P":[99,117],"P2":[121,117],"W":[87,136],"W2":[133,136],"A":[97,190],"A2":[123,190],"H":[110,52],"E":[82,105],"E2":[138,105],"K":[98,153],"K2":[122,153]},"work":{"S":[91,73],"S2":[129,73],"P":[99,117],"P2":[121,117],"W":[49,19],"W2":[171,19],"A":[97,190],"A2":[123,190],"H":[110,52],"E":[69,45],"E2":[151,45],"K":[98,153],"K2":[122,153]}},"pullapart":{"ground":190,"props":[],"front":true,"startLabel":"Hands together","workLabel":"Arms out","start":{"S":[89,64],"S2":[131,64],"P":[98,111],"P2":[122,111],"W":[104,84],"W2":[116,84],"A":[96,190],"A2":[124,190],"H":[110,41],"E":[72,95],"E2":[148,95],"K":[97,150],"K2":[123,150]},"work":{"S":[89,64],"S2":[131,64],"P":[98,111],"P2":[122,111],"W":[21,67],"W2":[199,67],"A":[96,190],"A2":[124,190],"H":[110,41],"E":[54,58],"E2":[166,58],"K":[97,150],"K2":[123,150]}},"jack":{"ground":190,"props":[],"front":true,"startLabel":"Arms down, feet together","workLabel":"Arms up, feet apart","start":{"S":[90,71],"S2":[130,71],"P":[98,115],"P2":[122,115],"W":[87,135],"W2":[133,135],"A":[97,190],"A2":[123,190],"H":[110,49],"E":[81,103],"E2":[139,103],"K":[97,153],"K2":[123,153]},"work":{"S":[90,71],"S2":[130,71],"P":[98,115],"P2":[122,115],"W":[71,19],"W2":[149,19],"A":[67,190],"A2":[153,190],"H":[110,49],"E":[63,50],"E2":[157,50],"K":[83,153],"K2":[137,153]}},"sidebend":{"ground":190,"props":[],"front":true,"startLabel":"Upright","workLabel":"Bent to the side","start":{"S":[82,47],"S2":[129,47],"P":[92,100],"P2":[120,100],"W":[78,124],"W2":[134,124],"A":[90,190],"A2":[122,190],"H":[106,21],"E":[71,86],"E2":[140,86],"K":[91,145],"K2":[121,145]},"work":{"S":[99,53],"S2":[142,70],"P":[92,100],"P2":[120,100],"W":[78,106],"W2":[157,147],"A":[90,190],"A2":[122,190],"H":[130,38],"E":[63,71],"E2":[155,109],"K":[91,145],"K2":[121,145]}},"latlunge":{"ground":190,"props":[],"front":true,"startLabel":"Standing","workLabel":"Bent to one side","start":{"S":[94,47],"S2":[141,47],"P":[103,100],"P2":[131,100],"W":[109,98],"W2":[126,98],"A":[101,190],"A2":[133,190],"H":[117,21],"E":[74,82],"E2":[161,82],"K":[102,145],"K2":[132,145]},"work":{"S":[64,83],"S2":[106,83],"P":[74,132],"P2":[102,132],"W":[83,121],"W2":[98,121],"A":[49,190],"A2":[188,190],"H":[83,57],"E":[44,119],"E2":[135,112],"K":[32,148],"K2":[145,161]}},"russian":{"ground":190,"props":[],"front":true,"startLabel":"Hands to one side","workLabel":"Hands to the other side","start":{"S":[80,118],"S2":[124,112],"P":[96,176],"P2":[124,176],"W":[30,171],"W2":[39,176],"A":[85,185],"A2":[135,185],"H":[98,88],"E":[38,131],"E2":[80,145],"K":[76,141],"K2":[144,141]},"work":{"S":[96,112],"S2":[140,118],"P":[96,176],"P2":[124,176],"W":[181,176],"W2":[190,171],"A":[85,185],"A2":[135,185],"H":[122,88],"E":[140,145],"E2":[182,131],"K":[76,141],"K2":[144,141]}},"pullup":{"ground":null,"props":[[67,17,153,17]],"front":false,"startLabel":"Arms straight","workLabel":"Chin over bar","start":{"S":[106,77],"P":[106,117],"H":[106,58],"W":[109,19],"E":[108,47],"A":[104,183],"K":[105,150]},"work":{"S":[108,38],"P":[106,77],"H":[108,19],"W":[109,19],"E":[136,28],"A":[104,143],"K":[105,110]}},"hangknee":{"ground":null,"props":[[67,17,153,17]],"front":false,"startLabel":"Hanging","workLabel":"Knees up","start":{"S":[106,77],"P":[106,117],"H":[106,58],"W":[109,19],"E":[108,47],"A":[104,183],"K":[105,150]},"work":{"S":[106,77],"P":[106,117],"H":[106,58],"W":[109,19],"E":[108,47],"A":[139,150],"K":[139,117]}},"invrow":{"ground":190,"props":[[34,43,137,43],[40,43,40,190],[130,43,130,190]],"front":false,"startLabel":"Arms straight","workLabel":"Chest to bar","start":{"S":[52,128],"P":[105,151],"H":[27,117],"W":[82,45],"E":[67,85],"A":[193,190],"K":[149,170]},"work":{"S":[86,79],"P":[126,120],"H":[67,59],"W":[82,45],"E":[122,54],"A":[193,190],"K":[160,155]}},"doorrow":{"ground":190,"props":[[66,20,66,190]],"front":false,"startLabel":"Leaning back","workLabel":"Pulled in","start":{"S":[144,84],"P":[124,128],"H":[154,62],"W":[72,93],"E":[107,89],"A":[95,190],"K":[130,168]},"work":{"S":[117,78],"P":[108,125],"H":[121,55],"W":[72,93],"E":[102,111],"A":[95,190],"K":[125,162]}},"dip":{"ground":190,"props":[[41,132,98,132],[52,132,52,190]],"front":false,"startLabel":"Arms straight","workLabel":"Elbows bent","start":{"S":[101,52],"P":[110,109],"H":[96,24],"W":[94,134],"E":[106,95],"A":[179,190],"K":[144,149]},"work":{"S":[105,86],"P":[115,144],"H":[101,59],"W":[94,134],"E":[66,104],"A":[179,190],"K":[163,144]}},"pike":{"ground":171,"props":[],"front":false,"startLabel":"Hips high, arms straight","workLabel":"Head toward the floor","start":{"S":[99,119],"P":[145,85],"H":[77,136],"W":[31,171],"E":[64,146],"A":[189,171],"K":[167,128]},"work":{"S":[60,147],"P":[104,109],"H":[39,165],"W":[31,171],"E":[68,190],"A":[189,171],"K":[146,140]}},"hspu":{"ground":190,"props":[[136,18,136,190]],"front":false,"startLabel":"Arms straight","workLabel":"Head toward the floor","start":{"S":[113,131],"P":[126,91],"H":[107,149],"W":[110,190],"E":[112,162],"A":[131,24],"K":[128,58]},"work":{"S":[113,168],"P":[124,130],"H":[108,186],"W":[110,190],"E":[84,177],"A":[131,62],"K":[128,96]}},"crunchfloor":{"ground":190,"props":[],"front":false,"startLabel":"Lying, knees bent","workLabel":"Shoulders lifted","start":{"S":[71,180],"P":[128,180],"H":[43,180],"W":[52,164],"E":[85,139],"A":[177,190],"K":[160,144]},"work":{"S":[85,144],"P":[128,180],"H":[64,126],"W":[66,125],"E":[101,103],"A":[177,190],"K":[160,144]}},"situp":{"ground":190,"props":[],"front":false,"startLabel":"Lying, knees bent","workLabel":"Sitting up","start":{"S":[71,180],"P":[128,180],"H":[43,180],"W":[52,164],"E":[85,139],"A":[177,190],"K":[160,144]},"work":{"S":[119,124],"P":[128,180],"H":[115,97],"W":[163,116],"E":[150,155],"A":[177,190],"K":[160,144]}},"toetouch":{"ground":170,"props":[],"front":false,"startLabel":"Legs up","workLabel":"Hands to toes","start":{"S":[108,161],"P":[165,161],"H":[80,161],"W":[50,156],"E":[75,190],"A":[170,64],"K":[168,113]},"work":{"S":[126,122],"P":[165,161],"H":[107,102],"W":[165,69],"E":[168,110],"A":[170,64],"K":[168,113]}},"vup":{"ground":190,"props":[],"front":false,"startLabel":"Lying flat","workLabel":"Hands to feet","start":{"S":[84,185],"P":[127,185],"H":[63,185],"W":[20,185],"E":[51,185],"A":[200,185],"K":[163,185]},"work":{"S":[110,147],"P":[127,185],"H":[101,128],"W":[153,126],"E":[142,155],"A":[165,121],"K":[146,153]}},"legraise":{"ground":161,"props":[],"front":false,"startLabel":"Legs down","workLabel":"Legs up","start":{"S":[50,154],"P":[105,154],"H":[23,154],"W":[94,157],"E":[72,190],"A":[197,154],"K":[151,154]},"work":{"S":[50,154],"P":[105,154],"H":[23,154],"W":[94,157],"E":[72,190],"A":[111,62],"K":[108,108]}},"revcrunch":{"ground":160,"props":[],"front":false,"startLabel":"Knees bent","workLabel":"Knees to chest","start":{"S":[67,153],"P":[125,153],"H":[40,153],"W":[113,155],"E":[91,190],"A":[180,104],"K":[132,105]},"work":{"S":[67,153],"P":[120,134],"H":[41,162],"W":[113,155],"E":[91,190],"A":[109,77],"K":[152,98]}},"flutter":{"ground":162,"props":[],"front":false,"startLabel":"One leg up","workLabel":"Other leg up","start":{"S":[50,153],"P":[107,153],"H":[23,153],"W":[95,157],"E":[72,190],"A":[197,123],"K":[152,138],"A2":[197,148],"K2":[152,165]},"work":{"S":[50,153],"P":[107,153],"H":[23,153],"W":[95,157],"E":[72,190],"A":[197,148],"K":[152,165],"A2":[197,123],"K2":[152,138]}},"deadbug":{"ground":190,"props":[],"front":false,"startLabel":"Arms and knees up","workLabel":"Opposite arm and leg out","start":{"S":[80,183],"P":[124,183],"H":[58,183],"W":[81,119],"E":[88,150],"A":[167,146],"K":[130,146],"W2":[83,121],"E2":[92,151],"A2":[165,147],"K2":[128,146]},"work":{"S":[80,183],"P":[124,183],"H":[58,183],"W":[21,171],"E":[46,190],"A":[199,171],"K":[162,177],"W2":[83,121],"E2":[92,151],"A2":[165,147],"K2":[128,146]}},"bicycle":{"ground":190,"props":[],"front":false,"startLabel":"Right knee in","workLabel":"Left knee in","start":{"S":[52,146],"P":[96,180],"H":[30,129],"W":[33,128],"E":[69,106],"A":[102,130],"K":[58,150],"A2":[190,160],"K2":[142,169]},"work":{"S":[52,146],"P":[96,180],"H":[30,129],"W":[33,128],"E":[69,106],"A":[190,160],"K":[143,172],"A2":[102,130],"K2":[58,150]}},"kneetuck":{"ground":190,"props":[],"front":false,"startLabel":"Legs out","workLabel":"Knees in","start":{"S":[53,134],"P":[89,183],"H":[36,113],"W":[34,187],"E":[73,173],"A":[186,162],"K":[138,172]},"work":{"S":[59,132],"P":[89,183],"H":[45,108],"W":[34,187],"E":[73,174],"A":[122,151],"K":[75,137]}},"superman":{"ground":188,"props":[],"front":false,"startLabel":"Lying face down","workLabel":"Arms and legs lifted","start":{"S":[83,183],"P":[127,183],"H":[62,183],"W":[20,183],"E":[51,190],"A":[200,185],"K":[163,184]},"work":{"S":[85,171],"P":[127,183],"H":[65,165],"W":[24,152],"E":[52,165],"A":[196,164],"K":[163,179]}},"donkey":{"ground":190,"props":[],"front":false,"startLabel":"On all fours","workLabel":"Heel to the ceiling","start":{"S":[69,105],"P":[126,105],"H":[41,105],"W":[69,190],"E":[69,148],"A":[179,190],"K":[128,153]},"work":{"S":[69,105],"P":[126,105],"H":[41,105],"W":[69,190],"E":[69,148],"A":[177,56],"K":[174,105],"A2":[179,190],"K2":[128,153]}},"glutekick":{"ground":190,"props":[],"front":false,"startLabel":"On all fours","workLabel":"Leg straight back","start":{"S":[50,108],"P":[106,108],"H":[23,108],"W":[50,190],"E":[50,150],"A":[157,190],"K":[108,154]},"work":{"S":[50,108],"P":[106,108],"H":[23,108],"W":[50,190],"E":[50,150],"A":[197,85],"K":[151,96],"A2":[157,190],"K2":[108,154]}},"hydrant":{"ground":190,"props":[],"front":false,"startLabel":"On all fours","workLabel":"Knee out to the side","start":{"S":[69,105],"P":[126,105],"H":[41,105],"W":[69,190],"E":[69,148],"A":[179,190],"K":[128,153]},"work":{"S":[69,105],"P":[126,105],"H":[41,105],"W":[69,190],"E":[69,148],"A":[177,123],"K":[131,118],"A2":[179,190],"K2":[128,153]}},"bear":{"ground":190,"props":[],"front":false,"startLabel":"Knees off the floor","workLabel":"Step forward","start":{"S":[69,105],"P":[126,105],"H":[41,105],"W":[69,190],"E":[69,148],"A":[179,190],"K":[135,158]},"work":{"S":[76,105],"P":[133,105],"H":[48,105],"W":[48,190],"E":[61,148],"A":[168,190],"K":[131,158]}},"mountain":{"ground":190,"props":[],"front":false,"startLabel":"Plank","workLabel":"Knee to chest","start":{"S":[57,105],"P":[105,137],"H":[34,89],"W":[57,190],"E":[57,148],"A":[186,190],"K":[148,160]},"work":{"S":[57,105],"P":[105,137],"H":[34,89],"W":[57,190],"E":[57,148],"A":[108,178],"K":[150,155],"A2":[186,190],"K2":[148,160]}},"burpee":{"ground":190,"props":[],"front":false,"startLabel":"Standing","workLabel":"Plank","start":{"S":[105,79],"P":[105,123],"H":[105,58],"W":[112,18],"E":[118,49],"A":[107,190],"K":[119,156]},"work":{"S":[70,126],"P":[107,150],"H":[53,114],"W":[70,190],"E":[70,159],"A":[167,190],"K":[138,168]}},"inchworm":{"ground":190,"props":[],"front":false,"startLabel":"Hands to the floor","workLabel":"Plank","start":{"S":[135,148],"P":[103,100],"H":[151,171],"W":[131,190],"E":[170,175],"A":[105,190],"K":[122,144]},"work":{"S":[57,105],"P":[105,137],"H":[34,89],"W":[57,190],"E":[57,148],"A":[186,190],"K":[148,160]}},"sidelegraise":{"ground":190,"props":[],"front":false,"startLabel":"Legs together","workLabel":"Top leg up","start":{"S":[50,179],"P":[105,179],"H":[23,179],"W":[32,157],"E":[32,185],"A":[197,179],"K":[151,179],"A2":[197,185],"K2":[151,182]},"work":{"S":[50,179],"P":[105,179],"H":[23,179],"W":[32,157],"E":[32,185],"A":[181,115],"K":[143,147],"A2":[197,185],"K2":[151,182]}},"highknee":{"ground":190,"props":[],"front":false,"startLabel":"Standing","workLabel":"Knee up","start":{"S":[96,48],"P":[96,103],"H":[96,21],"W":[107,125],"E":[90,90],"A":[98,190],"K":[114,146],"A2":[94,190],"K2":[112,147]},"work":{"S":[96,48],"P":[96,103],"H":[96,21],"W":[125,90],"E":[85,89],"A":[140,148],"K":[142,101],"A2":[94,190],"K2":[78,146]}},"tuckjump":{"ground":190,"props":[],"front":false,"startLabel":"Crouch","workLabel":"Knees tucked in the air","start":{"S":[128,100],"P":[90,130],"H":[146,85],"W":[74,154],"E":[100,128],"A":[114,190],"K":[126,150]},"work":{"S":[102,44],"P":[102,94],"H":[102,20],"W":[130,90],"E":[95,81],"A":[120,128],"K":[144,94]}},"boxjump":{"ground":190,"props":[[115,150,186,150],[115,150,115,190],[186,150,186,190]],"front":false,"startLabel":"Crouch","workLabel":"Landed on the box","start":{"S":[91,99],"P":[52,129],"H":[110,84],"W":[34,154],"E":[62,127],"A":[75,190],"K":[89,150]},"work":{"S":[145,44],"P":[145,95],"H":[145,20],"W":[166,113],"E":[145,83],"A":[147,150],"K":[179,121]}},"broadjump":{"ground":190,"props":[],"front":false,"startLabel":"Arms back","workLabel":"Land forward","start":{"S":[88,100],"P":[50,130],"H":[107,85],"W":[22,144],"E":[54,123],"A":[72,190],"K":[87,151]},"work":{"S":[162,100],"P":[124,130],"H":[181,85],"W":[198,108],"E":[175,136],"A":[148,190],"K":[161,150]}},"stepup":{"ground":190,"props":[[87,154,145,154],[87,154,87,190],[145,154,145,190]],"front":false,"startLabel":"Foot on the box","workLabel":"Standing on the box","start":{"S":[77,75],"P":[77,120],"H":[77,53],"A":[109,154],"K":[114,117],"A2":[75,190],"K2":[90,155]},"work":{"S":[109,40],"P":[109,86],"H":[109,19],"A":[113,154],"K":[127,119],"A2":[100,154],"K2":[89,118]}},"pistol":{"ground":190,"props":[],"front":false,"startLabel":"One leg out front","workLabel":"Low on one leg","start":{"S":[68,48],"P":[68,103],"H":[68,21],"W":[101,106],"E":[64,90],"A":[70,190],"K":[86,146],"A2":[119,150],"K2":[114,104]},"work":{"S":[97,106],"P":[63,150],"H":[113,84],"W":[152,106],"E":[126,136],"A":[79,190],"K":[110,155],"A2":[157,150],"K2":[110,150]}},"reachsquat":{"ground":190,"props":[],"front":false,"startLabel":"Standing","workLabel":"Squat, arms up","start":{"S":[93,78],"P":[93,122],"H":[93,57],"W":[97,19],"E":[108,48],"A":[95,190],"K":[108,156]},"work":{"S":[118,110],"P":[83,138],"H":[134,97],"W":[137,45],"E":[128,76],"A":[104,190],"K":[115,155]}},"thruster":{"ground":190,"props":[],"front":false,"startLabel":"Squat, hands at shoulders","workLabel":"Standing, arms overhead","start":{"S":[114,110],"P":[79,138],"H":[131,97],"W":[125,103],"E":[141,130],"A":[100,190],"K":[112,155]},"work":{"S":[90,78],"P":[90,122],"H":[90,57],"W":[93,19],"E":[104,48],"A":[92,190],"K":[104,156]}},"wallsit":{"ground":190,"props":[[84,20,84,190]],"front":false,"startLabel":"Back on the wall","workLabel":"Thighs level","start":{"S":[94,66],"P":[94,115],"H":[94,43],"A":[101,190],"K":[112,151]},"work":{"S":[94,103],"P":[94,151],"H":[94,80],"A":[136,190],"K":[134,149]}},"chairsquat":{"ground":190,"props":[[60,132,104,132],[64,132,64,190],[100,132,100,190],[60,132,60,72]],"front":false,"startLabel":"Standing","workLabel":"Sit to the chair","start":{"S":[108,48],"P":[108,103],"H":[108,21],"A":[122,190],"K":[131,144]},"work":{"S":[140,88],"P":[95,123],"H":[160,71],"A":[122,190],"K":[136,145]}},"wallslide":{"ground":190,"props":[[89,30,89,190]],"front":false,"startLabel":"Arms at shoulder height","workLabel":"Arms overhead","start":{"S":[98,80],"P":[98,123],"H":[98,60],"W":[108,56],"E":[131,78],"A":[100,190],"K":[112,156]},"work":{"S":[98,80],"P":[98,123],"H":[98,60],"W":[105,18],"E":[108,49],"A":[100,190],"K":[112,156]}},"inclinepu":{"ground":190,"props":[[23,147,82,147],[23,147,23,190],[82,147,82,190]],"front":false,"startLabel":"Arms straight","workLabel":"Chest to the bench","start":{"S":[53,69],"P":[93,103],"H":[33,52],"W":[53,147],"E":[53,109],"A":[197,190],"K":[145,146]},"work":{"S":[65,118],"P":[112,143],"H":[43,105],"W":[53,147],"E":[91,149],"A":[197,190],"K":[155,166]}},"declinepu":{"ground":187,"props":[[153,148,199,148],[153,148,153,187],[199,148,199,187]],"front":false,"startLabel":"Arms straight","workLabel":"Chest to the floor","start":{"S":[44,116],"P":[91,127],"H":[21,111],"W":[44,187],"E":[44,152],"A":[181,148],"K":[136,138]},"work":{"S":[49,168],"P":[96,162],"H":[27,170],"W":[44,187],"E":[78,190],"A":[181,148],"K":[139,155]}},"kneepu":{"ground":190,"props":[],"front":false,"startLabel":"Arms straight","workLabel":"Chest low","start":{"S":[62,105],"P":[101,147],"H":[43,84],"W":[62,190],"E":[62,148],"A":[179,160],"K":[140,190]},"work":{"S":[67,164],"P":[120,183],"H":[41,155],"W":[62,190],"E":[103,188],"A":[179,160],"K":[140,190]}},"bulgarian":{"ground":190,"props":[[43,150,98,150],[43,150,43,190],[98,150,98,190]],"front":false,"startLabel":"Rear foot on the bench","workLabel":"Low","start":{"S":[131,48],"P":[131,103],"H":[131,21],"A":[167,190],"K":[149,147],"A2":[72,150],"K2":[118,148]},"work":{"S":[136,81],"P":[131,137],"H":[138,55],"A":[167,190],"K":[177,144],"A2":[72,150],"K2":[109,177]}},"hipthrust":{"ground":190,"props":[[30,114,87,114],[30,114,30,190],[87,114,87,190]],"front":false,"startLabel":"Hips low","workLabel":"Hips up","start":{"S":[82,109],"P":[131,148],"H":[61,92],"A":[190,190],"K":[179,143]},"work":{"S":[82,109],"P":[138,112],"H":[55,108],"A":[190,190],"K":[173,145]}},"srdl":{"ground":190,"props":[],"front":false,"startLabel":"Standing on one leg","workLabel":"Hinged, back leg up","start":{"S":[116,49],"P":[116,104],"H":[116,23],"W":[120,128],"E":[109,90],"A":[118,190],"K":[134,146],"A2":[100,190],"K2":[123,150]},"work":{"S":[171,97],"P":[116,104],"H":[197,94],"W":[171,179],"E":[171,139],"A":[118,190],"K":[134,146],"A2":[23,106],"K2":[69,105]}},"backext":{"ground":null,"props":[[82,81,115,87],[170,123,197,116],[97,87,97,160],[186,119,186,160]],"front":false,"startLabel":"Upper body down","workLabel":"Body in a straight line","start":{"S":[73,125],"P":[97,74],"H":[61,149],"W":[86,105],"E":[64,98],"A":[181,114],"K":[139,94]},"work":{"S":[47,51],"P":[97,74],"H":[23,40],"W":[64,72],"E":[60,45],"A":[181,114],"K":[139,94]}},"lyingcurl":{"ground":null,"props":[[32,103,194,103],[52,103,52,147],[174,103,174,147]],"front":false,"startLabel":"Legs straight","workLabel":"Heels to hips","start":{"S":[63,93],"P":[113,93],"H":[38,93],"W":[22,103],"E":[48,128],"A":[198,93],"K":[155,93]},"work":{"S":[63,93],"P":[113,93],"H":[38,93],"W":[22,103],"E":[48,128],"A":[149,53],"K":[155,95]}},"seatedcurl":{"ground":190,"props":[[64,125,122,125],[76,125,76,190]],"front":false,"startLabel":"Arm hanging","workLabel":"Curled up","start":{"S":[119,63],"P":[98,118],"H":[129,37],"W":[133,169],"E":[131,118],"A":[156,190],"K":[139,144]},"work":{"S":[119,63],"P":[98,118],"H":[129,37],"W":[119,84],"E":[131,118],"A":[156,190],"K":[139,144]}},"preacher":{"ground":190,"props":[[88,76,134,133],[111,105,111,190]],"front":false,"startLabel":"Arm down the pad","workLabel":"Curled up","start":{"S":[75,49],"P":[73,106],"H":[76,22],"W":[147,140],"E":[107,97],"A":[77,190],"K":[97,146]},"work":{"S":[75,49],"P":[73,106],"H":[76,22],"W":[95,53],"E":[107,97],"A":[77,190],"K":[97,146]}},"inclinecurl":{"ground":190,"props":[[52,49,108,130],[108,130,108,190]],"front":false,"startLabel":"Arms hanging","workLabel":"Curled up","start":{"S":[76,70],"P":[112,118],"H":[59,48],"W":[78,155],"E":[76,114],"A":[168,190],"K":[154,143]},"work":{"S":[76,70],"P":[112,118],"H":[59,48],"W":[108,84],"E":[76,114],"A":[168,190],"K":[154,143]}},"cablecrunch":{"ground":190,"props":[],"front":false,"startLabel":"Kneeling tall","workLabel":"Crunched down","start":{"S":[107,56],"P":[98,114],"H":[111,29],"W":[118,43],"E":[125,72],"A":[49,185],"K":[100,167]},"work":{"S":[144,123],"P":[98,114],"H":[171,128],"W":[160,109],"E":[155,137],"A":[49,185],"K":[100,167]}},"standpress":{"ground":190,"props":[],"front":false,"startLabel":"Hands at chest","workLabel":"Arms straight forward","start":{"S":[83,48],"P":[83,103],"H":[83,21],"W":[103,66],"E":[70,88],"A":[106,190],"K":[107,143],"A2":[57,190],"K2":[81,150]},"work":{"S":[83,48],"P":[83,103],"H":[83,21],"W":[163,55],"E":[124,60],"A":[106,190],"K":[107,143],"A2":[57,190],"K2":[81,150]}},"swing":{"ground":190,"props":[],"front":false,"startLabel":"Bell between the legs","workLabel":"Bell at chest height","start":{"S":[112,75],"P":[66,103],"H":[135,61],"W":[72,141],"E":[103,116],"A":[79,190],"K":[88,144]},"work":{"S":[75,48],"P":[75,103],"H":[75,21],"W":[154,50],"E":[115,58],"A":[79,190],"K":[94,146]}}};
/* The old side-view raise picture shows the arm going forward, which is a front raise. Lateral raises now get a front view. */
REF.frontraise={...REF.raise};
Object.assign(REF, FIGS);
REF.stepdown={...FIGS.stepup, startLabel:FIGS.stepup.workLabel, workLabel:"Lowering down", start:FIGS.stepup.work, work:FIGS.stepup.start};
REF.seatedbackext={...REF.crunch, startLabel:"Leaning forward", workLabel:"Sitting tall", start:REF.crunch.work, work:REF.crunch.start};
REF.incline=REF.inclinecurl;
/* Which picture an exercise uses when its base pattern's picture would be wrong. */
export const FIGMAP={"mc_hack":"squat","bb_row":"bentrow","db_row":"bentrow","kb_row":"bentrow","mc_tbar":"bentrow","bb_bench":"bench","bb_closegrip":"bench","db_bench":"bench","mc_smithbench":"bench","bb_inclinebench":"inclinebench","db_inclinebench":"inclinebench","db_floorpress":"floorpress","bb_skull":"skull","db_kickback":"kickback","db_rearfly":"rearfly","db_concentration":"seatedcurl","db_preacher":"preacher","mc_preacher":"preacher","cb_crunch":"cablecrunch","cb_press":"standpress","bd_chestpress":"standpress","kb_swing":"swing","mc_lyinglegcurl":"lyingcurl","mc_backext":"seatedbackext","db_frontraise":"frontraise","cb_frontraise":"frontraise","bb_boxsquat":"chairsquat","mc_assistedpullup":"pullup","bb_hipthrust":"hipthrust","db_hipthrust":"hipthrust","db_bulgarian":"bulgarian","db_stepup":"stepup","bw_pullup":"pullup","bw_chinup":"pullup","bw_widepullup":"pullup","bw_neutralpullup":"pullup","bw_negpullup":"pullup","bw_scappull":"pullup","bw_hangknee":"hangknee","bw_invrow":"invrow","bw_australian":"invrow","bw_towelrow":"doorrow","bw_doorrow":"doorrow","bw_singlerow":"doorrow","bw_benchdip":"dip","bw_chairdip":"dip","bw_pike":"pike","bw_wallhspu":"hspu","bw_wallpress":"wallslide","bw_wallslide":"wallslide","bw_crunch":"crunchfloor","bw_crosscrunch":"crunchfloor","bw_heeltouch":"crunchfloor","bw_sidecrunch":"crunchfloor","bw_situp":"situp","bw_toetouch":"toetouch","bw_vup":"vup","bw_legraise":"legraise","bw_reversecrunch":"revcrunch","bw_flutter":"flutter","bw_deadbug":"deadbug","bw_kneetuck":"kneetuck","bw_bicycle":"bicycle","bw_russian":"russian","bw_sidebend":"sidebend","bw_superman":"superman","bw_backext":"backext","bw_donkey":"donkey","bw_kickback":"glutekick","bw_fire":"hydrant","bw_sidelegraise":"sidelegraise","bw_bear":"bear","bw_mountain":"mountain","bw_burpee":"burpee","bw_sprawl":"burpee","bw_inchworm":"inchworm","bw_highknee":"highknee","bw_tuckjump":"tuckjump","bw_boxjump":"boxjump","bw_broadjump":"broadjump","bw_lateral":"latlunge","bw_cossack":"latlunge","bw_skater":"latlunge","bw_stepup":"stepup","bw_stepdown":"stepdown","bw_pistol":"pistol","bw_reach":"reachsquat","bw_squatpress":"thruster","bw_thruster":"thruster","bw_wallsquat":"wallsit","bw_chair":"chairsquat","bw_incline":"inclinepu","bw_decline":"declinepu","bw_kneepu":"kneepu","bw_bulgarian":"bulgarian","bw_hipthrust":"hipthrust","bw_srdl":"srdl","bw_yraise":"yraise","bw_traise":"raise","bw_bandpull":"pullapart","bw_jumpingjack":"jack","bw_starjump":"jack"};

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
  REF[k]=REF[FIGMAP[k]]||REF[base];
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
  REF[k]=REF[FIGMAP[k]]||REF[base];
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
