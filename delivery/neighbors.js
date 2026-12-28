const homes=[
  [12,372,'The first house on the west block.'],
  [14,1002,'One door east of No. 12.'],
  [16,1658,'Two numbers after No. 14.'],
  [18,4370,'The first house on the east block.'],
  [20,5000,'Between Nos. 18 and 22.'],
  [22,5660,'The last door on the east block.']
];
const rosters={
  maple:[
    ['dot','Dot','Calico gardener','lemon','Marigold seed packet'],
    ['pip','Pip','Book-loving bunny','cake','Pressed-flower bookmark'],
    ['wren','Wren','Corgi dancer','swirl','Ribbon rosette'],
    ['bruno','Bruno','Bear woodworker','croissant','Hand-carved acorn'],
    ['lou','Lou','Raccoon photographer','turnover','Butterfly print'],
    ['miso','Miso','Cat painter','macaron','Pocket watercolor']
  ],
  snow:[
    ['lumi','Lumi','Snowy owl astronomer','flake-cookie','Pocket star chart'],
    ['kit','Kit','Arctic fox skier','cocoa-bun','Painted ski charm'],
    ['nori','Nori','Penguin skater','macaron','Silver skate ribbon'],
    ['fenn','Fenn','Reindeer lantern maker','berry-braid','Paper lantern'],
    ['polar','Polar','Polar bear ice fisher','croissant','Wooden fish float'],
    ['yuki','Yuki','Snow hare quilter','bun','Snowflake quilt square']
  ],
  farm:[
    ['clover','Clover','Calf gardener','corn-muffin','Pressed clover'],
    ['cricket','Cricket','Field mouse miller','oat-scone','Tiny flour scoop'],
    ['nell','Nell','Goat cheesemaker','croissant','Picnic napkin'],
    ['peaches','Peaches','Pig orchard keeper','apple-pie','Orchard blossom pin'],
    ['rye','Rye','Rooster fiddler','swirl','Handwritten fiddle tune'],
    ['thistle','Thistle','Sheep weaver','eclair','Woven wristband']
  ],
  sea:[
    ['pearl','Pearl','Seal shell collector','shell-cake','Spiral shell'],
    ['gulliver','Gulliver','Seagull sailor','salt-financier','Sailor’s knot charm'],
    ['marina','Marina','Sea otter boat mender','swirl','Painted boat peg'],
    ['finn','Finn','Puffin lighthouse keeper','citrus-wheel','Lighthouse postcard'],
    ['shelly','Shelly','Turtle beach botanist','eclair','Sea grass print'],
    ['coral','Coral','Pelican parasol seller','cake','Mini paper parasol']
  ]
};
const neighborsByStreet=Object.fromEntries(Object.entries(rosters).map(([street,cast])=>[street,
  cast.map(([id,name,role,favorite,gift],i)=>{
    const [number,x,clue]=homes[i];
    return {id,name,role,favorite,gift,number,x,clue,street};
  })
]));
const allNeighbors=Object.values(neighborsByStreet).flat();
function streetNeighbors(){return neighborsByStreet[state.street]}

const grudgingHandoffs={
  dot:'Hmm. We see that one differently. Set my parcel down by the pots, please.',
  pip:'I think you skipped a detail. Still, my pastry is here. I’ll take it.',
  wren:'We missed a beat there. The order looks right, though. Thanks.',
  bruno:'Hmph. Give me a second to put down my tools. Yes, I’ll take the parcel.',
  lou:'That wasn’t the picture I had in mind. But the label has my name on it. Thanks.',
  miso:'That conversation went a little sideways. The pastries look right, though. I’ll take them.',
  lumi:'Hmm. I think we read that differently. My order looks right. Pass it here, please.',
  kit:'Bit of a bumpy run, huh? At least my pastry made it. I’ll take that.',
  nori:'Oof. We were hardly in step. But yes, that parcel is mine. Thank you.',
  fenn:'Hmph. Let me put my lantern down. I’ll take my order now.',
  polar:'Well, that chat gave me a chill. I’ll take my pastry all the same.',
  yuki:'I think we crossed our threads. The parcel is right, though. I’ll take it.',
  clover:'Hmm. That isn’t quite what I asked. Leave my order by the watering can, please.',
  cricket:'We got a little tangled in the details. But the order adds up. I’ll take it.',
  nell:'Oh, crumbs. I wanted you to listen a little closer. The parcel is mine, thank you.',
  peaches:'Hmph. Let’s leave it there. That’s my order, so I’ll take it.',
  rye:'We played that one in different keys. Still, that’s my parcel. Hand it over, please.',
  thistle:'Well, a few crossed threads there. At least you brought the right parcel. Thanks.',
  pearl:'Hmm. I’m a little put out. But the order is right, and I’ll take it.',
  gulliver:'We weren’t quite on the same course. That parcel is mine, though. Thanks.',
  marina:'Hmph. I’d have liked a closer listen. Set the pastries on my workbench, please.',
  finn:'I think my meaning got lost in the fog. The order’s correct. I’ll take it.',
  shelly:'Hmm. I explained that rather carefully. Well, the pastries are mine. Thank you.',
  coral:'That put a little cloud over my morning. Still, the order looks right. I’ll take it.'
};
