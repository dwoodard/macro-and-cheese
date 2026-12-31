const storageTip='Divide leftovers into shallow containers and refrigerate at 40°F or below within 2 hours (1 hour above 90°F). Use within 3–4 days or freeze. Reheat leftovers to 165°F. Bring leftover soups to a boil.'
const weekMeals=[[7,11,0],[8,12,1],[9,14,2],[10,15,3],[24,17,4],[8,13,5],[7,16,6]]
let people=1
function counter(n,action){
 return `<div class="row counter"><b>Servings to make</b><button aria-label="Fewer servings" ${n<=1?'disabled':''} onclick="${action}(${n-1})">−</button><strong>${n}</strong><button aria-label="More servings" ${n>=24?'disabled':''} onclick="${action}(${n+1})">＋</button></div>`
}
function batch(n){
 const r=recipes[modal.dataset.recipe]
 $('#batch').innerHTML=counter(n,'batch')+'<ul>'+r.items.map((item,j)=>'<li>'+ingredient(idFor(item))+'<span class=grow>'+(r.custom?round(n*r.parts[j].qty/r.yield)+' × '+item:measure(item,n))+'</span><button aria-label="Log displayed amount" onclick="instant('+idFor(item)+',true,'+(r.custom?n*r.parts[j].qty/r.yield:n)+')">+</button></li>').join('')+'</ul><small>Whole batch · '+macros(r.m.map(v=>v*n))+'</small>'
}
function setPeople(n){people=n;week()}
function week(){
 const oz=n=>n*people+' oz'
 const notes=[
 'Prepare '+oz(12)+' cooked chicken breast. Use '+oz(4)+' tonight and refrigerate two '+oz(4)+' portions separately for Tuesday and Wednesday.',
 'Use the first chicken portion from Monday. Shred it while the peppers soften.',
 'Use Monday’s last chicken portion in the soup. Keep the heat low when adding the blended cheese.',
 'Brown enough lean beef for '+oz(8)+' cooked. Refrigerate half before adding marinara for tonight.',
 'Warm Thursday’s reserved '+oz(4)+' of beef with salsa for the potatoes.',
 'Cook the shrimp fresh. Dice the zucchini while the rice cooks.',
 'Use cooked sirloin and a baked potato. Double the stew with the recipe controls for Monday lunch.']
 main.innerHTML=`<h1>Week at a glance</h1><p>Seven days of ideas · Tap a meal to cook it. Quantities below are cooked weights.</p>${counter(people,'setPeople')}<p class=sub>${storageTip}</p>`+weekMeals.map((ids,d)=>`<section class=card><h2>${['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'][d]}</h2><p>${notes[d]}</p>${ids.map((id,j)=>`<button class=course onclick="detail(${familyStart+id},people)"><small>${meals[j]}</small>${photo(familyStart+id)}${recipes[familyStart+id].name} ›</button>`).join('')}</section>`).join('')+'<small>Meal ideas only. Add servings and snacks to fit your goals. When logging, check the selected diary date.</small>'
}
