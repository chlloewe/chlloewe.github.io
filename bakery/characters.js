(() => {
  'use strict';
  const roster = [
    ['miso','Miso','Calico cat','A picnic cake, please!'],
    ['pip','Pip','Rabbit','My book club is meeting today!'],
    ['bean','Bean','Bear','I promised my band a cake after practice!'],
    ['mochi','Mochi','Snow cat','It’s my best friend’s birthday!'],
    ['otter','Ollie','Otter','We’re sharing treats by the river!'],
    ['deer','Fern','Deer','I walked here through the flower meadow!'],
    ['fox','Clover','Fox','Something sweet for the woodland market!'],
    ['panda','Bao','Panda','I’m bringing treats to pottery club!'],
    ['lamb','Poppy','Lamb','It’s my turn to bring treats!'],
    ['raccoon','Maple','Raccoon','I’m taking a break from the market!'],
    ['corgi','Biscuit','Corgi','Something for the walking club, please!'],
    ['frog','Cress','Tree frog','We’ve got a lily-pad picnic after school!'],
    ['axolotl','Lottie','Axolotl','I saved the window seat for my bestie!'],
    ['duck','Peaches','Duckling','A little something for our pond party!'],
    ['penguin','Tux','Penguin','Ice-skating practice made me so hungry!'],
    ['hedgehog','Bramble','Hedgehog','Is there room for a cake in my sketch bag?'],
    ['redpanda','Chai','Red panda','My dance crew is on a break!'],
    ['koala','Euca','Koala','I found a perfect picnic tree!'],
    ['capybara','Yuzu','Capybara','My spa-day snacks need a little something sweet!'],
    ['mouse','Fig','Mouse','My sewing club is hemming our first aprons today!'],
    ['seal','Pearl','Seal','I swam all the way from the cove for cake!'],
    ['owl','Oona','Owl','I brought a star atlas for our late-night picnic!'],
    ['tiger','Suki','Tiger','My jazz quartet has a gig after dessert!'],
    ['beaver','Cedar','Beaver','We finished the footbridge! This cake is for the whole crew.'],
    ['bat','Luna','Bat','I just woke up for my moonlight violin lesson!'],
    ['alpaca','Floss','Alpaca','I spun a new skein of yarn in these very colors!'],
    ['badger','Basil','Badger','My mushroom club is stopping here after our hike!']
  ];
  const animals={},guests={};
  for(const [key,name,species,line] of roster){
    animals[key]=species;
    guests[key]={name,species:species.toLowerCase(),line};
  }
  const newKeys=['frog','axolotl','duck','penguin','hedgehog','redpanda','koala','capybara'];
  const opening=['miso','pip','bean','mochi','miso'];
  const regulars=['frog','otter','axolotl','duck','deer','penguin','hedgehog','pip','redpanda','koala','mochi','capybara','bean','miso'];
  const unlocks=new Set(['fox','panda','lamb','raccoon','corgi','mouse','seal','owl','tiger','beaver','bat','alpaca','badger']);
  function guestAt(n,owned=[]){
    const invited=owned.filter(k=>unlocks.has(k));
    if(invited.length&&n%2===0)return invited[Math.floor(n/2)%invited.length];
    return opening[n]??regulars[(n-opening.length)%regulars.length];
  }
  window.BakeryCharacters={guests,animals,newKeys,guestAt};
})();
