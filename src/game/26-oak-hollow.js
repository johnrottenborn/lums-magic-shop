/* =====================================================================
   THE HOLLOW BENEATH THE OLD OAK: a five-room root dungeon
   ===================================================================== */
const DUN={room:1,eyes:[]};
const DROOMS={
  1:{name:"Gaia's Hollow",sub:'beneath the old oak',dark:.72,floor:[[160,620],[420,610],[500,590],[700,590],[900,600],[1100,570],[1230,560],[1300,600],[1290,700],[1150,740],[900,760],[400,760],[200,720]],
     light:[590,140,260]},
  2:{name:'Mossy Hollow',sub:'roots and old stone',dark:.8,floor:[[130,600],[180,560],[350,600],[500,640],[900,640],[1100,600],[1250,560],[1320,600],[1300,720],[1150,760],[200,760],[120,700]]},
  3:{name:'Webbed Grotto',sub:'something skitters in the dark',dark:.8,floor:[[220,520],[330,500],[450,560],[600,540],[800,540],[1000,540],[1150,550],[1300,560],[1320,650],[1250,740],[200,760],[150,660]],
     block:[{x:880,y:548,rx:46,ry:16}]},
  4:{name:"Gaia's Vault",sub:'a thief’s hiding place',dark:.82,floor:[[480,768],[520,640],[560,560],[620,470],[660,400],[760,400],[800,470],[850,560],[960,600],[1000,640],[920,768]],
     block:[{x:890,y:556,rx:48,ry:14}],light:[700,30,200]},
  10:{name:'Spider Lair',dark:.76,floor:[[190,610],[300,560],[410,590],[470,640],[600,672],[800,662],[940,645],[1010,690],[1120,700],[1210,768],[170,768]]},
  9:{name:'Ember Hollow',dark:.66,floor:[[230,700],[320,640],[430,600],[560,560],[640,520],[700,470],[760,432],[900,428],[970,455],[1010,500],[1070,560],[1130,625],[1180,700],[1200,768],[260,768]],block:[{x:792,y:510,rx:104,ry:30}]},
  8:{name:'Briar Den',dark:.76,floor:[[470,768],[500,690],[560,620],[640,570],[720,548],[880,548],[960,575],[1030,630],[1090,700],[1110,768]]},
  7:{name:'Thornroot Cellar',dark:.74,floor:[[330,640],[470,610],[600,575],[720,545],[1150,530],[1240,560],[1320,640],[1330,768],[420,768],[340,700]],block:[{x:945,y:614,rx:168,ry:38}]},
  6:{name:'Hidden Spring',dark:.72,floor:[[640,588],[760,576],[860,560],[885,505],[912,462],[958,462],[992,505],[1010,560],[1065,592],[1125,640],[1160,700],[1105,722],[1060,648],[980,614],[860,606],[740,608],[650,614]]},
  11:{name:"World's End Passage",dark:.42,floor:[[175,205],[300,205],[330,280],[420,330],[560,420],[680,500],[790,590],[900,610],[1040,590],[1100,520],[1200,500],[1230,600],[1170,690],[1000,740],[860,768],[470,768],[400,660],[300,520],[220,400],[165,290]],
     light:[240,170,190]},   /* Chapter 2: beyond the gatehouse arch. Stairs down from the archway (top left); a tunnel leads on (right) */
  12:{name:"World's End Passage",dark:.4,floor:[[120,500],[260,505],[420,540],[600,545],[800,545],[980,540],[1130,505],[1290,500],[1300,560],[1270,640],[1180,720],[1000,768],[350,768],[180,700],[110,610]]},   /* tunnels left (back to the stairs) and right (on into the mountain); torches either side */
  14:{name:"World's End Passage",dark:.4,floor:[[120,500],[260,505],[420,540],[600,545],[800,545],[980,540],[1130,505],[1290,500],[1300,560],[1270,640],[1180,720],[1000,768],[350,768],[180,700],[110,610]]},   /* a copy of room 12's cavern: left tunnel back to room 13, right tunnel onward */
  18:{name:"World's End Passage",dark:.4,floor:[[120,500],[260,505],[420,540],[600,545],[800,545],[980,540],[1130,505],[1290,500],[1300,560],[1270,640],[1180,720],[1000,768],[350,768],[180,700],[110,610]]},   /* a copy of room 12's cavern: left tunnel back to room 17, right tunnel onward */
  16:{name:"World's End Passage",dark:.4,floor:[[120,500],[260,505],[420,540],[600,545],[800,545],[980,540],[1130,505],[1290,500],[1300,560],[1270,640],[1180,720],[1000,768],[350,768],[180,700],[110,610]]},   /* a copy of room 12's cavern: left tunnel back to room 15, right tunnel onward */
  13:{name:"World's End Passage",dark:.42,floor:[[468,200],[615,200],[605,300],[645,400],[705,500],[825,580],[1000,600],[1150,600],[1185,680],[1110,768],[560,768],[430,650],[330,565],[240,455],[238,345],[300,300],[440,245]],
     light:[540,120,200]},   /* arrive at the top entrance (back to room 2); stairs down to a landing */
  15:{name:"World's End Passage",dark:.42,floor:[[372,195],[470,195],[495,280],[550,400],[640,510],[760,575],[860,590],[1080,565],[1190,505],[1228,525],[1185,640],[1100,768],[560,768],[420,650],[300,520],[210,420],[190,320],[300,240]],
     light:[420,130,200]},   /* arrive at the top of the stairs (back to room 14); a lion-head brazier with a green flame; stairs on the right lead further down */
  17:{name:"World's End Passage",dark:.42,floor:[[375,195],[475,195],[530,275],[590,360],[650,450],[730,520],[790,580],[880,600],[1080,590],[1150,530],[1200,540],[1170,650],[1100,768],[480,768],[420,680],[300,560],[200,440],[180,330],[300,240]],
     block:[{x0:232,y0:498,x1:415,y1:690},{x0:180,y0:345,x1:300,y1:452},{x0:415,y0:296,x1:505,y1:372},{x0:225,y0:268,x1:295,y1:332},{x0:720,y0:462,x1:862,y1:575}],light:[420,130,200]},   /* arrive at the top of the stairs (back to room 16); stone pedestals; a raven-head brazier; the tunnel stairs on the right lead on */
  19:{name:"World's End Passage",dark:.42,floor:[[375,195],[475,195],[530,275],[590,360],[650,450],[730,520],[790,580],[880,600],[1080,590],[1150,530],[1200,540],[1170,650],[1100,768],[480,768],[420,680],[300,560],[200,440],[180,330],[300,240]],
     block:[{x0:232,y0:498,x1:415,y1:690},{x0:180,y0:345,x1:300,y1:452},{x0:415,y0:296,x1:505,y1:372},{x0:225,y0:268,x1:295,y1:332},{x0:720,y0:462,x1:862,y1:575},{x:860,y:525,rx:55,ry:16}],light:[420,130,200]},   /* arrive at the top of the stairs (back to room 18); stone pedestals; a coiled serpent statue with a green flame; the tunnel stairs on the right lead on */
  20:{name:"World's End Passage",dark:.38,floor:[[792,395],[935,395],[948,595],[1060,605],[1180,640],[1235,768],[565,768],[585,700],[605,625],[765,598]],
     light:[862,250,230]},
  /* Amroth's cottage (the designer's interiors). 21: the main room, front door on the left, spiral stair up on the right */
  21:{name:'',dark:0,home:1,hk:1.3,floor:[[522,600],[705,594],[930,600],[1150,628],[1160,768],[606,768],[606,640],[522,632]],   /* the floor starts just right of the front door, so Lum never stands on the door itself; the table is solid */
     block:[{x0:598,y0:664,x1:705,y1:769},{x0:868,y0:590,x1:1120,y1:694}],
     fg:[{y:690,poly:[[120,650],[205,617],[315,609],[470,626],[612,645],[640,640],[700,636],[705,768],[120,768]]},   /* traced along the table top's back edge, so whoever walks behind it is hidden from the waist down */{y:688,poly:[[912,600],[1098,595],[1098,700],[905,700]]}]},
  /* 23: the basement workshop under the cottage (behind the bookshelf left of the fireplace; opened by a story event) */
  23:{name:'',dark:0,home:1,hk:1.25,floor:[[190,556],[300,548],[492,548],[495,702],[945,702],[955,678],[1090,678],[1090,598],[1182,598],[1188,618],[1240,642],[1245,768],[398,768],[398,602],[362,600],[190,594]],
     block:[{x0:640,y0:703,x1:925,y1:769}],   /* the open floorboards only: in front of the ladder and the armour, the aisle left of the table, the floor in front of the table and round the crystals to the right shelves; the table, the crystals and idol, the pillar and the chests are all off the floor, and the floor keeps clear of each piece by half a body so no one stands half inside one */
     fg:[{y:769,poly:[[120,602],[352,596],[362,612],[362,768],[120,768]]},{y:769,poly:[[668,712],[900,712],[906,768],[662,768]]}]},   /* traced round the big chest at the front left (someone in front of the ladder can stand behind it) and the chest at the front middle */
  60:{name:'',dark:0,wide:1,hk:.95,hd:.37,floor:[[300,562],[440,554],[612,554],[700,508],[830,492],[860,478],[935,476],[958,522],[962,556],[1052,562],[1060,600],[1042,680],[1032,768],[380,768],[362,660],[300,622],[232,582]]},   /* the gobo vault behind the treasure room (the designer's painting; dun60b without the dagger): the open dirt floor, off the bookshelves, the barrels, the crates and the gold heap at the front left */
  /* 24: the Ruins Overlook, off the west end of the Coastal Breezeway (the designer's painting): a stony path climbs to steps and a ring-walled lookout over the misty ruins */
  /* 25: inside the bottom-left clam house in Breezevale Cove, a seaside shop (the designer's painting); the shopkeeper stands behind the counter */
  25:{name:'',dark:0,home:1,hk:1.15,floor:[[300,595],[545,592],[560,566],[690,566],[690,602],[1012,602],[1018,592],[1150,592],[1180,604],[1150,628],[950,632],[950,742],[372,742],[368,640],[290,628]],
     fg:[{y:592,poly:[[680,470],[1012,476],[1012,590],[680,590]]}]},   /* the counter, in front of whoever stands behind it */
  /* 26: inside the bottom-right clam house, a cosy sitting room (the designer's painting) */
  26:{name:'',dark:0,home:1,hk:1.3,floor:[[40,700],[110,670],[430,650],[480,608],[600,602],[680,628],[1040,626],[1100,604],[1150,642],[1330,652],[1290,684],[1255,768],[40,768]],
     block:[{x0:555,y0:612,x1:852,y1:702},{x0:838,y0:640,x1:1142,y1:769},{x0:1255,y0:650,x1:1380,y1:769}],
     fg:[{y:700,poly:[[828,545],[1145,545],[1145,768],[828,768]]},{y:690,poly:[[553,588],[852,588],[852,702],[553,702]]}]},   /* the armchair and the tea table */
  /* 27: inside the shell house on the islet across the bridge (the designer's painting): a hearth, a dining table, books; Lum comes in through the open door at the back */
  27:{name:'',dark:0,home:1,hk:1.4,floor:[[240,722],[480,702],[500,640],[540,604],[650,600],[760,612],[1180,630],[1215,660],[1205,742],[110,742]],
     block:[{x0:20,y0:640,x1:245,y1:769},{x0:230,y0:612,x1:482,y1:692},{x0:792,y0:612,x1:1152,y1:680},{x0:1210,y0:600,x1:1380,y1:769}],
     fg:[{y:672,poly:[[790,495],[1152,495],[1152,680],[790,680]]}]},   /* the dining table and chairs */
  /* 39: the Hidden Grove (the designer's painting), reached from Evergreen Grove's top-right corner: a mossy clearing among giant trees, a stream running in from the back; Lum comes in at the front */
  39:{name:'Hidden Grove',dark:0,wide:1,hk:1.05,hp:.0042,floor:[[250,768],[330,722],[480,692],[640,662],[610,600],[650,562],[760,536],[900,516],[1060,492],[1200,502],[1290,560],[1330,660],[1345,768]]},
  /* 40: the side room off ruins room 1 (the designer's tall painting, centred with blurred mirrored sides): a dead end, a still pool under dripping stone; Lum comes in at the front */
  40:{name:'',dark:0,wide:1,tall:[476,898],hk:.9,hd:.2,floor:[[480,768],[480,600],[522,575],[600,590],[640,615],[578,650],[562,676],[640,692],[770,688],[802,662],[792,640],[850,630],[894,650],[894,768]]},
  /* 41: through room 3's dark right arch (the designer's painting, centred with blurred mirrored sides): a crumbling vault with old chests and barrels; Lum comes in at the front */
  /* 42: the abandoned gobo fortress, its yard seen from the trail (the designer's painting): the trail comes up through the spiked gate; the dark cave under the bridge leads inside */
  53:{name:'',dark:0,fill:[401,0,974,768],fillP:1,hk:.58,hp:.0058,block:[{x0:815,y0:662,x1:900,y1:700}],floor:[[478,768],[497,691],[548,614],[593,550],[638,493],[670,442],[683,410],[695,410],[721,448],[759,499],[811,563],[862,627],[900,691],[913,768]]},   /* the tunnel behind the waterfall (the designer's painting, centred with blurred sides): Lum comes in at the front; the light at the far end opens on the gobo fortress */
  42:{name:'Gobo Fortress',dark:0,fill:[0,0,1376,768],hk:.54,hp:.0022,fg:[{y:620,poly:[[500,472],[540,456],[592,452],[604,440],[620,444],[632,452],[634,620],[500,620]]},{y:548,poly:[[866,548],[866,482],[884,472],[902,486],[928,480],[948,476],[964,484],[980,472],[992,476],[992,548]]},{y:548,poly:[[992,548],[992,500],[1016,468],[1042,482],[1074,468],[1086,520],[1080,548]]},{y:640,poly:[[729,452],[748,440],[766,452],[766,640],[729,640]]},{y:650,poly:[[766,500],[790,488],[830,492],[872,486],[872,650],[766,650]]}],floor:[[396,768],[418,704],[466,670],[560,650],[640,642],[648,600],[648,500],[630,460],[600,464],[560,468],[522,464],[508,450],[524,432],[600,428],[650,428],[700,426],[790,426],[860,428],[905,426],[970,426],[992,436],[1010,446],[1060,458],[1100,478],[1108,500],[1074,512],[1048,498],[1012,486],[960,484],[900,486],[866,508],[790,515],[745,512],[716,505],[714,600],[716,652],[770,666],[836,694],[856,768]]},   /* the road up, through the open gate (between its posts), the strips of yard behind the left and right fences (the left fence and its post drawn in front of anyone behind them), the dirt in the dark opening at the back (the way in) and the top of the wall; never down the wall's face, on the gates, fences or walls */
  /* 43: the first hall inside the fortress (the designer's painting): the gate to the yard on the left; stairs, a tunnel, a door and a ladder lead on (still to come) */
  43:{name:'',dark:0,wide:1,hk:.95,hd:.37,floor:[[110,600],[200,586],[330,590],[430,598],[520,578],[600,548],[700,532],[790,512],[825,466],[960,462],[985,498],[1000,505],[1100,560],[1190,610],[1240,640],[1290,768],[220,768],[200,650],[105,640]],
     block:[{x0:925,y0:535,x1:1102,y1:604},{x0:1050,y0:700,x1:1292,y1:769}],   /* the designer's third painting: the benches, tables and wooden door are gone, the hall is open for the fight; only the crates remain */
     fg:[{y:600,poly:[[952,520],[1010,508],[1045,522],[1100,535],[1102,598],[1040,600],[1010,582],[958,576]]},{y:769,poly:[[1052,722],[1150,716],[1160,690],[1270,688],[1292,768],[1052,768]]}]},
  /* 44–52: deeper inside the gobo fortress (the designer's paintings; 26n has the sentries and puzzles): 44 the mess hall, 45 the kitchen, 46 the bridges hall, 47 the barracks (dun47b once the dragon smashes its back wall), 48 the forge, 49 the armory, 50 the treasure room, 51 the dungeon, 52 the chief's throne room */
  44:{name:'',dark:0,wide:1,hk:.95,hd:.37,floor:[[95,470],[205,460],[240,525],[345,548],[400,562],[490,562],[520,522],[560,507],[650,505],[692,470],[722,450],[780,450],[800,474],[830,502],[870,508],[1000,512],[1015,522],[1100,530],[1135,546],[1168,562],[1200,600],[1240,640],[1262,662],[1232,692],[1152,692],[1140,716],[1048,720],[1044,768],[255,768],[225,690],[110,645],[95,560]],   /* kept off the barrels, the cell door, the shelf and the crates on the right and front-right */   /* the designer's second painting: the tables and benches are gone, the middle of the hall is open */
     block:[{x0:350,y0:480,x1:505,y1:550},{x0:505,y0:400,x1:650,y1:508},{x0:1010,y0:430,x1:1300,y1:500},{x0:1095,y0:430,x1:1300,y1:548},{x0:1170,y0:430,x1:1300,y1:604},{x0:0,y0:640,x1:215,y1:769},{x0:1150,y0:700,x1:1300,y1:769}],   /* the crate stacks on the right step back toward the wall, so the floor in front of them is open */
     fg:[{y:769,poly:[[22,768],[22,690],[34,676],[62,668],[100,668],[112,672],[112,646],[124,634],[156,630],[186,633],[201,644],[202,742],[180,752],[135,752],[135,768]]},{y:769,poly:[[1050,716],[1150,704],[1162,688],[1290,684],[1300,768],[1050,768]]},{y:473,poly:[[503,316],[642,316],[642,472],[503,472]]}]},
  45:{name:'',dark:0,wide:1,hk:.95,hd:.37,floor:[[600,470],[700,452],[880,448],[1010,455],[1060,500],[1090,600],[1080,680],[1120,768],[380,768],[430,690],[530,590],[590,520]],
      block:[{x:760,y:603,rx:158,ry:62},{x0:664,y0:500,x1:892,y1:600},{x:637,y:552,rx:14,ry:8}],   /* the fire ring, and the ground between and under the cauldron's legs */
      fg:[{y:560,poly:[[688,398],[760,392],[850,398],[862,415],[874,445],[870,478],[850,505],[812,522],[760,528],[712,520],[686,500],[676,470],[678,440],[686,415]]},{y:592,poly:[[683,498],[695,498],[695,592],[683,592]]},{y:578,poly:[[863,498],[875,498],[875,578],[863,578]]}]},   /* traced round the cauldron's pot and its two legs, so whoever walks behind it is hidden only where the pot really is */
  46:{name:'',dark:0,wide:1,hk:.95,hd:.37,floor:[[12,474],[160,462],[245,478],[258,505],[270,552],[330,578],[345,606],[470,668],[560,690],[605,665],[612,640],[560,620],[490,614],[440,602],[400,590],[398,572],[470,566],[560,545],[700,492],[880,478],[1000,470],[1140,480],[1290,472],[1305,640],[1290,768],[870,768],[862,652],[745,690],[720,768],[180,768],[100,700],[45,610],[12,540]],   /* the stone steps down from the mess-hall doorway on the far left, round the rocks and in along the bottom */
     block:[{x0:560,y0:470,x1:746,y1:586},{x0:1136,y0:470,x1:1250,y1:604},{x0:845,y0:505,x1:958,y1:582},{x0:940,y0:540,x1:998,y1:616},{x0:996,y0:548,x1:1064,y1:614},{x0:1060,y0:470,x1:1136,y1:616},{x:1218,y:589,rx:30,ry:8},{x:1257,y:578,rx:24,ry:10},{x0:880,y0:660,x1:1200,y1:769},{x:510,y:548,rx:24,ry:14},{x:422,y:578,rx:12,ry:7}],
     fg:[{y:769,poly:[[875,645],[1205,645],[1205,768],[875,768]]},{y:578,poly:[[588,498],[720,498],[722,520],[742,524],[743,550],[735,562],[700,572],[675,584],[650,584],[635,576],[625,560],[600,540],[590,520]]},{y:578,poly:[[885,500],[955,500],[956,540],[946,548],[940,580],[900,580],[891,560],[870,580],[848,580],[846,540],[870,524],[885,518]]},{y:614,poly:[[944,544],[994,544],[996,614],[946,614]]},{y:610,poly:[[1000,560],[1030,528],[1062,545],[1062,606],[1030,614],[1000,602]]},{y:600,poly:[[1135,478],[1160,470],[1198,500],[1196,600],[1138,604]]},{y:594,poly:[[1185,540],[1250,540],[1252,594],[1186,596]]},{y:586,poly:[[1235,520],[1280,520],[1280,588],[1235,588]]}]},
  47:{name:'',dark:0,wide:1,hk:.95,hd:.37,floor:[[160,560],[300,520],[450,472],[540,452],[1000,460],[1035,530],[1160,570],[1180,610],[1100,640],[960,650],[960,722],[800,730],[790,768],[490,768],[480,706],[300,700],[250,640],[160,610]],   /* the designer's third painting: a bunk bed against the back wall, a metal dish on the floor; off the weapon racks, the bunks and the crates and barrels */
     blockB:[{x:420,y:572,rx:46,ry:18},{x:830,y:572,rx:120,ry:34}],
     floorB:[[160,560],[300,520],[450,472],[540,448],[640,452],[690,440],[700,422],[860,422],[872,452],[1000,468],[1035,530],[1160,570],[1180,610],[1100,640],[960,650],[960,722],[800,730],[790,768],[490,768],[480,706],[300,700],[250,640],[160,610]],   /* once the dragon has smashed through: the way on is the hole in the back wall */
     block:[{x:420,y:572,rx:46,ry:18},{x0:592,y0:440,x1:908,y1:494},{x:830,y:572,rx:120,ry:34}],   /* the brazier, the bunk bed against the back wall, the metal dish */
     fg:[{y:588,poly:[[372,512],[468,512],[470,560],[462,600],[378,600],[368,560]]}]},
  48:{name:'',dark:0,wide:1,hk:.95,hd:.37,floor:[[300,560],[420,520],[560,470],[700,447],[880,432],[1000,442],[1150,482],[1300,492],[1300,768],[310,768],[255,655]],
     block:[{x0:395,y0:510,x1:515,y1:625},{x0:430,y0:440,x1:610,y1:510},{x0:880,y0:505,x1:1245,y1:690},{x0:1010,y0:690,x1:1245,y1:724},{x0:1050,y0:690,x1:1300,y1:769}],
      fg:[{y:690,poly:[[872,548],[902,540],[982,628],[980,650],[976,690],[958,692],[952,656],[930,656],[926,690],[906,690],[905,650],[890,620],[876,612],[870,560]]},{y:642,poly:[[938,486],[1034,480],[1034,640],[1000,622],[966,562],[958,590],[948,590],[945,520]]},{y:720,poly:[[1034,480],[1080,478],[1240,585],[1243,600],[1226,612],[1226,690],[1200,692],[1198,626],[1062,640],[1060,718],[1032,720],[1030,636],[1034,636]]},{y:620,poly:[[405,532],[480,515],[496,520],[500,540],[540,535],[560,560],[560,595],[535,600],[505,590],[500,612],[470,620],[420,618],[420,560],[405,545]]},{y:769,poly:[[1055,722],[1110,720],[1150,712],[1160,688],[1290,685],[1300,768],[1055,768]]}]},   /* traced round the bench, the table (in two pieces: its left end sorts at its own front, so someone in front of that end is never covered by the far end), the anvil and shield, and the crates, so no one beside them is sliced */
  49:{name:'',dark:0,wide:1,hk:.95,hd:.37,floor:[[235,580],[300,537],[480,533],[560,529],[690,531],[702,513],[915,511],[940,521],[1000,537],[992,566],[1180,566],[1186,640],[1256,690],[1262,768],[372,768],[376,656],[252,614]],   /* the designer's second armory painting: the open dirt floor */
     block:[{x0:400,y0:602,x1:592,y1:724},{x0:556,y0:676,x1:640,y1:750},{x0:606,y0:632,x1:704,y1:724},{x:865,y:600,rx:50,ry:18}],
     fg:[{y:716,poly:[[398,600],[440,584],[480,592],[520,600],[594,612],[596,726],[455,732],[400,692]]},   /* the barrel and crate, front left */
         {y:724,poly:[[605,628],[640,611],[690,614],[707,640],[705,726],[640,752],[555,750],[555,690],[605,672]]},   /* the rope crate and the basket of chain */
         {y:610,poly:[[818,560],[850,539],[905,544],[916,565],[913,613],[860,621],[819,613]]}]},   /* the two barrels in the middle */
  50:{name:'',dark:0,wide:1,hk:.95,hd:.37,floor:[[150,588],[250,594],[330,576],[420,564],[662,564],[702,552],[760,576],[900,590],[990,587],[995,640],[975,768],[365,768],[350,650],[250,605]],   /* the designer's second treasure room painting: the open floor in front of the vault door, the barrels and bench (never on the bench or the barrels), the great heap of gold and the crates */
     block:[{x0:360,y0:690,x1:445,y1:768}]},
  51:{name:'',dark:0,wide:1,hk:.95,hd:.37,floor:[[150,560],[262,600],[372,520],[382,442],[548,442],[555,500],[650,470],[820,470],[950,500],[1060,520],[1100,600],[1080,680],[960,768],[260,768],[180,680]],
     block:[{x:740,y:478,rx:38,ry:16}],
     fg:[{y:505,poly:[[365,215],[386,215],[386,503],[365,503]]}],fgB:[]},   /* only the open cell's left post, so whoever steps inside shows */   /* once the cell is shut, the jailer shows through its bars instead (drawCellShut) */
  52:{name:'',dark:0,wide:1,hk:.95,hd:.37,floor:[[240,605],[420,570],[452,532],[568,530],[575,578],[965,582],[1010,560],[1060,550],[1158,550],[1166,600],[1150,648],[1250,640],[1268,700],[1250,768],[250,768],[236,700]],   /* the designer's third painting: the war horn on its stand, the throne on its steps, Winkl's platform on the right */
     block:[{x0:120,y0:610,x1:248,y1:768},{x0:1270,y0:628,x1:1376,y1:768},{x0:1160,y0:480,x1:1300,y1:640}]},
  41:{name:'',dark:0,fill:[275,0,1100,768],hk:.75,hp:.004,floor:[[569,768],[470,700],[420,662],[398,640],[440,628],[477,590],[591,553],[733,544],[840,559],[945,598],[978,622],[890,655],[869,768]]},
  /* 38: inside the top-right shell house (it replaced the Mayor's; the designer's painting): a long vaulted hall with a stone hearth, long tables, a bar of barrels and a stair to a loft; Lum comes in at the front */
  38:{name:'',dark:0,home:1,hk:1.35,floor:[[300,600],[400,560],[520,522],[640,500],[790,500],[790,565],[1100,565],[1100,546],[1200,546],[1230,575],[1300,640],[1310,768],[80,768],[80,700],[300,690]],
     block:[{x0:0,y0:575,x1:312,y1:768},{x0:505,y0:548,x1:848,y1:692},{x0:455,y0:488,x1:632,y1:560},{x0:1000,y0:590,x1:1092,y1:768},{x0:1092,y0:572,x1:1290,y1:768},{x0:818,y0:512,x1:872,y1:566},{x0:912,y0:518,x1:968,y1:576},{x0:1012,y0:528,x1:1076,y1:578}],
     fg:[{y:550,poly:[[500,535],[850,535],[850,700],[500,700]]},{y:577,poly:[[0,560],[312,560],[312,768],[0,768]]},{y:574,poly:[[1000,560],[1300,560],[1300,768],[1000,768]]},{y:540,poly:[[785,458],[1100,458],[1100,562],[785,562]]}]},   /* the long tables and benches; the bar counter, in front of the innkeeper */
  /* 28: inside the top-left shell house (the designer's painting): a fisher's home, table, hearth, bed; the door is on the left wall */
  28:{name:'',dark:0,home:1,hk:1.35,floor:[[150,622],[300,598],[480,566],[820,560],[1040,566],[1050,640],[1035,768],[340,768],[200,700],[150,680]],
     block:[{x0:478,y0:560,x1:815,y1:658},{x0:428,y0:615,x1:545,y1:688},{x0:1040,y0:470,x1:1380,y1:769},{x0:0,y0:640,x1:150,y1:769},{x0:130,y0:680,x1:340,y1:769}],
     fg:[{y:656,poly:[[482,495],[808,490],[812,548],[798,560],[798,656],[640,656],[640,580],[545,578],[485,560]]},{y:676,poly:[[416,506],[456,498],[468,588],[536,596],[544,612],[541,676],[527,677],[522,628],[478,632],[473,685],[457,685],[452,640],[436,641],[431,600],[420,560]]}]},   /* the table (with the chest under it) and the front chair (traced to its shape), each drawn in front of anyone behind it */
  24:{name:'Ruins Overlook',dark:0,wide:1,hk:.62,floor:[[690,768],[700,705],[738,655],[768,603],[782,560],[780,512],[766,488],[756,450],[788,433],[880,431],[922,450],[914,480],[872,498],[860,560],[868,612],[880,664],[902,715],[922,768]]},
  /* 29: the Sanctuary of Water's front (the designer's painting): carved double doors in a glass-domed hall, steps up between two fern planters, spouts pouring into pools either side */
  29:{name:'Sanctuary of Water',dark:0,wide:1,hk:1,floor:[[590,768],[596,720],[580,700],[568,640],[592,610],[596,592],[500,590],[420,588],[418,568],[600,574],[700,580],[800,574],[985,568],[985,588],[900,590],[806,592],[810,610],[808,640],[795,700],[782,720],[790,768]],
     fg:[{y:640,poly:[[478,500],[592,500],[592,652],[478,652]]},{y:640,poly:[[788,500],[905,500],[905,652],[788,652]]}]},   /* the fern planters */
  /* 30: the Sanctuary's great hall (the designer's painting), seen from the doorway: a cobbled walk winds between pools to a grand stair; two arched bridges cross the water */
  30:{name:'',dark:0,wide:1,hk:.715,hp:.005,floor:[[300,768],[392,700],[450,688],[440,640],[470,612],[555,580],[600,555],[648,548],[652,520],[690,500],[715,498],[790,498],[830,505],[855,515],[800,530],[760,548],[742,575],[730,595],[705,615],[690,640],[692,700],[680,768]],
     more:[[[402,518],[478,512],[486,540],[408,546]],[[738,506],[785,506],[810,410],[830,352],[796,352],[776,410]]],   /* + the grand stair up to the far door */   /* the stone ledge under the left waterfall, by the far doorway */
     arch:[{x0:470,x1:652,y0:538,y1:552,dy:9,top:[[470,535],[500,530],[520,524],[540,520],[560,520],[580,526],[600,536],[620,548],[652,552]]},{x0:728,x1:985,y0:590,y1:590,dy:8,top:[[728,590],[735,570],[760,565],[790,560],[810,556],[870,557],[900,560],[930,568],[960,578],[985,583]]}],   /* the two bridges: walked along their decks, feet just behind the front rail */
     fg:[{y:562,poly:[[470,526],[500,520],[520,514],[540,510],[560,510],[580,516],[600,526],[620,538],[648,543],[648,566],[470,562]]},{y:600,poly:[[728,560],[760,553],[790,548],[810,544],[870,545],[900,548],[930,556],[960,566],[995,576],[995,602],[728,602]]}]},   /* their front rails */
  /* 31: the Sanctuary's altar chamber (the designer's painting), at the top of the hall's grand stair: a crystal altar on a round mosaic floor under a stained-glass water maiden; Sage Luma is here */
  31:{name:'',dark:0,wide:1,hk:1.2,hd:.35,floor:[[400,768],[405,700],[412,640],[425,585],[448,540],[478,508],[560,500],[820,500],[905,508],[935,540],[955,585],[965,640],[975,700],[990,768]],
     block:[{x0:540,y0:470,x1:835,y1:598},{x:688,y:620,rx:34,ry:16}],   /* the altar; Sage Luma */
     fg:[{y:598,poly:[[538,395],[835,395],[838,598],[538,598]]}]},   /* the altar, in front of whoever walks behind it */
  /* 32: underground ruins room 1 (the designer's painting), down the sunken entrance off the Breezeway's secret way: Lum comes in at the steps on the left; a vaulted tunnel runs on to the next room */
  32:{name:'',dark:0,fill:[100,0,1240,768],hk:.95,hp:.0047,flat:{x0:430,x1:580,y:690},floor:[[350,725],[345,690],[320,640],[300,600],[292,565],[330,548],[420,560],[500,600],[560,578],[650,548],[720,518],[780,503],[900,503],[960,528],[1010,578],[1050,640],[1075,725]]},
  /* 33: underground ruins room 2 (the designer's painting): a five-headed hydra statue under a shaft of light, an altar with a cauldron and old books in front of it; the doorway on the left leads to room 3 */
  33:{name:'',dark:0,fill:[195,40,1180,728],hk:1.15,floor:[[410,705],[340,650],[325,575],[400,548],[470,530],[520,545],[530,610],[965,610],[975,560],[1000,545],[1020,600],[1000,640],[945,640],[905,700],[955,740],[380,740]]},
  /* 34: underground ruins room 3 (the designer's painting): a vaulted crypt of pillars, a trickle of water across the floor; a doorway straight ahead and a dark arch on the right */
  34:{name:'',dark:0,fill:[180,45,1195,742],hk:1.05,hp:.0042,floor:[[420,740],[470,680],[460,640],[480,580],[540,540],[580,512],[720,512],[800,540],[870,575],[990,560],[1050,530],[1150,530],[1150,560],[1010,600],[990,640],[930,700],[880,740]]},
  /* 35: underground ruins room 4 (the designer's painting): a long carved hall of arches, a stream running down it toward a dark tunnel at the far end */
  35:{name:'',dark:0,fill:[180,45,1195,742],hk:1.05,hp:.0046,floor:[[470,735],[440,670],[450,620],[540,575],[640,525],[700,505],[760,505],[820,535],[900,570],[940,600],[930,650],[880,700],[880,735]]},
  /* 36: underground ruins room 5 (the designer's painting): the carved hall opens round a still pool; stairs on the left climb up to the island ruins, a broken gap in the back wall is the passage to room 6 */
  36:{name:'',dark:0,fill:[180,45,1195,742],hk:1.05,hp:.0046,floor:[[470,735],[440,670],[450,620],[400,585],[395,555],[440,548],[560,545],[620,522],[700,512],[790,512],[862,520],[912,545],[940,600],[930,650],[880,700],[880,735]],
     block:[{x:760,y:574,rx:112,ry:18}]},   /* the pool (a walkway runs behind it to the gap in the back wall) */
  /* 37: underground ruins room 6 (the designer's painting): a dead-end chamber, roots over the back wall, a dark pool, an old adventurer's skeleton slumped by the right pillar. A big monster will wait here (still to come) */
  37:{name:'',dark:0,fill:[180,45,1195,742],hk:1.1,floor:[[560,735],[560,690],[600,652],[700,646],[800,632],[880,614],[930,622],[955,665],[955,705],[920,735]]},
  /* 22: the loft, the bed under the thatch; the stair comes up on the right behind the rail */
  22:{name:'',dark:0,home:1,hk:1.9,floor:[[120,738],[460,730],[1050,726],[1050,612],[1185,612],[1185,768],[110,768]],
     block:[{x0:440,y0:430,x1:1052,y1:724}]},   /* the serpent gate (above): arrive in the lit stairwell behind the carved archway (back to room 19), walk down through it; the way on is in the foreground */
  5:{name:'Deeproot',sub:'turn back',dark:.86,floor:[[420,768],[480,640],[560,580],[620,540],[700,540],[800,580],[950,620],[1050,700],[1080,768]]}};
const EYES5=[[200,144],[290,106],[275,181],[331,319],[500,140],[652,129],[625,238],[731,190],[512,422],[612,444],[212,481],[212,512],[440,275],[420,412],[610,282]];
function dunArch(x,y){const R=DROOMS[DUN.room];for(const a of (R&&R.arch)||[])if(x>=a.x0&&x<=a.x1){const t=(x-a.x0)/(a.x1-a.x0);const yg=a.y0+(a.y1-a.y0)*t;if(Math.abs(y-yg)<a.dy){const P=a.top;let k=0;while(k<P.length-2&&x>P[k+1][0])k++;const u=clamp((x-P[k][0])/(P[k+1][0]-P[k][0]),0,1);return Math.max(0,yg-(P[k][1]+(P[k+1][1]-P[k][1])*u));}}return -1;}   /* how high a bridge deck lifts whoever is on it (-1: not on one) */
function dunFree(x,y){if(DUN.room===52&&typeof gfOnBack==='function'&&gfOnBack(x,y))return true;   /* the stone dragon's back, up to the ladder */
  const R=DROOMS[DUN.room];if(!inPoly(x,y,(R.floorB&&dunVarB())?R.floorB:R.floor)&&!(R.more||[]).some(P=>inPoly(x,y,P))&&dunArch(x,y)<0)return false;if(DUN.room===20&&WB10.st&&y<615&&x>750&&x<965)return false;if(DUN.room===51&&CH>=3&&C3.gf_dungeon&&x>GF_CELL.x0-14&&x<GF_CELL.x1+14&&y<GF_CELL.y1+8)return false;   /* the cell, once its door is shut on the jailer */if(DUN.room===52&&CH>=3&&C3.gf_rdBeat&&((x-1040)/262)**2+((y-575)/42)**2<1)return false;   /* the stone dragon in the throne room */if(DUN.room===20&&WB10.chest&&((x-WB10.chest.x)/52)**2+((y-WB10.chest.y-2)/20)**2<1)return false;   /* the caved-in archway */
  for(const b of ((R.blockB&&dunVarB())?R.blockB:R.block||[]))if(b.x0!==undefined?(x>b.x0&&x<b.x1&&y>b.y0&&y<b.y1):((x-b.x)/b.rx)**2+((y-b.y)/b.ry)**2<1)return false;return true;}
function solveDun(px,py,nx,ny){if(dunFree(nx,ny))return [nx,ny];if(dunFree(nx,py))return [nx,py];if(dunFree(px,ny))return [px,ny];return [px,py];}
const dunH=(y,x)=>{const R=DROOMS[DUN.room]||{};if(x!=null&&DUN.room===52&&typeof gfOnBack==='function'&&gfOnBack(x,y))y=Math.max(y,600);   /* up on the dragon's back people keep their size */if(R.flat&&x!=null){const F=R.flat,w=clamp((F.x1-x)/(F.x1-F.x0),0,1);y+=w*Math.max(0,F.y-y);}return R.hp?150*Math.exp((clamp(y,250,768)-620)*R.hp)*R.hk:dunH0(y);};   /* hp: true perspective, for deep views where people shrink a lot; flat: left of x0 people keep the size they have at y (a stairway climbing up the screen), blending back by x1 */
const dunH0=y=>(150+(clamp(y,380,768)-620)*((DROOMS[DUN.room]||{}).hd||.28))*((DROOMS[DUN.room]||{}).hk||1);   /* hd: how fast people shrink into the distance */   /* hk: a room drawn closer up (the cottage) draws everyone bigger */
const DUNINT=[];
/* the Hidden Spring under Stranglethorn: a drink restores everyone's HP */
/* the Fox Hood waits on the Briar Den floor once both foxes there are gone */
const HOOD={x:780,y:610},DEN_LINES=["The webs and roots are knotted solid. There's no way through.","Nothing past this point but webs and roots. This is as far as the den goes."];
function hoodOut(){if(C1.hoodOut)return true;if(dfoesBuilt&&!DFOES.some(g=>g.room===8))C1.hoodOut=1;return !!C1.hoodOut;}
const SPRING_DOOR={x:5*360+180,y:150},CELLAR_DOOR={x:11*360+180,y:10*300+66},WEBWELL_DOOR={x:5*360+180,y:4*300+58};
function drinkSpring(){const all=PARTY_ORDER.filter(id=>HEROES[id]);let hurt=false;for(const id of all){const h=HEROES[id];if(h.hp<h.maxHp)hurt=true;h.hp=h.maxHp;}
  sfxItem&&sfxItem();for(let i=0;i<16;i++)PARTS.push({type:'fdust',x:lum.x+rnd(-30,30),y:lum.y,z:rnd(10,80),vx:rnd(-10,10),vy:rnd(-4,4),vz:rnd(20,40),life:0,max:rnd(.6,1.1),s:rnd(1,2.2),col:'170,230,255'});
  say(hurt?(C1.jak?"Every ache is gone. We're both good as new.":"Every ache is gone. I'm good as new."):"The water is cool and clear. I’m already full.");}
function dunGo(room,x,y,face){goScene(()=>enterDun(room,x,y,face));}
function setupDun(){DUNINT.length=0;const r=DUN.room,D=(x,y,reach,fn)=>DUNINT.push({x,y,reach,door:true,onInteract:fn}),L=(x,y,reach,lines)=>{let i=0;DUNINT.push({x,y,reach,onInteract:()=>say(lines[(i++)%lines.length])});};if(typeof uhSetupRoom==='function')uhSetupRoom(r);   /* Undara Harbor's interiors (26r) */
  if(r===1){D(560,600,70,()=>goScene(()=>{buildWoods();buildWoodsC1();SCENE='woods';lum.x=HOLLOW.x;lum.y=HOLLOW.y+40;lum.face=1;lum.state='idle';lum.vx=lum.vy=0;cam.x=lum.x;cam.y=lum.y-50;WTITLE.t=99;}));
    D(1270,590,64,()=>dunGo(2,200,600,1));
    // the dead-end tunnel on the left: too dark without the lantern; with it, the Fox Ring
    DUNINT.push({x:185,y:630,reach:64,onInteract:()=>{if(C1.foxRing){say("The tunnel twists away into the dark… and ends in a wall of roots. A dead end.");return;}if(!BAG.includes('lantern')){say("It's too dark to see without a lantern!");return;}
      talk([['Lum',"The lantern catches something at the end of the tunnel… something small and circular, glinting back at me."]],false,()=>{C1.foxRing=1;giveItem('foxring');});}});
}
  if(r===11){D(238,215,70,()=>goScene(()=>{SCENE='thorn';lum.x=CPATH.xt;lum.y=CPATH.ytop+95;lum.face=1;lum.state='idle';lum.vx=lum.vy=0;cam.x=lum.x;cam.y=lum.y-50;THORN.t=99;AMR.x=lum.x-50;AMR.y=lum.y+20;}));
    D(1150,560,90,()=>dunGo(12,200,560,1));}
  if(r===12){D(150,520,80,()=>dunGo(11,1110,575,-1));D(1250,520,80,()=>dunGo(13,540,240,1));}
  if(r===13){D(540,210,70,()=>dunGo(12,1215,540,-1));
    /* the dark opening on the right leads to room 4 (art still to come): a door emote that, for now, only speaks */
    DUNINT.push({x:1130,y:605,reach:80,door:true,onInteract:()=>{dunGo(14,200,560,1);}});L(470,610,70,["A worn stone marker. The carving has crumbled away."]);}
  if(r===14){D(150,520,80,()=>BO.lock?talk([['Lum',"I need to leave this place."]]):dunGo(13,1110,610,-1));D(1250,520,80,()=>dunGo(15,425,230,1));
    L(730,545,110,["More of the old stonework. Whoever built this passage built it to last.","The same cold, damp stones. The passage is longer than it looks."]);}
  if(r===15){D(425,205,70,()=>dunGo(14,1215,540,-1));DUNINT.push({x:818,y:560,reach:95,onInteract:()=>touchWBTorch('lion',["A bronze lion's head, set into the rock. Its green flame burns brighter now."])});
    D(1195,535,80,()=>dunGo(16,200,560,1));}
  if(r===16){D(150,520,80,()=>dunGo(15,1165,560,-1));D(1250,520,80,()=>dunGo(17,422,230,1));
    L(730,545,110,["Another stretch of the old wall. The passage keeps going down and down.","Moss has crept between the stones here."]);}
  if(r===17){D(422,205,70,()=>dunGo(16,1215,540,-1));DUNINT.push({x:825,y:575,reach:95,onInteract:()=>touchWBTorch('raven',["A carved raven's head, its beak open. Its green flame burns brighter now."])});
    L(330,700,95,["An empty stone pedestal. Whatever stood here is long gone."]);D(1165,545,80,()=>dunGo(18,200,560,1));}
  if(r===18){D(150,520,80,()=>dunGo(17,1150,560,-1));D(1250,520,80,()=>dunGo(19,422,230,1));
    L(730,545,110,["The old wall again. The air is getting colder the deeper we go.","Water drips somewhere behind the stones."]);}
  if(r===19){D(422,205,70,()=>dunGo(18,1215,540,-1));DUNINT.push({x:840,y:580,reach:95,onInteract:()=>touchWBTorch('serpent',["A great stone serpent, coiled and ready to strike. Its green flame burns brighter now."])});
    L(330,700,95,["Another empty pedestal."]);D(1165,545,80,()=>dunGo(20,862,425,1));}
  if(r===24){D(806,750,95,()=>goScene(leaveOverlook));DUNINT.push({x:838,y:440,reach:95,onInteract:()=>talk([['Lum',"Ancient ruins, rising out of the mist far across the water…"],['Lum',"There's no easy way down to them from here. I'll have to find another way."],
    ...(jak2In()&&!C2.jakLeft?[['Jak',C2.ruinWay?"Remember, the way in is north through the first stone archway. That's the route my father showed me.":"We can't cross this way anymore. Head back and go north through the first stone archway. I know a way."]]:[])])});}   /* with Jak along, he gives the hint (placeholder line) */
  if(r===21){D(452,612,100,()=>{if(CH>=3&&C3.party&&!C3.grabT){C3.grabT=1;talk([['Alma',"Let's grab some items before we leave!"]]);return;}goScene(leaveCottage);});   /* Chapter 3: once the party has formed, Alma reminds them to stock up the first time they reach the front door */D(1172,662,70,()=>dunGo(22,1115,700,-1));
    DUNINT.push({x:820,y:612,reach:90,get fire(){return HST.st>=6;},onInteract:()=>{if(canLumMix()&&HST.st>=6)openMix();else say("A warm fire crackles in the hearth. A kettle hangs over the flames.");}});   /* Lum can mix at Alma's hearth in the morning */}
  if(r===21)DUNINT.push({get x(){return ALMA.x;},get y(){return ALMA.y+10;},get reach(){return ALMA.on&&(HST.st===3||HST.st>=5)&&!DLG.active&&!WEVENT.on?90:-1;},onInteract:almaTalk});   /* talk to Alma */
  if(r===21)DUNINT.push({get x(){return AMR.x;},get y(){return AMR.y+10;},get reach(){return (HST.amrIn&&HST.st===3||hsHome2())&&!DLG.active&&!WEVENT.on?90:-1;},onInteract:()=>CH>=3?c3AmrInside():hsHome2()?hsBabyGrow():hsBabyAdmire()});   /* Amroth, beside Alma, before Lum goes up to bed */
  if(r===21&&C2.basement)D(695,610,50,()=>dunGo(23,262,576,1));   /* the party arrive at the foot of the basement ladder */   /* the bookshelf door to the basement, once the story opens it */
  if(r===25){D(445,728,95,()=>goScene(()=>leaveBVHouse(2)));for(const n of BVNPC)if(n.room===25)DUNINT.push({x:n.x,y:n.y+60,reach:110,onInteract:()=>bvNpcTalk(n)});}
  if(r===26){D(330,758,100,()=>goScene(()=>leaveBVHouse(3)));DUNINT.push({x:540,y:612,reach:95,fire:true,onInteract:()=>{if(canLumMix())openMix();else say("A little iron stove, warm and ticking.");}});   /* the stove: Lum can mix here */for(const n of BVNPC)if(n.room===26)DUNINT.push({x:n.x,y:n.y+10,reach:95,onInteract:()=>bvNpcTalk(n)});}
  if(r===29){D(690,750,90,()=>goScene(leaveSanctuary));D(700,592,95,()=>dunGo(30,470,725,1));}
  if(r===30){D(470,748,95,()=>dunGo(29,700,612,1));D(814,360,40,()=>dunGo(31,690,728,1));}   /* the far door at the top of the stair, to the altar chamber */
  if(r===31){D(690,755,70,()=>dunGo(30,812,372,1));for(const n of BVNPC)if(n.room===31&&n.x0!=null)n.x=n.x0;for(const n of BVNPC)if(n.room===31)DUNINT.push({x:n.x,y:n.y+10,reach:100,onInteract:()=>bvNpcTalk(n)});}
  if(r===32&&!C2.ruinsIn){C2.ruinsIn=1;hsGoal('Explore the underground ruins');}
  if(r===32){D(318,566,75,()=>goScene(leaveRuins));D(840,508,55,()=>dunGo(33,660,730,1));D(948,516,45,()=>dunGo(40,688,736,1));}   /* the steps back up; the way on to room 2; the small arch on the right, to the serpent pool (room 40) */
  if(r===40){D(688,756,85,()=>dunGo(32,940,532,-1));DUNINT.push({x:700,y:690,reach:80,onInteract:serpentPool});}   /* back to the tunnel; the pool */   /* the steps back up; the way on to room 2 */
  if(r===37){RL6.t=-1;D(740,738,75,ruinsLeave6);DUNINT.push({x:905,y:640,reach:80,onInteract:ruinsSkeleton});}   /* the only way out; the old explorer's skeleton (touching it wakes the Wraith Lord) */
  if(r===36){D(660,738,80,()=>dunGo(35,728,525,1));D(412,560,55,()=>goScene(enterIsland));D(820,526,75,()=>dunGo(37,740,712,1));}   /* back to the long hall; the stairs up to the island ruins (still to come); the gap to room 6 */
  if(r===35){D(660,738,80,()=>dunGo(34,650,530,1));D(728,512,45,()=>dunGo(36,660,712,1));}   /* back to the crypt; the tunnel at the far end to room 5 */
  if(r===34){D(660,738,80,()=>dunGo(33,470,560,1));D(650,516,50,()=>dunGo(35,660,712,1));D(1100,535,55,()=>dunGo(41,905,626,-1));}   /* back to the hydra room; the passage ahead to room 4; the right arch to the vault (room 41) */
  if(r===53){D(695,760,80,()=>goScene(leaveFortressYard));D(689,416,60,()=>dunGo(42,600,745,1));gfTunnelSetup(L);}
  if(r===42){D(585,758,80,()=>dunGo(53,689,440,1));D(940,446,80,()=>dunGo(43,180,612,1));L(1236,640,90,["The dragon went in there. We'll find another way."]);L(668,450,60,["A low hole under the bridge. Too narrow for anyone but a gobo."]);}   /* back down the trail; the main entrance: the dark recess under the ledge at the back right; the hole under the bridge is only a look */
  if(r>=44&&r<=52)gfSetup(r,D,L);
  if(r===60){D(895,486,70,()=>dunGo(50,232,600,1));DUNINT.push({x:1032,y:566,get reach(){return C3.gf_dagger?-1:70;},grab:()=>true,onInteract:()=>{C3.gf_dagger=1;giveItem('gfdagger');}});}   /* the vault behind the treasure room: back out through the tunnel at its back (where the party arrive); the jeweled dagger on the right-hand shelf (dun60b once it is taken) */   /* the rooms deeper in the fortress (26n) */
  if(r===43){D(150,585,75,()=>dunGo(42,940,462,1));DUNINT.push({x:890,y:478,reach:70,door:true,onInteract:()=>C3.gfDone?dunGo(44,640,735,1):say("A tunnel winds deeper into the mountain. Not with that dragon watching…")});L(1215,625,70,["A rickety ladder up to the lookout."]);}   /* placeholder: where these lead is still to come */
  if(r===41){D(925,606,60,()=>dunGo(34,1090,560,-1));DUNINT.push({x:395,y:632,reach:80,onInteract:vaultChest});}   /* back to the crypt, inside the right arch; the locked chest on the far left */
  if(r===33){D(660,758,80,()=>dunGo(32,840,525,-1));D(470,540,55,()=>dunGo(34,660,712,1));DUNINT.push({x:770,y:618,reach:85,onInteract:ruinsBook});DUNINT.push({x:885,y:612,reach:70,onInteract:hydraBase});}   /* back to the tunnel; the doorway to room 3; the old book on the altar */
  if(r===39){D(720,752,90,()=>goScene(leaveHiddenGrove));DUNINT.push({x:660,y:566,reach:85,onInteract:hiddenStream});}   /* the way back to Evergreen Grove; the stream, where the Serpent Charm glints */
  if(r===38){D(690,752,90,()=>goScene(()=>leaveBVHouse(1)));for(const n of BVNPC)if(n.room===38)DUNINT.push({x:n.x,y:575,reach:110,onInteract:()=>bvNpcTalk(n)});DUNINT.push({x:300,y:612,reach:110,fire:true,onInteract:()=>{if(canLumMix())openMix();else say("A big fire roars in the stone hearth.");}});}   /* the way out at the front; the hearth: Lum can mix here */
  if(r===28){D(190,650,95,()=>goScene(()=>leaveBVHouse(0)));for(const n of BVNPC)if(n.room===28)DUNINT.push({x:n.x,y:n.y+10,reach:95,onInteract:()=>bvNpcTalk(n)});
    DUNINT.push({x:905,y:585,reach:110,fire:true,onInteract:()=>{if(canLumMix())openMix();else say("A warm fire crackles under the kettle.");}});}   /* the hearth: Lum can mix here */
  if(r===27){D(590,612,90,()=>goScene(()=>leaveBVHouse(4)));for(const n of BVNPC)if(n.room===27)DUNINT.push({x:n.x,y:n.y+10,get reach(){return n.gone&&n.gone()?-1:100;},onInteract:()=>bvNpcTalk(n)});
    DUNINT.push({x:330,y:640,reach:110,fire:true,onInteract:()=>{if(canLumMix())openMix();else say("A warm fire crackles in the hearth.");}});}   /* the hearth: Lum can mix here */
  if(r===22){D(1160,728,70,()=>dunGo(21,1120,672,-1));DUNINT.push({x:760,y:738,reach:95,dynDoor:1,door:false,onInteract:hsBed});   /* the bed: '…' bubble, asks to rest */}
  if(r===23&&CH>=3&&C3.party)C3.grabT=1;
  if(r===23){D(252,560,70,()=>dunGo(21,680,640,1));L(385,520,70,["An old suit of armour stands guard. Amroth's, perhaps, from his younger days."]);
    DUNINT.push({x:582,y:708,reach:85,grab:()=>CH>=3&&!C3.robe,onInteract:()=>{if(CH>=3&&!C3.robe){C3.robe=1;giveItem('advrobe');setupDun();}else say("An old chest. Nothing else inside.");}});}   /* the padlocked chest in front of the table: the Adventurer's Robe, once, Chapter 3 */   /* up the ladder, back behind the bookshelf */
  if(r===20&&WB10.chest)DUNINT.push({x:WB10.chest.x+30,y:WB10.chest.y+28,reach:85,onInteract:openWB10Chest});
  if(r===20){if(!WB10.st)D(862,405,60,()=>dunGo(19,1150,560,-1));
    DUNINT.push({x:900,y:745,reach:95,door:true,onInteract:()=>goScene(enterHome)});   /* out into the open: Amroth's home */
    L(300,600,110,["A carving of a many-headed serpent.","Three empty pedestals stand in a row beneath it."]);L(862,600,70,["Runes are carved above the arch. I can't read them."]);}
  if(r===12){L(730,545,110,["Old stonework, set into the rock. Someone built this passage long ago.","The stones are cold and damp. Roots have pushed through the mortar."]);}
  if(r===2){D(175,590,64,()=>dunGo(1,1240,600,-1));D(1270,590,64,()=>dunGo(3,290,540,1));L(700,655,80,["The roots here are so thick they look woven together.","Purple fungus on the ceiling. Glowmold. Lovely in a powder, if only I could reach it."]);}
  if(r===3){D(270,525,60,()=>dunGo(2,1240,600,-1));
    DUNINT.push({x:700,y:540,reach:66,dynDoor:1,get door(){return !!C1.webCut},onInteract:webInteract});
    DUNINT.push({x:880,y:570,reach:66,grab:()=>!C1.dunChest,onInteract:()=>{if(C1.dunChest){say("Empty.");return;}C1.dunChest=1;sfxPage&&sfxPage(.8);giveItem('crystalpouch');}});
    DUNINT.push({x:1210,y:565,reach:70,onInteract:()=>askChoice("Drink from the pool?",[["Yes",()=>{const H_=HEROES[HERO];H_.hp=H_.maxHp;sfxItem&&sfxItem();for(let i=0;i<16;i++)PARTS.push({type:'fiz',col:'140,230,255',x:lum.x+rnd(-24,24),y:lum.y,z:rnd(10,90),vx:rnd(-10,10),vy:rnd(-4,4),vz:rnd(20,60),life:0,max:rnd(.6,1.1),s:rnd(1.4,2.6)});say("Cold and sweet. I feel completely restored.");}],["No",()=>{}]])});}
  if(r===4){D(700,760,70,()=>dunGo(3,700,560,-1));D(710,412,60,()=>dunGo(5,700,740,-1));
    DUNINT.push({x:880,y:575,reach:66,grab:()=>C1.vixen&&!C1.charmFound,onInteract:()=>{if(!C1.vixen){say("A nest of shiny things… and a fox curled right on top of it.");return;}if(C1.charmFound){say("A nest of twigs, buttons, and shiny bits.");return;}
      C1.charmFound=1;giveItem('vanecharm');talk([['Lum',C1.charmQ===1?"Wooden beads and a little carved cross. Vane's lucky cross!":"Wooden beads and a little carved cross, worn smooth. Somebody must be missing this."]],false,()=>{if(C1.charmQ===1){GOAL.tag='NEW TASK';GOAL.text="Return Vane's lucky cross (wear it so he sees)";HINT.goalT=0;}});}});
  }
  if(r===6){D(935,470,60,()=>goScene(()=>{enterThorn();lum.x=SPRING_DOOR.x;lum.y=SPRING_DOOR.y+CMOUTH.ry+30;lum.face=1;cam.x=lum.x;cam.y=lum.y-50;resetJakFollow();}));
    DUNINT.push({x:760,y:612,reach:85,onInteract:()=>askChoice("Drink from the spring?",[["Drink",drinkSpring],["Not now",()=>{}]])});}
  if(r===7){D(470,612,64,()=>goScene(()=>{enterThorn();lum.x=CELLAR_DOOR.x;lum.y=CELLAR_DOOR.y+CMOUTH.ry+30;lum.face=1;cam.x=lum.x;cam.y=lum.y-50;resetJakFollow();}));
    D(950,545,80,()=>dunGo(8,780,705,1));}
  if(r===9){D(300,660,72,()=>goScene(()=>{enterThorn();lum.x=WEBWELL_DOOR.x-75;lum.y=WEBWELL_DOOR.y+58;lum.face=1;cam.x=lum.x;cam.y=lum.y-50;resetJakFollow();}));
    D(860,445,70,()=>dunGo(10,260,660,1));
    DUNINT.push({x:792,y:540,reach:110,fire:true,onInteract:fireInteract});}
  if(r===10){D(290,752,72,()=>dunGo(9,860,470,1));}
  if(r===8){D(780,752,64,()=>dunGo(7,1040,560,-1));
    DUNINT.push({x:HOOD.x,y:HOOD.y,reach:80,grab:()=>hoodOut()&&!C1.foxHood,onInteract:()=>{if(!hoodOut()||C1.foxHood){say(DEN_LINES[(sayCount++)%2]);return;}C1.foxHood=1;giveItem('foxhood');}});
    L(780,552,90,DEN_LINES);}
  if(r===5){D(700,760,70,()=>dunGo(4,705,440,1));if(!C1.bigVixen)DUNINT.push({x:700,y:615,reach:95,onInteract:()=>{const g=DFOES.find(f=>f.kind==='bigvixen');if(!g)return;talk([['Lum',"…This one is much bigger than the little thief. It could be dangerous."]],false,()=>askChoice("Wake the fox?",[["Yes",()=>{g.asleep=0;startEncounter(g,'normal');}],["No",()=>say("Let sleeping foxes lie.")]]));}});L(560,600,60,["So many eyes…"]);}}
function webInteract(){if(C1.webCut){dunGo(4,700,730,-1);return;}
  if(POWDERS.thorn>0){talk([['Lum',"A thick wall of web stretches across the passage. It's sticky as honey."]],false,()=>askChoice("Throw Thornbane Powder?",[["Yes",()=>{POWDERS.thorn--;C1.webCut=1;sfxFizzle&&sfxFizzle(true);shake=3;for(let i=0;i<30;i++)PARTS.push({type:'fiz',col:'170,220,120',x:700+rnd(-70,70),y:520,z:rnd(20,180),vx:rnd(-30,30),vy:rnd(-6,6),vz:rnd(-10,60),life:0,max:rnd(.6,1.2),s:rnd(1.5,3)});
      setTimeout(()=>say("The web curls and withers away. Thornbane works on more than just monsters."),500);}],["No",()=>{}]]));return;}
  talk([['Lum',"A thick wall of web stretches across the passage. It's sticky as honey."],['Lum',"Thornbane Powder would wither it right away. I could mix some at a fire."]]);}
const DFOES=[];let dfoesBuilt=false;
function buildDFoes(){if(dfoesBuilt)return;dfoesBuilt=true;DFOES.length=0;let id=0;
  if(!C1.vixen)DFOES.push({id:90,kind:'vixen',scene:'dun',room:4,x:790,y:610,hx:790,hy:610,tx:790,ty:610,s:1,pack:1,calm:0,ph:0,t:0,face:1,still:1});
  if(!C1.bigVixen)DFOES.push({id:91,kind:'bigvixen',scene:'dun',room:5,x:720,y:585,hx:720,hy:585,tx:720,ty:585,s:1.4,pack:1,calm:0,ph:0,t:0,face:1,still:1,asleep:1});
  for(const [room,x,y] of [[3,520,660],[3,1050,650],[5,560,690]])DFOES.push({id:id++,kind:'spider',scene:'dun',room,x,y,hx:x,hy:y,tx:x,ty:y,s:1,pack:1,calm:0,ph:rnd(0,TAU),t:0,face:-1});
  for(const [room,x,y] of [[7,720,690],[7,1080,700],[7,1210,625],...(C1.hoodOut?[]:[[8,640,650],[8,960,660]])])DFOES.push({id:id++,kind:'rvixen',scene:'dun',room,x,y,hx:x,hy:y,tx:x,ty:y,s:1,pack:1,calm:2,ph:rnd(0,TAU),t:0,face:-1});
  if(!C1.lairBoss)DFOES.push({id:95,kind:'bigspider',scene:'dun',room:10,x:720,y:575,hx:720,hy:575,tx:720,ty:575,s:1,pack:1,calm:0,ph:0,t:0,face:-1,still:1,lair:1,over:{name:'Webmother',hp:46,atk:5,def:2,loot:'foxsuit',flag:'lairBoss'}});
  for(const [room,x,y,pack] of [[32,760,610,1],[33,500,680,1],[34,560,560,1],[35,760,560,1],[36,520,600,1]])DFOES.push({id:id++,kind:'ghost',scene:'dun',room,x,y,hx:x,hy:y,tx:x,ty:y,s:1,pack,calm:1,ph:rnd(0,TAU),t:0,face:-1});   /* ghosts drifting through underground ruins rooms 1–5: one ghost and one skeleton a room, each a single foe in battle */
  for(const [room,x,y,pack] of [[32,900,560,1],[33,880,690,1],[34,860,620,1],[35,560,600,1],[36,840,600,1]])DFOES.push({id:id++,kind:'rskel',scene:'dun',room,x,y,hx:x,hy:y,tx:x,ty:y,s:1,pack,calm:1,ph:rnd(0,TAU),t:0,face:-1,over:{hp:18,atk:4,def:2}});   /* skeletons in underground ruins rooms 1–5 */
  for(const [room,x,y] of [[2,520,700],[2,950,690],[5,900,690]])DFOES.push({id:id++,kind:'bat',scene:'dun',room,x,y,hx:x,hy:y,tx:x,ty:y,s:1,pack:1,calm:0,ph:rnd(0,TAU),t:0,face:-1});
  const dd=new Set(C1.dfDead||[]);for(let i=DFOES.length-1;i>=0;i--)if(dd.has(DFOES[i].id))DFOES.splice(i,1);}   /* beaten ones stay gone (saved in C1.dfDead) */
function updateDFoes(dt){const ok=!DLG.active&&!WEVENT.on&&!MENU.open&&!FADE.dir&&!BATTLE.on&&!BATTLE.pending&&!CHOICE.on&&!MIX.on;
  for(const g of DFOES){if(g.room!==DUN.room)continue;g.ph+=dt;g.t+=dt;g.calm=Math.max(0,g.calm-dt);const d=Math.hypot(lum.x-g.x,lum.y-g.y);
    if(g.still){if(g.lair){g.face=-1;if(ok&&d<190&&lum.bumpT<=0)startEncounter(g,'normal');continue;}g.face=g.asleep?1:lum.x<g.x?-1:1;if(g.kind==='vixen'&&ok&&!g.calm&&d<130&&lum.bumpT<=0)startEncounter(g,'normal');continue;}
    if(ok&&!g.calm&&d<230){g.tx=lum.x;g.ty=lum.y;if(d<60&&lum.bumpT<=0){startEncounter(g,'ambush');continue;}}
    else if(g.t>2.5||Math.hypot(g.tx-g.x,g.ty-g.y)<10){g.t=0;const a=rnd(0,TAU);g.tx=g.hx+Math.cos(a)*rnd(40,160);g.ty=g.hy+Math.sin(a)*rnd(10,50);}
    if(!ok)continue;const dx=g.tx-g.x,dy=g.ty-g.y,dd=Math.hypot(dx,dy)||1,sp=d<230&&!g.calm?95:55;const nx=g.x+dx/dd*sp*dt,ny=g.y+dy/dd*sp*dt;if(dunFree(nx,ny)){g.x=nx;g.y=ny;}else{g.tx=g.hx;g.ty=g.hy;}if(Math.abs(dx)>4)g.face=dx<0?-1:1;}}
function drawDFoe(g){const k=dunH(g.y,g.x)/151,bob=Math.sin(g.ph*3)*8;if(g.kind==='ghost'){if(CAPTURE.on&&g===BATTLE.capG)return;const mv=Math.hypot(g.tx-g.x,g.ty-g.y)>8,up=mv&&g.ty<g.y-6&&Math.abs(g.ty-g.y)>Math.abs(g.tx-g.x),h=160*k,fy=g.y-10*k+Math.sin(g.ph*1.7)*6*k;ctx.save();ctx.fillStyle='rgba(10,10,30,.15)';ctx.beginPath();ctx.ellipse(g.x,g.y,24*k,6*k,0,0,TAU);ctx.fill();ctx.globalCompositeOperation='lighter';drawGlow(ctx,g.x,fy-h*.5,h*.5,'190,200,255',.12);ctx.restore();ctx.save();ctx.globalAlpha=.66+.1*Math.sin(g.ph*2.3);c1Frame(ctx,'ghost',up?'up':mv?'side':'float',Math.floor(g.ph*(mv?7:5)),g.x,fy,h,!up&&g.face<0,.66,0);ctx.restore();return;}   /* see-through, drifting */if(g.kind==='rskel'){g.moving=Math.hypot(g.tx-g.x,g.ty-g.y)>8;ctx.save();ctx.translate(g.x,g.y);ctx.scale(k,k);ctx.translate(-g.x,-g.y);drawWFoe(g);ctx.restore();return;}if(g.kind==='bigspider'){const h=330*k;ctx.fillStyle='rgba(0,0,0,.35)';ctx.beginPath();ctx.ellipse(g.x,g.y,h*.5,h*.09,0,0,TAU);ctx.fill();ctx.save();ctx.globalCompositeOperation='lighter';drawGlow(ctx,g.x,g.y-h*.35,h*.6,'150,120,200',.16+.05*Math.sin(T*1.5));ctx.restore();ctx.save();ctx.filter='brightness(1.45) contrast(1.1)';c1Frame(ctx,'spider_dark','idle',Math.floor(g.ph*4)%4,g.x,g.y,h,true,1,0);ctx.restore();return;}if(g.kind==='rvixen'){const mv=Math.hypot(g.tx-g.x,g.ty-g.y)>8,h=118*k;ctx.fillStyle='rgba(0,0,0,.3)';ctx.beginPath();ctx.ellipse(g.x,g.y,h*.42,h*.07,0,0,TAU);ctx.fill();c1Frame(ctx,'fox_red','run',mv?Math.floor(g.ph*14)%12:0,g.x,g.y,h,g.face>0,1,0);return;}if(g.kind==='spider'){const mv=Math.hypot(g.tx-g.x,g.ty-g.y)>8;ctx.fillStyle='rgba(0,0,0,.3)';ctx.beginPath();ctx.ellipse(g.x,g.y,34*k,7*k,0,0,TAU);ctx.fill();c1Frame(ctx,'spider',mv?'crawl':'idle',Math.floor(g.ph*(mv?12:4))%(mv?5:4),g.x,g.y,70*k,mv?g.face>0:g.face<0,1,0);return;}if(g.kind==='vixen'||g.kind==='bigvixen'){const h=(g.kind==='bigvixen'?230:120)*k,br=1+Math.sin(g.ph*(g.asleep?1.4:3))*.012;ctx.fillStyle='rgba(0,0,0,.3)';ctx.beginPath();ctx.ellipse(g.x,g.y,h*.42,h*.07,0,0,TAU);ctx.fill();ctx.save();ctx.translate(g.x,g.y);ctx.scale(1,br);ctx.translate(-g.x,-g.y);c1Frame(ctx,'fox',g.asleep?'hurt':'run',0,g.x,g.y,h,g.face>0,1,0);ctx.restore();
    ctx.save();ctx.globalCompositeOperation='lighter';drawGlow(ctx,g.x,g.y-h*.4,h*.5,'255,170,90',.08+.03*Math.sin(g.ph*2));ctx.restore();return;}ctx.fillStyle='rgba(0,0,0,.25)';ctx.beginPath();ctx.ellipse(g.x,g.y,26*k,6*k,0,0,TAU);ctx.fill();
  c1Frame(ctx,'bat','fly',Math.floor(g.ph*9)%3,g.x,g.y-110*k-bob,90*k,g.face>0,1,0);}
/* if Lum ever ends up off a room's floor (an old save from before a floor was redrawn, a cutscene spot), step her to the nearest open floor so she can't get stuck */
function dunUnstick(dt){if(SCENE!=='dun'||WEVENT.on||FADE.dir||BATTLE.on||dunFree(lum.x,lum.y)){DUN.stuckT=0;return;}DUN.stuckT=(DUN.stuckT||0)+dt;if(DUN.stuckT<.4)return;
  for(let r=8;r<=420;r+=8)for(let a=0;a<TAU;a+=TAU/Math.max(8,Math.round(r/6))){const x=lum.x+Math.cos(a)*r,y=lum.y+Math.sin(a)*r*.7;if(dunFree(x,y)){lum.x=x;lum.y=y;lum.vx=lum.vy=0;DUN.stuckT=0;return;}}}
function enterDun(room,x,y,face){DUN.entry=[room,x,y,face];if(typeof GF!=='undefined')GF.room=0;   /* the gobo fortress rooms set themselves up again (26m) */   /* where Lum came in: Chapter 2 sends her back here after a lost battle */
  const prevRoom=SCENE==='dun'?DUN.room:0;buildDFoes();SCENE='dun';DUN.room=room;if(room>=6)C1['seen'+room]=1;lum.x=x??560;lum.y=y??640;lum.face=face||1;lum.vx=lum.vy=0;lum.state='idle';WCAM.x=lum.x;WTITLE.t=(prevRoom>=11&&room>=11)||DROOMS[room].home||!DROOMS[room].name?99:0;   /* no empty title band for unnamed rooms */setupDun();   /* the area title shows once, on entering the Worldbind Passage, not between its rooms */
  if(room===1&&!C1.dunSeen){C1.dunSeen=1;setTimeout(()=>talk([['Lum',"Cosmic? …Cosmic!"]]),900);}
  if(room===5)DUN.eyes=EYES5.map(()=>({b:rnd(0,6),t:0}));}
function dunVarB(){const r=DUN.room;return CH>=3&&(r===47&&C3.gf_smash||r===45&&(C3.gf_roast||C3.gf_smash)||r===46&&C3.gf_bridge||r===51&&C3.gf_dungeon||r===50&&C3.gf_vault||r===60&&C3.gf_dagger);}   /* rooms whose painting changes once something happens there */
/* Vane's cross in the fox's nest (room 4), drawn over the room's darkness so it shines through: a warm halo, a bright core, a twinkling star and motes circling it */
function drawCrossGlint(gx,gy,z){const pu=.5+.5*Math.sin(T*3.2);ctx.save();ctx.globalCompositeOperation='lighter';
  drawGlow(ctx,gx,gy,(46+10*pu)*z,'255,225,150',.45+.2*pu);drawGlow(ctx,gx,gy,(22+5*pu)*z,'255,245,215',.8);drawGlow(ctx,gx,gy,9*z,'255,255,255',1);
  const tw=(T*.9)%1,st=tw<.35?Math.sin(tw/.35*Math.PI):0,R=(14+22*st)*z;ctx.globalAlpha=.35+.65*st;ctx.strokeStyle='rgba(255,250,225,1)';ctx.lineCap='round';
  for(const [a,l] of [[0,1],[Math.PI/2,1],[Math.PI/4,.5],[-Math.PI/4,.5]]){ctx.lineWidth=(l>.6?2.4:1.6)*Math.max(1,z);ctx.beginPath();ctx.moveTo(gx-Math.cos(a)*R*l,gy-Math.sin(a)*R*l);ctx.lineTo(gx+Math.cos(a)*R*l,gy+Math.sin(a)*R*l);ctx.stroke();}
  ctx.globalAlpha=1;for(let i=0;i<4;i++){const a=T*1.3+i*Math.PI/2,r=(26+6*Math.sin(T*2+i))*z,f=.5+.5*Math.sin(T*3+i*1.7);drawGlow(ctx,gx+Math.cos(a)*r,gy+Math.sin(a)*r*.6,(4+2*f)*z,'255,240,200',.5+.5*f);}
  ctx.restore();}
function drawDun(){const R=DROOMS[DUN.room],isB=dunVarB(),im=IMG['dun'+DUN.room+(isB?'b':'')];   /* 45 kitchen once the roast is off the spit, 46 bridges hall once its bridge is down, 47 barracks once the dragon has smashed its back wall, 51 dungeon once the jailer is locked in */   /* the kitchen once the roast is off the spit */   /* the barracks once the dragon has smashed its back wall */if(!ready(im))return;const [rz,roy]=roomView();
  ctx.setTransform(DPR,0,0,DPR,0,0);ctx.fillStyle='#07080c';ctx.fillRect(0,0,W,H);drawRoomZBack(im);
  const qk=DUN.room===20&&WB10.st?WB10.q:DUN.room>=15&&DUN.room<=20?WB5.q:[0,0];ctx.setTransform(DPR*rz,0,0,DPR*rz,DPR*(W/2-WCAM.x*rz+qk[0]),DPR*(qk[1]+roy));ctx.drawImage(im,0,0,1375,768);   /* room 5 trembles */
  if(DUN.room>=21&&DUN.room<=22&&HST.st<4&&ready(IMG['dun'+DUN.room+'_night']))ctx.drawImage(IMG['dun'+DUN.room+'_night'],0,0,1375,768);   /* night outside the cottage windows until Lum has slept */
  if(DUN.room===20){drawWB10Rubble();drawWB10Glow();}
  if((DUN.room===14&&!BO.R&&BO.a<1)||(DUN.room===18&&!WB8.R)){const g=ctx.createLinearGradient(780,0,1180,0);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(0,0,0,.94)');ctx.fillStyle=g;ctx.fillRect(780,-500,2600,1800);}
  if(DUN.room===14&&BO.a>0){ctx.fillStyle=`rgba(0,0,0,${BO.a})`;ctx.fillRect(-2000,-500,5375,1800);}
  if(((DUN.room===12&&!C2.torchLit)||(DUN.room===18&&!WB8.L))&&IMG.dun12_torch_out&&IMG.dun12_torch_out.complete){ctx.drawImage(IMG.dun12_torch_out,70,270);ctx.save();for(let i=0;i<4;i++){const q=(T*.25+i/4)%1;ctx.globalAlpha=.35*(1-q);drawGlow(ctx,110+Math.sin(T+i)*6*q,368-q*90,10+q*22,'150,160,170',.8);}ctx.restore();}
  if(DUN.room===3){if(!C1.webCut){ctx.save();ctx.strokeStyle='rgba(225,240,245,.75)';ctx.lineWidth=1.4;const cx=700,cy=450;for(let i=0;i<14;i++){const a=i/14*Math.PI-Math.PI;ctx.beginPath();ctx.moveTo(cx,cy);ctx.lineTo(cx+Math.cos(a)*120,cy+Math.sin(a)*-100+80);ctx.stroke();}
      for(let r_=20;r_<120;r_+=18){ctx.beginPath();for(let i=0;i<=14;i++){const a=i/14*Math.PI-Math.PI;const x=cx+Math.cos(a)*r_,y=cy+Math.sin(a)*-r_*.83+80*r_/120;i?ctx.lineTo(x,y):ctx.moveTo(x,y);}ctx.stroke();}ctx.restore();}
    ctx.save();ctx.globalCompositeOperation='lighter';for(let i=0;i<6;i++){const x=1150+i*28+Math.sin(T*1.3+i)*8,y=515+Math.sin(T*2+i*2)*4;drawGlow(ctx,x,y,14,'130,230,255',.25+.15*Math.sin(T*3+i));}ctx.restore();}
  if(DUN.room===5){ctx.save();ctx.fillStyle='#1c1f28';EYES5.forEach(([x,y],i)=>{const e=DUN.eyes[i];if(!e)return;e.b-=1/60;if(e.b<0){e.t=.22;e.b=rnd(2,7);}if(e.t>0){e.t-=1/60;ctx.beginPath();ctx.ellipse(x,y,16,7,0,0,TAU);ctx.fill();}});ctx.restore();}
  if(DUN.room===8&&hoodOut()&&!C1.foxHood){const im=IMG.icon5_hood_fox,b=Math.sin(T*2.2)*2;ctx.save();ctx.fillStyle='rgba(0,0,0,.3)';ctx.beginPath();ctx.ellipse(HOOD.x,HOOD.y,22,6,0,0,TAU);ctx.fill();
    if(ready(im))ctx.drawImage(im,HOOD.x-22,HOOD.y-44+b,44,44);ctx.globalCompositeOperation='lighter';drawGlow(ctx,HOOD.x,HOOD.y-22,30,'255,226,150',.25+.12*Math.sin(T*3));ctx.restore();}
  // characters, depth-sorted; the cellar's table is drawn over anyone standing behind it
  const k=dunH(lum.y,lum.x)/151,here=DFOES.filter(g=>g.room===DUN.room);{const L=here.map(g=>[g.y,()=>drawDFoe(g)]);
    L.push([lum.y,()=>{ctx.save();ctx.translate(lum.x,lum.y-Math.max(0,dunArch(lum.x,lum.y)));ctx.scale(k,k);ctx.translate(-lum.x,-lum.y);drawLum();ctx.restore();}]);
    if(CH===1&&jakInParty()&&JAKF){const kj=dunH(JAKF.y,JAKF.x)/151;L.push([JAKF.y-1,()=>{ctx.save();ctx.translate(JAKF.x,JAKF.y);ctx.scale(kj,kj);ctx.translate(-JAKF.x,-JAKF.y);drawJakOW();ctx.restore();}]);}   /* Spar comes down into the rooms with Lum */
    for(const n of BVNPC)if(n.room===DUN.room&&!(n.gone&&n.gone()))L.push([n.y,()=>drawBVNpc(n)]);
    if(jak2In()){const kj=dunH(JK2.y,JK2.x)/151;L.push([JK2.y-1,()=>{ctx.save();ctx.translate(JK2.x,JK2.y);ctx.scale(kj,kj);ctx.translate(-JK2.x,-JK2.y);drawJak2OW();ctx.restore();}]);}   /* Jak follows Lum into rooms once he joins in Chapter 2 */
    if(DUN.room===21){L.push([ALMA.y,()=>{drawAlmaRoom();}]);if(HST.heart>0)L.push([9999,()=>drawHearts((lum.x+ALMA.x)/2,Math.min(lum.y,ALMA.y)-150*dunH(lum.y)/151)]);}
    if(CH>=2&&(C2.joined||((HST.amrIn||hsHome2())&&DUN.room===21))){const ka=dunH(AMR.y,AMR.x)/151;L.push([AMR.y-1,()=>{ctx.save();ctx.translate(AMR.x,AMR.y);ctx.scale(ka,ka);ctx.translate(-AMR.x,-AMR.y);drawAmrOW(AMR,1);ctx.restore();}]);}c3DunProps(L);
    if(DUN.room===7)L.push([614,()=>{const t=IMG.dun7_table;if(!ready(t))return;const hid=lum.y<614&&Math.abs(lum.x-945)<240;ctx.save();ctx.globalAlpha=hid?.62:1;ctx.drawImage(t,730,425);ctx.restore();}]);
    if(DUN.room===14){for(const d of BO.ow)L.push([d.y,()=>drawDemonOW(d.x,d.y,d.face,d.a,d.mv,0,d)]);const g=BO.chaser;if(g)L.push([g.y,()=>drawDemonOW(g.x,g.y,g.face,g.a,g.mv,0,g)]);}
    if(DUN.room===20&&(WB10.chest||WB10.spark>0)){const cy=WB10.chest?WB10.chest.y:WB10.sy;L.push([cy,drawWB10Chest]);}
    if(DUN.room===18&&WB8.boss){const g=WB8.boss;L.push([g.y,()=>drawDemonOW(g.x,g.y,g.face,g.a,g.mv,2,g)]);}
    if(DUN.room>=15&&DUN.room<=19)for(const g of [WB5.chaser,WB5.brown])if(g){L.push([g.y,()=>drawDemonOW(g.x,g.y,g.face,g.a,g.mv,g.big,g)]);if(g.trio)for(const [tx,ty] of trioPos(g))L.push([ty,()=>drawDemonOW(tx,ty,g.face,g.a,g.mv,0)]);}
    if(!(DUN.room===46&&typeof GF!=='undefined'&&GF.cut===1&&GF.ph>=1))for(const F of ((isB&&R.fgB)||R.fg||[]))L.push([F.y,()=>{ctx.save();ctx.beginPath();F.poly.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.clip();ctx.drawImage(im,0,0,1375,768);ctx.restore();}]);   /* furniture that stands in front of whoever is behind it */
    if(DUN.room>=42&&DUN.room<=53||DUN.room===60)gfProps(L);   /* the gobo fortress: the dragon, gobos and rocks (26m) */
    if(DUN.room===37&&RL6.t>=0)L.push([RL6.y,drawRL6]);
    if(RUINS_ROOMS.includes(DUN.room))L.push([9994,drawRuinsAir]);   /* drips from the ceiling and haunted fog in every underground ruins room */
    if(DUN.room===40&&GSN.t>=0)L.push([9996,drawGSRise]);
    if(DUN.room===41&&VG.t>=0)L.push([VG.y,drawVaultGhost]);   /* the ghostly serpent rising from the pool */
    if((DUN.room===29||DUN.room===24)&&NIGHT.rain)L.push([9997,()=>{ctx.save();ctx.beginPath();ctx.rect(0,0,1375,768);ctx.clip();drawRain(1/60);ctx.restore();}]);   /* only over the painting, not the dark bands around it */   /* the Sanctuary's front is out in the rain */
    if(DUN.room===24){L.unshift([-1,()=>drawOverlookMist(0)]);L.push([9998,()=>drawOverlookMist(1)]);}   /* mist over the sea behind, low wisps drifting in front */
    L.sort((a,b)=>a[0]-b[0]);for(const [,f] of L)f();}
  if(DUN.room===14&&BO.a>0){ctx.fillStyle=`rgba(0,0,0,${BO.a*.55})`;ctx.fillRect(-2000,-500,5375,1800);}
  for(const p of PARTS)if(p.type==='fiz'||p.type==='puff'||p.type==='dust'){const k2=dunH(p.y)/151;ctx.save();ctx.translate(p.x,p.y);ctx.scale(k2,k2);ctx.translate(-p.x,-p.y);drawPartWell(p);ctx.restore();}
  if(wbQuaking())drawWB5Fall();
  if(DUN.room>=11&&DUN.room<=20&&!(DUN.room===14&&BO.a>.3))drawWorldbindAir(R);
  // darkness: only the little lantern's circle (and any daylight from above) cuts through
  ctx.setTransform(DPR,0,0,DPR,0,0);const lit=BAG.includes('lantern');const [sx,sy]=wellToScreen(lum.x,lum.y-70*k);const zr=rz*(lit?1:.45);
  const r0=(BAG.includes('lantern')?120:70)*zr,r1=(BAG.includes('lantern')?260:170)*zr,R_=Math.hypot(W,H)*1.2,fl=1+.03*Math.sin(T*9);
  const g=ctx.createRadialGradient(sx,sy,0,sx,sy,R_);g.addColorStop(0,'rgba(4,5,10,0)');g.addColorStop(Math.min(.99,r0*fl/R_),'rgba(4,5,10,0)');g.addColorStop(Math.min(.995,r1*fl/R_),`rgba(4,5,10,${DUN.room===18?wb8Dark():R.dark})`);g.addColorStop(1,`rgba(4,5,10,${DUN.room===18?wb8Dark():R.dark})`);
  ctx.fillStyle=g;if(!CAPTURE.on)ctx.fillRect(0,0,W,H);
  ctx.save();ctx.globalCompositeOperation='lighter';if(lit)drawGlow(ctx,sx,sy,r0*1.3,'255,200,120',.12);for(const g of here){if(g.kind!=='bat'&&g.kind!=='spider')continue;const sp_=g.kind==='spider',kk=dunH(g.y)/151,[ex,ey]=wellToScreen(g.x+(g.face>0?1:-1)*(sp_?22:18)*kk,sp_?g.y-30*kk:g.y-150*kk-Math.sin(g.ph*3)*8);const tw=.55+.45*Math.sin(T*5+g.ph);drawGlow(ctx,ex-3,ey,5,'255,90,90',.8*tw);drawGlow(ctx,ex+3,ey,5,'255,90,90',.8*tw);}
  /* the torches: a warm pool of light on the walls and floor, a hot core at the flame, flickering */
  if(DUN.room===12||DUN.room===14||DUN.room===16||DUN.room===18)for(const [tx,ty] of [[115,340],[1278,335]]){if(DUN.room===12&&tx<600&&!C2.torchLit)continue;if(DUN.room===14&&!(tx<600?BO.L:BO.R))continue;if(DUN.room===18&&!(tx<600?WB8.L:WB8.R))continue;const lk=DUN.room===12&&tx<600&&C2.lightT!=null?Math.min(1,C2.lightT):DUN.room===14&&tx<600?BO.lt:1;const [px,py]=wellToScreen(tx,ty),[fx,fy]=wellToScreen(tx+(tx<600?60:-60),ty+260),f=1+.06*Math.sin(T*9+tx)+.04*Math.sin(T*23+tx*2);
    drawGlow(ctx,px,py,320*rz*f,'255,140,60',.26*lk);drawGlow(ctx,fx,fy,260*rz*f,'255,150,80',.14*lk);drawGlow(ctx,px,py,90*rz*f,'255,200,120',.45*lk);drawGlow(ctx,px,py-14*rz,34*rz*f,'255,235,180',.6*lk);if(lk<1)drawGlow(ctx,px,py,140*rz,'255,240,200',(1-lk)*.8);}
  if(DUN.room===19){const [px,py]=wellToScreen(805,200);drawGlow(ctx,px,py,(160+10*Math.sin(T*5))*rz,'90,255,190',.26);;wbTorchGlow(19,px,py,rz);}
  if(DUN.room===17){const [px,py]=wellToScreen(818,280);drawGlow(ctx,px,py,(160+10*Math.sin(T*5))*rz,'90,255,190',.26);;wbTorchGlow(17,px,py,rz);}
  if(DUN.room===15){const [px,py]=wellToScreen(818,290);drawGlow(ctx,px,py,(170+10*Math.sin(T*5))*rz,'90,255,190',.26);;wbTorchGlow(15,px,py,rz);}
  if(DUN.room===23){ctx.save();ctx.globalCompositeOperation='lighter';const fl=1+.05*Math.sin(T*6);for(const [x,y,c] of [[608,470,'255,190,110'],[876,460,'255,190,110'],[950,610,'140,220,255'],[780,290,'140,220,255']]){const [px,py]=wellToScreen(x,y);drawGlow(ctx,px,py,120*rz*fl,c,.18);}ctx.restore();}   /* lamps on the bench, glowing crystals */
  if(DUN.room===21||DUN.room===22){ctx.save();ctx.globalCompositeOperation='lighter';const fl=1+.06*Math.sin(T*7)+.04*Math.sin(T*13);   /* the hearth fire / the oil lamp */
    const [fx,fy]=wellToScreen(...(DUN.room===21?[862,560]:[1122,430]));drawGlow(ctx,fx,fy,(DUN.room===21?330:220)*rz*fl,'255,150,70',.2);drawGlow(ctx,fx,fy,90*rz*fl,'255,210,140',.3);ctx.restore();}
  if(R.light){const [lx,ly,lr]=R.light,[px,py]=wellToScreen(lx,ly);drawGlow(ctx,px,py,lr*rz,'180,210,255',.22);}
  if(DUN.room===4&&C1.vixen&&!C1.charmFound){const [px,py]=wellToScreen(895,528);drawCrossGlint(px,py,rz);}
  ctx.restore();
  if(WTITLE.t<4.5&&!CAPTURE.on){const a=Math.min(1,WTITLE.t*1.5,(4.5-WTITLE.t)*1.2);ctx.save();ctx.globalAlpha=a;ctx.textAlign='center';ctx.fillStyle='rgba(10,8,14,.5)';ctx.fillRect(0,H*.3-40,W,80);
    ctx.fillStyle='#e8eef6';ctx.font='700 26px "Alegreya SC", Georgia, serif';ctx.fillText(R.name,W/2,H*.3+10);ctx.restore();}}

/* ---------- the Worldbind Passage's air: a spiritual mist flowing low over the floor and stairs, and very tiny bats ---------- */
function wbMist(R){const k='mist'+DUN.room;if(DUN[k])return DUN[k];const pts=[],F=R.floor;let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;for(const [x,y] of F){x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y);}
  for(let i=0;i<400&&pts.length<56;i++){const x=x0+hash(i,1,DUN.room*7)*(x1-x0),y=y0+hash(i,2,DUN.room*7)*(y1-y0);if(inPoly(x,y,F))pts.push({x,y,r:80+hash(i,3,DUN.room)*120,ph:hash(i,4,DUN.room)*TAU,sp:6+hash(i,5,DUN.room)*10});}
  return DUN[k]={pts,x0,x1};}
function drawWorldbindAir(R){const M=wbMist(R),span=M.x1-M.x0+300;ctx.save();ctx.globalCompositeOperation='lighter';
  for(const m of M.pts){const x=M.x0-150+(((m.x-M.x0+150)+T*m.sp)%span+span)%span,y=m.y+Math.sin(T*.4+m.ph)*8,a=.24+.08*Math.sin(T*.6+m.ph);
    ctx.save();ctx.translate(x,y);ctx.scale(1,.3);drawGlow(ctx,0,0,m.r,'160,232,240',a);drawGlow(ctx,m.r*.25*Math.sin(T*.3+m.ph),-m.r*.15,m.r*.45,'215,250,255',a*.6);ctx.restore();}
  ctx.restore();
  // very tiny bats, flitting high in the dark
  ctx.save();ctx.fillStyle='rgba(12,14,22,.9)';for(let i=0;i<5;i++){const s=T*(.18+hash(i,1,DUN.room+40)*.12)+hash(i,2,DUN.room+40)*9,x=687+Math.sin(s)*(420+hash(i,3,DUN.room)*200)+Math.sin(s*3.1)*40,y=110+hash(i,4,DUN.room)*170+Math.sin(s*2.3)*30+Math.sin(s*7)*6,
    fl=Math.sin(T*28+i*2),w=6,dir=Math.cos(s)>0?1:-1;ctx.beginPath();ctx.moveTo(x,y);ctx.quadraticCurveTo(x-w*.6*dir,y-3*fl-1,x-w,y-2*fl);ctx.quadraticCurveTo(x-w*.5,y+.8,x,y+1.2);ctx.quadraticCurveTo(x+w*.5,y+.8,x+w,y-2*fl);ctx.quadraticCurveTo(x+w*.6*dir,y-3*fl-1,x,y);ctx.fill();}
  ctx.restore();}

/* the underground ruins (rooms 32-37, 40, 41): now and then a drop of water falls from the ceiling and plinks on the stone, and a haunted fog drifts low through every room */
const RUINS_ROOMS=[32,33,34,35,36,37,40,41],RAIR={drops:[],next:1,room:-1};
/* the hydra statue's base in underground ruins room 2: four figures carved holding a chain (placeholder lines) */
function hydraBase(){lum.state='idle';lum.vx=lum.vy=0;talk([['Lum',"Figures are carved round the statue's base, hand in hand."],['Lum',"A chain runs between them… and down into the dark."],...(C2.maiJoined?[['Lum',"Mai… was this you?"]]:[])]);}
function drawRuinsAir(){const dt=1/60;if(DUN.room===41)updateVault();if(DUN.room===35)updateMaiGlimpse();if(RAIR.room!==DUN.room){RAIR.room=DUN.room;RAIR.drops.length=0;RAIR.next=.6+Math.random()*1.2;}
  RAIR.next-=dt;if(RAIR.next<=0){RAIR.next=1.2+Math.random()*2.6;for(let k=0;k<30;k++){const x=300+Math.random()*775,y=520+Math.random()*240;if(dunFree(x,y)){RAIR.drops.push({x,y,z:y-260-Math.random()*200,v:0,hit:-1});break;}}}
  ctx.save();ctx.beginPath();ctx.rect(0,0,1375,768);ctx.clip();
  for(const d of RAIR.drops){if(d.hit<0){d.v+=1400*dt;d.z+=d.v*dt;if(d.z>=d.y){d.z=d.y;d.hit=0;const near=Math.max(.35,1-Math.hypot(d.x-lum.x,d.y-lum.y)/900);try{sfxDrip(near);}catch(e){}}
      else{ctx.strokeStyle='rgba(205,225,240,.75)';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(d.x,d.z-10);ctx.lineTo(d.x,d.z);ctx.stroke();}}
    else{d.hit+=dt;const u=d.hit/.7;for(let i=0;i<2;i++){const r=u-i*.18;if(r<0||r>1)continue;ctx.strokeStyle=`rgba(210,230,245,${(.55*(1-r)).toFixed(3)})`;ctx.lineWidth=1.5;ctx.beginPath();ctx.ellipse(d.x,d.y,4+r*22,1.5+r*6,0,0,TAU);ctx.stroke();}
      if(d.hit<.25){ctx.fillStyle='rgba(215,235,248,.8)';for(let i=0;i<4;i++){const a=-Math.PI*(.2+.6*i/3),s=d.hit*90;ctx.beginPath();ctx.arc(d.x+Math.cos(a)*s,d.y+Math.sin(a)*s*.7+d.hit*d.hit*160,1.4,0,TAU);ctx.fill();}}}}
  RAIR.drops=RAIR.drops.filter(d=>d.hit<.8);
  const t=performance.now()/1000;ctx.globalCompositeOperation='screen';
  {const fg=ctx.createLinearGradient(0,200,0,768);fg.addColorStop(0,'rgba(150,175,185,0)');fg.addColorStop(.45,`rgba(150,175,185,${(.14+.04*Math.sin(t*.5)).toFixed(3)})`);fg.addColorStop(1,`rgba(155,180,190,${(.34+.06*Math.sin(t*.5)).toFixed(3)})`);ctx.fillStyle=fg;ctx.fillRect(0,200,1375,568);}   /* a thick pale layer rising off the floor */
  ctx.fillStyle=`rgba(140,165,178,${(.1+.04*Math.sin(t*.33)).toFixed(3)})`;ctx.fillRect(0,0,1375,768);   /* a haunted haze over the whole room, breathing slowly */
  for(let i=0;i<5;i++){const ph=i*2.3,x=((i*380-t*(9+i*2))%2000+2000)%2000-300,y=230+Math.sin(t*.2+ph)*70+i*35,r=320+(i%2)*120,a=.12+.05*Math.sin(t*.35+ph);   /* high, slow drifts going the other way */
    ctx.save();ctx.translate(x,y);ctx.scale(1,.38);const g=ctx.createRadialGradient(0,0,0,0,0,r);g.addColorStop(0,`rgba(170,192,200,${a.toFixed(3)})`);g.addColorStop(.6,`rgba(170,192,200,${(a*.4).toFixed(3)})`);g.addColorStop(1,'rgba(170,192,200,0)');ctx.fillStyle=g;ctx.beginPath();ctx.arc(0,0,r,0,TAU);ctx.fill();ctx.restore();}
  for(let i=0;i<16;i++){const ph=i*1.7,x=((i*150+t*(16+(i%5)*3))%1900)-260,y=470+Math.sin(t*.25+ph)*60+(i%4)*70,r=240+(i%3)*90,a=.22+.08*Math.sin(t*.4+ph);
    ctx.save();ctx.translate(x,y);ctx.scale(1,.42);const g=ctx.createRadialGradient(0,0,0,0,0,r);g.addColorStop(0,`rgba(160,185,190,${a.toFixed(3)})`);g.addColorStop(.6,`rgba(160,185,190,${(a*.45).toFixed(3)})`);g.addColorStop(1,'rgba(160,185,190,0)');ctx.fillStyle=g;ctx.beginPath();ctx.arc(0,0,r,0,TAU);ctx.fill();ctx.restore();}   /* the gradient is squashed with the oval so the wisps have no edges */
  ctx.restore();}
