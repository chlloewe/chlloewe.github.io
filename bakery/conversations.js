// Each street greeting has replies that lead to different answers from the neighbor.
const BakeryConversation=(()=>{
 const replies=[
   [
     ['It’s the cinnamon rolls!', 'That explains it. I might follow my nose back to your bakery.'],
     ['What would you bake with it?', 'Apple crumble. My aunt always lets me steal a spoonful of the topping.'],
     ['I like vanilla better.', 'Then you’d love the little vanilla buns we have at home.']
   ],[
     ['Which flower will you pick?', 'A daisy! They doodle one in the corner of every note they write me.'],
     ['Add a little thank-you note.', 'Oh! I have a pencil. I’ll tuck the note under the ribbon.']
   ],[
     ['Can I see your sketch?', 'Look here. I drew the market first, then squeezed your bakery into the corner!'],
     ['Try drawing from the fountain.', 'Good idea. I could fit both awnings on the same page from there.'],
     ['Draw me waving from the door!', 'Deal! I’m leaving a little space by the door for your apron.']
   ],[
     ['What did you pack?', 'Strawberry sandwiches and enough lemonade for everyone. I hope!'],
     ['Save me a spot!', 'Of course. Look for the gingham blanket beside the fountain.']
   ],[
     ['What kind of apples?', 'Little pink ones. They’re tart enough to make my ears wiggle.'],
     ['Those would make a great pie.', 'With a star cut into the crust! I’ll save a few for baking.']
   ],[
     ['Window seat, coming right up.', 'Perfect. I love watching the neighbors hurry past with their shopping.'],
     ['Ever tried a strawberry shake?', 'Not yet! Maybe I’ll switch up my usual today.'],
     ['What goes well with matcha?', 'Something buttery. A warm biscuit is my favorite for dipping.']
   ],[
     ['Pippa is so thoughtful.', 'She even checks the handles before handing me my bag.'],
     ['Would you recommend Clover Market?', 'Absolutely. The shelves by the front always have something worth a look.']
   ]
 ];
 let dialog,body,choices,title;
 function bubble(speaker,line,key,player=false){
   const row=document.createElement('div');row.className='conversation-row'+(player?' player-line':'');
   const portrait=document.createElement('canvas');portrait.width=88;portrait.height=88;portrait.setAttribute('aria-hidden','true');
   const balloon=document.createElement('div');balloon.className='conversation-balloon';
   const by=document.createElement('strong');by.textContent=speaker;
   const words=document.createElement('p');words.textContent=line;
   balloon.append(by,words);row.append(portrait,balloon);body.append(row);
   window.drawMini(portrait,key);
 }
 function button(label,action){
   const b=document.createElement('button');b.type='button';b.textContent=label;b.onclick=action;choices.append(b);return b;
 }
 function open(name,line,key,topic){
   if(!dialog){
     dialog=document.createElement('dialog');dialog.className='street-conversation';
     dialog.setAttribute('aria-labelledby','conversation-name');
     dialog.innerHTML='<h2 id="conversation-name" class="sr"></h2><div class="conversation-lines" aria-live="polite"></div><div class="conversation-options" role="group" aria-label="Your replies"></div>';
     document.body.append(dialog);body=dialog.querySelector('.conversation-lines');choices=dialog.querySelector('.conversation-options');title=dialog.querySelector('h2');
   }
   title.textContent='Talking with '+name;body.replaceChildren();choices.replaceChildren();bubble(name,line,key);
   for(const [answer,reaction] of replies[topic]||replies[0]){
     button(answer,()=>{
       choices.replaceChildren();bubble('You',answer,state.avatar,true);bubble(name,reaction,key);
       button('Back to the street',()=>dialog.close()).focus();
     });
   }
   dialog.showModal();
 }
 return {open};
})();
