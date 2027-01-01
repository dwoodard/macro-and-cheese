// Reserve a separate range so future catalog additions cannot shift saved label IDs.
const labelBase=10000
const scanButton='<button class="cta camera" onclick="scanFood()">▥　Find a product or scan</button>'
function validLabel(x){
 return x&&(!x.image||typeof x.image==='string'&&/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(x.image)&&/^\d{8,14}$/.test(x.source))&&typeof x.name==='string'&&x.name.trim()&&x.name.length<=70&&typeof x.size==='string'&&x.size.trim()&&x.size.length<=70&&Array.isArray(x.m)&&x.m.length===4&&x.m.every(n=>Number.isFinite(n)&&n>=0&&n<=100000)&&typeof x.code==='string'&&/^\d{0,14}$/.test(x.code)
}
function labelName(x){return '1 serving '+x.name+' ('+x.size+')'}
function loadLabels(){
 db.scans??=[]
 catalog.length=Object.keys(foods).length
 db.scans.forEach((x,i)=>catalog[labelBase+i]=[labelName(x),...x.m])
}
function readFacts(text){
 const pick=re=>text.match(re)?.[1]?.replace(',','.')
 const grams='\\s*:?\\s*(\\d+(?:[.,]\\d+)?)\\s*(?:g|9)\\b'
 const nutrient=s=>pick(new RegExp(s+grams,'i'))
 return {size:text.match(/serving size\s*:?\s*([^\n]+)/i)?.[1]?.slice(0,70),
 m:[pick(/calories\s*:?\s*(\d+(?:[.,]\d+)?)(?![\d%])/i)??pick(/(\d+)\s+calories/i),nutrient('protein'),nutrient('total\\s*carb(?:ohydrates?|s)?\\.?'),nutrient('total\\s*fat')]}
}
async function scannerLib(ocr){
 const [key,path,hash]=ocr?['Tesseract','tesseract.js@5.1.1/dist/tesseract.min.js','GJqSu7vueQ9qN0E9yLPb3Wtpd7OrgK8KmYzC8T1IysG1bcvxvIO4qtYR/D3A991F']:['ZXing','@zxing/library@0.21.3/umd/index.min.js','BzBxP10ZE72aitqj5UMmUsbKFliP/DZqA8Wq+BNNhlIJDGoEd1tpkMYXOg9+n6sB']
 if(!window[key])await new Promise((resolve,reject)=>{
  const script=document.createElement('script')
  script.crossOrigin='anonymous'
  script.integrity='sha384-'+hash
  script.onload=resolve
  script.onerror=reject
  script.src='https://cdn.jsdelivr.net/npm/'+path
  document.head.append(script)
 })
 return window[key]
}
async function barcodePhoto(canvas){
 if(window.BarcodeDetector)try{
  const hits=await new BarcodeDetector().detect(canvas)
  const code=hits.find(x=>/^\d{8,14}$/.test(x.rawValue))?.rawValue
  if(code)return code
 }catch{}
 const z=await scannerLib(false)
 const ctx=canvas.getContext('2d',{willReadFrequently:true})
 const w=canvas.width,h=canvas.height,data=ctx.getImageData(0,0,w,h).data
 const reader=new z.EAN13Reader()
 for(const vertical of [false,true]){
  const width=vertical?h:w,height=vertical?w:h
  for(const cutoff of [110,80,140,65,170,95,125,155,50,185]){
   for(let y=0;y<height;y+=4){
    const row=new z.BitArray(width)
    for(let x=0;x<width;x++)if(data[(vertical?x*w+y:y*w+x)*4+1]<cutoff)row.set(x)
    for(let side=0;side<2;side++){
     try{return reader.decodeRow(y,row,null).getText()}catch{row.reverse()}
    }
   }
  }
 }
 throw Error()
}
async function readLabel(canvas){
 const lib=await scannerLib(true)
 let failed
 const failure=new Promise((_,reject)=>failed=reject)
 let worker
 const timer=setTimeout(()=>failed(Error()),60000)
 try{
 worker=await Promise.race([failure,lib.createWorker('eng',1,{
  errorHandler:failed,
  workerPath:'https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/worker.min.js',
  corePath:'https://cdn.jsdelivr.net/npm/tesseract.js-core@5.1.1',
  langPath:'https://tessdata.projectnaptha.com/4.0.0'
 })])
 return readFacts((await Promise.race([failure,worker.recognize(canvas)])).data.text)
 }finally{clearTimeout(timer);if(worker)await worker.terminate()}
}
function scanFood(){
 pop('Find or scan a food',`<p>Search by name or scan a label. Scan photos stay on this device and are discarded when you close this screen.</p>
 <label>Product name</label><div class="row productSearch"><input form=scanForm aria-label="Product name" name=product required maxlength=70 placeholder="Grands Cinnamon Rolls"><button id=findProduct>Search</button></div>
 <div class=pair><label class=upload>Nutrition Facts<input id=facts type=file accept="image/*"></label><label class=upload>Barcode<input id=barcode type=file accept="image/*"></label></div>
 <img id=scanPreview hidden alt="Label preview" style="width:100%;max-height:220px;object-fit:contain">
 <div class=row><input aria-label="Barcode digits" id=digits inputmode=numeric maxlength=14 placeholder="UPC / EAN"><button id=lookup>Look up</button></div>
 <small>Search sends the typed name or barcode to <a href="https://world.openfoodfacts.org/" target="_blank" rel=noopener>Open Food Facts</a> (ODbL). Package photos © contributors, CC BY-SA 3.0.</small>
 <p id=scanStatus role=status>Check each value against the package before saving. You can also type the details below.</p>
 <div id=productMatches></div><div id=chosenPhoto hidden><img alt="Selected package"><button type=button id=clearPhoto>Remove photo</button></div>
 <form id=scanForm>
 <label>Serving size<input name=size required maxlength=70 placeholder="1 container (113 g)"></label>
 <h3>Per serving</h3><div class=pair style="flex-wrap:wrap;display:grid;grid-template-columns:1fr 1fr">${labels.map((n,i)=>`<label>${n} (${i?'g':'kcal'})<input required type=number inputmode=decimal step=any min=0 max=100000 name=m${i}></label>`).join('')}</div>
 <button class=cta>Save to my recipes</button></form>`)
 const form=$('#scanForm'),status=$('#scanStatus'),digits=$('#digits'),preview=$('#scanPreview'),lookup=$('#lookup')
 const controls=modal.querySelectorAll('input,button:not([aria-label=Close])')
 const busy=b=>controls.forEach(el=>el.disabled=b)
 function fill(x){
  if(x.name)form.product.value=x.name.slice(0,70)
  form.size.value=String(x.size||'').slice(0,70)
  x.m.forEach((n,i)=>form['m'+i].value=n??'')
  status.textContent='Review the serving size and all four values. Fill in anything missing.'
 }
 function local(code){
  const id=db.scans.findIndex(x=>x.code&&x.code.padStart(14,'0')===code.padStart(14,'0'))
  if(id>=0){
   const i=db.mine.findIndex(x=>x.parts.length===1&&x.parts[0].id===labelBase+id)
   if(i>=0)detail(builtins+i)
   else fill(db.scans[id])
   return true
  }
  if(code.padStart(14,'0')==='00824150910015'){
   fill({name:'POM Wonderful Pomegranate Arils',size:'1 container (113 g)',m:[100,2,20,1]})
   return true
  }
 }
 const matches=$('#productMatches'),chosen=$('#chosenPhoto'),search=$('#findProduct')
 let image='',source=''
 function setPhoto(data='',code=''){
  image=data
  source=data?code:''
  chosen.hidden=!data
  chosen.querySelector('img').src=data||'mac-192.png'
 }
 $('#clearPhoto').onclick=()=>setPhoto()
 function showProducts(products){
  matches.replaceChildren()
  const rows=products.filter(p=>p?.product_name&&/^\d{8,14}$/.test(p.code)).map(productResult)
  rows.sort((a,b)=>Number(!!b.url)-Number(!!a.url))
  if(!rows.length)throw Error()
  status.textContent='Compare the serving and calories with your label. Photo only keeps your numbers.'
  for(const item of rows){
   const card=document.createElement('article')
   card.className='productMatch'
   const summary=item.m.map((n,i)=>(n??'—')+[' kcal','g P','g C','g F'][i]).join(' · ')
   card.innerHTML=`<div class=row>${item.url?'<img alt="" referrerpolicy="no-referrer" crossorigin="anonymous">':''}<div><b>${esc(item.name)}</b><small>${esc(item.size)} · ${item.code}</small></div></div><p>${summary}</p><div class=pair><button type=button class=only>Photo only</button><button type=button class=use>Use product</button></div>`
   const img=card.querySelector('img'),only=card.querySelector('.only')
   only.hidden=!img
   if(img){
    img.onerror=()=>{img.hidden=true;only.hidden=true}
    img.src=item.url
   }
   async function apply(photoOnly){
    busy(true)
    matches.inert=true
    let data=''
    try{
     if(img&&!img.hidden){
      await img.decode()
      const canvas=document.createElement('canvas')
      canvas.width=img.naturalWidth;canvas.height=img.naturalHeight
      canvas.getContext('2d').drawImage(img,0,0)
      data=canvas.toDataURL('image/jpeg',.84)
     }
    }catch{}
    finally{busy(false);matches.inert=false}
    if(!form.isConnected)return
    if(photoOnly&&!data){status.textContent='Photo unavailable. Try another package.';return}
    if(!photoOnly){
     fill(item)
     digits.value=item.code
    }
    setPhoto(data,item.code)
    matches.replaceChildren()
    status.textContent=photoOnly?'Package photo selected. Your serving and nutrition fields are unchanged.':'Review the serving and nutrition before saving. Your package label takes priority.'
    status.scrollIntoView({block:'center'})
   }
   only.onclick=()=>apply(true)
   card.querySelector('.use').onclick=()=>apply(false)
   matches.append(card)
  }
 }
 async function find(byName){
  const term=(byName?form.product:digits).value.trim()
  if(byName&&term.length<2)return status.textContent='Enter a product or brand name.'
  if(!byName){
   if(!/^(\d{8}|\d{12,14})$/.test(term))return status.textContent='Enter an 8, 12, 13 or 14 digit code.'
   if(local(term)){setPhoto();matches.replaceChildren();return}
  }
  busy(true)
  matches.replaceChildren()
  status.textContent='Looking for packages…'
  const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),20000)
  const get=async url=>{
   const response=await fetch(url,{signal:controller.signal,credentials:'omit',referrerPolicy:'no-referrer'})
   if(!response.ok)throw Error()
   return response.json()
  }
  try{
   if(byName){
    const data=await get('https://search.openfoodfacts.org/search?q='+encodeURIComponent(term)+'&page_size=8')
    showProducts(data.hits)
   }else{
    const codes=[term,expandUPC(term)].filter(Boolean)
    const list=await Promise.allSettled(codes.map(code=>get('https://world.openfoodfacts.org/api/v2/product/'+code+'.json?fields=code,product_name,brands,serving_size,nutriments,image_front_small_url')))
    showProducts(list.map(r=>r.value?.product))
   }
  }catch{status.textContent='No results available. Try a shorter name, scan the label or enter details manually.'}
  finally{clearTimeout(timer);busy(false)}
 }
 lookup.onclick=()=>find(false)
 search.onclick=()=>find(true)
 form.product.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();search.click()}}
 for(const input of [$('#facts'),$('#barcode')])input.onchange=async()=>{
  const file=input.files[0]
  if(!file)return
  const facts=input.id==='facts'
  input.value=''
  busy(true)
  status.textContent=facts?'Reading the label… First use can take a minute.':'Reading barcode…'
  const url=URL.createObjectURL(file)
  try{
   preview.src=url
   preview.hidden=false
   await preview.decode()
   const c=document.createElement('canvas'),scale=Math.min(1,1800/Math.max(preview.naturalWidth,preview.naturalHeight))
   c.width=preview.naturalWidth*scale;c.height=preview.naturalHeight*scale
   c.getContext('2d',{willReadFrequently:true}).drawImage(preview,0,0,c.width,c.height)
   const values=facts?await readLabel(c).catch(()=>null):null
   if(values?.m.some(n=>n!=null)){fill(values);matches.replaceChildren()}
   else{
    const code=await barcodePhoto(c)
    if(!form.isConnected||!modal.open)return
    digits.value=code.replace(/^0(?=\d{12}$)/,'')
    form.reset();setPhoto();matches.replaceChildren()
    if(facts)status.textContent='Label unclear. Found a barcode instead.'
    if(!local(digits.value))status.textContent='Check the digits, then tap Look up or scan Nutrition Facts.'
   }
  }catch{status.textContent='Could not read this photo. Check your connection, try a closer photo or type the details.'}
  finally{URL.revokeObjectURL(url);busy(false)}
 }
 form.onsubmit=e=>{
  e.preventDefault()
  const x={image,source,name:form.product.value.trim(),size:form.size.value.trim(),code:digits.value.trim(),m:labels.map((_,i)=>+form['m'+i].value)}
  if(!validLabel(x)||x.code&&!/^(\d{8}|\d{12,14})$/.test(x.code))return alert('Check the name, size and optional barcode.')
  if(recipes.some(r=>r.name.toLowerCase()===x.name.toLowerCase())||idFor(x.name)>=0||idFor(labelName(x))>=0)return alert('Choose a unique product name.')
  const i=recipes.length,id=labelBase+db.scans.length
  db.scans.push(x)
  db.mine.push({name:x.name,parts:[{id,qty:1}],method:'One serving is '+x.size+'.',photo:'',group:meal||'Snack',yield:1})
  db.fav.push(i)
  if(!save()){db.fav.pop();db.mine.pop();db.scans.pop();return}
  initialize();go(2);detail(i)
 }
}
function sharedFood(recipe){
 const scans=[]
 const parts=recipe.parts.map(p=>{
  if(p.id<labelBase)return p
  const {name,size,m}=db.scans[p.id-labelBase]
  return {...p,id:labelBase+scans.push({name,size,m,code:''})-1}
 })
 return {...recipe,photo:'',scans,parts}
}

// Some US packages use a compact UPC-E rather than an EAN-8.
function expandUPC(code){
 if(!/^[01]\d{7}$/.test(code))return
 const [n,a,b,c,d,e,f,k]=code
 const full=n+a+b+(f<3?f+'0000'+c+d+e:f==='3'?c+'00000'+d+e:f==='4'?c+d+'00000'+e:c+d+e+'0000'+f)+k
 if([...full].reduce((sum,v,i)=>sum+v*(i%2?1:3),0)%10===0)return full
}
function productResult(p){
 const title=String(p.product_name)
 const brand=String(Array.isArray(p.brands)?p.brands[0]||'':p.brands||'').replace(/^\w\w:/,'')
 const name=title.toLowerCase().includes(brand.toLowerCase())?title:brand+' '+title
 const n=p.nutriments||{},keys=['energy-kcal','proteins','carbohydrates','fat']
 const size=String(p.serving_size||'').replace(/(\([\d.]+ g\)) \1/,'$1')
 const direct=size&&keys.every(k=>n[k+'_serving']!=null)
 const grams=Number(size.match(/([\d.]+)\s*g\b/i)?.[1])
 const ml=/\bml\b/i.test(size)
 const m=keys.map(k=>{
  const v=n[k+(direct?'_serving':'_100g')]
  return v==null||!Number.isFinite(+v)||v<0?null:round(v*(direct||!grams?1:grams/100))
 })
 const url=/^https:\/\/images\.openfoodfacts\.org\/images\/products\/[\w./-]+$/.test(p.image_front_small_url)?p.image_front_small_url:''
 return {name,code:String(p.code),url,m,size:direct||grams?size:ml?'100 ml':'100 g'}
}
