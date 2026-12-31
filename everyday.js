// Append only. Amount, kcal, protein, carbohydrate, fat, thumbnail, search aliases.
// Typical estimates. Cafe drinks assume 2% milk unless specified.
const extraFoods={
 Coffee:[
 ['8 fl oz brewed black coffee',2,.3,0,0,0,'drip hot plain'],
 ['8 fl oz decaf coffee',2,.2,0,0,0],
 ['1 fl oz espresso shot',3,.1,.5,0,1,'coffee'],
 ['12 fl oz Americano',6,.2,1,0,0,'coffee espresso'],
 ['12 fl oz iced black coffee',4,.4,0,0,2,'unsweetened'],
 ['12 fl oz cold brew coffee',5,.5,0,0,2,'iced black'],
 ['12 fl oz latte with 2% milk',150,10,15,6,3,'coffee espresso'],
 ['12 fl oz iced latte with 2% milk',100,6,10,4,2,'coffee espresso'],
 ['12 fl oz vanilla latte',200,8,32,5,3,'coffee espresso'],
 ['8 fl oz cappuccino',80,5,8,3,4,'coffee espresso'],
 ['12 fl oz mocha',260,9,36,9,5,'coffee chocolate'],
 ['1 tbsp half-and-half',20,.5,.6,1.7,6,'coffee creamer half and half'],
 ['1 tbsp heavy whipping cream',51,.4,.4,5.4,6,'coffee creamer'],
 ['1 tbsp vanilla coffee creamer',35,0,5,1.5,6,'french'],
 ['1 tbsp sugar-free coffee creamer',15,0,1,1,6,'vanilla'],
 ['1 tbsp powdered coffee creamer',30,0,4,1.5,25],
 ['1 tsp granulated sugar',16,0,4,0,7,'coffee white'],
 ['1 tsp brown sugar',17,0,4.5,0,8,'coffee'],
 ['1 packet zero-calorie sweetener',0,0,0,0,7,'stevia coffee sugar substitute'],
 ['1 tbsp honey',64,0,17,0,9,'tea coffee'],
 ['1 tbsp maple syrup',52,0,13.4,0,10],
 ['1 tbsp vanilla syrup',40,0,10,0,10,'coffee'],
 ['1 tbsp caramel syrup',50,0,12,0,10,'coffee'],
 ['1 tbsp chocolate syrup',45,.4,12,0,5,'coffee'],
 ['2 tbsp whipped cream',15,0,1,1,11,'coffee topping']
 ],
 Drinks:[
 ['8 fl oz black tea',2,0,.5,0,12],['8 fl oz green tea',2,.5,0,0,13],
 ['12 fl oz unsweetened iced tea',3,0,1,0,14],['12 fl oz sweet tea',120,0,30,0,14],
 ['12 fl oz chai latte',190,6,33,4,3,'tea'],['12 fl oz matcha latte',190,9,25,6,13,'tea'],
 ['8 fl oz orange juice',112,1.7,26,.5,15,'oj'],['8 fl oz apple juice',114,.2,28,.3,16],
 ['8 fl oz cranberry juice cocktail',110,0,28,0,16],['8 fl oz lemonade',99,0,26,0,17],
 ['12 fl oz regular cola',140,0,39,0,18,'soda pop coke pepsi'],
 ['12 fl oz diet soda',0,0,0,0,18,'cola pop coke pepsi zero'],
 ['12 fl oz lemon lime soda',140,0,38,0,17,'sprite pop'],
 ['16 fl oz energy drink',210,0,54,0,19],['16 fl oz sugar-free energy drink',10,0,2,0,19,'zero'],
 ['20 fl oz sports drink',140,0,36,0,20,'gatorade electrolyte'],
 ['12 fl oz plain sparkling water',0,0,0,0,21,'seltzer'],['8 fl oz coconut water',45,.5,11,0,21],
 ['8 fl oz hot chocolate',190,7,30,5,22,'cocoa'],['8 fl oz chocolate milk',190,8,30,5,23],
 ['11 fl oz protein shake',160,30,5,3,24,'ready to drink'],
 ['1 scoop whey protein powder (30 g)',120,24,3,1.5,25],['1 scoop plant protein powder (30 g)',120,21,4,2,25,'vegan']
 ],
 Breakfast:[
 ['½ cup granola',225,5,35,8,32],['1 cup corn flakes',100,2,24,0,33,'cereal'],
 ['1 cup toasted oat cereal',100,3,20,2,34,'cheerios'],
 ['1 cup plain cooked oatmeal',154,6,27,3,35,'oats'],
 ['1 slice white bread',75,2.5,14,1,36,'toast'],['1 slice sourdough bread',100,4,20,1,36,'toast'],
 ['1 slice whole wheat bread',80,4,14,1,36,'toast'],
 ['1 plain bagel (95 g)',260,10,52,1.5,37],['1 English muffin',134,4.5,26,1,38],
 ['1 butter croissant',231,5,26,12,39],['1 medium pancake',93,2.5,16,2.5,40],
 ['1 toaster waffle',95,2,15,3,41],['1 blueberry muffin (100 g)',375,5,53,16,42],
 ['1 slice cooked bacon',43,3,.1,3.3,43],['1 slice turkey bacon',30,2,0,2,43],
 ['1 large hard-boiled egg',78,6.3,.6,5.3,-8],
 ['1 large fried egg',90,6,.4,7,-8],['1 breakfast sausage link',85,4,1,7,-55]
 ],
 Protein:[
 ['2 oz deli ham',60,10,2,1.5,44],['2 oz deli turkey',60,11,2,1,-1],
 ['1 beef hot dog',150,5,2,13,45],['4 oz cooked pork chop',230,30,0,12,46],
 ['4 oz cooked pork tenderloin',163,30,0,4,46],['4 oz pulled pork without sauce',240,28,0,14,46],
 ['4 oz cooked cod',100,23,0,1,-6],['4 oz cooked tilapia',145,30,0,3,-6],
 ['1 oz beef jerky',80,11,5,1,46],['½ cup cooked lentils',115,9,20,.4,-17],
 ['½ cup cooked chickpeas',135,7,22,2,-17,'garbanzo beans'],
 ['½ cup cooked pinto beans',122,8,22,.5,-17],['1 oz string cheese',80,7,1,6,-11,'mozzarella'],
 ['1 slice American cheese',60,3,2,4,-10],['1 oz Swiss cheese',111,8,1,9,-10],
 ['1 tbsp grated parmesan cheese',21,2,.2,1.4,-11]
 ],
 Snacks:[
 ['1 oz almonds',164,6,6,14,27],['1 oz walnuts',185,4,4,18.5,28],
 ['1 oz cashews',157,5,9,12,29],['1 oz dry roasted peanuts',166,7,6,14,30],
 ['1 tbsp chia seeds',58,2,5,3.7,31],['1 oz mixed nuts',172,5,6,15,27],
 ['1 oz trail mix',140,4,13,9,30],['1 oz tortilla chips',140,2,19,7,51],
 ['1 oz potato chips',152,2,15,10,52],['1 cup air-popped popcorn',31,1,6,.4,53],
 ['1 cup buttered popcorn',78,1,7,5,53],['1 oz pretzels',108,3,23,1,54],
 ['5 saltine crackers',63,1,11,1.5,55],['1 protein bar (60 g)',200,20,21,7,56],
 ['1 granola bar (28 g)',120,2,19,4,56],['1 oz milk chocolate',152,2,17,8,57],
 ['1 oz dark chocolate',170,2,13,12,57],['1 chocolate chip cookie (30 g)',145,2,20,7,58],
 ['½ cup vanilla ice cream',137,2,16,7,59],['½ cup chocolate ice cream',143,2.5,19,7,59]
 ],
 Extras:[
 ['1 tbsp peanut butter',95,3.5,3.5,8,26],['1 tbsp almond butter',98,3.4,3,9,26],
 ['1 tbsp butter',102,.1,0,11.5,60],['1 tbsp olive oil',119,0,0,13.5,61],
 ['1 tbsp avocado oil',120,0,0,14,61],['1 tbsp vegetable oil',120,0,0,14,61],
 ['1 tbsp coconut oil',121,0,0,13.5,61],['1 tbsp mayonnaise',94,.1,.1,10,62,'mayo'],
 ['1 tbsp light mayonnaise',35,0,1,3.5,62,'mayo'],['1 tbsp ketchup',17,.2,4.5,0,63],
 ['1 tsp yellow mustard',3,.2,.3,.2,64],['2 tbsp ranch dressing',130,1,2,13,65],
 ['2 tbsp light ranch dressing',60,1,5,4,65],['2 tbsp Italian dressing',70,0,3,6,61],
 ['2 tbsp Caesar dressing',150,1,2,16,65],['1 tbsp teriyaki sauce',16,1,3,0,66],
 ['1 tbsp cream cheese',50,1,1,5,67],['2 tbsp sour cream',60,1,1,5,67],
 ['2 tbsp hummus',70,2,4,5,26],['1 tbsp strawberry jam',50,0,13,0,-29,'jelly']
 ],
 Produce:[
 ['½ medium avocado',120,1.5,6,11,68],['1 medium tomato',22,1,5,.3,69],
 ['1 medium orange',62,1,15,.2,70],['1 cup grapes',104,1,27,.2,71],
 ['½ cup raspberries',32,.7,7,.4,-29],['½ cup blackberries',31,1,7,.4,-30],
 ['1 medium sweet potato',103,2,24,.2,-15],['½ cup mashed potatoes',107,2,18,4,-15],
 ['1 cup steamed cauliflower',29,2,5,.6,-16],['1 cup cooked green beans',44,2,10,.3,-16],
 ['½ cup sweet corn',78,2.5,17,1,-13],['1 cup mixed salad greens',9,.8,1.6,.1,-23]
 ],
 Meals:[
 ['4 chicken nuggets',180,10,11,11,47],['1 cheeseburger',310,15,32,14,48],
 ['1 hamburger',250,13,31,9,48],['1 slice cheese pizza',285,12,36,10,49],
 ['1 slice pepperoni pizza',310,13,35,13,49],['3 oz french fries',265,3,35,13,50]
 ]
}
const extraStart=Object.keys(foods).length
const extras=Object.entries(extraFoods).flatMap(([category,rows])=>rows.map(([name,k,p,c,f,pic,tags=''])=>({food:[name,k,p,c,f],category,pic,tags})))
extras.forEach(({food},i)=>foods['Extra'+i]=food)

function foodCategory(i){
 if(i>=extraStart)return extras[i-extraStart].category
 if([41,57,58,59,60,61,62].includes(i))return 'Drinks'
 if([8,9,26,27,28,37,56,70,71,72].includes(i))return 'Breakfast'
 if([14,15,16,23,24,29,30,31,32,35,36,38,43,46,47,48,49,50,51,52].includes(i))return 'Produce'
 if([0,1,2,3,4,5,6,7,10,11,17,25,42,55,63,64,65,68,69].includes(i))return 'Protein'
 if([12,13,40,45,66,67,74].includes(i))return 'Grains'
 return 'Extras'
}
function finder(choose=false){
 return `<div class=finder><input type=search placeholder="Search ${catalog.length-preparedIds.size} ingredients" oninput="findFoods(this)"><div class=scroll>${['All','Recent','Coffee','Drinks','Breakfast','Protein','Snacks','Produce','Grains','Extras'].map(n=>`<button type=button class="${n==='All'?'active':''}" onclick="findFoods(this,true)">${n}</button>`).join('')}</div><small class=count>Look for lattes and other prepared foods in Recipes. Packaged items use typical label values.</small>${choose?'':'<button type=button class=cta hidden id=toRecipes onclick="searchPrepared()">Search Recipes</button>'}<div class=matches>${foodList(choose)}</div></div>`
}
function findFoods(el,select=false){
 const box=el.closest('.finder'),list=box.querySelector('.matches')
 if(select){
  box.querySelector('.active').classList.remove('active')
  el.classList.add('active')
  box.querySelector('input').value=''
 }else{
  box.querySelector('.active').classList.remove('active')
  box.querySelector('button').classList.add('active')
 }
 const clean=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[-,]/g,' ')
 const words=clean(box.querySelector('input').value.trim()).split(/\s+/)
 const category=box.querySelector('.active').textContent
 const recent=[...new Set(Object.keys(db.log).sort().reverse().flatMap(d=>db.log[d].slice().reverse().map(r=>idFor(r.name))).filter(i=>i>=0))]
 const jump=box.querySelector('#toRecipes')
 if(jump){
  const matches=recipes.slice(previousRecipeCount,builtins).filter(r=>words.every(w=>clean(r.name+' '+r.section).includes(w)))
  jump.hidden=!words[0]||!matches.length
  jump.textContent='See '+matches.length+' matching recipe'+(matches.length===1?'':'s')+' →'
 }
 let count=0
 for(const item of list.children){
  const i=+item.dataset.id
  const text=clean(catalog[i][0]+' '+(extras[i-extraStart]?.tags||''))
  const rank=recent.indexOf(i)
  item.style.order=category==='Recent'?rank:0
  item.hidden=!(category==='All'||(category==='Recent'?rank>=0:foodCategory(i)===category))||!words.every(w=>text.includes(w))
  if(!item.hidden)count++
 }
 box.querySelector('.count').textContent=!count?(category==='Recent'?'Ingredients you log individually will appear here.':'No ingredient found. Try Recipes for prepared items or Quick add for a label.'):count+' results · Estimates vary by brand. '+(category==='Coffee'||words.includes('coffee')?'See Recipes → Coffee for lattes.':'')
}

function searchPrepared(){
 query=$('#toRecipes').closest('.finder').querySelector('input').value.trim()
 page=1
 category='All'
 modal.close()
 render()
 scrollTo(0,0)
}
