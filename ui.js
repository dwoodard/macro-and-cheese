function addMenu(){
 const actions=[
  ['Ingredient','Search foods and adjust portions','pantry','M5 19C1 6 12 7 20 3c1 12-3 18-13 16M3 21l12-12'],
  ['Find or scan','Product name, label or barcode','scanFood','M3 8V4h4m10 0h4v4M3 16v4h4m10 0h4v-4M7 8v8m3-8v8m4-8v8m3-8v8'],
  ['Photo recipe','Build a recipe from ingredients','builder','M3 7h4l2-3h6l2 3h4v13H3z M16 13a4 4 0 1 1-8 0 4 4 0 1 1 8 0'],
  ['Quick add','Enter calories and macros','quick','M4 20l4-1L20 7l-4-4L4 15zM13 6l4 4']
 ]
 pop('Add food',`<div class=addMenu>${actions.map(([name,hint,fn,path])=>`<button onclick="${fn}()"><svg aria-hidden="true" viewBox="0 0 24 24"><path d="${path}"/></svg><span>${name}<small>${hint}</small></span>›</button>`).join('')}</div>`)
}
function toggleDates(){
 const panel=$('#datePanel')
 panel.hidden=!panel.hidden
 $('#dateToggle').setAttribute('aria-expanded',String(!panel.hidden))
}
const catalog=Object.values(foods)
const builtins=recipes.length
const originalNames=recipes.map(r=>r.name)
function recipeIndex(name){
 const current=recipes.findIndex(x=>x.name===name)
 if(current>=0)return current
 const former=db.oldNames?.find(x=>x.name===name)
 return former?(former.custom?builtins:0)+former.id:originalNames.indexOf(name)
}
function migrateFavorites(data){
 const old=data.builtinCount??previousRecipeCount
 if(old!==builtins)data.fav=data.fav.map(i=>i<old?i:i+builtins-old)
 data.builtinCount=builtins
}
function initialize(){
 loadLabels()
 migrateFavorites(db)
 db.water??={}
 db.mine??=[]
 recipes.length=builtins
 recipes.forEach((r,i)=>r.name=db.titles?.[i]||originalNames[i])
 db.mine.forEach(x=>recipes.push({...x,custom:true,items:x.parts.map(p=>catalog[p.id][0]),m:sum(x.parts.map(p=>({qty:p.qty,m:catalog[p.id].slice(1)}))).map(v=>v/x.yield)}))
}
function art(sheet,pos){
 const w=sheet!==3&&sheet!==4?6:5,h=sheet!==3&&sheet!==4?6:8
 return `<span aria-hidden="true" class="art s${sheet}" style="background-size:${w*100}% ${h*100}%;background-position:${pos%w*100/(w-1)}% ${Math.floor(pos/w)*100/(h-1)}%"></span>`
}
function ingredient(id){
 if(id>=labelBase&&db.scans[id-labelBase]?.image)return `<img class="art packagePhoto" src="${esc(db.scans[id-labelBase].image)}" alt="">`
 if(id>=labelBase)return '<span class="art packageIcon" aria-hidden="true">▥</span>' 
 if(id>=extraStart){
  const pic=extras[id-extraStart].pic
  if(pic>=0)return art(5+Math.floor(pic/36),pic%36)
  id=-pic
 }
 id=variantArt[id-57]??id;return art(id<36?0:1,id%36)}
function photo(i){
 const r=recipes[i]
 if(r.illustration!=null)return ingredient(r.illustration)
 if(r.custom)return r.photo?`<img class=art alt="" src="${esc(r.photo)}">`:ingredient(r.parts[0].id)
 if(i<80)return art(3+Math.floor(i/40),i%40)
 if(i<108)return art(1,21+(i-80)%14)
 if(i<120)return art(2,i%2?26:[25,27,28,29,30,31][(i-108)/2])
 return art(2,i<131?(i===120?32:i%2?33:34):i-131)
}
const idFor=s=>catalog.findIndex(x=>x?.[0]===s)
function rowImage(r){
 const i=recipeIndex(r.name)
 return i>=0?photo(i):idFor(r.name)>=0?ingredient(idFor(r.name)):''
}
const color=['#f18a28','#f04f80','#309cfc','#18b58d']
const trackerViews=['Rings','Calories','Split']
let trackerMode=0
try {trackerMode=Math.max(0,trackerViews.indexOf(localStorage.getItem(key+'-view')))} catch {}
function chooseTracker(i){
 trackerMode=i
 try {localStorage.setItem(key+'-view',trackerViews[i])} catch {toast('View changed for this session')}
 $('#tracker').innerHTML=tracker(sum(log()),db.goals)
}
function tracker(t,g){
 const macros=[1,2,3]
 const value=i=>round(t[i])+(i?'g':'')
 const left=i=>{
  if(!g[i])return 'eaten'
  const diff=round(g[i]-t[i])
  return diff===0?'Goal met':Math.abs(diff)+(i?'g':'')+(diff<0?' over':' left')
 }
 const progress=i=>g[i]?Math.min(100,100*t[i]/g[i]):0
 const dial=i=>`<div class=ring style="--p:${progress(i)}%;--ink:${color[i]}"><b>${value(i)}</b></div>`
 if(!trackerMode)return `<div class=rings>${[...macros,0].map(i=>`<div>${labels[i]}${dial(i)}<small>${left(i)}</small></div>`).join('')}</div>`
 if(trackerMode===1){
  const circles=[0,...macros].map(i=>{
   const radius=115-11*i
   const pct=progress(i)
   return `<g stroke="${i?color[i]:'#8a73fa'}">
    <circle r="${radius}" opacity=".1"/>
    ${pct>0?`<circle r="${radius}" pathLength="100" stroke-dasharray="${pct} 101"/>`:''}
   </g>`
  }).join('')
  return `<div class=gauge><svg viewBox="0 0 244 244" aria-hidden="true">
  <g transform="translate(122 122) rotate(-90)" fill="none" stroke-width="7.5" stroke-linecap="round">${circles}</g></svg>
  <div><svg class=burn aria-hidden="true" viewBox="0 0 24 24"><path fill="none" stroke="white" stroke-width="1.7" stroke-linejoin="round" d="M12 21C5 21 3 14 7 9c0 3 2 4 3 4-1-5 4-6 3-10 6 5 9 18-1 18Z"/></svg><strong aria-label="${value(0)} calories eaten">${value(0)}</strong><small>${g[0]?'of '+g[0]+' kcal':'kcal'}</small><b>${g[0]?left(0):''}</b></div></div>
  <div class=macroCards>${macros.map(i=>`<div style="--ink:${color[i]}"><b>${labels[i]}</b><strong>${value(i)}</strong><div><i style="width:${progress(i)}%"></i></div><small>${left(i)}</small></div>`).join('')}</div>`
 }
 const energy=a=>[a[1]*4,a[2]*4,a[3]*9]
 const total=a=>a.reduce((s,x)=>s+x,0)
 const kcal=energy(t),combined=total(kcal)
 let end=0
 const stops=kcal.map((k,i)=>{let start=end;end+=combined?100*k/combined:0;return color[i+1]+' '+start+'% '+end+'%'}).join(',')
 const start=-(new Date(day+'T12:00').getDay()+6)%7
 const days=Array.from({length:7},(_,j)=>dateAt(day,start+j))
 const week=days.map(d=>energy(sum(db.log[d]||[])))
 const max=Math.max(1,...week.map(total))
 return `<div class=splitPanel><div class=donut style="background:${combined?'conic-gradient('+stops+')':'#eef0f6'}"><div><strong>${value(0)}</strong><small>kcal eaten</small></div></div>
 <div>${macros.map(i=>`<div class=legend><i style="background:${color[i]}"></i>${labels[i]}<b>${combined?round(kcal[i-1]*100/combined)+'%':'—'}</b><small>${value(i)}</small></div>`).join('')}</div></div>
 <div class=row><b>Weekly split</b><small>${g[0]?'Calories · '+left(0) : ''}</small></div>
 <div class=weekly>${days.map((d,j)=>`<button onclick="shift(${start+j})" aria-pressed="${d===day}" aria-label="${d}, ${round(total(week[j]))} macro calories"><span>${week[j].map((v,k)=>`<i style="height:${100*v/max}%;background:${color[k+1]}"></i>`).join('')}</span>${new Date(d+'T12:00').toLocaleDateString('en',{weekday:'short'})}</button>`).join('')}</div>
 <small class=splitNote>${combined?'Share of calories from protein, carbs and fat.':'Log food to see your macro split.'} Bars use 4, 4 and 9 kcal per gram, so totals may differ from labels.</small>`
}
function chips(m){return '<div class=chips>'+[1,2,3,0].map(i=>`<span class=c${i}>${i?['','P','C','F'][i]+' ':''}${round(m[i])}${i?'':' kcal'}</span>`).join('')+'</div>'}
function dateAt(d,n){let a=new Date(d+'T12:00');a.setDate(a.getDate()+n);return a.toLocaleDateString('sv-SE')}
function hit(d){
 const g=db.goals,t=sum(db.log[d]||[])
 return !!(db.log[d]?.length&&g.some(Boolean)&&g.every((x,i)=>!x||(i===1?t[i]>=x:Math.abs(t[i]-x)<=x*.1)))
}
function streak(){
 let d=today(),k=0
 if(!hit(d))d=dateAt(d,-1)
 while(hit(d)){k++;d=dateAt(d,-1)}
 return k
}
function diary(){
 const rows=log(),t=sum(rows),g=db.goals,w=db.water[day]||0
 const date=new Date(day+'T12:00')
 const shortDate=date.toLocaleDateString('en-US',{month:'short',day:'numeric',...(day.slice(0,4)!==today().slice(0,4)?{year:'numeric'}:{})})
 const weekday=day===today()?'Today':date.toLocaleDateString('en-US',{weekday:'short'})
 main.innerHTML=`<div class=dayBar>
 <button aria-label="Previous day" onclick="shift(-1)">‹</button>
 <button id=dateToggle aria-controls=datePanel aria-expanded=false onclick="toggleDates()">${weekday}<span> · ${shortDate}</span><svg aria-hidden="true" viewBox="0 0 16 16"><path d="M3 6l5 5 5-5"/></svg></button>
 <button aria-label="Next day" onclick="shift(1)">›</button></div>
 <div id=datePanel hidden>
 <div class=days>${Array.from({length:7},(_,i)=>{const d=dateAt(day,i-3),a=new Date(d+'T12:00');return `<button class="${i===3?'active':''}" onclick="shift(${i-3})"><small>${a.toLocaleDateString('en',{weekday:'short'})}</small>${hit(d)?'★':a.getDate()}</button>`}).join('')}</div>
 <div class=row><input aria-label="Diary date" id=date type=date value="${day}" onchange="if(this.value){day=this.value;render()}"><button onclick="day=today();render()">Go to today</button></div></div>
 <section class="hero card"><div class="row trackerHead"><button class=streak onclick="go(3)">🔥 ${streak()} day streak</button><button class=goalLink onclick="go(3)">Goals ›</button>
 <select class=viewSwitch aria-label="Macro tracker view" onchange="chooseTracker(+this.value)">${trackerViews.map((v,i)=>`<option value="${i}" ${i===trackerMode?'selected':''}>${v}</option>`).join('')}</select></div>
 <div id=tracker>${tracker(t,g)}</div></section>
 <div class="water row"><button onclick="go(3)">💧 Water<br><small>${w} / ${db.wg||'—'} fl oz</small></button><div class=meter><div style="width:${db.wg?Math.min(100,w/db.wg*100):0}%"></div></div><button aria-label="Remove eight ounces" onclick="drink(-8)">−</button><button onclick="drink(8)">+ 8 oz</button></div>
 <div class=rail>${suggestions()}</div>
 <div class=row><h2>Food diary</h2><button onclick="go(1)">Recipes ›</button></div>
 ${meals.map((n,j)=>{let group=rows.filter(r=>r.meal===n)
 return `<section class=card><div class=row><div><b>${n}</b>${group.length?chips(sum(group)):'<small>0 kcal</small>'}</div><button class=plus aria-label="Add to ${n}" onclick="pick(${j})">+</button></div>${group.map(r=>`<div class="row entry">${rowImage(r)}<div class=grow>${amountName(r)}<small>${macros(sum([r]))}</small></div><button onclick="edit(${rows.indexOf(r)})">Edit</button></div>`).join('')}</section>`}).join('')}
 `
}
function suggestions(){
 const seen=new Set(),used=new Set()
 for(const d of Object.keys(db.log).sort().reverse().filter(d=>d<=day)){
  for(const r of db.log[d]){
   const i=recipeIndex(r.name)
   if(i>=0){seen.add(i);recipes[i].items.forEach(x=>used.add(x))}
   else used.add(r.name)
  }
  if(seen.size>=6)break
 }
 const options=recipes.map((r,i)=>({i,score:r.items.filter(x=>used.has(x)).length})).filter(o=>!seen.has(o.i)&&o.score&&!/Tofu|Tuna|Turkey|Salmon/.test(recipes[o.i].name)).sort((a,b)=>b.score-a.score||b.i-a.i).slice(0,5)
 const strip=(title,ids)=>'<div><h2>'+title+'</h2><div class=strip>'+ids.map(tile).join('')+'</div></div>'
 return (seen.size?strip('Make again',[...seen].slice(0,5)):'')+(options.length?strip('With similar ingredients',options.map(o=>o.i)):strip('Try something new',[131,132,134,136].filter(i=>!seen.has(i))))
}
function tile(i){
 const r=recipes[i]
 return `<article class=tile><button class=food onclick="detail(${i})">${photo(i)}<span class=grow><b>${esc(r.name)}</b><small>${r.group} · ${r.custom?'Homemade':r.time+' min'}${r.prep?' · Prep':''}</small>${chips(r.m)}</span></button><button class=plus aria-label="Log ${esc(r.name)}" onclick="instant(${i})">+</button></article>`
}
function instant(i,isFood=false,qty=1){
 const [name,...m]=isFood?catalog[i]:[recipes[i].name,...recipes[i].m]
 const target=(page===0&&!modal.open?'':meal)||(!isFood?recipes[i].group:meals[new Date().getHours()<11?0:new Date().getHours()<16?1:2])
 const list=db.log[day]??=[]
 list.push({name,m,qty,meal:target})
 if(!save()){list.pop();return}
 if(modal.open)modal.close()
 if(!page){meal='';render()}
 toast('Added to '+target+' · '+day)
}
function foodList(choose=false,include=()=>true){
 const add=choose==="batch"?"appendBatch":"addPart"
 return catalog.map(([name,...m],i)=>!include(i)||preparedIds.has(i)?"":`<article class=tile data-id=${i}><button class=food onclick="${choose?add:'food'}(${i})">${ingredient(i)}<span class=grow><b>${esc(name)}</b>${chips(m)}</span></button><button class=plus aria-label="Add ${esc(name)}" onclick="${choose?add+'('+i+')':'instant('+i+',true)'}">+</button></article>`).join('')
}
function pantry(){
 pop('Ingredients',`${scanButton}<p>Tap + to log the listed amount. Tap the food to change its variety, quantity or unit.</p><select aria-label="Meal" onchange="meal=this.value">${meals.map(n=>`<option ${meal===n?'selected':''}>${n}</option>`).join('')}</select>${finder()}`)
 meal=$('dialog select').value
}
function drink(delta){db.water[day]=Math.max(0,(db.water[day]||0)+delta);save();diary()}
let parts=[],picture=''
function builder(){
 parts=[];picture=''
 pop('My recipe',`<form id=build><label class=upload>Take or choose a photo<input type=file accept="image/*" onchange="attach(this)"></label><div id=preview></div><label>Recipe name<input name=title maxlength=70 required></label><div class=pair><label>Meal<select name=group>${meals.map(n=>'<option>'+n+'</option>').join('')}</select></label><label>Batch servings<input name=count type=number required min=1 max=100 value=1 oninput="calc()"></label></div><label>Instructions (optional)<textarea name=notes maxlength=2000></textarea></label><div id=parts></div><div id=estimate></div><button class=cta id=create>Save recipe</button></form><h3>Add ingredients</h3><small>Enter the amount used in the entire recipe. Choose a different variety or unit as needed.</small>${finder(true)}${journalBar()}`)
 const build=$('#build')
 modal.refreshJournal=setupJournal(()=>{
  if(!parts.length||!build.checkValidity()||!build.elements.title.value.trim()||parts.some(p=>!(p.qty>0)))return null
  return {name:build.elements.title.value.trim(),group:build.elements.group.value,m:sum(parts.map(p=>({qty:p.qty,m:catalog[p.id].slice(1)}))).map(v=>v/+build.count.value)}
 })
 build.oninput=calc
 calc()
 $('#build').onsubmit=e=>{
  e.preventDefault()
  const f=new FormData(e.target),name=f.get('title').trim()
  if(!name||recipes.some(r=>r.name.toLowerCase()===name.toLowerCase()))return alert('Choose a unique recipe name.')
  if(!parts.length)return alert('Add at least one ingredient.')
  db.mine.push({name,group:f.get('group'),method:f.get('notes'),parts,photo:picture,yield:+f.get('count')})
  const i=recipes.length;db.fav.push(i)
  if(!save()){db.mine.pop();db.fav.pop();return}
  initialize();go(2);detail(i)
 }
}
async function attach(input){
 const file=input.files[0]
 if(!file)return
 const btn=$('#create'),panel=$('#preview')
 btn.disabled=true
 try{
  const img=new Image(),url=URL.createObjectURL(file)
  img.src=url
  try{await img.decode()}finally{URL.revokeObjectURL(url)}
  const c=document.createElement('canvas'),s=Math.min(img.width,img.height)
  c.width=c.height=320
  c.getContext('2d').drawImage(img,(img.width-s)/2,(img.height-s)/2,s,s,0,0,320,320)
  if(!panel.isConnected)return
  picture=c.toDataURL('image/jpeg',.7)
  panel.innerHTML='<img class=art src="'+picture+'" alt="Recipe photo">'
 }catch{alert('Could not open this photo. Try JPEG or PNG.')}finally{btn.disabled=false}
}
function addPart(id){
 const p=parts.find(x=>x.id===id)
 if(p)p.qty++
 else parts.push({id,qty:1})
 partRows();$('#parts').scrollIntoView({block:'nearest'})
}
function partRows(){
 $('#parts').innerHTML=parts.map(({id,qty},i)=>`<div class="row part">${ingredient(id)}${controls(parts[i],'changePart('+i)}<button type=button onclick="parts.splice(${i},1);partRows()">×</button></div>`).join('')
 calc()
}
function calc(){
 $('#logbtn').disabled=!parts.length||!$('#build').checkValidity()||!$('#build').elements.title.value.trim()
 modal.refreshJournal?.()
 const m=sum(parts.map(p=>({qty:p.qty,m:catalog[p.id].slice(1)})))
 $('#estimate').innerHTML='<p>Whole batch</p>'+chips(m)+'<p>Per serving</p>'+chips(m.map(x=>x/Math.max(1,+$('#build').count.value)))
}
function validateExtras(b){
 if(b.scans!==undefined&&(!Array.isArray(b.scans)||!b.scans.every(validLabel)))throw Error()
 if(b.titles!==undefined&&(!b.titles||b.titles.constructor!==Object||Object.entries(b.titles).some(([k,v])=>!/^\d+$/.test(k)||+k>=builtins||typeof v!=='string'||!v.trim()||v.length>70)))throw Error()
 if(b.oldNames!==undefined&&(!Array.isArray(b.oldNames)||b.oldNames.some(x=>typeof x.name!=='string'||typeof x.custom!=='boolean'||!Number.isInteger(x.id)||x.id<0||x.id>=(x.custom?b.mine?.length||0:builtins))))throw Error()
 if(b.mine!==undefined&&!Array.isArray(b.mine))throw Error()
 if(b.water&& (b.water.constructor!==Object||Object.values(b.water).some(v=>!Number.isFinite(v)||v<0)))throw Error()
 if(b.wg!=null&&!Number.isFinite(b.wg))throw Error()
 if(![undefined,0,30,60,120].includes(b.remind))throw Error()
 for(const x of b.mine||[]){
  if(typeof x.name!=='string'||typeof x.method!=='string'||!meals.includes(x.group)||!Number.isInteger(x.yield)||x.yield<1||!x.parts.length||!x.parts.every(p=>Number.isInteger(p.id)&&(p.id>=labelBase?b.scans?.[p.id-labelBase]:catalog[p.id])&&Number.isFinite(p.qty)&&p.qty>0)||typeof x.photo!=='string'||x.photo&&!/^data:image\/jpeg;base64,[a-zA-Z0-9+/=]+$/.test(x.photo))throw Error()
 }
}
function hydration(){
 return `<label>Water target (fl oz)<input name=water type=number min=1 max=999 value="${db.wg||''}"></label><label>Water reminders while open<select name=remind>${[0,30,60,120].map(v=>`<option value="${v}" ${db.remind===v?'selected':''}>${v?'Every '+v+' minutes':'Off'}</option>`).join('')}</select></label>
 <small>Reminders run while this app is active, from 8 AM to 8 PM, until your water goal is met. For reminders when closed, import the calendar file below.</small>
 <details><summary>How streaks work</summary>Each logged day counts if you reach your protein target and stay within 10% of each other nutrition target you set. Blank targets and water are ignored. The streak uses current goals and includes yesterday while today is in progress.</details>`
}
function schedule(){
 if(!db.remind)return
 db.due=Date.now()+db.remind*60000
 if('Notification' in window&&Notification.permission==='default')Notification.requestPermission().catch(()=>{})
}
setInterval(async()=>{
 if(!db.remind||!db.wg||Date.now()<db.due)return
 const h=new Date().getHours()
 if(h<8||h>=20||(db.water[today()]||0)>=db.wg)return
 db.due=Date.now()+db.remind*60000;save()
 toast('Time for a water break')
 if(window.Notification?.permission==='granted'&&navigator.serviceWorker){
  try{await (await navigator.serviceWorker.ready).showNotification('Macro & Cheese',{body:'Time for a water break',tag:'water'})}catch{}
 }
},30000)
function calendar(){
 const now=today().replaceAll('-','')
 const data=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Macro and Cheese//Water//EN',...[9,12,15,18].flatMap(h=>['BEGIN:VEVENT','UID:water'+h+'@macro-and-cheese','DTSTAMP:'+new Date().toISOString().replace(/[-:]/g,'').split('.')[0]+'Z','DTSTART:'+now+'T'+String(h).padStart(2,'0')+'0000','DURATION:PT5M','SUMMARY:Water break','RRULE:FREQ=DAILY','TRANSP:TRANSPARENT','BEGIN:VALARM','TRIGGER:PT0M','ACTION:DISPLAY','DESCRIPTION:Drink some water','END:VALARM','END:VEVENT']),'END:VCALENDAR','']
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([data.join('\r\n')],{type:'text/calendar'}));a.download='water.ics';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)
}
initialize();render();openLink()
