// Private cosmetic pack format. No network, progress serialization or cloud access.
const worldArtPack=(()=>{
 const keys=Object.freeze([...Array.from({length:6},(_,i)=>'outfit-'+i),...Array.from({length:5},(_,i)=>'companion-'+i)])
 const MAX_FILE=3800000,MAX_IMAGE=350000,MAX_DIMENSION=2048
 const invalid=()=>new Error('Неверный формат набора. Нужны ровно 6 комплектов и 5 спутниц в PNG или WebP.')
 const plain=v=>v!==null&&typeof v==='object'&&!Array.isArray(v)
 const exact=(v,wanted)=>plain(v)&&Object.keys(v).length===wanted.length&&wanted.every(k=>Object.prototype.hasOwnProperty.call(v,k))
 function bytesOf(data){
  if(typeof data!=='string'||data.length>MAX_IMAGE)throw invalid()
  const match=/^data:image\/(png|webp);base64,([A-Za-z0-9+/]+={0,2})$/.exec(data)
  if(!match||match[2].length%4!==0)throw invalid()
  let raw
  try{raw=atob(match[2])}catch{throw invalid()}
  if(btoa(raw)!==match[2])throw invalid()
  return {type:match[1],b:raw}
 }
 function dimensions(data){
  const {type,b}=bytesOf(data),byte=i=>b.charCodeAt(i),le=(i,n)=>{let v=0;for(let j=0;j<n;j++)v+=byte(i+j)*2**(j*8);return v},be=(i,n)=>{let v=0;for(let j=0;j<n;j++)v=v*256+byte(i+j);return v}
  let width,height
  if(type==='png'){
   if(b.length<33||b.slice(0,8)!=='\x89PNG\r\n\x1a\n'||be(8,4)!==13||b.slice(12,16)!=='IHDR')throw invalid()
   width=be(16,4);height=be(20,4)
  }else{
   if(b.length<26||b.slice(0,4)!=='RIFF'||b.slice(8,12)!=='WEBP'||le(4,4)+8!==b.length)throw invalid()
   const chunk=b.slice(12,16),size=le(16,4)
   if(size>b.length-20)throw invalid()
   if(chunk==='VP8X'&&size===10){width=le(24,3)+1;height=le(27,3)+1}
   else if(chunk==='VP8L'&&size>=5&&byte(20)===0x2f){const bits=le(21,4);width=(bits&0x3fff)+1;height=((bits>>>14)&0x3fff)+1}
   else if(chunk==='VP8 '&&size>=10&&b.slice(23,26)==='\x9d\x01\x2a'){width=le(26,2)&0x3fff;height=le(28,2)&0x3fff}
   else throw invalid()
  }
  if(!Number.isInteger(width)||!Number.isInteger(height)||width<1||height<1||width>MAX_DIMENSION||height>MAX_DIMENSION)throw new Error('В наборе есть изображение больше 2048 × 2048 px либо повреждённый файл.')
  return {width,height}
 }
 async function validate(file){
  if(!file||file.size<1||file.size>MAX_FILE)throw new Error('Выбери JSON-набор размером до 3,8 МБ.')
  let p
  try{p=JSON.parse(await file.text())}catch{throw invalid()}
  if(!exact(p,['schema','version','assets'])||p.schema!=='learning-world-art-pack'||p.version!==1||!exact(p.assets,keys))throw invalid()
  for(const key of keys){
   const image=p.assets[key],expected=dimensions(image)
   await new Promise((resolve,reject)=>{
    const img=new Image()
    img.onerror=()=>reject(invalid())
    img.onload=()=>img.naturalWidth===expected.width&&img.naturalHeight===expected.height?resolve():reject(invalid())
    img.src=image
   })
  }
  return p.assets
 }
 // Web Storage has atomic operations per key, not transactions. Shrink first,
 // grow last; rollback in reverse order so its capacity never exceeds a prior
 // successful step. Only the eleven account-scoped cosmetic keys are touched.
 function apply(assets,keyFor,storage=localStorage){
  const updates=keys.map(kind=>{const key=keyFor(kind),before=storage.getItem(key),after=assets[kind];return {key,before,after,delta:after.length-(before?.length??-key.length)}}).sort((a,b)=>a.delta-b.delta)
  const done=[]
  try{
   for(const u of updates){if(u.before===u.after)continue;storage.setItem(u.key,u.after);done.push(u)}
  }catch{
   for(const u of done.reverse()){
    if(u.before===null)storage.removeItem(u.key)
    else storage.setItem(u.key,u.before)
   }
   throw new Error('Не хватило места в браузере. Набор не установлен; предыдущие изображения и прогресс сохранены.')
  }
 }
 return {keys,validate,apply}
})()
