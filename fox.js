const fabric=[['#213c53','#38728a','#82d3de'],['#533252','#be4657','#ff9677'],['#114445','#108776','#73efae'],['#432a71','#8060d7','#d1adff'],['#884039','#eb9435','#fff59f'],['#115577','#21bcb9','#d5fff3'],['#401b44','#a52253','#ffc4af']]
function fox([coat,hat,wand,pet],slot=-1,stage=false){
const [s,m,l]=fabric[coat],ink='#191e35',sun='#ffce61',ice='#9cfbf3',white='#ffefd2'
let art=''
function p(c,d){art+='<path fill="'+c+'" d="'+d+'"/>'}
function r(c,x,y,w,h){p(c,'M'+x+' '+y+'h'+w+'v'+h+'h-'+w+'Z')}
function star(x,y,c){r(c,x-1,y,3,1);r(c,x,y-1,1,3)}
function sprite(x,y,rows,pal){rows.split('/').forEach((row,j)=>{for(let i=0;i<row.length;i++)if(pal[row[i]])r(pal[row[i]],x+i,y+j,1,1)})}
if(stage){
p('#172739','M5 51h9v-1h27v1h8v2h-4v1H9v-1H5Z')
p('#376469','M8 50h6v-1h26v1h6v2H8Z')
r('#162736',15,50,24,2)
}
if(slot<0||slot===0){
p(ink,'M19 48H9v-2H6v-3H4V32h3v2h4v2h4v2h4Z')
p('#c75b30','M18 46h-8v-2H8v-2H6v-7h2v2h3v1h4v2h3Z')
p(white,'M6 35h2v2h3v2H9v3H6Z')
r('#ff9740',11,39,4,3)
p(ink,'M17 29h19v3h3v5h2v9h-5v5h-9v-5h-3v5h-9v-6h-3v-6h2v-6h3Z')
r('#854634',17,45,5,4);r('#854634',29,45,5,4);r('#db8a51',17,47,3,1);r('#db8a51',31,47,3,1)
p(s,'M18 31h17v3h2v5h2v5H14v-5h2v-4h2Z')
p(m,'M20 31h14v5h2v7H17v-6h3Z')
r(l,17,42,19,1);r(s,23,34,6,9);r(ink,19,39,16,2);r(sun,24,38,5,4);r('#974533',25,39,3,2)
r(ink,15,37,5,5);r('#c15b33',15,38,4,3);r('#ffab5d',16,38,3,1)
r(ink,35,35,6,6);r('#f39245',36,36,4,4)
p(l,'M17 30h18v3h-3v2h-4v2h-4v-2h-4v-2h-3Z')
r(sun,25,33,3,3);r(white,26,33,1,1)
if(coat===1){r('#ffce61',19,35,2,2);r('#ffce61',32,35,2,2)}
if(coat===2){p(ice,'M17 34h4v1h-2v2h-2ZM34 33h4v3h-2v-2h-2Z')}
if(coat===3){star(20,36,white);star(33,38,white);r(l,15,43,3,3);r(l,35,43,4,3)}
if(coat===5){for(let x of [18,31]){r(ice,x,36,3,1);r(white,x+1,35,2,1);r(l,x,43,3,3)}}
if(coat===6){p('#781933','M12 46v-6h3v-6h5v9h-3v4h-3v-2ZM33 34h5v5h2v7h-3v-2h-3Z');star(20,37,sun);star(32,36,sun);r(sun,24,41,5,2)}
if(coat===4){p(sun,'M13 38v-5h3v-2h5v5h-4v2ZM32 31h6v2h2v3h-6Z');r(white,16,33,4,1);r(white,33,32,4,1);r(ice,25,39,3,2)}
}
if(slot<0||slot===1){
p(ink,'M11 7h4v2h3v2h3v2h3v-2h5v2h3v-2h3V9h3V7h4v14h-2v2h3v3h-3v2h-4v2h-4v2H20v-2h-4v-2h-4v-2H9v-3h3v-3h-1Z')
p('#ce5b32','M13 10h2v1h2v2h3v2h13v-2h3v-2h2v-1h2v9h-2v5h2v1h-4v3H17v-2h-4v-2h2v-5h-2Z')
p('#ff9435','M14 11h2v2h2v2h4v1h2v-2h2v-2h2v3h6v-1h3v-2h2v6h-2v6h-3v3H18v-3h-3v-6h-1Z')
p('#672f3a','M14 13h1v2h2v2h2v1h-5ZM38 13h-1v2h-2v2h-2v1h5Z')
r('#ffb655',21,16,7,2);r('#ffcc68',22,15,4,1)
p(white,'M13 24h6v1h4v-1h2v-1h3v1h2v1h5v-1h5v1h-3v2h-3v1h-3v2H21v-2h-3v-1h-3v-2h-2Z')
r('#f8c298',21,29,10,1)
for(let x of [19,30]){r(ink,x,20,4,5);r(white,x,20,2,2);r('#76423b',x+2,24,2,1);r('#8f4029',x,18,4,1)}
r(ink,25,25,3,2);r(ink,26,27,1,1)
if(hat===1){for(let x of [17,29]){r(ink,x,19,7,1);r(ink,x-1,20,1,5);r(ink,x+7,20,1,5);r(ink,x,25,7,1);r(ice,x,20,1,2)}r(ink,25,21,3,1)}
if(hat===2){r('#692e3a',13,15,27,3);r('#d64c4f',14,15,25,2);r(sun,24,14,5,4);r('#fa6456',39,14,6,2);r('#fa6456',44,12,3,2)}
if(hat===3){p(ink,'M9 15h6v-3h4V9h3V5h5V3h8v2h-3v4h3v3h3v3h5v3H9Z');p('#7750bb','M15 15h3v-2h3V9h3V6h6v4h3v4h3v2H15Z');r('#b792ff',11,16,30,1);r(sun,19,13,16,2);star(27,10,white)}
if(hat===5){r('#643643',14,14,25,3);for(let x of [17,27]){r(ink,x,11,9,7);r(sun,x+1,12,7,5);r('#288297',x+2,13,5,3);r(ice,x+3,13,2,2)}}
if(hat===6){p('#4375b8','M15 17V7l7 5 4-9 5 9 7-5v10Z');p(ice,'M17 16v-6l6 4 3-9 4 9 6-4v6Z');star(26,3,white);r('#8354eb',25,13,3,4)}
if(hat===4){p(ink,'M17 7h3v2h4V6h2V4h2v3h2v3h3V8h3v9H17Z');p(sun,'M18 9h1v2h6V8h1V6h1v3h2v2h5V9h1v7H18Z');r('#fb8a35',19,14,15,2);r(ice,25,11,3,4);star(27,3,white)}
}
if(slot===2||slot<0){
if(wand){
r(ink,40,28,3,22);r('#bc7850',41,29,1,20);r(sun,40,44,3,2)
if(wand===1){r(ink,38,26,7,9);r(sun,39,27,5,7);r(white,40,28,3,4);r('#ed8630',41,30,1,3)}
if(wand===2){sprite(37,23,'...kkk.../..klllk../.klwwllk./.klwlmmk./..klmmk../...kmk.../..ggggg../....g....',{k:ink,l:ice,m:'#188fb3',w:white,g:sun})}
if(wand===3){sprite(37,23,'...gggg../..gwg..../.gwg...../.gwg..w../.gwg...../..gwgg.g./...gggg../....g....',{g:sun,w:white});star(44,25,white)}
if(wand===5){sprite(37,23,'..rr.rr../.rwwrrrr./.rrrwwrr./..rrrrr../...rrr.../.gg.r.gg./..ggggg..',{r:'#ff6183',w:'#ffdcdf',g:'#60efaf'})}
if(wand===6){p('#818eef','M33 21l8 3 8-3v10l-8-3-8 3Z');r(ice,33,21,2,10);r(ice,47,21,2,10);star(41,26,white);r(sun,40,22,3,2)}
if(wand===4){star(41,26,white);for(let i=0;i<4;i++){r(sun,41-i,22+i,1+2*i,1);r(sun,41-i,30-i,1+2*i,1)}r('#ef6452',40,25,3,3);star(41,26,white);star(46,21,sun);star(36,30,sun)}
}else if(slot===2){r('#cfdae2',38,35,7,2)}
}
if(slot===3||slot<0){
if(pet){
let a=[0,'#52db96','#70ccff','#bf8cff','#ffb54a','#c8abff','#fb6446'][pet]
let shape=['','...g.g.../....g..../..kkkkk../.kaaaaak./kawaaaaak/kakaaakak/kaaaaaaak/.kkkkkkk.','..k...k../.kakkkak./.kaaaaak./kawaaaawk/kawka kawk/.kaaaaak./..kkkkk../..g...g..'.replace(' ', 'a'),'...aaa.../..awaaa../.awaaaaa./.akaaaka./.aaaaaaa./.aa.a.aa./.a.....a./.........','k...g...k/ak.ggg.ka/aakaaakaa/.kaaaaak./..kwgwk../.kaaaaak./..kgggk../...k.k...','k.......k/ak.....ka/aakkkkkaa/akaaaaaka/aagaaagaa/aaaawaaaa/.aaaaaaa./..ka.ak..','g..a...g./agaaaaga./.aaaaaaa./.akaaaka./.agaaaga./..aaaaa../..g..ag../......aa.'][pet]
art+='<g class="buddy">';sprite(2,20,shape,{g:sun,k:ink,w:white,a});art+='</g>'
}else if(slot===3)r('#cfdae2',3,23,7,2)
}
return '<svg class="foxy" style="filter:'+journal.filter()+'" aria-hidden="true" viewBox="'+(['10 28 33 26','7 1 40 33','30 18 23 34','0 17 13 14'][slot]||'0 0 52 56')+'" shape-rendering="crispEdges">'+art+'</svg>'
}
