{
const $=i=>document.getElementById(i),all=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const KEY='mothercare-v1';
let S={};try{S=JSON.parse(localStorage.getItem(KEY))||{}}catch(e){}
S={mode:'due',date:'',unit:'',country:'',daily:{},taps:[],bag:{},...S};
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}};
const NHS='https://www.nhs.uk/pregnancy/',CDC=['CDC warning signs','https://www.cdc.gov/hearher/maternal-warning-signs/'];

const COUNTRIES={
 IN:{n:'India',sos:'112',t:'112 for any emergency. 102 is the free ambulance service for pregnant women and newborns.',m:'Tele MANAS on 14416, free, day and night'},
 GB:{n:'United Kingdom',sos:'999',t:'999 for a life-threatening emergency. Call 111 if you can\'t reach your maternity unit.',m:'NHS 111 and choose the mental health option'},
 US:{n:'United States',sos:'911',t:'911 for any emergency.',m:'the National Maternal Mental Health Hotline on 1-833-852-6262, or 988 in a crisis'},
 AU:{n:'Australia',sos:'000',t:'000 for any emergency.',m:'Lifeline on 13 11 14'},
 EU:{n:'European Union',sos:'112',t:'112 for any emergency, in every EU country.'},
 XX:{n:'Another country',sos:'112, 911 or 999',t:'Most countries use one of 112, 911 or 999. Check which one works where you are, and save it in your phone.'}};
if(!S.picked||!COUNTRIES[S.country])S.country='IN'; // India unless the visitor picks another
const inName=()=>C().n.replace(/^(United|European)/,'the $1');
const C=()=>COUNTRIES[S.country]||COUNTRIES.IN;
const tel=n=>`<a href="tel:${n.replace(/[^\d+]/g,'')}">${esc(n)}</a>`;
const sosHTML=()=>S.country==='XX'?C().sos:tel(C().sos);
const whereHTML=()=>`Showing numbers for ${S.country==='XX'?'another country':inName()}. <a href="#urgent">Change country</a>`;
const unitHTML=()=>S.unit?`Your maternity unit: ${tel(S.unit)}`:'<a href="#home">Save your maternity unit\'s number</a> so it shows up here when you need it.';

const PAGES=[['home','Home'],['daily','Daily care','A daily checklist, what to eat and avoid, supplements, exercise and sleep.'],['weeks','Week by week','How your baby is growing, and the big steps to take along the way.'],['symptoms','Symptoms','What to do about pain, bleeding, sickness, swelling and more.'],['movements',"Baby's movements",'What kicks to expect, when to call, and a simple diary.'],['birth','Birth and after','Signs of labour, your hospital bag and the first weeks.'],['doctor','Contact a doctor','Work in progress. Not available yet.']];

// levels: sos = ambulance, now = call straight away, soon = tell midwife/doctor, home = self-care
const SYM=[
{id:'bleeding',n:'Vaginal bleeding',k:'blood spotting period miscarriage',a:'Bleeding isn\'t always serious, but always get it checked.',sos:['the bleeding is heavy','you have severe tummy pain or pain in your shoulder','you feel sick, faint or dizzy, or you pass out'],now:['light bleeding or spotting, even without pain'],s:['NHS vaginal bleeding',NHS+'common-symptoms/vaginal-bleeding/']},
{id:'tummy',n:'Tummy pain or cramps',k:'stomach abdominal belly ache',a:'Mild pain that eases when you rest, change position or go to the toilet is usually stretching ligaments, constipation or wind.',sos:['the pain is severe and you\'re bleeding heavily, or feel faint'],now:['severe pain, or pain that doesn\'t ease after 30 to 60 minutes of rest','bleeding or spotting','regular cramping or tightening','lower back pain','leaking fluid or unusual discharge','pain when you pee, or cloudy, pink or brown urine'],home:['Rest and change position','Drink water'],s:['NHS stomach pain',NHS+'common-symptoms/stomach-pain/']},
{id:'moving',n:'Baby moving less',k:'kick kicking movement stopped fetal',a:'A change in your baby\'s movements can be a sign that they\'re unwell.',now:['your baby is moving less than usual','you can\'t feel your baby move any more','the usual pattern has changed','Call at any hour. Don\'t wait until the next day'],soon:['you\'ve felt no movement by 24 weeks'],s:["NHS baby's movements",NHS+'keeping-well/your-babys-movements/']},
{id:'headache',n:'Headache or vision changes',k:'migraine blurred flashing eyes pre-eclampsia blood pressure head',a:'Headaches are common in early pregnancy. After 20 weeks, a severe one can be a sign of pre-eclampsia, which needs treatment quickly.',now:['a severe or sudden headache, or one that won\'t go away','blurred vision, flashing lights or blind spots','pain just below your ribs','vomiting','sudden swelling of your face, hands, feet or ankles'],home:['Drink plenty and rest','Paracetamol is usually the first choice. Ask a pharmacist, midwife or doctor how much to take','Avoid ibuprofen and codeine unless a doctor prescribes them'],s:['NHS headaches',NHS+'common-symptoms/headaches/']},
{id:'swelling',n:'Swollen feet, hands or face',k:'oedema edema ankles fingers puffy pre-eclampsia',a:'Ankles and feet often swell gradually, more so by evening. Sudden swelling is different.',now:['swelling that comes on suddenly in your face, hands or feet','a very bad headache or vision problems','severe pain just below your ribs','feeling very unwell, or vomiting','swelling, redness or pain in one leg or arm, which can be a blood clot'],home:['Put your feet up when you can','Avoid standing for long periods','Wear comfortable shoes with no tight straps','Walk each day and circle your feet'],s:['NHS swelling',NHS+'common-symptoms/swollen-ankles-feet-and-fingers/']},
{id:'vomiting',n:'Nausea and vomiting',k:'morning sickness throwing up hyperemesis sick dehydrated',a:'Sickness is common in early pregnancy. Severe vomiting can leave you dehydrated and may need hospital treatment.',now:['you can\'t keep food or fluids down for 24 hours','very dark urine, or none for more than 8 hours','you feel very weak, dizzy or faint when standing','tummy pain or a high temperature','you vomit blood','you\'re losing weight'],home:['Eat little and often: dry toast, plain biscuits, rice','Sip water through the day','Avoid smells that set it off, and try cold food','Try ginger in food or drinks'],s:['NHS morning sickness',NHS+'common-symptoms/vomiting-and-morning-sickness/']},
{id:'fever',n:'Fever',k:'temperature hot shivering infection chills',a:'A high temperature can be a sign of infection, so have it checked.',now:['a temperature of 38°C (100.4°F) or higher','you feel hot and shivery and can\'t measure it'],s:CDC},
{id:'waters',n:'Leaking fluid or waters breaking',k:'water broke gush trickle wet',a:'Your waters can break as a gush or a slow trickle.',sos:['you have a strong urge to push and think the baby is coming now'],now:['any gush or trickle of fluid','the fluid is coloured, smells or has blood in it','you\'re under 37 weeks'],s:['NHS signs of labour',NHS+'labour-and-birth/signs-of-labour/signs-that-labour-has-begun/']},
{id:'contractions',n:'Contractions or tightenings',k:'labour labor braxton hicks premature',a:'Practice contractions are irregular and don\'t build up. Labour contractions get longer, stronger and closer together.',sos:['you have a strong urge to push and think the baby is coming now'],now:['you\'re under 37 weeks and might be in labour','contractions are regular and 5 minutes apart or closer','one lasts longer than 2 minutes, or you have 6 or more in 10 minutes','you\'re bleeding, your waters break or your baby is moving less'],s:['NHS signs of labour',NHS+'labour-and-birth/signs-of-labour/signs-that-labour-has-begun/']},
{id:'breath',n:'Breathlessness or chest pain',k:'breathing heart palpitations racing chest',a:'Sudden breathlessness or chest pain is never something to wait on.',sos:['you have chest pain or pressure','you can\'t get your breath','you feel faint, or your heartbeat is fast or irregular'],now:['breathlessness that came on suddenly','breathlessness when you lie down'],s:CDC},
{id:'dizzy',n:'Dizziness or fainting',k:'faint collapse lightheaded passed out',a:'Dizziness that keeps coming back, or fainting, needs checking straight away.',sos:['you pass out, or feel faint with bleeding, chest pain or severe tummy pain'],now:['you fainted, even briefly','dizziness that carries on or comes and goes'],s:CDC},
{id:'leg',n:'Pain or swelling in one leg',k:'calf clot dvt red warm arm cramp',a:'This can be a blood clot. The risk continues for the first weeks after birth.',sos:['you also have chest pain or trouble breathing'],now:['one leg or arm is swollen, red or painful, often in the calf'],s:CDC},
{id:'itching',n:'Itching',k:'itchy skin rash palms soles cholestasis liver',a:'Mild itching from stretching skin is common. Strong itching can be a sign of a liver condition called ICP.',now:['itching on your palms or the soles of your feet','itching that\'s worse at night or keeps you awake'],soon:['itching that affects your daily life or keeps coming back','a new rash'],home:['Pat your skin instead of scratching','Take cool or warm baths, not hot','Use an unperfumed moisturiser','Wear loose cotton clothes'],s:['NHS itching and ICP',NHS+'related-conditions/complications/itching-and-intrahepatic-cholestasis/']},
{id:'pee',n:'Pain when you pee',k:'urine infection uti burning bladder urinary',a:'This is often a urine infection, which needs treatment in pregnancy.',now:['pain when you pee together with tummy pain, back pain or fever','cloudy, pink, red or brown urine with tummy pain'],soon:['any pain when you pee, or needing to go suddenly or more often'],s:['NHS stomach pain',NHS+'common-symptoms/stomach-pain/']},
{id:'discharge',n:'Vaginal discharge',k:'thrush smell infection white',a:'More discharge than usual is normal if it\'s thin, clear or milky white and doesn\'t smell unpleasant.',now:['any bleeding','fluid leaking'],soon:['it smells unpleasant, or is green or yellow','itching or soreness','pain when you pee','Ask before using a thrush treatment, as some aren\'t safe in pregnancy'],s:['NHS vaginal discharge',NHS+'common-symptoms/vaginal-discharge/']},
{id:'back',n:'Back pain',k:'spine lower backache',a:'Back pain is very common as your ligaments soften and your bump grows.',sos:['you lose feeling in one or both legs, your bottom or your genitals'],now:['new back pain in the second or third trimester, which can be early labour','fever, bleeding or pain when you pee','pain under your ribs'],home:['Bend your knees when you lift, and avoid heavy loads','Turn with your feet instead of twisting','Wear flat shoes','Try a warm bath or massage'],s:['NHS back pain',NHS+'common-symptoms/back-pain/']},
{id:'pelvic',n:'Pelvic pain',k:'hips pgp girdle pubic groin walking',a:'Pain around the pubic bone, hips or thighs is often pelvic girdle pain. It doesn\'t harm your baby, and early treatment helps.',now:['regular tightenings, bleeding or leaking fluid as well'],soon:['it hurts to walk, climb stairs or turn over in bed'],home:['Sit down to get dressed','Keep your knees together getting out of a car','Sleep with a pillow between your legs','Avoid heavy lifting'],s:['NHS pelvic pain',NHS+'common-symptoms/pelvic-pain/']},
{id:'heartburn',n:'Heartburn and indigestion',k:'acid reflux burning chest food',a:'Common, especially later in pregnancy.',now:['severe pain just below your ribs','heartburn that antacids don\'t help, with a headache, swelling or vision changes'],soon:['trouble swallowing, or weight loss','changing what you eat doesn\'t help'],home:['Eat small meals, and nothing within 3 hours of bed','Sit up straight to eat','Cut down on rich, spicy and fatty food','Prop up your head and shoulders in bed','Leave 2 hours between antacids and iron or folic acid'],s:['NHS heartburn',NHS+'common-symptoms/indigestion-and-heartburn/']},
{id:'mood',n:'Low mood or anxiety',k:'depression sad crying suicide self-harm mental stress worry postnatal',a:'Depression and anxiety can start during pregnancy or after birth. They\'re treatable, and it isn\'t your fault.',sos:['you might harm yourself or your baby','you feel unable to keep yourself safe'],soon:['you feel hopeless, or no longer enjoy things','worry is affecting your daily life','you\'re overwhelmingly tired and sleep doesn\'t help'],home:['Tell someone you trust how you feel','Make time for something you enjoy','Keep active, and join an antenatal class if you can'],s:['NHS mental health in pregnancy',NHS+'mental-health-in-pregnancy-and-after-the-birth/mental-health/']},
{id:'tired',n:'Tiredness and poor sleep',k:'fatigue insomnia exhausted sleep',a:'Tiredness is common in the first 12 weeks and again near the end. It won\'t harm your baby.',now:['sudden, overwhelming tiredness that sleep doesn\'t help'],soon:['you also feel hopeless or have lost interest in things'],home:['Rest in the day and accept help','Avoid tea, coffee and cola in the evening','After 28 weeks, go to sleep on your side'],s:['NHS tiredness',NHS+'common-symptoms/tiredness/']}];

const SIGNS=['A severe headache, or one that won\'t go away','Blurred vision, flashing lights or blind spots','Dizziness or fainting','Fever of 38°C (100.4°F) or higher','Extreme swelling of your hands or face','Trouble breathing','Chest pain, or a fast or irregular heartbeat','Severe nausea and vomiting','Severe tummy pain that doesn\'t go away','Your baby moving less, or not at all','Bleeding or leaking fluid during pregnancy','Heavy bleeding or foul-smelling discharge after birth','Swelling, redness or pain in one leg or arm','Overwhelming tiredness','Thoughts of harming yourself or your baby'];

const DAILY=[['Take my supplements','Whatever your doctor or midwife has advised.'],['Drink water through the day','Little and often helps if you feel sick.'],['Eat fruit, vegetables and protein','Wash fruit and vegetables well.'],['Move for 10 minutes or more','A walk counts.'],['Rest with my feet up','It eases swelling and tiredness.'],["Notice my baby's movements",'From 24 weeks, get to know the usual pattern.'],['Check in on how I feel','Tell someone if the day has been hard.']];

const FOOD=[['Good to eat',['Well-cooked meat, fish and eggs','Pasteurised milk, yoghurt and hard cheese','Fruit and vegetables, washed well','Beans, lentils, nuts and leafy greens','Rice, bread and other starchy foods']],['Limit',['Caffeine: 200 mg a day at most. That\'s about 2 cups of instant coffee, or just over 2 cups of tea','Oily fish: 2 portions a week','Tuna: 4 cans or 2 steaks a week','Herbal tea: 4 cups a day']],['Avoid',['Alcohol','Raw or undercooked meat, and all liver','Unpasteurised milk and foods made from it','Raw fish and shellfish','Shark, swordfish and marlin','Raw or runny eggs, unless your country certifies them as safe','Soft blue or mould-ripened cheese, unless cooked until steaming hot']]];

const DEV=[[1,'You\'re not pregnant yet. Weeks are counted from the first day of your last period, and an egg is released around the end of week 2.'],[3,'The egg is fertilised and starts dividing into a tiny ball of cells.'],[4,'The ball of cells settles into the lining of your womb.'],[5,'The brain, spinal cord and heart begin to form.'],[6,'Small buds that will become arms and legs appear. The eyes and ears start to form.'],[8,'Arms and legs lengthen, hands and feet begin to form, and the lungs start to develop.'],[9,'Toes can be seen, and hair follicles are forming.'],[10,'The eyelids and outer ears take shape. From about now your baby is called a fetus.'],[11,'The face is well formed, nails appear, and your baby can make a fist.'],[15,'Fine hair called lanugo grows on skin that is still almost see-through. Your baby is starting to move.'],[19,'Your baby can hear and swallow. You may start to feel the first flutters.'],[22,'Eyebrows and eyelashes appear, and fine hair covers the body.'],[23,'Bone marrow starts making blood cells, and your baby begins to store fat.'],[26,'The eyes are well developed, and loud noises may make your baby startle. Fingerprints are forming.'],[27,'The brain is growing fast. The lungs begin making surfactant, which will help your baby breathe.'],[31,'Your baby is gaining fat and storing iron and calcium. The bones are formed but still soft.'],[35,'The heart and blood vessels are complete. Your baby weighs around 2.5 kg (5½ lb).'],[38,'The fine body hair has mostly gone. Your baby could arrive any day.']];

const STEPS=[[0,11,'As soon as you know','Start 400 micrograms of folic acid a day if you haven\'t already. Book your first check-up, and ask about any medicine you take. Stop alcohol and smoking.'],[12,15,'By 12 weeks','<b>First check-up.</b> Share your medical history and ask about blood tests, blood pressure and which vaccines you need, including tetanus.'],[16,19,'From 16 weeks','Ask about the whooping cough vaccine, and the flu vaccine in season. You may start to feel movement between now and 24 weeks.'],[20,23,'20 weeks','<b>Second check-up.</b> Have at least one ultrasound scan before 24 weeks.'],[24,25,'24 weeks','If you haven\'t felt your baby move yet, tell your midwife or doctor.'],[26,27,'26 weeks','<b>Third check-up.</b> Learn the <a href="#urgent">urgent warning signs</a>, and show them to someone close to you.'],[28,29,'From 28 weeks','Go to sleep on your side. Ask about the RSV vaccine, which protects newborns. The timing differs between countries.'],[30,33,'30 weeks','<b>Fourth check-up.</b> Talk about where you\'d like to give birth.'],[34,35,'34 weeks','<b>Fifth check-up.</b> Plan how you\'ll get there, day or night, and who will come with you.'],[36,37,'36 weeks','<b>Sixth check-up.</b> Pack your <a href="#birth">hospital bag</a>. Labour before 37 weeks is early, so call straight away.'],[38,39,'38 weeks','<b>Seventh check-up.</b> Go over the <a href="#birth">signs of labour</a>.'],[40,60,'40 weeks','<b>Eighth check-up.</b> If your baby hasn\'t arrived by 41 weeks, ask your maternity team what happens next.']];

const BAG=[['For you',['Medical notes and birth plan','Any medicine you take','Loose, comfortable clothes','Nightwear that opens at the front','Underwear and supportive bras','2 packs of maternity pads','Breast pads','Wash bag and towels','Snacks and a water bottle','Phone and long charger']],['For your baby',['Bodysuits, vests and sleepsuits','Hat, mittens and socks','Nappies','Cotton wool or wipes','Muslin cloths','Blanket or shawl','Outfit for going home','Car seat, if you\'ll travel by car']],['For your birth partner',['Change of clothes','Toothbrush and deodorant','Phone and charger','Snacks and drinks','Any medicine they take','Money for parking or transport']]];

// ---- dates (local calendar days)
const pad=n=>String(n).padStart(2,'0');
const key=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const dayNo=s=>{const[a,b,c]=s.split('-').map(Number);return Date.UTC(a,b-1,c)/864e5};
const fmt=n=>new Date(n*864e5).toLocaleDateString(undefined,{timeZone:'UTC',day:'numeric',month:'long',year:'numeric'});
function preg(){
 if(!/^\d{4}-\d\d-\d\d$/.test(S.date))return null;
 const due=dayNo(S.date)+(S.mode==='lmp'?280:0),days=280-(due-dayNo(key(new Date())));
 return{due,days,w:Math.floor(days/7),d:((days%7)+7)%7,ok:days>=0&&days<=301};
}
const plural=(n,w)=>n+' '+w+(n===1?'':'s');
const tri=w=>w<14?'First trimester':w<28?'Second trimester':'Third trimester';

// ---- rendering
$('nav').innerHTML=PAGES.map(([i,n])=>`<a href="#${i}">${n}</a>`).join('');
$('go').innerHTML=PAGES.slice(1).map(([i,n,t])=>`<a href="#${i}"><h3>${n}</h3><p>${t}</p></a>`).join('');
$('chips').innerHTML=['bleeding','tummy','moving','headache','vomiting','swelling'].map(i=>`<a href="#s-${i}">${SYM.find(s=>s.id===i).n}</a>`).join('');
$('signs').innerHTML=SIGNS.map(s=>`<li>${s}</li>`).join('');
$('food').innerHTML=FOOD.map(([h,l])=>`<div class="stackv"><h3>${h}</h3><ul>${l.map(x=>`<li>${x}</li>`).join('')}</ul></div>`).join('');

function mine(){
 const p=preg(),ok=p&&p.ok;
 $('mine').innerHTML=`<div class="stackv" id="status"></div><div class="stackv">
 <fieldset><legend>Work out my week from</legend><label><input type="radio" name="mode" id="m-due" value="due" ${S.mode==='due'?'checked':''}>My due date</label><label><input type="radio" name="mode" id="m-lmp" value="lmp" ${S.mode==='lmp'?'checked':''}>First day of my last period</label></fieldset>
 <div class="field"><label for="date" id="datelabel"></label><input type="date" id="date" value="${esc(S.date)}"></div>
 <div class="field"><label for="unit">My maternity unit's phone number</label><input type="tel" id="unit" autocomplete="off" value="${esc(S.unit)}"></div>
 <div class="field"><label for="country">Country, for emergency numbers</label><select id="country" class="country"></select></div>
 <div><button class="btn" id="clear">Clear everything I've saved</button></div></div>`;
 all('[name=mode]').forEach(r=>r.onchange=()=>{S.mode=r.value;save();status()});
 $('date').onchange=e=>{S.date=e.target.value;save();status()};
 $('unit').oninput=e=>{S.unit=e.target.value.trim();save();numbers()};
 let armed=0;
 $('clear').onclick=e=>{if(!armed){armed=1;e.target.textContent='Tap again to clear it all';setTimeout(()=>{armed=0;if(e.target.isConnected)e.target.textContent="Clear everything I've saved"},4000);return}
  S={mode:'due',date:'',unit:'',country:S.country,picked:S.picked,daily:{},taps:[],bag:{}};save();mine();lists();diary()};
 status();numbers();
}
function status(){
 const p=preg();
 $('datelabel').textContent=S.mode==='due'?'Due date':'First day of last period';
 let h;
 if(!p)h=`<h2>How far along are you?</h2><p>Add your due date and MotherCare will show your week, what your baby is doing and the next step to take. If you don't know it, use the first day of your last period.</p><p>Your scan gives the most accurate date, so use that one once you have it.</p>`;
 else if(!p.ok)h=`<h2>Please check that date</h2><p>${p.days<0?'It\'s too far ahead for a pregnancy that has already started.':'It would put you more than 43 weeks along.'} Make sure you've chosen the right option and year.</p>`;
 else{const st=STEPS.find(s=>s[0]>p.w);
  h=`<h2>You're</h2><p class="big">${plural(p.w,'week')}${p.d?`<br>${plural(p.d,'day')}`:''}</p><p>${tri(p.w)}. Due ${fmt(p.due)}${p.days<280?`, ${plural(280-p.days,'day')} to go`:''}.</p><div class="bar"><i style="width:${Math.min(100,p.days/2.8)}%"></i></div>
  <p>${p.days>280?'You\'re past your due date. Stay in touch with your maternity team, and keep watching your baby\'s movements.':st?`<b>Next: ${st[2]}.</b> ${st[3]}`:'<b>Your due date is close.</b> Keep the signs of labour in mind.'}</p><div class="chips"><a class="btn fill" href="#weeks">See this week</a></div>`}
 $('status').innerHTML=h;wk=null;week();
}
function numbers(){
 all('.country').forEach(s=>{s.innerHTML=Object.entries(COUNTRIES).map(([k,c])=>`<option value="${k}" ${k===S.country?'selected':''}>${c.n}</option>`).join('');s.onchange=()=>{S.country=s.value;S.picked=true;save();numbers();route(false)}});
 $('sosnum').innerHTML='Call '+sosHTML();$('soswhere').innerHTML=S.country==='XX'?esc(C().t):`This is the number for ${inName()}. ${S.country==='IN'?'For a free ambulance for pregnant women and newborns, call '+tel('102')+'. ':''}In another country? Choose it below.`;
 $('numbers').textContent=C().t;$('docnum').innerHTML=`<b>Call ${sosHTML()}.</b> ${esc(C().t)}<br>${whereHTML()}`;
 all('.unit').forEach(e=>e.innerHTML=unitHTML());
}
let wk=null;
function week(){
 const p=preg(),mineW=p&&p.ok?Math.min(42,Math.max(1,p.w)):null;
 if(wk==null)wk=mineW||20;
 $('wkr').value=wk;$('wk').textContent='Week '+wk;
 $('wktri').textContent=tri(wk)+(wk===mineW?'. This is your week.':mineW?`. You're in week ${mineW}.`:'. Add your due date on the home page to start at your own week.');
 $('wkbaby').textContent=DEV.filter(d=>d[0]<=wk).pop()[1];
 $('wkyou').innerHTML=STEPS.find(s=>wk>=s[0]&&wk<=s[1])[3];
 const k=wk<9?0:70+(wk-9)/31*200,z=Math.min(k,270);
 $('wkpic').innerHTML=wk<3?'':wk<9?`<circle cx="200" cy="200" r="${8+wk*3}" fill="#c98058"/><circle cx="${190}" cy="190" r="${2+wk}" fill="#e3a27d"/>`:`<use href="#baby" x="${200-z/2}" y="${200-z/2}" width="${z}" height="${z}"/>`;
 $('steps').innerHTML=STEPS.map(s=>`<li class="${mineW&&p.w>=s[0]&&p.w<=s[1]?'cur':''}"><span class="when">${s[2]}</span><span>${s[3]}</span></li>`).join('');
}
$('wkr').oninput=e=>{wk=+e.target.value;week()};
$('wkm').onclick=()=>{wk=Math.max(1,wk-1);week()};$('wkp').onclick=()=>{wk=Math.min(42,wk+1);week()};

function lists(){
 const t=key(new Date()),done=S.daily.day===t?S.daily.done||[]:[];
 $('checks').innerHTML=DAILY.map((d,i)=>`<li><label><input type="checkbox" id="d${i}" ${done.includes(i)?'checked':''}><span><b>${d[0]}</b>${d[1]}</span></label></li>`).join('');
 const cnt=()=>$('dailycount').textContent=all('#checks input:checked').length+' of '+DAILY.length;cnt();
 all('#checks input').forEach(c=>c.onchange=()=>{const now=key(new Date());
  if(now!==t){const i=+c.id.slice(1);S.daily={day:now,done:c.checked?[i]:[]};save();lists();return}
  S.daily={day:t,done:all('#checks input').flatMap((x,i)=>x.checked?[i]:[])};save();cnt()});
 $('bag').innerHTML=BAG.map(([h,l],g)=>`<div class="stackv"><h3>${h}</h3><ul class="checks">${l.map((x,i)=>`<li><label><input type="checkbox" id="b${g}-${i}" ${S.bag[g+'-'+i]?'checked':''}><span><b>${x}</b></span></label></li>`).join('')}</ul></div>`).join('');
 const bc=()=>$('bagcount').textContent=`${all('#bag input:checked').length} of ${all('#bag input').length} packed.`;bc();
 all('#bag input').forEach(c=>c.onchange=()=>{S.bag[c.id.slice(1)]=c.checked;save();bc()});
}
function diary(){
 const now=new Date(),rows=[];
 for(let i=0;i<7;i++){const d=new Date(now.getFullYear(),now.getMonth(),now.getDate()-i),k=key(d);
  const dots=S.taps.filter(t=>key(new Date(t))===k).map(t=>{const x=new Date(t);return`<i style="left:${((x.getHours()*60+x.getMinutes())/14.4).toFixed(2)}%"></i>`}).join('');
  rows.push(`<div class="day"><span>${i?d.toLocaleDateString(undefined,{weekday:'short',day:'numeric'}):'Today'}</span><div class="strip">${dots}</div></div>`)}
 $('diary').innerHTML=rows.join('');
 const l=S.taps[S.taps.length-1];$('undo').disabled=!l;$('undo').hidden=!l;
 $('last').textContent=l?'Last recorded: '+new Date(l).toLocaleString(undefined,{weekday:'long',hour:'numeric',minute:'2-digit'}):'Nothing recorded yet.';
}
$('tap').onclick=()=>{S.taps.push(Date.now());S.taps=S.taps.filter(t=>t>Date.now()-30*864e5);save();diary()};
$('undo').onclick=()=>{S.taps.pop();save();diary()};

function symList(){
 const q=$('symsearch').value.toLowerCase().split(/\s+/).filter(w=>w.length>1&&!/^(my|in|the|is|am|and|of|have|pain)$/.test(w)),raw=$('symsearch').value.toLowerCase().trim();
 const hit=SYM.filter(s=>{const t=(s.n+' '+s.k).toLowerCase();return q.length?q.some(w=>t.includes(w)):!/pain/.test(raw)||/pain/.test(t)});
 $('symitems').innerHTML=hit.map(s=>`<a href="#s-${s.id}"><b>${s.n}</b><span class="tag ${s.home?'':'r'}">${s.home?'Often manageable, check the signs':'Get it checked'}</span></a>`).join('')||`<div class="stackv"><h2>No match for that</h2><p>Try a simpler word, or check the <a href="#urgent">urgent signs</a>. If you're worried, call your maternity unit or doctor. You don't need to find it here first.</p></div>`;
}
$('symsearch').oninput=symList;
$('homeform').onsubmit=e=>{e.preventDefault();$('symsearch').value=$('homesearch').value;symList();location.hash='symptoms'};
function symOne(s){
 const ul=a=>`<ul>${a.map(x=>`<li>${x}</li>`).join('')}</ul>`,m=s.id==='mood'&&C().m;
 $('symone').innerHTML=`<div class="wrap stackv"><p><a href="#symptoms">All symptoms</a></p><h1 tabindex="-1">${s.n}</h1><p>${s.a}</p>
 ${s.sos?`<div class="lvl sosb"><h2>Call ${sosHTML()} if</h2>${ul(s.sos)}</div>`:''}
 ${m?`<div class="lvl now"><h2>Talk to someone now</h2><p>Call ${m}.</p></div>`:''}
 ${s.now?`<div class="lvl now"><h2>Call your maternity unit or doctor straight away for</h2>${ul(s.now)}<p class="call">${unitHTML()}</p><p>If you can't reach them, go to the nearest hospital.</p></div>`:''}
 ${s.soon?`<div class="lvl soon"><h2>Tell your midwife or doctor soon if</h2>${ul(s.soon)}</div>`:''}
 ${s.home?`<div class="lvl home"><h2>What you can do at home</h2>${ul(s.home)}</div>`:''}
 <p class="small">${whereHTML()}</p><p class="small">Source: <a href="${s.s[1]}">${s.s[0]}</a>. If you're worried, call even if your symptom isn't listed.</p></div>`;
}
function route(move=true){
 const h=location.hash.slice(1)||'home',s=h.startsWith('s-')&&SYM.find(x=>'s-'+x.id===h);
 const page=s?'symptoms':document.querySelector(`[data-page="${CSS.escape(h)}"]`)?h:'home';
 all('[data-page]').forEach(e=>e.hidden=e.dataset.page!==page);
 $('symlist').hidden=!!s;$('symone').hidden=!s;if(s)symOne(s);
 all('#nav a').forEach(a=>{if(a.hash==='#'+page){a.setAttribute('aria-current','page');$('nav').scrollLeft=a.offsetLeft-60}else a.removeAttribute('aria-current')});
 if(move){scrollTo(0,0);(s?$('symone'):document.querySelector(`[data-page="${page}"]`)).querySelector('h1').focus({preventScroll:true})}
}
mine();lists();diary();symList();route(!!location.hash);
addEventListener('hashchange',()=>route());
document.addEventListener('visibilitychange',()=>{if(!document.hidden){status();lists();diary()}});
}
