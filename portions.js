const alternatives=[
 ['Milk','MilkOne','MilkTwo','MilkWhole','AlmondMilk','SoyMilk','OatMilk'],
 ['Chicken','Thigh','Rotisserie'],['Beef','GroundBeef','GroundTurkey'],
 ['Rice','BrownRice','CauliflowerRice'],['Cheddar','RegularCheddar'],
 ['Mozzarella','WholeMozzarella'],['Greek','YogurtTwo','YogurtWhole'],
 ['Cottage','Cream','FullCottage'],['Alfredo','RegularAlfredo'],
 ['Pasta','Spaghetti','WheatPasta'],['BBQ','RegularBBQ'],['Extra11','Extra12','Extra13','Extra14','Extra15'],['Extra16','Extra17'],['Extra21','Extra22','Extra23'],['Extra46','Extra47']
].map(group=>group.map(k=>Object.keys(foods).indexOf(k)))
const variantArt=[41,41,41,41,41,41,0,1,7,13,13,10,11,26,26,27,44,40,19]
const fmtAmount=x=>Number(x.toFixed(5))
function info(id){
 if(id>=labelBase){
  const x=db.scans[id-labelBase],grams=x.size.match(/(\d+(?:\.\d+)?)\s*g\b/i)
  const units={serving:1}
  if(+grams?.[1]>0){units.g=+grams[1];units.oz=units.g/28.349523125}
  return {base:1,label:x.name+' ('+x.size+')',group:[id],units}
 }
 const raw=catalog[id][0]
 const [,amount,unit,label]=raw.match(/^([¼½¾]|\d+) (?:(fl oz|oz|cups?|tbsp|tsp) )?(.+)$/)
 const base=({'¼':.25,'½':.5,'¾':.75})[amount]||Number(amount)
 const group=alternatives.find(a=>a.includes(id))||[id]
 const units=unit==='fl oz'?{'fl oz':1,mL:29.5735295625,cup:1/8}:unit==='tsp'?{tsp:1,tbsp:1/3}:unit==='oz'?{oz:1,g:28.349523125,lb:1/16}:unit==='tbsp'?{tbsp:1,tsp:3,cup:1/16,mL:14.78676478125}:unit?{cup:1,'fl oz':8,tbsp:16,tsp:48,mL:236.5882365}:{count:1}
 return {base,label,group,units}
}
function amountName(row){
 const id=idFor(row.name)
 if(id<0)return esc(row.name)+' × '+row.qty
 const {base,label,units}=info(id)
 const u=Object.hasOwn(units,row.unit)?row.unit:Object.keys(units)[0]
 const value=fmtAmount(row.qty*base*units[u])
 return value+' '+(u==='count'?'':u+' ')+esc(label)
}
function controls(p,fn){
 const {base,label,group,units}=info(p.id)
 const u=Object.hasOwn(units,p.unit)?p.unit:Object.keys(units)[0]
 const name=group.length===1?'<b>'+esc(label)+'</b>':`<select aria-label="Ingredient option" onchange="${fn},this,'id')">${group.map(k=>`<option value="${k}" ${k===p.id?'selected':''}>${info(k).label}</option>`).join('')}</select>`
 return `<div class=amount>${name}<div class=row><input type=number required aria-label="Amount" name=qty step=any min=.00001 max=100000 inputmode=decimal value="${fmtAmount(p.qty*base*units[u])}" oninput="${fn},this,'qty')"><select aria-label="Unit" onchange="${fn},this,'unit')">${Object.keys(units).map(x=>`<option ${x===u?'selected':''}>${x}</option>`).join('')}</select></div></div>`
}
function adjust(p,el,field){
 const {base,units}=info(p.id)
 if(field==='id'){
  p.id=Number(el.value)
  p.qty*=base/info(p.id).base
 }else if(field==='unit')p.unit=el.value
 else p.qty=Number(el.value)/(base*(units[p.unit]||1))
 if(field!=='qty'){
  const spec=info(p.id)
  el.closest('.amount').querySelector('input').value=fmtAmount(p.qty*spec.base*(spec.units[p.unit]||1))
 }
}
let single
function adjustSingle(_,el,field){
 adjust(single,el,field)
 $('#total').textContent=macros(catalog[single.id].slice(1).map(x=>x*single.qty))
}
function changePart(i,el,field){adjust(parts[i],el,field);calc()}
let batchParts=[],batchSize=1,batchDirty=false
function initBatch(r,n){
 batchDirty=false
 batchParts=r.items.map((item,i)=>({id:idFor(item),qty:r.parts?r.parts[i].qty/(r.yield||1):1}))
 batchSize=1
 batch(n)
}
function batch(n){
 batchParts.forEach(p=>p.qty*=n/batchSize)
 batchSize=n
 $('#batch').innerHTML=counter(n,'batch')+'<small>Amounts and ingredient macros are for the entire batch. Tap × to remove an ingredient or + to log it separately.</small>'+batchParts.map((p,j)=>`<div class="part"><div class=row>${ingredient(p.id)}${controls(p,'changeBatch('+j)}<button type=button class=plus aria-label="Log this ingredient" onclick="logPart(${j})">+</button></div><div class=row><div class=contribution></div><button aria-label="Remove ingredient" onclick="removeBatch(${j})">×</button></div></div>`).join('')+'<details id=more ontoggle="if(this.open&&!this.querySelector(`.finder`))this.insertAdjacentHTML(`beforeend`,finder(`batch`))"><summary>＋ Add ingredient</summary></details><div id=batchTotal></div><button hidden id=saveVariation onclick="saveVariation()">Save as my recipe</button>'
 batchTotals()
}
function changeBatch(i,el,field){
 adjust(batchParts[i],el,field)
 if(field!=='unit')batchDirty=true
 batchTotals()
}
function logPart(i){
 const p=batchParts[i]
 if(p.qty>0)instant(p.id,true,p.qty)
}
function batchNutrition(){
 return sum(batchParts.map(p=>({qty:p.qty,m:catalog[p.id].slice(1)}))).map(v=>v/batchSize)
}
function batchTotals(){
 const m=sum(batchParts.map(p=>({qty:p.qty,m:catalog[p.id].slice(1)})))
 const valid=batchParts.length>0&&batchParts.every(p=>p.qty>0)&&!$('#batch .part input:invalid')
 $('#perServing').textContent=macros(m.map(v=>v/batchSize))
 document.querySelectorAll('.contribution').forEach((node,i)=>{
  const p=batchParts[i]
  node.innerHTML=chips(catalog[p.id].slice(1).map(v=>v*p.qty))
 })
 $('#batchTotal').innerHTML='<small>Whole batch</small>'+chips(m)
 $('#saveVariation').hidden=!batchDirty
 $('#saveVariation').disabled=$('#logbtn').disabled=!valid
 $('#fav').hidden=batchDirty
 $('#shareRecipe').hidden=batchDirty
 modal.refreshJournal?.()
 return m.map(v=>v/batchSize)
}
function saveVariation(){
 const r=recipes[modal.dataset.recipe]
 builder()
 parts=batchParts.map(p=>({...p}))
 const form=$('#build')
 const base=r.name.replace(/(?: \(my version(?: \d+)?\))+$/i,'')
 let n=1,title
 do{
  const suffix=n===1?' (my version)':' (my version '+n+')'
  title=base.slice(0,70-suffix.length).trimEnd()+suffix
  n++
 }while(recipes.some(x=>x.name.toLowerCase()===title.toLowerCase()))
 form.elements.title.value=title
 form.elements.group.value=r.group
 form.elements.count.value=batchSize
 form.elements.notes.value=r.method
 picture=r.photo||''
 if(picture)$('#preview').innerHTML='<img class=art alt="" src="'+esc(picture)+'">'
 partRows()
}
function removeBatch(i){
 batchParts.splice(i,1)
 batchDirty=true
 batch(batchSize)
}
function appendBatch(id){
 const p=batchParts.find(p=>p.id===id)
 if(p)p.qty+=batchSize
 else batchParts.push({id,qty:batchSize})
 batchDirty=true
 batch(batchSize)
 $('#batchTotal').scrollIntoView({block:'nearest'})
}
