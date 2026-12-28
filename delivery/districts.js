const streets=[
  {id:'maple',name:'Maple Lane',price:0,art:'lane.webp',east:'lane-east.webp',note:'A quiet cobblestone route through the neighborhood.'},
  {id:'snow',name:'Snowbell Row',price:65,art:'snow-lane.webp',note:'Weave between snowbanks on the upper and lower path.'},
  {id:'farm',name:'Clover Fields',price:90,art:'farm-lane.webp',note:'Hay carts roll across the lane. Time your crossing or go around.'},
  {id:'sea',name:'Shellwater Quay',price:120,art:'sea-lane.webp',note:'Tide pools swell and recede. Cross at low tide or stay inland.'}
];
const venues=[
  {id:'library',name:'Library',x:2372},
  {id:'grocery',name:'Produce market',x:3000},
  {id:'emporium',name:'Bakery shop',x:3658}
];
function currentStreet(){return streets.find(s=>s.id===state.street)||streets[0]}
function owns(item){return item.district?state.owned.includes(item.district):!item.price||state.owned.includes(item.id)}
