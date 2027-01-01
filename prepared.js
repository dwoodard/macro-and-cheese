// Legacy rows stay at their original positions for old diary entries, links and backups.
const previousRecipeCount=recipes.length
const preparedIds=new Set()
{
const pantryAdditions=[
 ['8 fl oz water',0,0,0,0,21],['1 cup ice cubes',0,0,0,0,21],
 ['1 tsp matcha powder',6,.5,1,0,13],['1 tbsp lemon juice',3,0,1,0,17],
 ['1 cup all-purpose flour',455,13,95,1.2,25],['1 tsp baking powder',2,0,1,0,7],
 ['1 large egg',72,6.5,.5,5,-8],['1 hamburger bun',140,5,26,2,37],
 ['1 oz prepared pizza dough',73,2.4,14,.9,36],['1 oz sliced pepperoni',140,6,1,13,49],
 ['1 tbsp dry bread crumbs',27,1,5,.4,32],['1 tbsp chocolate chips',70,1,9,4,57],
 ['1 tbsp raisins',27,.3,7,0,71],['1 tsp vanilla extract',12,0,.5,0,10],
 ['1 tsp chai spice blend',6,.1,1,.1,8],['1 tbsp tahini',89,2.6,3,8,26],
 ['1 tsp active dry yeast',9,1,1,0,8],['1 tbsp vinegar',3,0,.1,0,61]
]
for(const [name,k,p,c,f,pic] of pantryAdditions){
 const food=[name,k,p,c,f]
 foods['Extra'+extras.length]=food
 extras.push({food,category:name.includes('water')||name.includes('ice cubes')?'Drinks':'Extras',pic,tags:''})
}
// Packaged portions can be logged directly or used in a recipe.
const pantryStart=Object.keys(foods).length
for(const [name,k,p,c,f,pic,category] of [
 ['½ cup packaged vanilla ice cream',137,2,16,7,59],
 ['½ cup packaged chocolate ice cream',143,2.5,19,7,59],
 ['½ cup packaged strawberry ice cream',127,2,18,5.5,59],
 ['½ cup vanilla frozen yogurt',110,3,20,2,59],
 ['1 tbsp strawberry sundae topping',45,0,11,0,-29],
 ['1 tbsp hot fudge sauce',60,.5,10,2,57],
 ['8 fl oz root beer',100,0,26,0,20,'Drinks'],
 ['1 cup diced mango',99,1.4,25,.6,-35,'Produce'],
 ['1 cup watermelon cubes',46,.9,11.5,.2,-29,'Produce'],
 ['1 cup sweet cherries',97,1.6,25,.3,-29,'Produce'],
 ['1 medium pear',101,.6,27,.3,-31,'Produce'],
 ['1 cup sliced mushrooms',15,2.2,2.3,.2,-46,'Produce'],
 ['1 hot dog bun',120,4,22,2,37,'Grains'],
 ['1 oz sliced roast beef',50,8,1,1.5,-3,'Protein'],
 ['1 oz cheddar cheese',114,7,1,9,-10,'Protein'],
 ['1 tbsp pickle relish',20,0,5,0,-24,'Extras'],
 ['1 cup shredded iceberg lettuce',10,.6,2,.1,-23,'Produce'],
 ['1 tbsp dill pickle slices',2,0,.5,0,-24,'Produce'],
 ['1 cup chocolate sandwich cookie crumbs',600,6,94,25,57],
 ['1 tbsp chocolate sprinkles',50,0,9,1.5,57]
]){
 const food=[name,k,p,c,f]
 foods['Extra'+extras.length]=food
 extras.push({food,category:category||'Snacks',pic,tags:''})
}
const pantryRows=Object.values(foods)
// Quantities below are actual measures, e.g. cups of milk, teaspoons of sugar.
function dish(source,name,group,time,amounts,method,section=''){
 if(source>=0)preparedIds.add(source)
 const parts=amounts.map(([id,amount])=>{
  const first=pantryRows[id][0].split(' ')[0]
  const base=({'¼':.25,'½':.5,'¾':.75})[first]||Number(first)
  return {id,qty:amount/base}
 })
 const m=[1,2,3,4].map(k=>parts.reduce((s,p)=>s+pantryRows[p.id][k]*p.qty,0))
 recipes.push({name,group,time,method,parts,items:parts.map(p=>pantryRows[p.id][0]),m,section,illustration:Math.abs(source)})
}
const drink=(id,name,amounts,method,section='Coffee')=>dish(id,name,'Snack',4,amounts,method,section)
const steam='Warm and froth the milk. Pour it over the espresso and spoon the foam on top.'
drink(79,'Americano',[[78,2],[216,10]],'Pour the hot water into a mug and top with the espresso.')
drink(80,'Iced Black Coffee',[[76,8],[217,1]],'Chill the coffee and pour it over ice.')
drink(82,'Classic Latte',[[78,2],[58,1.25]],steam)
drink(83,'Iced Latte',[[78,2],[58,.75],[217,.5]],'Fill a glass with ice. Add cold milk and pour the espresso over it.')
drink(84,'Vanilla Latte',[[78,2],[58,1],[97,1]],'Stir vanilla syrup into the espresso. '+steam)
drink(85,'Cappuccino',[[78,2],[58,.5]],'Froth the warm milk until it doubles in volume. Pour over espresso, finishing with a thick layer of foam.')
drink(86,'Café Mocha',[[78,2],[58,1],[99,1],[100,2]],'Mix chocolate syrup with espresso. Add warm milk and finish with whipped cream.')
drink(-76,'Coffee with Cream & Sugar',[[76,8],[87,2],[92,1]],'Stir sugar into hot brewed coffee, then add half-and-half or your favorite creamer.')
drink(-82,'French Vanilla Coffee',[[76,8],[89,2]],'Stir vanilla creamer into hot coffee.')
drink(-83,'Iced Caramel Latte',[[78,2],[58,.75],[98,1],[217,.5]],'Dissolve caramel syrup in the espresso, then add cold milk and ice.')
const beverage=(id,name,parts,how)=>drink(id,name,parts,how,'Drinks')
beverage(103,'Unsweetened Iced Tea',[[101,8],[217,1]],'Chill the brewed tea and serve over ice.')
beverage(104,'Sweet Tea',[[101,12],[92,6],[217,.5]],'Stir sugar into hot tea. Refrigerate until cold, then pour over ice.')
beverage(105,'Chai Latte',[[101,4],[58,1],[230,.5],[95,1]],'Simmer the tea and spices briefly. Whisk in honey and warm milk.')
beverage(106,'Matcha Latte',[[218,1],[216,2],[58,1],[92,2]],'Whisk matcha and sugar in warm water until smooth. Add steamed milk.')
beverage(110,'Lemonade',[[219,2],[216,7],[92,6]],'Dissolve sugar in a little warm water. Add lemon juice and remaining water, then chill.')
beverage(119,'Hot Chocolate',[[58,1],[34,1],[92,3]],'Make a smooth paste with cocoa, sugar and a little milk. Gradually whisk in the rest and heat gently.')
beverage(120,'Chocolate Milk',[[58,1],[99,1]],'Stir chocolate syrup into cold milk.')
beverage(121,'Protein Shake',[[122,1],[41,1],[217,.5]],'Blend protein powder, milk and ice until smooth.')
beverage(-121,'Banana Peanut Butter Shake',[[32,1],[178,1],[58,1],[122,1]],'Blend everything until creamy.')
const morning=(id,name,time,parts,how)=>dish(id,name,'Breakfast',time,parts,how)
morning(124,'Honey Almond Granola',25,[[28,.5],[158,.25],[95,.5],[184,.25]],'Toss oats and chopped almonds with warm honey and melted oil. Spread thinly and bake at 325°F for 15–20 minutes, stirring halfway. Cool until crisp.')
morning(127,'Classic Oatmeal',6,[[28,.5],[216,8]],'Simmer oats in water for about 5 minutes, stirring until soft.')
const batter=[[220,.25],[221,.5],[58,.25],[222,.5],[180,.5],[92,1]]
morning(134,'Buttermilk-Style Pancakes',12,[...batter,[233,.25]],'Stir vinegar into milk and let stand. Whisk in beaten egg and melted butter. Fold into dry ingredients. Cook small pancakes on a nonstick griddle, flipping when bubbles form. Double for one whole egg.')
morning(135,'Golden Waffle',10,batter,'Whisk egg, milk and melted butter, then stir in dry ingredients. Cook in a hot waffle iron until golden. Double for one whole egg.')
morning(136,'Blueberry Muffin',25,[...batter,[30,.25]],'Combine dry and wet ingredients separately, then gently mix and fold in berries. Divide into muffin cups. Bake at 375°F for 18–22 minutes until a tester comes out clean. Double for one whole egg.')
morning(140,'Fried Egg',5,[[222,1],[180,.25]],'Melt butter in a small skillet. Crack in egg and cook until white and yolk are set.')
const snack=(id,name,time,parts,how)=>dish(id,name,'Snack',time,parts,how)
snack(163,'Mixed Nuts',1,[[158,.5],[159,.25],[160,.25]],'Mix the nuts and divide into portions.')
snack(164,'Trail Mix',2,[[158,.5],[161,.5],[228,1],[227,.5]],'Toss nuts with raisins and chocolate chips.')
snack(168,'Buttered Popcorn',3,[[167,2],[180,.5]],'Drizzle melted butter over warm popcorn and toss.')
snack(171,'Peanut Butter Protein Bar',25,[[122,.5],[28,.25],[178,1],[58,.0625]],'Mix into a firm dough, press into a bar and refrigerate for 20 minutes.')
snack(172,'Honey Oat Granola Bar',30,[[28,.25],[178,.5],[95,.5],[228,.5]],'Stir warm honey and peanut butter into oats and raisins. Press firmly into a lined dish and chill.')
snack(175,'Chocolate Chip Cookie',15,[[220,.125],[180,1],[93,2],[58,.0625],[227,1]],'Cream butter with sugar. Mix in milk, flour and chocolate chips. Flatten on parchment and bake at 350°F for 10–12 minutes until golden.')
snack(176,'Vanilla Ice Cream',180,[[88,4],[59,.25],[92,3],[229,.25]],'Dissolve sugar in milk. Whisk in cream and vanilla. Freeze in a shallow container, stirring every 30 minutes until firm.')
snack(177,'Chocolate Ice Cream',180,[[88,4],[59,.25],[92,3],[34,1]],'Whisk cocoa and sugar with warm milk. Chill, add cream and freeze in a shallow container, stirring every 30 minutes until firm.')
snack(196,'Garlic Hummus',5,[[152,.5],[231,1],[219,1],[52,1],[216,1]],'Blend drained chickpeas with tahini, garlic, lemon juice and water until smooth.')
const mealDish=(id,name,time,parts,how)=>dish(id,name,'Dinner',time,parts,how,'Meals')
mealDish(205,'Mashed Potatoes',8,[[15,1],[58,.125],[180,.5]],'Scoop out the hot potato and mash with warm milk and butter.')
mealDish(210,'Crispy Chicken Nuggets',12,[[0,4],[39,1],[226,2],[181,.25]],'Cut cooked chicken into bites. Coat with yogurt and seasoned crumbs. Drizzle with oil and air fry at 375°F until crisp and hot throughout.')
const burger=[[65,4],[223,1],[187,1],[188,1]]
const assemble='Toast the bun, spread with ketchup and mustard, then fill with the hot cooked beef patty.'
mealDish(211,'Cheeseburger',8,[...burger,[155,1]],assemble+' Melt cheese on the patty before serving.')
mealDish(212,'Hamburger',8,burger,assemble)
const pizza=[[224,3],[21,.125],[11,.25]]
const bakePizza='Stretch dough into a small round. Spread with marinara, add toppings and bake at 450°F for 10–14 minutes until the crust is cooked through.'
mealDish(213,'Personal Cheese Pizza',18,pizza,bakePizza)
mealDish(214,'Personal Pepperoni Pizza',18,[...pizza,[225,.5]],bakePizza)
mealDish(215,'Oven French Fries',22,[[15,1],[181,.5]],'Slice a chilled baked potato into sticks, toss with oil, and roast at 425°F until crisp, turning halfway.')
const vanilla=pantryStart
const dessert=(name,parts,method='Scoop into a bowl and layer on the toppings.')=>dish(-parts[0][0],name,'Snack',3,parts,method,'Desserts')
dessert('Strawberry Sundae',[[vanilla,1],[29,.5],[238,2],[100,2]])
dessert('Hot Fudge Sundae',[[vanilla,1],[239,2],[100,2],[161,.25]])
dessert('Caramel Sundae',[[vanilla,1],[98,2],[100,2]])
dessert('Banana Split',[[vanilla,.5],[235,.5],[236,.5],[32,1],[99,1],[100,2]])
dessert('Cookies & Cream Sundae',[[vanilla,1],[252,.125],[239,1]])
dessert('Strawberry Frozen Yogurt Cup',[[237,.5],[29,.5],[227,1]])
dessert('Chocolate Dipped Strawberries',[[29,1],[173,1]],'Melt chocolate in short microwave bursts, stirring often. Dip dry berries and chill.')
dessert('Peanut Butter Banana Bites',[[32,1],[178,1],[227,1]],'Slice banana, spread with peanut butter and press chocolate chips on top.')
for(const [name,parts] of [
 ['Strawberry Milkshake',[[vanilla,1],[29,.5],[58,.5],[238,1]]],
 ['Chocolate Milkshake',[[235,1],[58,.5],[99,1]]],
 ['Vanilla Milkshake',[[vanilla,1],[58,.5],[229,.25]]],
 ['Strawberry Banana Smoothie',[[29,1],[32,1],[26,.5],[58,.5]]],
 ['Mango Pineapple Smoothie',[[241,.5],[36,.5],[26,.5],[107,4]]],
 ['Strawberry Lemonade',[[29,.5],[219,2],[92,3],[216,8]]]
])drink(-parts[0][0],name,parts,'Blend until smooth and pour into a glass.','Drinks')
drink(-234,'Root Beer Float',[[240,8],[234,.5]],'Pour root beer over ice cream in a tall glass.','Drinks')
for(const [name,parts,method] of [
 ['Grilled Cheese Sandwich',[[128,2],[155,2],[180,.5]],'Butter the outside and toast in a skillet until golden on both sides.'],
 ['BLT Sandwich',[[37,2],[137,3],[250,.5],[199,.5],[185,1]]],
 ['Ham & Swiss Sandwich',[[130,2],[142,3],[156,1],[188,1]]],
 ['Turkey Club Sandwich',[[37,2],[143,3],[137,2],[199,.5],[250,.5],[185,1]]],
 ['Roast Beef & Cheddar Sandwich',[[223,1],[247,3],[248,1],[188,1]]],
 ['Peanut Butter & Jelly Sandwich',[[128,2],[178,2],[197,1]]],
 ['Egg Salad Sandwich',[[130,2],[139,2],[185,1],[188,1]],'Mash the eggs with mayo and mustard and spread between bread slices.'],
 ['Classic Hot Dog',[[144,1],[246,1],[187,1],[188,1],[249,1]],'Heat the frank according to the package, tuck into bun and add toppings.'],
 ['BBQ Pulled Pork Sandwich',[[147,4],[223,1],[75,2],[14,.5]]],
 ['Chicken Caesar Salad',[[23,2],[0,4],[192,2],[157,1]],'Slice chicken and toss with romaine, dressing and Parmesan.'],
 ['Loaded Nachos',[[165,2],[7,3],[68,.25],[18,.25],[195,1]],'Layer hot cooked beef and cheese over chips. Melt cheese under broiler and top with salsa and sour cream.'],
 ['Baked Potato with Butter & Sour Cream',[[15,1],[180,1],[195,2]],'Split the warm potato and spoon on butter and sour cream.']
])dish(-parts[0][0],name,'Lunch',6,parts,method||'Layer the filling and condiments inside the bread and serve.','Meals')
for(const [name,parts] of [
 ['Strawberry Yogurt Parfait',[[26,1],[29,.5],[28,.25],[95,.5]]],
 ['Banana Peanut Butter Toast',[[37,1],[178,1],[32,.5]]],
 ['Bagel with Cream Cheese',[[131,1],[194,2]]],
 ['Cereal with Milk',[[125,1],[58,.5]]],
 ['Avocado Egg Toast',[[37,1],[198,.5],[139,1]]],
 ['Bacon Egg & Cheese Muffin',[[132,1],[137,2],[139,1],[155,1]]]
])dish(-parts[0][0],name,'Breakfast',4,parts,'Slice any fruit or boiled egg. Assemble in the order listed and serve immediately.','Meals')
}
