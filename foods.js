// Typical portion estimates: kcal, protein, carbs, fat. Meat weights are cooked.
const foods = {
Chicken:['4 oz cooked chicken breast',187,35,0,4],
Turkey:['4 oz roasted turkey breast',155,33,0,2],
Shrimp:['4 oz cooked peeled shrimp',112,27,0,0.4],
Steak:['4 oz cooked lean sirloin',225,33,0,10],
Tofu:['6 oz extra-firm tofu',160,18,4,9],
Salmon:['4 oz cooked salmon',233,25,0,14],
Tuna:['4 oz drained light tuna in water',130,29,0,1],
Beef:['4 oz cooked extra-lean ground beef',195,31,0,8],
Egg:['2 large eggs',144,13,1,10],
Whites:['¾ cup egg whites',95,20,1,0],
Cheddar:['¼ cup reduced-fat cheddar',80,7,1,5],
Mozzarella:['¼ cup part-skim mozzarella',80,7,1,5],
Wrap:['1 whole-wheat tortilla (45 g)',130,4,22,3],
Rice:['½ cup cooked rice',103,2,22,0],
Slaw:['1 cup shredded cabbage mix',25,1,6,0],
Potato:['1 medium baked potato',161,4,37,0],
Broccoli:['1 cup steamed broccoli',55,4,11,1],
Beans:['½ cup drained black beans',114,8,20,0.5],
Salsa:['¼ cup salsa',20,1,4,0],
BBQ:['2 tbsp sugar-free barbecue sauce',15,0,4,0],
Hot:['1 tbsp buffalo sauce',10,0,1,1],
Marinara:['¼ cup marinara',40,1,6,1],
Soy:['1 tbsp low-sodium soy sauce',10,1,1,0],
Greens:['2 cups chopped romaine',16,1,3,0],
Cucumber:['1 cup diced cucumber',16,1,4,0],
Feta:['1 oz feta',75,4,1,6],
Greek:['1 cup plain nonfat Greek yogurt',130,23,9,0],
Cottage:['1 cup low-fat cottage cheese',180,26,10,4],
Oats:['¼ cup rolled oats',75,3,14,1.5],
Berry:['½ cup strawberries',25,0.5,6,0],
Blue:['½ cup blueberries',42,0.5,11,0],
Apple:['½ apple, diced',48,0,13,0],
Banana:['½ banana',53,1,14,0],
PB:['2 tbsp powdered peanut butter',60,6,5,1.5],
Cocoa:['1 tbsp unsweetened cocoa',12,1,3,1],
Peach:['½ cup sliced peaches',30,1,7,0],
Pine:['½ cup pineapple chunks',41,0.5,11,0],
Toast:['1 slice whole-grain toast',90,4,16,1],
Spinach:['1 cup baby spinach',7,1,1,0],
Dip:['2 tbsp plain Greek yogurt',17,3,1,0],
}
const recipes=[]
function add(name,group,time,items,method){
 const list=items.split(' ').map(k=>foods[k])
 recipes.push({name,group,time,items:list.map(x=>x[0]),method,m:[1,2,3,4].map(i=>list.reduce((s,f)=>s+f[i],0))})
}
for(const p of ['Chicken','Shrimp','Beef','Tofu','Turkey','Steak','Salmon','Tuna']){
 const make=(title,group,time,items,method)=>add(title.replace('@',p),'Lunch Dinner'.split(' ')[group],time,p+' '+items,method)
 make('Buffalo @ Wrap',0,5,'Hot Dip Wrap','Chop the protein and toss with buffalo sauce. Spread yogurt on the tortilla, sprinkle with garlic powder and roll tightly.')
 make('Ginger @ Rice Bowl',1,8,'Rice Broccoli Soy','Slice or flake the protein. Toss with broccoli, soy sauce and ground ginger in a hot skillet until steaming. Spoon over warm rice.')
 make('Greek @ Salad',0,5,'Greens Feta Cucumber','Cut the protein into bites. Toss with romaine and cucumber. Crumble feta over the top and finish with oregano and black pepper.')
 make('Smoky @ Potato',1,6,'Potato BBQ Cheddar','Split the hot potato. Toss chopped protein with barbecue sauce and smoked paprika. Pile inside, sprinkle with cheddar and broil until bubbly.')
 make('@ Taco Crunch',0,4,'Slaw Beans Salsa','Mix the cabbage and beans with salsa and cumin. Top with chopped protein and a pinch of chili powder.')
 make('@ Quesadilla',1,7,'Wrap Cheddar Salsa','Layer finely chopped protein and cheese on half the tortilla. Dust with cumin, fold and toast in a dry nonstick skillet until golden on both sides. Serve with salsa.')
 make('Garlic @ Melt',0,6,'Toast Mozzarella Marinara','Spread the toast with marinara. Stack with sliced or flaked protein, garlic powder and mozzarella. Broil until melted.')
 make('Peppery @ Stir-Fry',1,8,'Slaw Soy Rice','Sear cabbage in a hot nonstick skillet until lightly charred. Stir in rice, chopped protein, soy sauce and cracked pepper. Toss until hot.')
 make('@ Ranch Boats',0,5,'Greens Dip Cucumber','Keep the romaine leaves whole. Mix chopped protein, cucumber and yogurt with dried dill, garlic and onion powder. Fill the leaves.')
 make('Italian @ Bake',1,10,'Broccoli Mozzarella Marinara','Layer broccoli, bite-sized protein and sauce in a microwave-safe bowl. Add Italian herbs and cheese. Cover loosely and microwave in short bursts until hot.')
}
for(const base of ['Greek','Cottage']){
 const label=base==='Greek'?'Yogurt':'Cottage Cheese'
 for(const [title,fruit,spice] of [['Apple Pie','Apple','cinnamon and nutmeg'],['Strawberry','Berry','vanilla'],['Blueberry','Blue','cinnamon'],['Banana','Banana','nutmeg'],['Peach','Peach','ginger'],['Pineapple','Pine','ginger']]){
 add(title+' '+label+' Oats','Breakfast',4,base+' '+fruit+' Oats','Stir oats into '+label.toLowerCase()+' with '+spice+'. Layer with fruit. Eat now or chill overnight for softer oats.')
 add(title+' '+label+' Cream','Snack',3,base+' '+fruit,'Blend the '+label.toLowerCase()+' with half the fruit and a dash of '+spice+'. Spoon into a glass and top with remaining fruit.')
 }
 add('Chocolate PB '+label,'Snack',4,base+' PB Cocoa Banana','Blend everything until silky. Add a splash of water if needed. Serve chilled.')
 add('Ranch '+label+' Dip','Snack',3,base+' Cucumber','Blend dairy with dill, garlic and onion powder. Serve with cucumber spears instead of diced cucumber.')
}
for(const [title,fill] of [['Southwest','Beans Salsa'],['Florentine','Spinach Feta'],['Cheddar','Cheddar'],['Pizza','Mozzarella Marinara'],['Garden','Broccoli Cheddar'],['Turkey','Turkey Spinach']]){
 add(title+' Egg Scramble','Breakfast',8,'Whites Egg '+fill,'Whisk eggs and whites with pepper. Scramble in a nonstick pan over medium heat. Fold in remaining ingredients and cook until fully set.')
 add(title+' Breakfast Wrap','Breakfast',8,'Whites Wrap '+fill,'Scramble whites with the filling and a pinch of smoked paprika until fully set. Spoon into a warm tortilla and roll.')
}
foods.Pasta=['¾ cup cooked elbow macaroni',165,6,32,1]
foods.Milk=['¼ cup skim milk',21,2,3,0]
add('Creamy Protein Mac','Dinner',6,'Pasta Cottage Cheddar','Blend cottage cheese with mustard powder and a splash of warm water. Fold into hot pasta off the heat and stir in cheddar until smooth.')
for(const p of ['Chicken','Turkey','Beef','Shrimp','Tuna']){
 add(p+' Cheddar Mac','Dinner',8,p+' Pasta Cheddar Milk','Heat milk and cooked elbows gently in a small saucepan. Turn off the heat, stir in cheddar a little at a time, then fold in warm chopped protein. Finish with paprika.')
 add(p+' Pizza Pasta','Lunch',6,p+' Pasta Marinara Mozzarella','Stir chopped protein, pasta and sauce together with oregano. Top with mozzarella and microwave in 30-second bursts until hot.')
}

// Keep original indices stable for links and favorites.
Object.assign(foods,{
Rotisserie:['4 oz skinless rotisserie chicken breast',190,33,0,6],
Zucchini:['1 cup diced zucchini',21,1.5,4,0.4],
Alfredo:['¼ cup light Alfredo sauce',60,2,5,3.5],
Spaghetti:['¾ cup cooked spaghetti',165,6,32,1],
Artichoke:['½ cup drained artichoke hearts in water',40,2,8,0],
Carrots:['½ cup sliced carrots',26,0.6,6,0],
Celery:['½ cup chopped celery',8,0.4,1.5,0],
Pepper:['½ cup sliced bell peppers',20,0.6,5,0],
Jalapeno:['1 jalapeño, minced',4,0,1,0],
Onion:['¼ cup diced onion',16,0.4,4,0],
Garlic:['1 garlic clove, minced',5,0,1,0],
Stock:['1 cup low-sodium chicken broth',15,2,1,0],
BeefStock:['1 cup low-sodium beef broth',15,2,1,0],
Sausage:['3 oz cooked chicken sausage',150,14,3,9],
Cream:['½ cup blended low-fat cottage cheese',90,13,5,2]
})
foods.Cottage[0]='1 cup blended low-fat cottage cheese'
for(const r of recipes)r.items=r.items.map(s=>s.replace('cup low-fat cottage','cup blended low-fat cottage'))
const familyStart=recipes.length
function family(name,items,method,time=10,group='Dinner',prep=true){
 add(name,group,time,items,method)
 recipes.at(-1).prep=prep
}
family('Chicken & Broccoli Alfredo','Chicken Broccoli Pasta Alfredo','Warm the sauce with cracked pepper and a splash of pasta water. Fold in the hot elbows, broccoli and sliced chicken. Toss until coated.')
family('Salsa Chicken Rice Bowls','Chicken Rice Salsa Pepper','Soften peppers in a covered skillet with a splash of water. Stir in shredded chicken, cumin and salsa. Serve hot over rice.')
family('Chicken & Artichoke Soup','Chicken Artichoke Stock Cream','Simmer chopped artichokes and shredded chicken in broth with garlic powder and thyme. Remove from heat. Whisk a little hot broth into the blended cheese, then slowly stir it back in.',12)
family('Beef & Zucchini Spaghetti','Beef Zucchini Spaghetti Marinara','Brown zucchini in a nonstick pan. Add beef, marinara and basil. Simmer until thick and toss with hot spaghetti.',15)
family('Loaded Taco Potatoes','Beef Potato Salsa Cheddar','Split the warm potato. Simmer beef with salsa and chili powder. Spoon over the potato and top with cheddar. Broil until melted.')
family('Garlic Shrimp Skillet','Shrimp Garlic Zucchini Rice','Sear zucchini in a hot nonstick skillet. Add garlic for the last 30 seconds. Stir in rice and shrimp, heating just through. Finish with chili flakes.',10,'Dinner',false)
family('Steak & Potato Stew','Steak Potato Carrots BeefStock','Simmer thin carrot slices in broth with rosemary until tender. Mash half the potato into the broth to thicken. Add diced steak and remaining potato and heat through.',18)
family('Sausage & Pepper Eggs','Sausage Whites Pepper Onion','Brown sliced sausage with the vegetables. Pour in egg whites and gently scramble until set.',10,'Breakfast')
family('Jalapeño Egg Wrap','Egg Whites Jalapeno Wrap','Soften jalapeño in a nonstick skillet. Add whisked eggs and whites. Scramble until set and roll in the tortilla.',8,'Breakfast')
family('Whipped Cottage Eggs','Egg Cream Spinach','Wilt spinach in a dry skillet. Whisk eggs with blended cottage cheese and black pepper. Cook gently, stirring until set.',8,'Breakfast',false)
family('Cheddar Potato Hash','Potato Cheddar Whites Onion','Crisp diced potato and onion in a nonstick skillet. Stir in whites until set. Melt cheddar on top.',12,'Breakfast')
family('Rotisserie Chicken Crunch','Rotisserie Celery Cucumber Cream','Season blended cottage cheese with dill and onion powder. Fold in diced chicken and celery. Pack cucumber separately and add just before eating.',5,'Lunch')
family('Steak Fajita Wrap','Steak Pepper Onion Wrap','Char peppers and onion with cumin. Warm sliced steak with the vegetables. Pack the filling separately and roll just before serving.',10,'Lunch')
family('Creamy Chicken & Broccoli Soup','Broccoli Stock Cream Chicken','Simmer broccoli in broth until very soft. Mash, add shredded chicken and heat through. Off heat stir in blended cheese and smoked paprika.',12,'Lunch')
family('Sausage & Pepper Pasta','Sausage Pepper Spaghetti Marinara','Brown sausage coins and sliced peppers. Add marinara, simmer for 5 minutes, then toss with hot spaghetti.',15,'Lunch')
family('Buffalo Chicken Celery Cups','Rotisserie Hot Cream Celery','Toss shredded chicken with buffalo sauce and blended cottage cheese. Spoon onto celery sticks using the same volume as chopped celery.',5,'Lunch',false)
family('Shrimp Alfredo Spaghetti','Shrimp Alfredo Spaghetti Broccoli','Warm sauce with garlic powder. Toss with hot spaghetti and broccoli, then fold in shrimp until hot.',8,'Lunch',false)
family('Chicken Tortilla Soup','Rotisserie Stock Salsa Wrap','Cut the tortilla into strips and crisp in a dry skillet. Simmer chicken, broth and salsa with cumin. Store strips separately and scatter on top at serving.',12,'Lunch')
family('Jalapeño Chicken Melt','Chicken Cream Jalapeno Cheddar','Mix chopped chicken with blended cottage cheese and jalapeño. Top with cheddar and broil in an oven-safe dish until bubbling.',10,'Lunch')
family('Garlic Artichoke Dip','Cream Artichoke Garlic Mozzarella','Chop artichokes. Mix with garlic and blended cottage cheese. Sprinkle with mozzarella and broil in an oven-safe dish until golden.',8,'Snack')
family('Cucumber Ranch Bites','Cucumber Cream Rotisserie','Slice cucumber into rounds. Mix minced chicken with blended cottage cheese and dried dill. Spoon onto cucumber just before eating.',5,'Snack',false)
family('Carrots & Whipped Ranch','Carrots Cottage','Whip the blended cheese with garlic powder, dried parsley and black pepper. Pack separately from carrot sticks.',3,'Snack')
family('Beef & Celery Soup','Beef Celery Carrots BeefStock','Simmer vegetables with broth, thyme and black pepper until tender. Add cooked beef and heat through.',18)
family('Chicken Alfredo Zucchini Boats','Chicken Zucchini Alfredo Mozzarella','Use the equivalent volume of halved zucchini. Scoop out the centers, chop and mix with chicken and sauce. Fill the boats, top with mozzarella and bake at 400°F until tender.',25)
family('Pepper Jack–Style Egg Bowl','Whites Cheddar Jalapeno Pepper','Sauté both peppers with a splash of water until tender. Add whites and stir until set. Fold in cheddar.',9,'Breakfast')

// Append only. Saved recipes refer to positions in this catalog.
// Estimates per listed portion. Keep milk quantities comparable with the original ¼ cup.
Object.assign(foods,{
 MilkOne:['¼ cup 1% milk',25.5,2.05,3.05,.6],
 MilkTwo:['¼ cup 2% milk',30.5,2,3,1.2],
 MilkWhole:['¼ cup whole milk',37.25,1.93,2.93,1.98],
 AlmondMilk:['¼ cup unsweetened almond milk',7.5,.25,.25,.625],
 SoyMilk:['¼ cup unsweetened soy milk',20,1.75,1,1],
 OatMilk:['¼ cup original oat milk',30,.75,4,1.25],
 Thigh:['4 oz cooked skinless chicken thigh',203,28,0,9],
 GroundTurkey:['4 oz cooked lean ground turkey',203,31,0,8],
 GroundBeef:['4 oz cooked 90% lean ground beef',245,30,0,13],
 BrownRice:['½ cup cooked brown rice',108,2.5,22.5,.9],
 CauliflowerRice:['½ cup cooked cauliflower rice',14,1,2.5,.3],
 RegularCheddar:['¼ cup shredded cheddar',114,7,1,9.4],
 WholeMozzarella:['¼ cup whole-milk mozzarella',85,6.3,.6,6.3],
 YogurtTwo:['1 cup plain 2% Greek yogurt',175,23,9,5],
 YogurtWhole:['1 cup plain whole-milk Greek yogurt',220,21,9,12],
 FullCottage:['1 cup blended 4% cottage cheese',220,25,9,10],
 RegularAlfredo:['¼ cup classic Alfredo sauce',100,2,3,9],
 WheatPasta:['¾ cup cooked whole-wheat pasta',131,5.6,28,.6],
 RegularBBQ:['2 tbsp original barbecue sauce',60,0,15,0]
})
