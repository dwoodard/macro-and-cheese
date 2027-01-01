// Reserve a separate range so future catalog additions cannot shift saved label IDs.
const labelBase=10000
const scanButton='<button class="cta camera" onclick="scanFood()">▥　Scan label or barcode</button>'
function validLabel(x){
 return x&&typeof x.name==='string'&&x.name.trim()&&x.name.length<=70&&typeof x.size==='string'&&x.size.trim()&&x.size.length<=70&&Array.isArray(x.m)&&x.m.length===4&&x.m.every(n=>Number.isFinite(n)&&n>=0&&n<=100000)&&typeof x.code==='string'&&/^\d{0,14}$/.test(x.code)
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
 pop('Scan a food',`<p>Take a close, straight photo of the Nutrition Facts or the whole barcode. Photos stay on this device. Scanner tools download on demand.</p>
 <div class=pair><label class=upload>Nutrition Facts<input id=facts type=file accept="image/*"></label><label class=upload>Barcode<input id=barcode type=file accept="image/*"></label></div>
 <img id=scanPreview hidden alt="Label preview" style="width:100%;max-height:220px;object-fit:contain">
 <div class=row><input aria-label="Barcode digits" id=digits inputmode=numeric maxlength=14 placeholder="UPC / EAN"><button id=lookup>Look up</button></div>
 <small>Look up sends unknown codes to <a href="https://world.openfoodfacts.org/" target="_blank" rel=noopener>Open Food Facts</a> (ODbL).</small>
 <p id=scanStatus role=status>Check each value against the package before saving. You can also type the details below.</p>
 <form id=scanForm><label>Product name<input name=product required maxlength=70 placeholder="Brand and food"></label>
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
 lookup.onclick=async()=>{
  const code=digits.value.trim()
  if(!/^(\d{8}|\d{12,14})$/.test(code))return status.textContent='Enter an 8, 12, 13 or 14 digit code.'
  if(local(code))return
  busy(true)
  status.textContent='Looking up product…'
  const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),12000)
  try{
   const res=await fetch('https://world.openfoodfacts.org/api/v2/product/'+code+'.json?fields=product_name,brands,serving_size,nutriments',{signal:controller.signal,credentials:'omit',referrerPolicy:'no-referrer'})
   const p=(await res.json()).product
   const n=p.nutriments,keys=['energy-kcal','proteins','carbohydrates','fat']
   const serving=p.serving_size&&keys.every(k=>n[k+'_serving']!=null)
   fill({name:[p.brands,p.product_name].filter(Boolean).join(' '),size:serving?p.serving_size:'100 g',m:keys.map(k=>n[k+(serving?'_serving':'_100g')])})
  }catch{status.textContent='No lookup result. Scan Nutrition Facts or enter the label below.'}
  finally{clearTimeout(timer);busy(false)}
 }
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
   if(values?.m.some(n=>n!=null))fill(values)
   else{
    const code=await barcodePhoto(c)
    if(!form.isConnected||!modal.open)return
    digits.value=code.replace(/^0(?=\d{12}$)/,'')
    form.reset()
    if(facts)status.textContent='Label unclear. Found a barcode instead.'
    if(!local(digits.value))status.textContent='Check the digits, then tap Look up or scan Nutrition Facts.'
   }
  }catch{status.textContent='Could not read this photo. Check your connection, try a closer photo or type the details.'}
  finally{URL.revokeObjectURL(url);busy(false)}
 }
 form.onsubmit=e=>{
  e.preventDefault()
  const x={name:form.product.value.trim(),size:form.size.value.trim(),code:digits.value.trim(),m:labels.map((_,i)=>+form['m'+i].value)}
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
