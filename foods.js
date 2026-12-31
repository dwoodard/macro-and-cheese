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
