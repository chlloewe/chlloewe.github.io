(() => {
  'use strict';
  const machines = {
    oven: {name:'Convection oven', icon:'🍞', condition:'each perfect order', tiers:[
      {day:2,price:260,bonus:8}, {day:4,price:560,bonus:17}, {day:7,price:1050,bonus:32}, {day:13,price:2150,bonus:53}, {day:21,price:3900,bonus:84}
    ]},
    mixer: {name:'Stand mixer', icon:'🍰', condition:'each perfect order', tiers:[
      {day:2,price:240,bonus:7}, {day:5,price:620,bonus:19}, {day:8,price:1200,bonus:38}, {day:14,price:2350,bonus:61}, {day:22,price:4200,bonus:96}
    ]},
    espresso: {name:'Espresso bar', icon:'☕', condition:'each perfect order with a drink', tiers:[
      {day:3,price:280,bonus:10}, {day:5,price:650,bonus:24}, {day:8,price:1150,bonus:43}, {day:15,price:2550,bonus:70}, {day:23,price:4500,bonus:109}
    ]}
  };

  const recipes = {
    oven:[
      {key:'honeyBun',name:'Honey bunny bun',actions:['Shape the bunny ears','Brush with honey','Bake the bun']},
      {key:'cherryDanish',name:'Cherry blossom Danish',actions:['Fold the pastry','Spoon in cherries','Bake until golden']},
      {key:'moonCroissant',name:'Moonbeam croissant',actions:['Roll the crescent','Glaze the dough','Bake the croissant']},
      {key:'cardamomKnot',name:'Cardamom ribbon knot',actions:['Roll out the dough','Spread cardamom butter','Twist the ribbons','Bake the knot']},
      {key:'chouxRing',name:'Praline choux wreath',actions:['Pipe the pastry ring','Bake until golden','Fill with praline cream','Scatter toasted almonds']}
    ],
    mixer:[
      {key:'berryMousse',name:'Berry cloud mousse',actions:['Pour berry purée','Whisk the cream','Pipe the mousse']},
      {key:'lemonCloud',name:'Lemon cloud parfait',actions:['Zest the lemon','Whip the cream','Layer the parfait']},
      {key:'peachPavlova',name:'Peach petal pavlova',actions:['Whip the meringue','Nest the cream','Arrange peach petals']},
      {key:'yuzuCheesecake',name:'Yuzu cloud cheesecake',actions:['Crush the biscuit base','Beat the cream cheese','Fold in yuzu curd','Chill the cheesecake']},
      {key:'montBlanc',name:'Chestnut Mont Blanc',actions:['Whisk the cream','Fill the meringue nest','Pipe the chestnut ribbons','Dust with icing sugar']}
    ],
    espresso:[
      {key:'mapleLatte',name:'Maple oat latte',actions:['Pull espresso','Steam oat milk','Swirl maple syrup']},
      {key:'roseMocha',name:'Rose velvet mocha',actions:['Pull espresso','Stir in cocoa','Pour rose milk']},
      {key:'starAffogato',name:'Vanilla star affogato',actions:['Scoop vanilla gelato','Pull espresso','Pour over gelato']},
      {key:'orangeEspresso',name:'Orange cream espresso',actions:['Zest the orange','Pull espresso','Whip citrus cream','Float the cream']},
      {key:'pistachioVienna',name:'Viennese pistachio coffee',actions:['Grind the coffee','Pull a double espresso','Pipe pistachio cream','Shave dark chocolate']}
    ]
  };
  function specialties(state,place){
    return Object.entries(recipes).flatMap(([machine,items])=>items.slice(0,level(state,place,machine)).map(item=>({...item,machine,group:machine==='espresso'?'drink':'dessert'})));
  }
  function bakeDuration(state,place,duration){
    let standard=0,advanced=0;
    for(const id of Object.keys(machines)){
      const installed=level(state,place,id);
      standard+=Math.min(installed,3);advanced+=Math.max(installed-3,0);
    }
    return duration*(1-Math.min(.55,standard*.08)-advanced*.025);
  }
  function level(state,place,id){
    const value=state.equipment?.[place]?.[id];
    return Number.isInteger(value) && value>=0 && value<=machines[id].tiers.length ? value : 0;
  }
  function bonus(state,place,ticket){
    let coins=0;
    for(const [id,machine] of Object.entries(machines)){
      if(id==='espresso'&&!ticket?.drink)continue;
      coins+=machine.tiers[level(state,place,id)-1]?.bonus||0;
    }
    return coins;
  }

  let game,changed,dialog,trigger;
  function purchase(id,expectedLevel){
    const machine=machines[id];
    if(!game.inKitchen||!machine||level(game,game.place,id)!==expectedLevel)return;
    const next=machine.tiers[expectedLevel];
    if(!next||game.day<next.day||game.coins<next.price)return;
    game.coins-=next.price;
    game.equipment??={};
    game.equipment[game.place]??={};
    game.equipment[game.place][id]=expectedLevel+1;
    changed();
    dialog.querySelector('.equipment-message').textContent=machine.name+' tier '+(expectedLevel+1)+' installed.';
    const button=dialog.querySelector('[data-machine="'+id+'"]');
    if(button&&!button.disabled)button.focus();else dialog.querySelector('.equipment-close').focus();
  }
  function paint(){
    dialog.querySelector('.equipment-balance').textContent=game.coins+' coins';
    dialog.querySelector('.equipment-where').textContent=document.querySelector('#kitchen-location').textContent;
    const list=dialog.querySelector('.equipment-list');
    list.replaceChildren(...Object.entries(machines).map(([id,machine])=>{
      const owned=level(game,game.place,id);
      const next=machine.tiers[owned];
      const installed=machine.tiers[owned-1]?.bonus||0;
      const card=document.createElement('article');
      card.className='equipment-card';
      card.innerHTML='<span class="equipment-icon" aria-hidden="true">'+machine.icon+'</span><div class="equipment-details"><h3>'+machine.name+'</h3><p>Tier '+owned+' of '+machine.tiers.length+' · +'+installed+' base coins for '+machine.condition+'</p></div>';
      if(next){
        const description=document.createElement('p');
        description.className='equipment-next';
        description.textContent='Unlock '+recipes[id][owned].name+' and earn +'+next.bonus+' base coins for '+machine.condition+'. Staff baking time is '+Math.round(bakeDuration({...game,equipment:{[game.place]:{...game.equipment?.[game.place],[id]:owned+1}}},game.place,100))+'% of the original time.';
        const preview=document.createElement('canvas');preview.className='equipment-recipe';preview.setAttribute('aria-hidden','true');
        description.prepend(preview);window.BakeryMenu.art(preview,recipes[id][owned].key);
        const button=document.createElement('button');button.type='button';button.dataset.machine=id;
        button.disabled=game.day<next.day||game.coins<next.price;
        const price=next.price.toLocaleString('en-US')+' coins';
        button.textContent=game.day<next.day?'Day '+next.day+' · '+price:(owned?'Upgrade':'Install')+' · '+price;
        button.setAttribute('aria-label',machine.name+' tier '+(owned+1)+', '+button.textContent);
        button.onclick=()=>purchase(id,owned);
        card.append(description,button);
      }else{
        const complete=document.createElement('p');complete.className='equipment-next';complete.textContent='Fully upgraded';card.append(complete);
      }
      return card;
    }));
  }
  function render(state,onChange){
    game=state;changed=onChange;
    if(!trigger){
      trigger=document.createElement('button');trigger.type='button';trigger.className='equipment-open';
      trigger.textContent='Kitchen upgrades';trigger.setAttribute('aria-haspopup','dialog');
      document.querySelector('.kitchen-nav').append(trigger);
      dialog=document.createElement('dialog');dialog.className='equipment-panel';dialog.setAttribute('aria-labelledby','equipment-title');
      dialog.innerHTML='<div class="equipment-header"><div><small class="equipment-where"></small><h2 id="equipment-title">Kitchen upgrades</h2></div><button type="button" class="equipment-close" aria-label="Close kitchen upgrades">×</button></div><div class="equipment-budget">Kitchen budget <strong class="equipment-balance"></strong></div><div class="equipment-list"></div><p class="equipment-message" role="status"></p>';
      document.body.append(dialog);
      dialog.querySelector('.equipment-close').onclick=()=>dialog.close();
      trigger.onclick=()=>{dialog.querySelector('.equipment-message').textContent='';paint();dialog.showModal();};
    }
    if(dialog.open)paint();
  }
  window.BakeryEquipment={render,bonus,bakeDuration,specialties,recipes,machines};
  window.BakeryMenu?.registerSpecialties?.();
})();
