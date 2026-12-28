/* Editable isometric city district illustrations. All art is inline SVG, with no external assets. */
const worldCity=(()=>{
 const P=(u,v,z=0)=>[110+(u-v)*.90,60+(u+v)*.44-z]
 const xy=(u,v,z=0)=>P(u,v,z).map(n=>n.toFixed(2)).join(',')
 const poly=(points,fill,stroke='#102938',sw=.7)=>'<polygon points="'+points.map(p=>xy(...p)).join(' ')+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+sw+'" stroke-linejoin="round"/>'
 const line=(a,b,color,width=1,dash='')=>'<path d="M'+xy(...a)+'L'+xy(...b)+'" fill="none" stroke="'+color+'" stroke-width="'+width+'" stroke-linecap="round"'+(dash?' stroke-dasharray="'+dash+'"':'')+'/>'
 const flat=(u,v,w,d,z,color,stroke='none')=>poly([[u,v,z],[u+w,v,z],[u+w,v+d,z],[u,v+d,z]],color,stroke,.55)
 const colors={teal:['#588e99','#32596a','#244151'],blue:['#738fa6','#49677e','#344d64'],ice:['#9ec6c8','#5a8b94','#3d6674'],slate:['#547487','#345363','#244052'],green:['#609c88','#396b67','#285053'],metal:['#9eb1b9','#617b87','#3c5a68'],gold:['#d3a66f','#97754f','#69513f']}
 function box(u,v,w,d,h,c='teal',base=0){
  const [roof,left,right]=Array.isArray(c)?c:colors[c],z=base+h
  return poly([[u,v+d,base],[u+w,v+d,base],[u+w,v+d,z],[u,v+d,z]],left)+poly([[u+w,v,base],[u+w,v+d,base],[u+w,v+d,z],[u+w,v,z]],right)+flat(u,v,w,d,z,roof,'#18394a')
 }
 function windows(u,v,w,d,h,rows=3,cols=4,base=0,light='#85cfce'){
  let out='',wh=Math.min(4.5,h/(rows+2)),ww=Math.max(2.5,w/(cols+2)-1.4),dw=Math.max(2.5,d/(cols+2)-1.4)
  for(let r=0;r<rows;r++){
   const z=base+6+r*(h-10)/rows
   for(let j=0;j<cols;j++){
    const a=u+4+j*(w-7)/cols, b=v+4+j*(d-7)/cols
    if(a+ww<=u+w-1)out+=poly([[a,v+d+.08,z],[a+ww,v+d+.08,z],[a+ww,v+d+.08,z+wh],[a,v+d+.08,z+wh]],(j+r)%4===0?'#d9b677':light,'none')
    if(b+dw<=v+d-1)out+=poly([[u+w+.08,b,z],[u+w+.08,b+dw,z],[u+w+.08,b+dw,z+wh],[u+w+.08,b,z+wh]],(j+r)%4===1?'#8fb7ca':'#497d8d','none')
   }
  }return out
 }
 function building(u,v,w,d,h,c='teal',rows=3,cols=4,base=0){
  return box(u,v,w,d,h,c,base)+windows(u,v,w,d,h,rows,cols,base)
 }
 function cylinder(u,v,r,h,c='metal',base=0){
  const p=P(u,v),[roof,left,right]=colors[c],y1=p[1]-base,y2=y1-h,rx=r*1.17,ry=r*.55
  return '<path d="M'+(p[0]-rx)+' '+y1+'V'+y2+'A'+rx+' '+ry+' 0 0 1 '+(p[0]+rx)+' '+y2+'V'+y1+'A'+rx+' '+ry+' 0 0 1 '+(p[0]-rx)+' '+y1+'Z" fill="'+left+'" stroke="#193b4a" stroke-width=".7"/><path d="M'+p[0]+' '+y2+'v'+h+'" stroke="'+right+'" stroke-width="1.2"/><ellipse cx="'+p[0]+'" cy="'+y2+'" rx="'+rx+'" ry="'+ry+'" fill="'+roof+'" stroke="#244858" stroke-width=".7"/><ellipse cx="'+p[0]+'" cy="'+(y2-1)+'" rx="'+(rx*.6)+'" ry="'+(ry*.6)+'" fill="none" stroke="#b3d4d7" stroke-width=".7"/>'
 }
 function tree(u,v,size=1){
  const [x,y]=P(u,v),r=4*size
  return '<path d="M'+x+' '+y+'v-'+(7*size)+'" stroke="#7b6f50" stroke-width="1.2"/><ellipse cx="'+(x+1)+'" cy="'+(y-2)+'" rx="'+r+'" ry="'+(r*.4)+'" fill="#122629" opacity=".8"/><circle cx="'+x+'" cy="'+(y-8*size)+'" r="'+r+'" fill="#37796b" stroke="#24534d" stroke-width=".5"/><circle cx="'+(x-1.1)+'" cy="'+(y-9*size)+'" r="'+(r*.45)+'" fill="#71ad91"/>'
 }
 function lamp(u,v,z=8){
  return line([u,v,0],[u,v,z],'#96b2bd',.75)+line([u,v,z],[u+2,v,z],'#c9e8d9',1.3)
 }
 function tile(park=false){
  return '<ellipse cx="110" cy="142" rx="86" ry="15" fill="#06131e" opacity=".78"/>'+box(1,1,98,98,4,['#3b5961','#1c3543','#243f4b'],-4)+flat(2,2,96,96,.1,park?'#294c49':'#354c57','#5b7f85')+flat(7,7,86,86,.2,'#29434d','#54717a')+
  [[6,6],[91,6],[6,91],[91,91]].map(([u,v])=>flat(u,v,3,3,.3,'#83d8c6')).join('')+
  line([10,96,.2],[90,96,.2],'#6b9299',.75)+line([96,10,.2],[96,90,.2],'#6b9299',.75)
 }
 function pavement(u,v,w,d){return flat(u,v,w,d,.5,'#465d65','#668187')}
 function pathStrip(u,v,w,d){return flat(u,v,w,d,.5,'#52676c','#627c7f')}
 function truck(u,v,rot=false,c='blue'){
  if(!rot){
   return box(u,v,20,8,7,'metal')+box(u+20,v,7,8,5,c)+flat(u+21,v+1,4,6,5.1,'#99c9dd')+flat(u+2,v+.7,16,6.6,7.2,'#c7d6d7')+line([u,v+8.1,2],[u+26,v+8.1,2],'#182630',1.4)
  }
  return box(u,v,8,20,7,'metal')+box(u,v+20,8,7,5,c)+flat(u+1,v+21,6,4,5.1,'#99c9dd')+flat(u+.7,v+2,6.6,16,7.2,'#c7d6d7')+line([u+8.1,v,2],[u+8.1,v+26,2],'#182630',1.4)
 }
 function container(u,v,w=20,d=10,c='blue',base=0){
  let out=box(u,v,w,d,7,c,base)
  for(let i=2;i<w;i+=3)out+=line([u+i,v+d+.1,base+1],[u+i,v+d+.1,base+6],'#284451',.5)
  return out
 }
 function shed(u,v,w,d,h,c='teal'){
  const [roof,left,right]=colors[c],ridge=h+10
  return poly([[u,v+d,0],[u+w,v+d,0],[u+w,v+d,h],[u+w/2,v+d,ridge],[u,v+d,h]],left)+poly([[u+w,v,0],[u+w,v+d,0],[u+w,v+d,h],[u+w,v,h]],right)+poly([[u,v,h],[u+w/2,v,ridge],[u+w/2,v+d,ridge],[u,v+d,h]],roof)+poly([[u+w/2,v,ridge],[u+w,v,h],[u+w,v+d,h],[u+w/2,v+d,ridge]],'#729eab')+
   line([u+w/2,v,ridge+.2],[u+w/2,v+d,ridge+.2],'#a2c6cb',.8)+
   Array.from({length:Math.max(1,Math.floor(w/11))},(_,j)=>{
    const x=u+3+j*11
    return poly([[x,v+d+.1,0],[x+8,v+d+.1,0],[x+8,v+d+.1,9],[x,v+d+.1,9]],'#203c4a','#a7bbc2',.55)+line([x,v+d+.2,3],[x+8,v+d+.2,3],'#628b98',.55)+line([x,v+d+.2,6],[x+8,v+d+.2,6],'#628b98',.55)
   }).join('')
 }
 function roofFan(u,v,r,z){
  const [x,y]=P(u,v,z),rx=r*1.1,ry=r*.5
  return '<ellipse cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="'+ry+'" fill="#1e3d4b" stroke="#a1bec3" stroke-width=".7"/><ellipse cx="'+x+'" cy="'+y+'" rx="'+(rx*.7)+'" ry="'+(ry*.7)+'" fill="#2b5965"/><path d="M'+(x-r*.65)+' '+y+'h'+(r*1.3)+'M'+x+' '+(y-r*.4)+'v'+(r*.8)+'" stroke="#95b5bb" stroke-width=".6"/>'
 }
 function warehouse(){
  return tile()+pavement(9,65,84,27)+line([10,70,.7],[90,70,.7],'#9fb5b8',.8,'3 3')+
   shed(10,9,38,53,22,'blue')+shed(52,13,34,48,20,'metal')+
   box(13,66,8,6,5,'gold')+box(22,67,7,6,4,'gold')+box(15,76,6,6,4,'gold')+
   truck(29,78,false,'teal')+truck(66,70,true,'blue')+lamp(7,70)+tree(92,88,.8)
 }
 function preparation(){
  return tile(true)+pavement(15,15,68,72)+
   building(15,10,53,34,33,'ice',3,5)+box(20,15,36,23,5,'green',33)+
   flat(22,17,30,18,38.2,'#1a4f5c','#b2d8d7')+
   Array.from({length:4},(_,i)=>line([24+i*7,17,38.4],[24+i*7,35,38.4],'#89c2c2',.7)).join('')+
   building(56,45,33,26,18,'teal',2,3)+cylinder(26,60,8,19,'metal')+cylinder(43,60,7,16,'green')+
   line([26,60,13],[43,60,13],'#a0c9bd',2)+line([43,60,13],[56,60,13],'#a0c9bd',2)+
   box(18,78,18,10,5,'blue')+box(40,78,14,10,5,'green')+tree(8,80,.8)+tree(91,91,.9)
 }
 function logistics(){
  let rail=pavement(10,60,84,35)
  for(let v of [72,82])rail+=line([8,v,.8],[92,v,.8],'#8aa5af',1.5)
  for(let u=10;u<94;u+=6)rail+=line([u,69,.7],[u,85,.7],'#857c65',1.05)
  return tile()+rail+
   building(12,10,39,35,25,'blue',2,4)+flat(17,15,28,20,25.2,'#416c81','#9bb9c2')+
   container(59,12,24,13,'gold')+container(59,27,24,13,'green')+container(59,42,24,13,'blue')+
   box(10,71,16,12,6,'slate')+container(12,72,12,9,'metal',6)+box(29,71,25,12,3,'slate')+container(30,72,22,10,'blue',3)+
   box(57,71,25,12,3,'slate')+container(58,72,22,10,'gold',3)+
   line([48,54,0],[48,54,39],'#d2b37d',2.2)+line([48,54,39],[74,54,39],'#c4a675',2.5)+line([48,54,20],[74,54,39],'#8b7c63',1.2)+line([74,54,39],[74,54,15],'#c9c5b3',.9)+
   flat(43,49,10,10,.9,'#9b815b')+tree(92,7,.8)
 }
 function office(){
  return tile(true)+pavement(12,10,78,80)+
   building(12,12,29,30,48,'blue',6,4)+box(21,19,12,10,5,'metal',48)+
   building(47,10,32,31,66,'ice',8,4)+flat(52,15,22,21,66.2,'#3f7184','#b9d1d6')+
   box(55,18,16,14,5,'slate',66)+line([63,25,71],[63,25,82],'#9cc5d3',1.35)+
   building(48,48,39,32,38,'teal',5,4)+flat(53,53,29,22,38.3,'#5c8f99','#b0d1d2')+
   pathStrip(13,50,27,35)+tree(16,54,1.1)+tree(30,57,.9)+tree(13,74,.9)+tree(85,89,.85)+
   box(31,83,9,6,3,'gold')+lamp(42,70)
 }
 function automation(){
  let out=tile()+pavement(9,9,82,82)+
   building(12,10,63,38,25,'metal',2,5)
  for(let j=0;j<4;j++){const u=14+j*14;out+=poly([[u,12,25],[u+12,12,32],[u+12,44,32],[u,44,25]],'#7fa5b1','#2c5363')+poly([[u+12,12,32],[u+13,12,25],[u+13,44,25],[u+12,44,32]],'#274f63')}
  out+=cylinder(79,20,5,39,'slate')+cylinder(83,34,4,32,'metal')+
   box(16,57,58,16,5,'slate')+flat(19,59,52,12,5.2,'#87a5ab','#264752')
  for(let j=0;j<5;j++)out+=line([22+j*10,59,5.3],[22+j*10,71,5.3],'#3b5c66',.8)
  out+=box(28,62,7,7,5,'gold',5.2)+box(53,62,7,7,5,'green',5.2)
  out+=box(39,77,14,11,5,'blue')+line([46,81,5],[46,81,17],'#e1ba73',3)+line([46,81,17],[56,71,28],'#e1ba73',3)+line([56,71,28],[62,66,16],'#e1ba73',2.5)+line([62,66,16],[62,66,12],'#bdc9c9',1.1)+
   truck(68,78,false,'teal')+lamp(10,88)
  return out
 }
 function lab(){
  let out=tile(true)+pathStrip(6,43,86,17)+pathStrip(42,9,18,84)+
   building(10,12,30,35,22,'ice',2,4)+flat(13,15,24,28,22.2,'#4d8695','#9cc7ce')+
   building(59,11,29,34,22,'blue',2,4)+flat(62,14,23,28,22.2,'#416c88','#a3c2d0')+
   building(34,40,32,31,14,'green',1,4)+
   cylinder(50,52,13,8,'metal',14)
  const [x,y]=P(50,52,22)
  out+='<path d="M'+(x-15)+' '+y+'Q'+(x-12)+' '+(y-19)+' '+x+' '+(y-20)+'Q'+(x+12)+' '+(y-19)+' '+(x+15)+' '+y+'A15 6 0 0 1 '+(x-15)+' '+y+'Z" fill="#85b5c2" stroke="#315e75" stroke-width=".9"/><path d="M'+x+' '+(y-20)+'V'+(y+3)+'M'+(x-10)+' '+(y-12)+'Q'+x+' '+(y-7)+' '+(x+10)+' '+(y-12)+'" stroke="#d4e4e6" fill="none" stroke-width=".8"/>'
  out+=tree(17,68,1.1)+tree(26,78,.9)+tree(76,67,1)+tree(82,80,.9)+lamp(67,82)+lamp(34,83)
  return out
 }
 function dataCenter(){
  let out=tile()+pavement(8,8,84,84)+
   building(11,10,70,44,27,'slate',2,7)+flat(15,14,62,36,27.2,'#436778','#96b6c0')
  for(let u=24;u<73;u+=18)for(let v=22;v<47;v+=13)out+=roofFan(u,v,6.4,27.5)
  // Visible service lane and illuminated server cabinets in a cutaway pavilion.
  out+=box(13,63,70,22,3,'blue')
  for(let u=17;u<79;u+=13){
   out+=box(u,65,8,13,18,'slate',3)
   for(let z=6;z<20;z+=3)out+=line([u+1,78.1,z],[u+7,78.1,z],'#9bd8cc',.8)+line([u+8.1,66,z],[u+8.1,68,z],'#e6c782',.7)
  }out+=line([12,62,0],[12,62,23],'#8cabb7',1)+line([84,62,0],[84,62,23],'#8cabb7',1)+line([12,62,23],[84,62,23],'#8cabb7',1.3)+
   flat(12,61,73,3,23.2,'#6e9ead')+tree(92,9,.7)+lamp(88,86)
  return out
 }
 function headquarters(){
  let out=tile(true)+pavement(12,8,76,84)+flat(25,27,50,53,.8,'#78969a','#87a9a9')+
   box(25,28,50,47,5,'metal')+box(29,31,42,41,5,'slate',5)+
   building(13,13,29,29,26,'blue',3,4)+building(60,12,28,29,26,'blue',3,4)+
   building(30,27,39,41,45,'ice',5,5,10)+box(37,34,25,27,10,'teal',55)+
   flat(39,36,21,23,65.4,'#335c70','#b1d5d8')
  const [x,y]=P(49.5,47,65)
  out+='<path d="M'+(x-11)+' '+y+'L'+x+' '+(y-18)+'L'+(x+11)+' '+y+'L'+x+' '+(y+6)+'Z" fill="#77d7bf" stroke="#b5f0df" stroke-width="1"/><path d="M'+x+' '+(y-18)+'v-10" stroke="#b5f0df" stroke-width="1.2"/><circle cx="'+x+'" cy="'+(y-28)+'" r="2" fill="#86f0c0"/>'
  out+=flat(37,75,25,12,.9,'#a8babb','#75949a')+line([39,79,1.1],[60,79,1.1],'#4f747d',1)+line([39,83,1.1],[60,83,1.1],'#4f747d',1)+tree(15,58,1.2)+tree(85,57,1.2)+tree(21,85,1)+tree(79,85,1)
  return out
 }
 const makers=[warehouse,preparation,logistics,office,automation,lab,dataCenter,headquarters]
 function district(i){
  return '<svg class="world-district-art" viewBox="0 0 220 160" aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg">'+makers[i]()+'</svg>'
 }
 function road(d,width=9){
  return '<path d="'+d+'" stroke="#122835" stroke-width="'+(width+3)+'" fill="none" stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke"/><path d="'+d+'" stroke="#315161" stroke-width="'+width+'" fill="none" stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke"/><path d="'+d+'" stroke="#7d9ca5" opacity=".65" stroke-width=".9" stroke-dasharray="4 7" fill="none" stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke"/>'
 }
 function bgBlock(x,y,w,h,kind){
  const c=kind%3===0?'#243f49':'#213945',roof=kind%3===0?'#31535a':'#294855'
  let out='<g opacity=".72"><rect x="'+(x-3)+'" y="'+(y-3)+'" width="'+(w+6)+'" height="'+(h+6)+'" rx="4" fill="#172f3b" stroke="#35515d" stroke-width=".8"/><rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="2" fill="'+c+'"/><rect x="'+(x+3)+'" y="'+(y+3)+'" width="'+(w-6)+'" height="'+(h-6)+'" rx="2" fill="'+roof+'"/>'
  if(kind%3===0){for(let i=5;i<w-3;i+=8)out+='<path d="M'+(x+i)+' '+(y+5)+'v'+(h-10)+'" stroke="#426b70" stroke-width=".8"/>'}
  else if(kind%3===1){for(let i=5;i<h-3;i+=5)out+='<path d="M'+(x+4)+' '+(y+i)+'h'+(w-8)+'" stroke="#41616d" stroke-width=".8"/>'}
  else{for(let i=5;i<w-3;i+=10)for(let j=5;j<h-3;j+=9)out+='<rect x="'+(x+i)+'" y="'+(y+j)+'" width="4" height="3" rx=".7" fill="#527e84"/>'}
  return out+'</g>'
 }
 function park(x,y,w,h){
  let out='<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="7" fill="#193e3b" stroke="#375951" stroke-width="1"/><path d="M'+(x+w/2)+' '+(y+4)+'V'+(y+h-4)+'M'+(x+4)+' '+(y+h/2)+'H'+(x+w-4)+'" stroke="#46645f" stroke-width="3"/>'
  for(let i=8;i<w-5;i+=12)for(let j=8;j<h-5;j+=12)if(Math.abs(i-w/2)>5&&Math.abs(j-h/2)>5)out+='<circle cx="'+(x+i)+'" cy="'+(y+j)+'" r="3" fill="#467e6d" stroke="#244d46" stroke-width=".6"/>'
  return out
 }
 function background(){
  const desktop='<svg class="world-city-art" viewBox="0 0 1000 600" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="cityBase" x1="0" x2="1" y1="0" y2="1"><stop stop-color="#102734"/><stop offset="1" stop-color="#0b1b2b"/></linearGradient><pattern id="cityGrid" width="40" height="40" patternUnits="userSpaceOnUse"><path d="M40 0H0V40" fill="none" stroke="#264651" stroke-width=".55" opacity=".42"/></pattern></defs><rect width="1000" height="600" fill="url(#cityBase)"/><rect width="1000" height="600" fill="url(#cityGrid)"/>'+
   road('M120 450V180L380 102H640L880 180V450L640 504H380',17)+road('M120 450H380V504M880 450H640V504M120 300H880M380 102V300V504M640 102V300V504',8)+
   road('M380 300L500 221L640 300M380 300L500 379L640 300',6)+
   [bgBlock(210,205,64,32,0),bgBlock(292,205,46,32,2),bgBlock(665,205,52,32,1),bgBlock(739,205,52,32,2),bgBlock(210,350,55,31,1),bgBlock(285,350,52,31,0),bgBlock(685,350,57,31,2),bgBlock(763,350,46,31,0),bgBlock(448,185,40,23,2),bgBlock(520,185,42,23,1),bgBlock(449,392,46,23,0),bgBlock(514,392,45,23,2),park(216,260,116,20),park(671,260,116,20),park(442,267,116,66),park(222,405,104,20),park(673,405,104,20)].join('')+
   '<g opacity=".7" fill="#97d1bf"><circle cx="120" cy="300" r="3"/><circle cx="380" cy="300" r="3"/><circle cx="640" cy="300" r="3"/><circle cx="880" cy="300" r="3"/></g></svg>'
  const mobile='<svg class="world-city-mobile" viewBox="0 0 400 600" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="mobileCityBase" x1="0" x2="1" y1="0" y2="1"><stop stop-color="#102734"/><stop offset="1" stop-color="#0b1b2b"/></linearGradient><pattern id="cityGridMobile" width="26" height="32" patternUnits="userSpaceOnUse"><path d="M26 0H0V32" fill="none" stroke="#264651" stroke-width=".6" opacity=".5"/></pattern></defs><rect width="400" height="600" fill="url(#mobileCityBase)"/><rect width="400" height="600" fill="url(#cityGridMobile)"/>'+
   road('M100 474V132H300V474',11)+road('M100 246H300M100 360H300M200 86V535',5)+
   park(171,145,58,70)+park(171,268,58,60)+park(171,384,58,67)+
   bgBlock(38,525,60,25,1)+bgBlock(302,525,60,25,0)+'</svg>'
  return desktop+mobile
 }
 return {district,background}
})()
