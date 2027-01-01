const $=q=>document.querySelector(q), main=$('main'), modal=$('dialog')
const key='macro-and-cheese-v1', meals=['Breakfast','Lunch','Dinner','Snack'], labels=['Calories','Protein','Carbs','Fat']
const today=()=>new Date().toLocaleDateString('sv-SE')
let db={log:{},goals:[],fav:[],mode:'Track only'}, day=today(), page=0, category='Family', query='', meal='', timer
try{db=JSON.parse(localStorage.getItem(key))||db}catch{alert('Storage unavailable. Check browser settings before logging.')}
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const round=n=>Math.round(n*10)/10
const sum=rows=>labels.map((_,i)=>rows.reduce((s,r)=>s+r.m[i]*r.qty,0))
const macros=m=>m.map((v,i)=>round(v)+[' kcal','g protein','g carbs','g fat'][i]).join(' · ')
const log=()=>db.log[day]||[]
function save(){
 try{localStorage.setItem(key,JSON.stringify(db));return true}
 catch{alert('Could not save. Export your data before closing.');return false}
}
function toast(t){clearTimeout(timer);$('#notice').textContent=t;$('#notice').hidden=false;timer=setTimeout(()=>$('#notice').hidden=true,2400)}
function pop(title,html){
 modal.refreshJournal=null
 modal.innerHTML='<div class=row><h2>'+esc(title)+'</h2><button aria-label="Close" onclick="modal.close()">✕</button></div>'+html
 modal.showModal();modal.scrollTop=0
}
function go(i){page=i;meal='';query='';category=i===2?'Saved':'Family';render();scrollTo(0,0)}
function render(){
 $('nav').innerHTML=['Home','Recipes','Saved','Goals','Week'].map((n,i)=>`<button class="${page===i?'active':''}" onclick="go(${i})"><svg width=22 height=22 viewBox="0 0 24 24" fill=none stroke=currentColor stroke-width=1.8 stroke-linejoin=round><path d="${['M4 4h16v17H4z M8 2v5m8-5v5M4 10h16M8 15h8','M12 6Q7 3 2 5v15q5-2 10 0 5-2 10 0V5Q17 3 12 6v14','M5 3h14v18l-7-5-7 5z','M12 2a10 10 0 1 0 .01 0M12 7a5 5 0 1 0 .01 0M12 11v2','M3 5h18v16H3zM7 2v6m10-6v6M3 10h18M7 15h3m4 0h3'][i]}"/></svg>${n}</button>`).join('')
 if(page===4)week()
 else if(page===0)diary()
 else if(page===3)goals()
 else browse()
}
function shift(n){let d=new Date(day+'T12:00');d.setDate(d.getDate()+n);day=d.toLocaleDateString('sv-SE');render()}
function pick(j){
 meal=meals[j]
 let recent=[...new Map(Object.values(db.log).flat().map(r=>[r.name,r])).values()].reverse().slice(0,6)
 pop('Add to '+meal.toLowerCase(),`<button class=cta onclick="modal.close();go(1);meal=meals[${j}];category=meal;browse()">Choose recipe</button><button class=cta onclick="pantry()">Common foods</button><button class=cta onclick="quick()">Enter nutrition label</button>${recent.length?'<h3>Log again</h3>':''}`+recent.map((r,i)=>`<button class=card style="width:100%" id=r${i}>${amountName(r)} · ${round(r.m[0]*r.qty)} kcal</button>`).join(''))
 recent.forEach((r,i)=>$('#r'+i).onclick=()=>portion({...r,meal}))
}
function food(i){let [name,...m]=catalog[i];portion({name,m,meal,qty:1})}
function browse(){
 main.innerHTML=`<h1>${page===2?'Saved recipes':'Recipe book'}</h1><div class=pair><button class=cta onclick="pantry()">＋ Ingredient</button><button class="cta camera" onclick="builder()"><svg class=cam viewBox="0 0 24 24"><path d="M3 6h4l2-3h6l2 3h4v14H3z"/><circle cx="12" cy="13" r="4"/></svg> Photo recipe</button></div>${scanButton}<p class=sub>${meal?'Adding to '+meal+' · '+day:'Simple meals & snacks'} · Estimates per serving</p><input type=search placeholder="Search by recipe or ingredient" value="${esc(query)}" oninput="query=this.value;results()"><div class=scroll>${['Family','Coffee','Drinks','Desserts','Meals','Mine','Meal prep',...meals,'30g+ protein','Under 300','All'].map(n=>`<button class="${n===category?'active':''}" onclick="category=this.textContent;query='';page=category==='Saved'?2:1;render()">${n}</button>`).join('')}</div><div id=results class=grid></div>`
 results()
}
function results(){
 if(query.trim() && page!==2){
  const words=normalizeFood(query).trim().split(/\s+/)
  const hits=recipes.map((r,i)=>({i,r})).filter(({r})=>recipeMatches(r))
  const matches=foodList(false,i=>words.every(w=>ingredientText(i).includes(w)))
  const heading=s=>'<h3 style="grid-column:1/-1">'+s+'</h3>'
  const score=r=>words.every(w=>normalizeFood(r.name).includes(w))?2:r.group===category?1:0
  hits.sort((a,b)=>score(b.r)-score(a.r))
  const section=(title,items)=>items.length?heading(title)+items.map(({i})=>tile(i)).join(''):''
  $('#results').innerHTML=section('Recipes · all categories',hits.filter(({r})=>score(r)===2))+
   (matches?heading('Ingredients')+matches:'')+
   section('Recipes with these ingredients',hits.filter(({r})=>score(r)!==2))||'<p>No matches. Try a shorter name or use Quick add.</p>'
  return
 }
 $('#results').innerHTML=recipes.map((r,i)=>({r,i})).sort((a,b)=>(b.i>=familyStart)-(a.i>=familyStart)).map(({r,i})=>(category==='All'||category===r.section||category==='Drinks'&&r.section==='Coffee'||category==='Mine'&&r.custom||category==='Saved'&&db.fav.includes(i)||(!/Tofu|Salmon|Tuna|Turkey/.test(r.name)&&(category==='Family'||category==='Meal prep'&&r.prep||category===r.group||category==='30g+ protein'&&r.m[1]>=30||category==='Under 300'&&r.m[0]<300)))&&recipeMatches(r)?tile(i):'').join('')||'<p>No matches. Open a recipe and tap Save to keep it here.</p>'
}
function detail(i,n=1){
 const r=recipes[i],liked=db.fav.includes(i)
 if(!r)return
 pop(r.name,`<div class=cover>${photo(i)}</div>${r.custom&&db.scans[r.parts[0].id-labelBase]?.image?`<small><a href="https://world.openfoodfacts.org/product/${db.scans[r.parts[0].id-labelBase].source}" target="_blank" rel=noopener>Package photo © Open Food Facts contributors</a> · <a href="https://creativecommons.org/licenses/by-sa/3.0/">CC BY-SA 3.0</a></small><br>`:''}<small>${r.custom?"Homemade · makes "+r.yield:r.time+" min with prepared ingredients"} · per serving</small>
 <p><b id=perServing>${macros(r.m)}</b></p><div class=row><button id=fav>${liked?'♥ Saved':'♡ Save'}</button><button id=shareRecipe onclick="share(${i})">Share recipe</button></div>
 <div id=batch></div><p>${esc(r.method)}</p>${r.prep?'<details><summary>Meal prep & storage</summary>'+storageTip+'</details>':''}<small>Nutrition estimates vary by brand. Use Quick add for exact label values.</small>${journalBar()}`)
 modal.dataset.recipe=i;initBatch(r,n);if(r.custom)$("#fav").nextElementSibling.textContent="Share without photo"
 if(r.custom||liked||db.titles?.[i])setupRename(i)
 $('#fav').onclick=()=>{db.fav=liked?db.fav.filter(x=>x!==i):[...db.fav,i];save();render();detail(i,+$("#batch strong").textContent)}
 modal.refreshJournal=setupJournal(()=>$('#logbtn').disabled?null:{name:r.name,group:r.group,m:batchNutrition()})
}
function journalBar(){
 return `<div class=journalBar><button type=button class=cta id=logbtn>＋ Add to today’s meals</button>
 <form id=journalForm hidden>
 ${day!==today()||page===4?'<label>Diary date<input type=date name=logdate required value="'+today()+'"></label>':''}
 <div class=row><label>Meal<select name=meal>${meals.map(n=>'<option>'+n+'</option>').join('')}</select></label>
 <label>Servings<input name=qty type=number required min=.01 max=1000 step=any inputmode=decimal value=1></label>
 <button type=button id=half>½ serving</button></div>
 <div id=journalTotal></div>
 <div class=row><button type=button id=backEdit>Back</button><button class=cta id=addMeal>Add to today</button></div>
 </form></div>`
}
function setupJournal(recipe){
 const form=$('#journalForm'),open=$('#logbtn')
 const close=()=>{form.hidden=true;open.hidden=false}
 const refresh=()=>{
  const values=recipe()
  $('#addMeal').disabled=!values||!form.qty.validity.valid
  $('#addMeal').textContent=form.logdate&&form.logdate.value!==today()?'Add to diary':'Add to today'
  $('#journalTotal').innerHTML=values?chips(values.m.map(x=>x*Number(form.qty.value))):'Check ingredient amounts.'
 }
 open.onclick=()=>{
  if($('#titleForm')&&!$('#titleForm').hidden){$('#titleForm').requestSubmit();if(!$('#titleForm').hidden)return}
  if(!recipe())return
  form.meal.value=meal||recipe().group
  open.hidden=true
  form.hidden=false
  refresh()
 }
 $('#backEdit').onclick=close
 $('#half').onclick=()=>{form.qty.value='.5';refresh()}
 form.oninput=refresh
 form.onsubmit=e=>{
  e.preventDefault()
  const values=recipe()
  if(!values)return
  const date=form.logdate?.value||today(),rows=db.log[date]??=[]
  rows.push({name:values.name,m:values.m,qty:+form.qty.value,meal:form.meal.value})
  if(!save()){rows.pop();return}
  day=date
  modal.close()
  go(0)
  toast('Added to '+form.meal.value)
 }
 return ()=>{if(!form.hidden)refresh()}
}
function setupRename(i){
 const heading=$('dialog h2')
 heading.innerHTML='<button id=rename aria-label="Edit recipe name"><span></span> <span aria-hidden="true">✎</span></button><form id=titleForm hidden><input aria-label="Recipe name" required maxlength=70 name=title enterkeyhint=done><button aria-label="Save name">✓</button><button type=button aria-label="Cancel rename" id=cancelTitle>↶</button></form>'
 const r=recipes[i],button=$('#rename'),form=$('#titleForm'),input=form.elements.title
 button.firstChild.textContent=r.name
 const close=()=>{form.hidden=true;button.hidden=false;button.focus({preventScroll:true})}
 input.onkeydown=e=>{if(e.key==='Escape'){e.preventDefault();close()}}
 button.onclick=()=>{
  input.value=r.name
  input.setCustomValidity('')
  button.hidden=true
  form.hidden=false
  input.focus()
  input.select()
 }
 $('#cancelTitle').onclick=close
 input.oninput=()=>input.setCustomValidity('')
 form.onsubmit=e=>{
  e.preventDefault()
  const name=input.value.trim()
  if(name===r.name)return close()
  if(!name||recipes.some((x,j)=>j!==i&&x.name.toLowerCase()===name.toLowerCase())||idFor(name)>=0){
   input.setCustomValidity('Choose a unique recipe name.')
   input.reportValidity()
   return
  }
  const old=db,custom=!!r.custom,id=custom?i-builtins:i
  db={...db,oldNames:[{name:r.name,custom,id},...(db.oldNames||[]).filter(x=>x.name!==r.name)]}
  if(custom)db.mine=db.mine.map((x,j)=>j===id?{...x,name}:x)
  else db.titles={...db.titles,[i]:name}
  if(!save()){db=old;return}
  r.name=name
  button.firstChild.textContent=name
  close()
  render()
  toast('Recipe renamed')
 }
}
async function share(i){
 const r=recipes[i]
 const url=location.href.split('#')[0]+(r.custom?'#cook='+encodeURIComponent(JSON.stringify(sharedFood(db.mine[i-builtins]))):'#recipe-'+i)
 try{if(navigator.share)return await navigator.share({title:recipes[i].name,url})}catch(e){if(e.name==='AbortError')return}
 try{await navigator.clipboard.writeText(url);modal.close();toast('Recipe link copied')}catch{prompt('Copy this recipe link',url)}
}
function openLink(){
 if(location.hash.startsWith('#cook=')){
  try{
   const x=JSON.parse(decodeURIComponent(location.hash.slice(6)))
   history.replaceState(null,'',location.pathname)
   const scans=x.scans||[]
   validateExtras({mine:[x],scans})
   const {name,parts,group,method}=x
   pop('Shared recipe',`<h3>${esc(name)}</h3><p>Makes ${x.yield} · ${group}</p><ul>${parts.map(p=>'<li>'+ingredient(p.id)+p.qty+' × '+esc(p.id>=labelBase?labelName(scans[p.id-labelBase]):catalog[p.id][0])+'</li>').join('')}</ul><p>${esc(method)}</p><button class=cta id=import>Save to my recipes</button>`)
   $('#import').onclick=()=>{
    let title=name
    while(recipes.some(r=>r.name===title))title+=' (copy)'
    const before=db.scans.length
    const mapped=parts.map(p=>{
     if(p.id<labelBase)return p
     const item=scans[p.id-labelBase]
     let id=db.scans.findIndex(s=>labelName(s)===labelName(item)&&String(s.m)===String(item.m))
     if(id<0){
      if(db.scans.some(s=>labelName(s)===labelName(item)))item.name=item.name.slice(0,54)+' '+Date.now()
      id=db.scans.push(item)-1
     }
     return {...p,id:labelBase+id}
    })
    db.mine.push({name:title,photo:'',parts:mapped,group,method,yield:x.yield})
    const i=recipes.length;db.fav.push(i)
    if(!save()){db.scans.length=before;db.mine.pop();db.fav.pop();return}
    initialize();go(2);detail(i)
   }
  }catch{toast('This recipe link is invalid')}
  return
 }
 const match=location.hash.match(/^#recipe-(\d+)$/)
 if(match){history.replaceState(null,'',location.pathname);if(+match[1]<builtins)detail(+match[1])}
}
function fields(v,required=false){return '<div class=pair>'+labels.map((n,i)=>`<label>${n}${i?' (g)':' (kcal)'}<input name=m type=number inputmode=decimal min=0 max=99999 step=any ${required?'required':''} value="${v[i]??''}"></label>`).join('')+'</div>'}
function quick(){
 pop('Quick add','<form><label>Food or meal<input name=title required maxlength=90 placeholder="e.g. Protein bar"></label><p>Per serving</p>'+fields([],true)+'<button class=cta>Choose portion →</button></form>')
 $('dialog form').onsubmit=e=>{e.preventDefault();let f=new FormData(e.target);portion({name:f.get('title'),meal,m:f.getAll('m').map(Number),qty:1})}
}
function edit(i){portion(log()[i],i)}
function portion(r,i=-1){
 const id=idFor(r.name)
 single=id>=0?{id,qty:r.qty,unit:r.unit}:null
 pop(single?'Ingredient amount':r.name,`<form>${page===4?'<label>Diary date<input name=logdate required type=date value="'+day+'"></label>':''}<label>Meal<select name=meal>${meals.map(n=>`<option ${r.meal===n?'selected':''}>${n}</option>`).join('')}</select></label>${single?controls(single,'adjustSingle(null'):`<label>Servings<input type=number step=any required min=.01 max=1000 inputmode=decimal name=qty value="${r.qty}"></label>`}<p id=total></p><button class=cta>${i<0?'Add':'Update'} · ${day}</button></form>${i>=0?'<button id=remove style="margin-top:12px">Remove entry</button>':''}`)
 let form=$('dialog form')
 if(single)$('#total').textContent=macros(sum([r]))
 else form.oninput=()=>$('#total').textContent=macros(r.m.map(x=>x*Number(form.qty.value)))
 if(!single){
  const half=document.createElement('button')
  half.type='button'
  half.textContent='½ serving'
  half.onclick=()=>{form.qty.value='0.5';form.oninput()}
  form.qty.closest('label').after(half)
  form.oninput()
 }
 function finish(){if(save()){modal.close();go(0)}}
 form.onsubmit=e=>{e.preventDefault();if(form.logdate)day=form.logdate.value;let rows=db.log[day]??=[];rows[i<0?rows.length:i]=single?{name:catalog[single.id][0],m:catalog[single.id].slice(1),qty:single.qty,unit:single.unit,meal:form.meal.value}:{...r,qty:Number(form.qty.value),meal:form.meal.value};finish()}
 if(i>=0)$('#remove').onclick=()=>{if(confirm('Remove this entry?')){log().splice(i,1);finish()}}
}
const modes=['Track only','Weight loss','Maintain','Build muscle']
const presets={
 'Weight loss':[1800,135,207,48,64],
 'Maintain':[2000,125,231,64,64],
 'Build muscle':[2200,150,256,64,64]
}
function goals(){
 main.innerHTML=`<h1>Daily goals</h1><form class=card><label>My focus<select name=mode>${modes.map(n=>`<option value="${n}" ${db.mode===n?'selected':''}>${n==='Build muscle'?'Build muscle / bulk':n}</option>`).join('')}</select></label><p class=sub>Choose a focus to fill in example targets for adults, based on 2,000 maintenance calories. These are editable examples, not personalized estimates. Adjust water for your activity and climate. Leave any target blank to skip it.</p><div class=pair><button type=button id=preset>Use defaults</button><button type=button id=revert>Undo changes</button></div>${fields(db.goals)}${hydration()}<button class=cta>Save goals</button></form>
 <button onclick="calendar()">Download daily water alerts · 9am, noon, 3pm, 6pm</button><p class=sub>Calendar alerts repeat independently of your water log. Remove them in Calendar.</p><h2>On this device</h2><p>Your diary, goals and favorites stay in this browser. Clearing site data can erase them. Export before switching devices or browsers. Keep your backup private.</p>
 <button onclick="backup()">Export backup</button><label>Restore a Macro & Cheese backup<input type=file accept=".json" onchange="restore(this.files[0])"></label>
 <button type=button class=cta onclick="shareApp()">Share Macro &amp; Cheese</button><p><a href="og-mighty-mac.jpg" target="_blank" rel="noopener">Open the share image</a></p><h2>App updates</h2><p>Version 19 · <a href="./update.html">Check for updates</a></p><h2>Install</h2><p>On iPhone, open in Safari and choose Share → Add to Home Screen. On Android, use Install app in Chrome. Start logging in the installed app.</p>`
 const form=$('form'), focus=form.elements.mode
 function apply(){
  const values=presets[focus.value]||[]
  const inputs=[...form.querySelectorAll('[name=m]'),form.elements.water]
  inputs.forEach((input,i)=>input.value=values[i]??'')
  $('#preset').textContent=values.length?'Use defaults':'Clear targets'
 }
 focus.onchange=apply
 $('#preset').onclick=apply
 $('#revert').onclick=()=>{form.reset();$('#preset').textContent=presets[focus.value]?'Use defaults':'Clear targets'}
 if(!db.targetsReviewed&&!db.goals.some(Boolean)&&!db.wg)apply()
 else if(!presets[focus.value])$('#preset').textContent='Clear targets'
 form.onsubmit=e=>{e.preventDefault();let f=new FormData(e.target);db.targetsReviewed=true;db.wg=+f.get('water');db.remind=+f.get('remind');schedule();db.mode=f.get('mode');db.goals=f.getAll('m').map(v=>+v||null);if(save())go(0)}
}
function backup(){
 let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(db)],{type:'application/json'}));a.download='Macro & Cheese-'+today()+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)
}
async function restore(file){
 if(!file)return
 try{
 const b=JSON.parse(await file.text()),valid=v=>Number.isFinite(v)&&v>=0&&v<=99999
 validateExtras(b);migrateFavorites(b);if(!modes.includes(b.mode)||!Array.isArray(b.goals)||b.goals.length!==4||!b.goals.every(v=>v===null||valid(v))||!b.fav.every(i=>Number.isInteger(i)&&i>=0&&i<builtins+(b.mine?.length||0))||!b.log||b.log.constructor!==Object||!Object.entries(b.log).every(([d,rows])=>/^\d{4}-\d\d-\d\d$/.test(d)&&rows.every(r=>typeof r.name==='string'&&meals.includes(r.meal)&&valid(r.qty)&&r.m.length===4&&r.m.every(valid))))throw Error()
 if(confirm('Replace this device’s diary, goals and saved recipes with the backup?')){let old=db;db=b;if(save()){initialize();go(0)}else db=old}
 }catch{alert('Unable to read this backup.')}
}
modal.onclose=()=>{if(!page&&!modal.open)meal=''}
window.onhashchange=openLink
let last=today()
setInterval(()=>{if(last!==today()&&!modal.open){if(day===last){day=today();if(!page)render()}last=today()}},15000)

if('serviceWorker' in navigator){
 const sw=navigator.serviceWorker
 const check=()=>{
  const channel=new MessageChannel()
  channel.port1.onmessage=e=>{
   if(Number(e.data)>19){
    if(modal.open)modal.addEventListener('close',()=>location.reload(),{once:true})
    else location.reload()
   }
  }
  sw.controller?.postMessage('build',[channel.port2])
 }
 sw.addEventListener('controllerchange',check)
 sw.register('./sw.js?build=19',{updateViaCache:'none'}).then(reg=>{
  check()
  document.addEventListener('visibilitychange',()=>{
   if(!document.hidden){check();reg.update().catch(()=>{})}
  })
 }).catch(()=>{})
}

function measure(s,n){
 const match=s.match(/^([¼½¾]|\d+) (.+)$/)
 if(!match)return s
 let v=({'¼':.25,'½':.5,'¾':.75}[match[1]]||Number(match[1]))*n
 let unit=match[2].replace(/^(cups?|tbsp|tsp|oz|large eggs?|medium baked potatoes|medium baked potato|jalapeño(?=,)|garlic clove|whole-wheat tortilla|slice|cloves?)(?= |,|$)/i,u=>{
 if(['tbsp','tsp','oz'].includes(u))return u
 if(v<=1)return u.replace(/s$/,'')
 return u.endsWith('potato')?u+'es':u.endsWith('s')?u:u+'s'
 }).replace('(45 g)','(45 g each)')
 return ((Math.floor(v)||'')+['','¼','½','¾'][v%1*4])+' '+unit
}

async function shareApp(){
 const url=new URL('share.html',document.querySelector('link[rel="canonical"]').href).href
 try{
  if(navigator.share)return await navigator.share({url})
 }catch(e){if(e.name==='AbortError')return}
 try{await navigator.clipboard.writeText(url);toast('App link copied')}
 catch{prompt('Copy the app link',url)}
}

function normalizeFood(s){
 return s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[-,]/g,' ').replace(/berries\b/g,'berry').replace(/icecream/g,'ice cream').replace(/sundaes\b/g,'sundae').replace(/milk shake/g,'milkshake').replace(/pb&j/g,'peanut butter jelly')
}
function ingredientText(i){
 return normalizeFood(catalog[i][0]+' '+(extras[i-extraStart]?.tags||''))
}
function recipeMatches(r,term=query){
 const clean=normalizeFood
 const text=clean([r.name,r.section||'',...r.items].join(' '))
 return clean(term).trim().split(/\s+/).every(word=>text.includes(word))
}
