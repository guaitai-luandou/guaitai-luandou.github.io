function limb(x,y,xx,yy,r,r2,col){
 const dx=xx-x,dy=yy-y,l=Math.hypot(dx,dy)||1,nx=dy/l,ny=dx/l;
 poly([x-r*nx,y+r*ny,x+r*nx,y-r*ny,xx+r2*nx,yy-r2*ny,xx-r2*nx,yy+r2*ny],col)
}
function dot(x,y,r,col){c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()}
const stepAngle=(dist,fast=0)=>dist*Math.PI/(26+fast*10);
const canvas=document.getElementById('scene'),ctx=canvas.getContext('2d'),key='xiben:second:1',art={},names=["art/players16.png","art/back.png", "art/bloom.png", "art/blueSilk.png", "art/bolts.png", "art/bride.png", "art/chest.png", "art/cloth.png", "art/cut0.png", "art/cut1.png", "art/cut2.png", "art/cut3.png", "art/desk.png", "art/drape.png", "art/face0.png", "art/face1.png", "art/face2.png", "art/face5.png", "art/face6.png", "art/face7.png", "art/festo.png", "art/ga.png", "art/gb.png", "art/gf.png", "art/gh.png", "art/groom.png", "art/gs.png", "art/her.png", "art/home.png", "art/husband.png", "art/ma.png", "art/mb.png", "art/me.png", "art/mf.png", "art/mh.png", "art/ms.png", "art/plain.png", "art/robe.png", "art/roof.png", "art/seatF.png", "art/seatM.png", "art/street.png", "art/walk.png", "art/wedArm.png", "art/wedBody.png", "art/wife.png", "art/wsk.png"];
const density=4;canvas.width=640*density;canvas.height=360*density;ctx.scale(density,density);
let c=ctx,t=0,vel=0,stride=0,motion=0,sprint=0,to=null,keys={},held=0,menu=false,ready=false,entered=false,fade=0,step=0,muted=false,badSave=false;
const fresh=()=>({scene:-3,x:317,dir:1,lines:[],after:'',fullHer:true,herView:true,him:617,seen:{}});let s=fresh()
try{
 const saved=JSON.parse(localStorage.getItem(key))
 if(saved && Number.isInteger(saved.scene) && Number.isFinite(saved.x)){
   s=saved
   if(!Array.isArray(s.lines))s.lines=[]
   if(!s.seen)s.seen={}
 }
}catch{}
// Carry existing street saves across the camera hand-off.
if(!s.herView){
 if(s.scene>=5&&s.scene<=8){
   s.him=s.scene===8?Math.min(1080,Math.max(617,s.x)):617
   s.x=s.scene===5?330:s.girl
   if(s.scene===6||s.scene===7)s.scene=5
   if(s.after==='theater')s.him=1080
   s.dir=1
   s.lines=s.lines.map(l=>l.replace(/^我｜/,'他｜').replace(/^她｜/,'我｜'))
 }
 s.herView=true
}
function fromHer(l){return l.replace(/^我｜我一翻手，把皮影藏到了身后。/,'她｜他手腕一翻，就把皮影藏到了身后。').replace(/^我｜/,'他｜').replace(/^她｜/,'我｜')}
if(!s.fullHer){
 if(s.scene>=10&&s.scene<=14||s.scene===9)s.lines=s.lines.map(fromHer)
 s.fullHer=true
}
function save(){try{localStorage.setItem(key,JSON.stringify(s))}catch{badSave=true}}
const street=()=>s.scene>=5,cam=()=>inLane()?Math.round(Math.min(480,Math.max(0,s.x-320))):0;
function box(x,y,w,h,f){c.fillStyle=f;c.fillRect(x,y,w,h)}
function poly(a,f){c.fillStyle=f;c.beginPath();for(let i=0;i<a.length;i+=2)c.lineTo(a[i],a[i+1]);c.closePath();c.fill()}
function txt(a,x,y,n=13,f='#ffe9bf',align='center'){c.textAlign=align;c.font='600 '+n+'px "Noto Serif CJK SC","Songti SC",serif';c.fillStyle='#160f21';c.fillText(a,x+1,y+1);c.fillStyle=f;c.fillText(a,x,y)}
function glow(x,y,r,col){let g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,'transparent');box(x-r,y-r,r*2,r*2,g)}
function shade(y,h,b){let g=c.createLinearGradient(0,y,0,y+h);g.addColorStop(0,'#09091900');g.addColorStop(1,b);box(0,y,640,h,g)}
function make(w,h){let a=document.createElement('canvas');a.width=w;a.height=h;return a}
// Precomputed in-game rasters. Keep a single copy of each shared portrait.
function build(images){
 // Use decoded PNGs directly instead of allocating another 47 canvas backing stores.
 images.forEach((im,i)=>{art[names[i].slice(4,-4)]=im})
 const pieces={"silHead":[1,1,56,62],"silBody":[60,1,73,135],"silRobe":[136,1,76,128],"silLeg":[215,1,34,47],"silFoot":[252,1,55,26],"silArm":[310,1,34,114],"silHand":[347,1,19,35],"silPinch":[369,1,24,20],"coin":[396,1,37,71],"cubHead":[436,1,78,74],"cubTorso":[517,1,70,126],"cubArm":[590,1,36,88],"cubHand":[629,1,19,43],"cubPouch":[651,1,26,55],"cubPant":[680,1,62,106],"cubShin":[745,1,30,44],"cubFoot":[778,1,62,27],"cubToy":[843,1,96,125],"sellerHead":[1,139,120,142],"sellerBody":[124,139,120,192],"sellerUpper":[247,139,88,131],"sellerLower":[338,139,137,91],"sellerPalm":[478,139,81,43],"butterfly":[562,139,86,154],"cauldron":[651,139,103,116]}
 for(const [name,[x,y,w,h]] of Object.entries(pieces)){
   const buf=make(w,h);buf.getContext('2d').drawImage(art.players16,x,y,w,h,0,0,w,h);art[name]=buf
 }
 delete art.players16
 art.face3=art.face0;art.face4=art.face1
 paintFair();setStage()
 ready=true
}
function rnd(i){let n=Math.sin(i*127.1+31)*43758.5;return n-Math.floor(n)}
function ramp(y,h,a,b){let g=c.createLinearGradient(0,y,0,y+h);g.addColorStop(0,a);g.addColorStop(1,b);return g}
function layer(name,w,fn){let prev=c;art[name]=make(w,360);c=art[name].getContext('2d');fn();c=prev}
function pillar(x,y,w,h){
 box(x,y,w,h,'#171827');box(x+2,y,w-4,h,'#463139');box(x+3,y,2,h,'#74504b');box(x+w-4,y,2,h,'#2c2131')
 for(let a of [y+3,y+h-11]){box(x-1,a,w+2,8,'#201c2b');box(x-1,a,w+2,1,'#a47b5b');box(x,a+5,w,1,'#64504a')}
}
function light(x,y,k=1){
 c.save();c.translate(x,y);c.scale(k,k);box(-1,-64,2,73,'#382737');box(-6,-13,12,29,'#6b3634')
 box(-9,-10,18,22,'#9a4240');box(-11,-7,22,16,'#c86548');box(-7,-9,14,19,'#e2995b');box(-4,-8,8,17,'#ffc981')
 for(let j=-8;j<=8;j+=4)box(j,-9,1,18,'#8233326b')
 for(let j of [-13,12]){box(-7,j,14,3,'#3b2632');box(-6,j,12,1,'#d09154')}
 box(-1,15,2,14,'#b64038');box(-2,18,4,2,'#e0a35f');glow(0,0,51,'#ffa35449');c.restore()
}
function floorboards(w,out=false){
 box(0,249,w,111,ramp(249,111,out?'#55515a':'#362e3a','#10192a'))
 for(let i=0,y=250;y<360;i++,y+=6+i*2){
 box(0,y,w,1,'#1014247a');box(0,y+1,w,1,'#b7948150')
 for(let x=23+i*37%97;x<w;x+=out?94:162)box(x,y,1,7+2*i,'#10142480')}
 for(let i=0;i<w;i++){let y=250+Math.floor(rnd(i)*108);box(Math.floor(rnd(i+553)*w),y,2+Math.floor(rnd(i+412)*23),1,i%3?'#1518272b':'#c3cbe417')}
}
function river(w,day=false){
 box(0,0,w,248,ramp(0,201,day?'#546780':'#0c1830',day?'#edd0aa':'#536d8a'))
 dot(139,107,12,day?'#ffdc9d':'#e0e4d4');glow(139,107,65,day?'#ffcd7b60':'#d2eaff45')
 for(let i=0;i<45;i++)box(i*117%w,61+Math.floor(rnd(i)*86),4+Math.floor(rnd(i+8)*41),1,'#fdddbc30')
 for(let k=0;k<3;k++)for(let x=0;x<w;x+=3){let h=Math.round(126+k*20+12*Math.sin(x*.029+k*3)+7*Math.sin(x*.072)+rnd(x)*5);box(x,h,3,202-h,(day?['#7c8291','#526376','#364855']:['#344964','#243751','#172941'])[k])}
 for(let x=-3;x<w;x+=27){
 let y=164+Math.floor(rnd(x)*23);box(x,y,26,200-y,day?'#978d80':'#243148')
 poly([x-3,y,x+11,y-9,x+18,y-8,x+29,y,x+27,y+2,x-3,y+2],'#1b2436')
 for(let j=0;j<4;j++)if(rnd(x+j)>.38)box(x+j*6+2,y+6,3,4,'#efb675')
 }
 box(0,199,w,50,ramp(199,50,day?'#657781':'#304866','#19273a'))
 for(let i=0;i<w*2;i++)box(i*89%w,200+i*17%46,1+i%9,1,i%8?'#abc6d22e':'#ffc48b79')
}
function lattice(x,y,w,h){
 box(x,y,w,h,'#1c1c2c');box(x+3,y+4,w-6,h-8,ramp(y,h,'#392e3c','#996247'))
 for(let i=6;i<w;i+=13){box(x+i,y,2,h,'#2e222c');box(x+i+1,y,1,h,'#554040')}
 for(let i=4;i<h;i+=22)box(x,y+i,w,2,'#2e222c')
}
function setStage(){
 layer('night',640,()=>{
 river(640)
 for(let [x,w] of [[0,40],[208,432]])box(x,0,w,250,ramp(0,250,'#101523','#392b34'))
 box(0,0,640,69,'#171827');box(0,215,228,37,'#191d2b')
 for(let x of [39,93,163,211]){box(x,65,4,154,'#15192b');box(x+3,67,1,151,'#635159')}
 for(let y of [70,87,197,215]){box(37,y,184,4,'#171726');box(38,y,181,1,'#8b6250')}
 for(let x=39;x<220;x+=19)for(let y of [70,197]){box(x,y,2,18,'#211e29');box(x+6,y+7,8,2,'#211e29')}
 for(let x of [242,562])lattice(x,75,59,151)
 box(271,65,273,183,'#191423');box(276,69,263,171,ramp(69,170,'#64545b','#ab8070'));glow(407,166,137,'#fcce907a')
 for(let x of [18,218,263,538,607])pillar(x,54,16,200)
 for(let i=0;i<2;i++){c.save();c.translate(i?545:268,69);c.scale(i?-1:1,1)
 for(let j=0;j<5;j++){let w=46-j*8;poly([0,0,w,0,15-j*2,103,27-j*3,179,0,179],['#351e2d','#632b36','#462130','#833843','#522333'][j])}
 box(-1,100,20,4,'#c89360');box(17,103,2,18,'#ab6543');c.restore()}
 for(let y of [42,61,239]){box(0,y,640,9,'#201b28');box(0,y+1,640,2,'#624446');box(0,y+3,640,1,'#92674c')}
 for(let x=0;x<640;x+=18){box(x,51,10,9,'#44303a');box(x+2,52,5,5,'#211d2c')}
 floorboards(640)
 for(let i=0;i<12;i++){let x=49+i*5;let len=28+Math.floor(rnd(i)*53);for(let j=0;j<len;j++)box(Math.round(x+Math.sin(j*.11+i)*3),91+j,1+j%3,1,j%3?'#182937':'#253949')}
 light(584,105,.82)
 })
 layer('festo',640,()=>{
 box(0,0,640,360,'#56172321')
 for(let i=0;i<640;i++){let y=43+Math.round(24*Math.sin(i%107/107*Math.PI));box(i,y,1,10,'#691f30');box(i,y+2,1,3,'#a54341');box(i,y+8,1,1,'#ce7957')}
 for(let x of [56,187,259,550])light(x,112,x===56||x===187?.8:1.04)
 for(let x=0;x<=642;x+=107){for(let i=0;i<8;i++)dot(x+6*Math.cos(i*.785),44+6*Math.sin(i*.785),4,i%2?'#772335':'#ae4742');dot(x,44,4,'#c36c49')}
 for(let j=0;j<62;j++){let x=Math.round(rnd(j)*640),y=252+Math.round(rnd(98+j)*35);box(x,y,2,1,j%2?'#a65748':'#cf9c664d')}
 for(let x of [262,402,551])glow(x,265,77,'#ff9a4f28')
 })
}
function surfaceGlow(){
 let amber=s.scene===-3||street(),offset=cam();
 let gr=c.createLinearGradient(0,260,0,359);
 gr.addColorStop(0,'#12192e00');gr.addColorStop(.33,amber?'#bb72511e':'#4682a21a');gr.addColorStop(1,'#0d1021aa');
 box(0,260,640,100,gr);
 const hue=amber?'#ffc48b':'#c0dcff';
 for(let j=0;j<8;j++){
 let x=j*113-offset%113-13;
 poly([x-2,273,x+18,273,x+32,359,x-11,359],hue+'06');
 for(let k=0;k<14;k++){
 let a=rnd(k*36+j*61),y=271+75*a;box(x+5+19*rnd(j*7+k)+2*Math.sin(t+k)-9,y,2+9*a,1,k%3===0?hue+'30':hue+'12')}
 }
 if(!amber)for(let j=0;j<4;j++){let x=j*176-offset%176, y=203+rnd(j)*41;
 glow(x,y,52,'#78bfff11')}
}
function paintFair(){
 const old=c,z=make(2240,720);c=z.getContext('2d');c.scale(2,2);c.imageSmoothingQuality='high'
 function grad(y,end,a,b){let g=c.createLinearGradient(0,y,0,end);g.addColorStop(0,a);g.addColorStop(1,b);return g}
 box(0,0,1120,360,grad(0,240,'#24405f','#a9b3ae'))
 const src=art.street
 // Distant canal, then the shop row and the passage behind the cart.
 c.drawImage(src,0,0,237,258,0,0,241,247)
 c.drawImage(src,75,0,151,140,420,0,250,185)
 c.drawImage(src,648,0,259,249,427,132,234,114)
 box(420,0,250,247,'#28395985')
 for(let i=0;i<2;i++){
 let x=i?648:229,w=i?472:211
 c.drawImage(src,i?648:238,0,i?472:223,259,x,70,w,176)
 c.drawImage(src,650,51,262,95,x,0,w,65)
 box(x,0,w,59,'#14162e75')
 for(let k=x;k<x+w;k+=9){box(k,29,3,21,'#201b29');box(k,29,1,19,'#786054')}
 for(let k=x;k<x+w;k+=54){box(k,0,6,70,'#231f2a');box(k+1,0,1,70,'#746054')}
 box(x,26,w,5,'#211d29');box(x,27,w,1,'#8a6b58')
 c.drawImage(src,i?648:238,0,i?472:223,59,x-5,48,w+10,41)
 box(x,86,w,15,grad(86,101,'#090f2099','#09152000'))
 }
 for(let j=0;j<2;j++){
 let x=j?647:440
 box(x-3,0,7,239,'#312936');box(x-2,0,1,239,'#6c5450')
 }
 for(let j=0;j<210;j++){
 let y=58+Math.sin(j/210*Math.PI)*28
 box(440+j,Math.round(y),1,1,'#382634')
 if(j%27===10)poly([440+j,y,452+j,y+1,445+j,y+15],['#944744','#d2ac7f','#5a6b7c'][Math.floor(j/27)%3])
 }
 // Left bank parapet
 for(let x=0;x<224;x+=36){box(x,219,7,31,'#3f4550');box(x-1,217,9,3,'#9a9086');box(x+1,221,2,27,'#726e6b')}
 box(0,226,230,5,'#444757');box(0,225,230,2,'#99948d')
 box(0,244,1120,116,grad(244,360,'#504d52','#18263b'))
 for(let y=244,row=0;y<360;y+=9+row*2,row++){
 for(let x=-40+row%2*31;x<1120;x+=61){
 box(x,y,60,8+row*2,['#73727a35','#99928e32','#181d361c','#65687933'][Math.abs(x*17+row)%4])
 box(x+1,y,56,1,'#c2b19b30')
 }}
 for(let i=0;i<530;i++)box(i*97%1120,247+i*41%110,1+i%14,1,i%3?'#26223431':'#d3aa8129')
 box(0,244,1120,9,grad(244,253,'#0b0d1e99','#14213700'))
 for(let x of [275,372,745,853,966,1076]){
 box(x-1,86,2,13,'#342538');box(x-5,99,11,16,'#73393a');box(x-6,101,13,12,'#b6684a')
 box(x-3,101,5,12,'#e89962');box(x,115,1,7,'#bc623c')
 glow(x,108,25,'#ff98503b')
 }
 // Two wheeled stall, worktop 48px above the paving.
 for(let x of [485,612]){box(x,138,4,116,'#332632');box(x,146,1,105,'#936850')}
 c.drawImage(src,470,76,169,54,470,110,160,40)
 c.drawImage(src,486,222,133,17,480,207,139,33)
 box(478,207,142,30,'#34293460');box(481,211,136,22,'#72504360')
 for(let i=0;i<8;i++){box(484+i*17,211,1,22,'#513b38');box(485+i*17,211,1,22,'#936849')}
 box(475,204,147,6,'#523b36');box(475,204,147,2,'#d0945c')
 box(481,252,139,3,'#191a2c88')
 for(let x of [498,601]){dot(x,239,16,'#271f2b');dot(x,239,14,'#856047');dot(x,239,12,'#342f37');for(let j=0;j<8;j++)limb(x,239,x+12*Math.sin(j*.785),239+12*Math.cos(j*.785),1,.7,'#a27956');dot(x,239,3,'#473334')}
 for(let x of [498,601])c.drawImage(src,553,217,80,76,x-17,222,35,34)
 for(let j of [3]){box(542+j*15,198,14,6,'#9e754a');for(let i=0;i<3;i++)box(543+j*15+i*4,195,4,4,'#dba763')}
 c.save();c.translate(69,0)
 for(let j=-2;j<=2;j++){limb(514,201,514+j*6,172+Math.abs(j)*2,.6,.55,'#b99365');for(let k=0;k<4;k++){let x=514+j*(6-k),y=172+Math.abs(j)*2+k*5;dot(x,y,2.6,'#953332');box(x-1,y-1,1,1,'#ffbd86')}}
 box(508,194,13,10,'#53616c');box(507,193,15,2,'#b8ae9d')
 c.restore()
 for(let side of [-1,1]){
 c.save();c.translate(603,202);c.rotate(.23*side);c.drawImage(art.butterfly,-7,-34+(side<0?4:0),17,35);c.restore()
 }
 box(598,196,11,8,'#6d4541');box(598,196,11,1,'#ce9768')
 glow(548,200,89,'#ffc77a26')
 for(let x of [250,402,683,856,996]){poly([x,81,x+22,81,x+74,247,x+10,247],'#ffe7ae09')}
 art.street=z;c=old
}

const rim=make(416,560),rimC=rim.getContext("2d")
const figure=make(416,560),fc=figure.getContext('2d');fc.scale(4,4);rimC.scale(4,4)
// All three roles share the same unscaled stage coordinates. Wrist targets can
// therefore be fixed to a world prop while the spine and knees move independently.
function blend(a,b,f){return a+(b-a)*f}
function joint(x,y,a,b,length,sign=1){
 const d=Math.max(.01,Math.hypot(a-x,b-y)),h=Math.sqrt(Math.max(0,length*length-d*d/4))*sign/d
 return [(x+a)/2-(b-y)*h,(y+b)/2+(a-x)*h]
}
function linkPart(pic,x,y,tx,ty,w,sy=0,sh=pic.height,top=1,bot=1){
 c.save();c.translate(x,y);c.rotate(Math.atan2(y-ty,x-tx)+Math.PI/2)
 c.drawImage(pic,0,sy,pic.width,sh,-w/2,-top,w,Math.hypot(tx-x,ty-y)+top+bot)
 c.restore()
}
function castArm(kid,ax,ay,hx,hy,far,turn=null){
 const pic=kid?art.cubArm:art.silArm,len=kid?10.6:14.9,d=Math.hypot(hx-ax,hy-ay)
 let [ex,ey]=joint(ax,ay,hx,hy,len)
 const lift=ease((ay-hy)/6)
 ex=blend(ex,(ax+hx)*.5-1,lift)
 ey=blend(ey,(hy+ay)*.5+Math.sqrt(Math.max(0,len*len-.25*d*d)),lift)
 const width=kid?6.65:8.9,mid=kid?43:55
 c.save()
 if(far)c.globalAlpha=.91
 linkPart(pic,ax,ay,ex,ey,width,0,mid+3,width*.45,1.9)
 dot(ex,ey,width*.405,kid?'#474153':'#353040')
 linkPart(pic,ex,ey,hx,hy,width+.6,mid-6,pic.height-mid+6,1.9,.75)
 c.save();c.translate(hx,hy)
 c.rotate(turn??(Math.atan2(hy-ey,hx-ex)-Math.PI/2))
 c.drawImage(kid?art.cubHand:art.silHand,-2.1,-1.05,4.5,kid?6.2:7.1)
 c.restore();c.restore()
}
function littleBride(x,y,angle){
 c.save();c.translate(x,y);c.rotate(angle)
 c.drawImage(art.bride,-7.3,-17,14,29)
 limb(1,2,1,16,.28,.25,'#8c603c')
 dot(-3,0,.68,'#fcab66');limb(-3,0,-6,4,.53,.34,'#bb4538')
 c.restore()
}
function veteran(a,phase,run){
 const at=s.approach,arrive=at?ease(at.elapsed/at.duration):1,breath=Math.sin(t*1.85),step=Math.sin(phase),strideWave=Math.cos(phase*2)
 const pick=s.scene===0?(at?ease((arrive-.34)/.66):1-ease(s.pickup??1)):0
 const drag=s.pulling?ease(s.grip||0):0, reading=s.scene===2&&s.after==='book'?arrive:0
 const placing=s.scene===1?ease((arrive-.58)/.42):0
 const sew=s.scene===1&&!at?1:0
 const wick=s.kindling&&!at?ease(s.ignite/.85)*(1-ease((s.ignite-1.15)/.5)):0
 const mending=sew||placing,heldPuppet=s.scene===0&&!at||s.scene===1&&at
 const carry=s.scene===0&&!at?ease(s.pickup??1):s.scene===1?1:0
 const bow=.052+.012*breath+.06*a+.79*pick+.38*drag+.27*mending+.24*reading+.055*wick
 const sink=pick*24+drag*10+2.5*mending+1.8*reading
 const hx=-3.6*drag-6.2*pick,hy=-47+sink-.78*a*strideWave
 const turn=(x,y)=>[hx+x*Math.cos(bow)-y*Math.sin(bow),hy+x*Math.sin(bow)+y*Math.cos(bow)+.4*breath]
 for(let side of [-1,1]){
  const pos=(phase/(2*Math.PI)+(side===1?.75:.25)+30)%1,hold=.5-.08*run
  const flight=pos<hold?0:(pos-hold)/(1-hold),swing=Math.sin(Math.PI*flight)**2
  const range=(26+10*run)*hold,ankle=hx*.1+(pos<hold?range*(1-2*pos/hold):-range*Math.cos(flight*Math.PI)-4*swing)*a+side*(1-a)*(2.7+3.5*drag+3.2*pick)
  const lift=-3.6-swing*(6+6*run)*a,root=hx+side*1.8
  let [kx,ky]=joint(root,hy,ankle,lift,21.65,-1)
  c.save()
  limb(root,hy,kx,ky,5,4.4,'#302633')
  limb(kx,ky,ankle,lift,4.35,3.4,'#262330')
  linkPart(art.silLeg,kx,ky,ankle,lift,9,0,47,2,1)
  c.translate(ankle,lift);c.rotate(swing*.43*a*(1-1.3*flight)*(drag?-.8:1))
  c.drawImage(art.silFoot,-4.4,-2.8,13.4,6.5);c.restore()
 }
 const stitchBeat=Math.sin(4.2*t),workX=blend(17,33,placing),workY=blend(-51,-54,placing)
 function arm(far){
  const [sx,sy]=turn(far?3:-1,-27),side=far?1:-1
  let x=sx+1+side*step*a*10,y=sy+29-a*3*Math.abs(step),r=null
  if(heldPuppet||pick){
   const f=heldPuppet?1:pick
   x=blend(x,far?workX:workX-5,f)
   y=blend(y,blend(-10,-51-side*1.4,carry)-6*placing,f);r=-1.13*f
  }
  if(mending){
   x=blend(x,far?32:23.6,mending)
   y=blend(y,far?-54:-57-2.2*stitchBeat,mending);r=-1.55*mending
  }
  if(reading){
   x=blend(x,far?28:18,reading);y=blend(y,far?-54:-52,reading);r=-1.33*reading
  }
  if(drag){
   x=blend(x,far?14:10.6,drag);y=blend(y,far?-30.2:-29,drag);r=-.54*drag
  }
  if(wick){
   x=blend(x,far?16:17.6,wick);y=blend(y,far?-69:-82,wick)
   r=-1.96*wick
  }
  castArm(false,sx,sy,x,y,far,r)
  if(!far&&sew){
   const tip=-57-2.2*stitchBeat
   limb(28,tip,35,tip+3,.29,.21,'#fff5d4')
   limb(29,tip+.3,31,-53,.34,.3,'#e64934')
  }
  if(!far&&s.kindling&&!at&&s.ignite>.055&&s.ignite<1.61){
   const tipX=x+14.4,tipY=y-7
   limb(x+4,y-1,tipX,tipY,.54,.45,'#f4ce90');dot(tipX,tipY,.8,'#b74e31')
   const ignition=ease((s.ignite-.23)/.12)*(1-ease((s.ignite-.88)/.19))
   if(ignition)fire(tipX,tipY,.58*ignition)
  }
 }
 arm(true)
 // The long coat spreads over bent knees, rather than scaling with the torso.
 const hem=-13-hy-a*1.5,wrinkle=2.2*step*a
 for(let i=0;i<62;i++){
  const f=i/62,pos=hx-a*f*f*2.4+wrinkle*f*f+(pick*13+drag*6)*Math.sin(f*2.6)
  const w=19.7+f*(a*11*Math.abs(step)+drag*5+pick*7)
  c.drawImage(art.silRobe,0,f*128,76,128/62,pos-w/2,hy-4+f*(hem+4),w,(hem+4)/62+.22)
 }
 c.save();c.translate(hx,hy+.4*breath);c.rotate(bow)
 c.drawImage(art.silBody,-10,-33.5,19.5,36)
 c.save();c.translate(6,-8);c.rotate(-bow+.12*a*step+.028*breath)
 c.drawImage(art.coin,-2.5,-1,5,10);c.restore()
 c.save();c.translate(3.1,-32)
 const answer=s.lines[0]?.startsWith('糖饼｜')?.04*Math.sin(Math.PI*Math.min(1,(s.beat||0)/.83)):0
 c.rotate(answer-bow*.68-.065+.026*breath+.27*pick+.21*reading+.28*mending+.13*drag-.2*wick+carry*.13-(s.scene===4?.17:0))
 c.drawImage(art.silHead,-6.7,-15.85,14.6,17.3)
 c.restore();c.restore()
 if(heldPuppet)littleBride(workX,blend(-6,workY,carry),blend(1.37,.58,carry)+.8*placing+.04*a*step)
 arm(false)
}

function actor(x,id,dir,a=0,phase=0,run=0,sit=0,view=s){
 const main=c,roof=[9,13,14].includes(view.scene),alley=view.scene>=5&&view.scene<=8
 const lightX=roof?515:alley?(x<450?184:x<694?553:900):view.scene===-3?407:view.scene<5?(x<270?100:410):x<350?212:493
 const strength=.35+.65*Math.exp(-Math.abs(lightX-x)/110),sideLight=lightX>x?1:-1
 const cool=view.scene>=-2&&view.scene<4&&x>202
 const presenting=view.after==='theater'&&view.lines.length<=6
 const wind=(roof?4:alley?2:.5)*(1+Math.sin(t*2.3)*.45)
 c=fc;c.clearRect(0,0,104,140)
 const g=['wife','plain','her'].includes(id),old=id==='old',red=id==='wife',wedding=red||id==='husband',carry=id==='her'
 const ink='#161521',trim=g?'#b69379':'#756878',slow=Math.sin(t*(old?1.61:g?2.18:1.87)+(g?1:0)),swing=Math.sin(phase-.2)*a
 const fold=ease(sit/.81),hang=ease((sit-.48)/.52),brace=Math.sin(Math.PI*fold)
 const bounce=(-1.03-run*.91)*Math.cos(phase*2-.33)*a,hip=-37+bounce+fold*34
 const lean=a*(.045+(carry?.065:.115)*run+.012*Math.sin(phase*2))+(view.kindling||view.pulling||wedding?0:(1-a)*.012*slow)+fold*.07+brace*.39
 const colors=red?['#5e2230','#9e3541','#c35e4a','#efbf7c']:g?['#4a2731','#824049','#ae6356','#dab486']:old?['#262636','#514b52','#716262','#b59a82']:['#191927','#322f40','#544958','#c8a681']
 const [shade,cloth,light,edge]=colors
 const vow=wedding&&(view.after==='vow'||view.fall),reach=vow?ease((clock-.29)/.68):0,j=ease(view.join||0)
 const role=wedding?(g?'她':'我'):g?'我':'他'
 const reply=view.lines[0]?.startsWith(role+'｜')?Math.sin(Math.min(1,(view.beat||0)/.74)*Math.PI)**2:0
 const nod=(.083*reply)+(vow?(view.lines.length>=5?.13:g?-.04:.05):view.lines.length?.04:0)
 const lift=.38*swing-.3*slow-.36*bounce
 const mirror=dir<0?-1:1
 c.save();c.translate(52,104);c.scale(mirror,1)
 function leg(j){
 // The stance foot travels back at ground speed, with a smooth return under the hip.
 let p=phase+(j===1?0:Math.PI),v=((p/(2*Math.PI)+.75)%1+1)%1,stance=.50-.10*run,k=(v-stance)/(1-stance);
 let len=(26+run*10)*stance,air=v<stance?0:Math.sin(Math.PI*k)**2;
 let dx=v<stance?len*(1-2*v/stance):-len*Math.cos(Math.PI*k)-air*(5+run*8);
 let ax=dx*a+j*(1-a)*3,ay=-3.5-air*(6+run*8)*a,tx=j*1.6,ty=hip-6;
 let d=Math.max(.1,Math.hypot(ax-tx,ay-ty)),h=Math.sqrt(Math.max(0,20.3**2-d*d/4))*(.24+.76*a);
 let kx=(ax+tx)/2+h*(ay-ty)/d,ky=(ay+ty)/2-h*(ax-tx)/d;
 if(g)kx=Math.max(-4,Math.min(6,kx));let col=j<0?'#2a212f':g?'#a27e72':'#53414b',shade=j<0?'#1b1726':g?'#684f51':'#392c3c';
 for(let [w,cl] of [[1,ink],[0,col]]){
 if(g){limb(tx,ty,kx,ky,3,3,shade);dot(kx,ky,3,shade)}else{limb(tx,ty,kx,ky,4+w,3.7+w,cl);dot(kx,ky,3.65+w,cl)}
 limb(kx,ky,ax,ay,3.65+w,3+w,cl)}
 limb(kx-2,ky,ax-2,ay,1.4,1,shade);
 limb(kx+2.6,ky+.4,ax+2.55,ay-2,.48,.44,trim);
 limb(kx-2,ky-2,kx+2,ky,1,.4,shade);
 if(!a||air<.12)box(ax-5,-1,14,1,'#080913aa')
 c.save();c.translate(ax,ay);c.rotate(air*(.3+run*.46)*a*(1.45-1.7*k));
 {c.drawImage(art[g?'gf':'mf'],-4.6,-2.8,13.5,6.3);c.restore();return}
 }
 function arm(far){
 const sign=far?-1:1
 let X=(far?3:-2)-sign*1.75*swing,Y=-35+.65*sign*swing
 let hx=X+sign*(3-swing*(12+run*5))+.65*slow*(1-a),hy=Y+33-5*Math.abs(swing)-run*7*a,hand=0
 if(g&&view.drop&&!view.approach){hx=far?21:18;hy=-16-5*view.drop;hand=1}
 if(!far&&reach){
 const hit=red?13:12.8
 hx+=(hit-hx)*reach;hy+=((red?-10:-6.8)-hy)*reach;hand=reach
 }
 if(carry){hx=far?16:13;hy=-11+lift;hand=1}
 if(presenting){hx=g?(far?15:19):(far?21:18);hy=(g?-29:-32)+Math.sin(t*5+sign)*2;hand=1}
 if(!old&&!far&&!g&&view.scene===11&&dir===-1&&(!view.lines.length||view.lines.length>4)){hx=22;hy=-25;hand=1}
 if(sit){let share=far?0:ease(view.offer||0)
 hx+=((far?-10:12)+share*10-hx)*fold;hy+=((far?1:-6)-7*share-hy)*fold;hand=fold
 if(g&&!far&&share>.1){dot(hx+4,hy-2,2.5,'#b87942');box(hx+3,hy-4,3,1,'#ffdb88')}}

 let dx=hx-X,dy=hy-Y,d=Math.max(1,Math.hypot(dx,dy)),k=Math.sqrt(Math.max(0,17.15**2-d*d/4))*.78
 let ex=(hx+X)*.5-k*dy/d,ey=(hy+Y)*.5+k*dx/d
 {
 const sleeve=art[red?'wedArm':g?'ga':'ma']
 function segment(x0,y0,x1,y1,u,v,w,h,dw,over){
 const length=Math.hypot(y1-y0,x1-x0)
 c.save();c.translate(x0,y0);c.rotate(Math.atan2(y1-y0,x1-x0)-Math.PI/2)
 c.drawImage(sleeve,u,v,w,h,-dw/2,-over,dw,length+over+1.1);c.restore()
 }
 c.save();if(far)c.globalAlpha=.92
 segment(X,Y,ex,ey,0,0,g?32:35,65,8.6,3.5)
 dot(ex,ey,3.35,red?'#8e3532':g?'#70393d':'#312c3c')
 segment(ex,ey,hx,hy,g?8:10,58,g?29:31,g?52:65,8.4,1.6)
 c.save();c.translate(hx,hy);c.rotate((Math.atan2(hy-ey,hx-ex)-Math.PI/2)*(1-hand)-1.54*hand)
 c.drawImage(sleeve,g?19:21,g?110:122,17,g?24:20,-2.4,-.4,4.5,5.7)
 c.restore();c.restore();return
 }
 }
 function body(){
 if(sit<=0){leg(-1);leg(1)}
 else for(let d of [-1,1]){
 const heel=d*3+hang*(13+Math.sin(t*(g?2.25:1.8)+d*.7+x)*(g?2.4:1))
 const hy=-3+hang*19,thigh=20.3-2.8*hang
 const span=Math.max(1,Math.hypot(heel,hy-hip))
 const reach=Math.sqrt(Math.max(0,thigh*thigh-span*span*.25))
 let knee=heel*.5+reach*(hy-hip)/span,ky=(hip+hy)*.5-reach*heel/span
 knee+=(15+d*2-knee)*hang;ky+=(-3-ky)*hang

 limb(0,hip,knee,ky,5,4,shade);dot(knee,ky,4,shade);limb(knee,ky,heel,hy,4,3,g?'#8a7169':shade);limb(knee+2,ky,heel+2,hy,1,.6,g?'#c39782':'#544c5a')
 if(g){limb(0,hip,knee,ky,6,6,'#324354');limb(knee,ky,knee-1,ky+8*hang,5,5,'#324354')}
 {c.drawImage(art[g?'gf':'mf'],heel-4,hy-3,13.5,6);continue}
 }
 c.save();c.translate(0,hip);c.rotate(lean);c.translate(0,.44*slow*(1-a))
 if(!carry||presenting)arm(true)
 {
 const key=g?'g':'m',steady=.26*slow*(1-a),lag=view.silkLag||0
 // Pleats open progressively below the hips, staying anchored at the belt.
 c.save();c.rotate(-lean*.91)
 const clothPic=art[red?'wsk':key+'s']
 let drift=-.38*mirror*wind-a*(1+run*3+Math.sin(phase-.55)*1.2)
 const hem=-hip-(g?9:8)+fold*18-steady
 if(fold>.04){
 const w=fold*16
 poly([-6,-5,w,-9,w+6,-6,w+4,6*fold,2,5,-7,0],g?'#404556':'#302c3c')
 limb(0,1,w,-2,1.1,.5,g?'#70646a':'#594553')
 }
 const strips=100, waist=g?17:11
 for(let i=0;i<strips;i++){
 const f=(i+.5)/strips,sy=clothPic.height/strips
 let width=(g?23:20)+(g?7:11)*a*f*Math.abs(Math.sin(phase-.2))+fold*6
 let center=(g?4*a*Math.sin(f*Math.PI):0)+drift*f*f+fold*(3+7*f)+Math.sin(t*2.15-f*2.4)*f*.47
 c.drawImage(clothPic,0,i*sy,clothPic.width,sy,center-width/2,-waist+i*(hem+waist)/strips,width,(hem+waist)/strips+.25)
 }
 c.restore()
 const tilt=nod-.46*lean+.017*slow+.018*swing
 if(g){
 for(let strand=0;strand<2;strand++){
 let px=-6+tilt*10,py=-47
 for(let n=1;n<=9;n++){
 const r=n/9,force=lag*(6+run*5)+wind*mirror*.63
 const xx=-6+tilt*10-(3+strand*2)*r-force*r*r+Math.sin(t*2.6-3*r+strand)*r*.9+r*lag*Math.sin(phase-r*3)*1.8
 const yy=-47+(24+strand*3)*r-Math.abs(force)*r*r*.36
 limb(px,py,xx,yy,1.06,1,strand?'#a43d37':'#d26650');limb(px-.78,py,xx-.78,yy,.21,.21,'#ed9e6e')
 px=xx;py=yy
 }}}
 c.drawImage(art[red?'wedBody':key+'b'],g?-7.4:-8.2,-42,g?15.4:17,g?32:36)
 if(wedding&&!red){limb(5,-24,-6,-15,1.6,1.35,'#962c2d');limb(6,-23,7+swing,-11,1.45,.75,'#bf5042');c.drawImage(art.bloom,1,-30,10,11)}
 poly([-3,-45,2,-45,2,-41,-3,-42],"#ae7361")
 c.save();c.translate(0,-42);c.rotate(tilt)
 c.drawImage(art[key+'h'],g?-8.5:-7.9,-15.6,g?17:16.8,15.6)
 if(g){let end=-.3-swing*.83+Math.sin(t*3)*.22;limb(-.4,-6,end,-3,.23,.19,'#be925a');dot(end,-3,.51,'#ffeac0')}
 c.restore()
 if(carry&&!presenting){
 c.save();c.translate(-5,-36+.4*swing-.28*bounce);c.rotate(-lean*.56+.014*swing);c.drawImage(art.cloth,0,0,24,24);c.restore()
 }else arm(false)
 c.restore();return
 }
 }
 if(old)veteran(a,phase,run);else body()
 c.restore()
 // Apply the local light only to opaque pixels. Project the same silhouette onto the floor.
 c.save();c.globalCompositeOperation='source-atop'
 const wash=c.createLinearGradient(0,38,0,104)
 wash.addColorStop(0,cool?'#83baff23':roof?'#ffc18522':'#ffca8715')
 wash.addColorStop(.64,'#2b294309');wash.addColorStop(1,'#10182c39')
 box(0,0,104,140,wash);c.restore()
 c=main;c.save();c.translate(Math.round(x*4)/4,270);if(!old&&!g)c.scale(1.085,1.085)
 c.save();c.scale(1,.16);dot(0,0,sit?12:17,'#080b1980');dot(0,0,9,'#08091594');c.restore()
 if(!sit&&!roof){
 c.save();c.transform(1,0,sideLight*.24,-.31,0,0);c.globalAlpha*=alley?.07:.115
 c.drawImage(figure,-52,-104,104,140);c.restore()
 }
 c.drawImage(figure,-52,-104,104,140)
 rimC.clearRect(0,0,104,140);rimC.drawImage(figure,0,0,104,140);rimC.save();rimC.globalCompositeOperation='source-in';rimC.fillStyle=cool?'#a0d1ff':'#ffcf91';rimC.fillRect(0,0,104,140)
 rimC.globalCompositeOperation='destination-out';rimC.drawImage(figure,-sideLight*.42,.4,104,140)
 rimC.restore();c.globalAlpha*=.51*strength;c.drawImage(rim,-52,-104,104,140)
 c.restore()
}
function workbench(x,w,writing){
 c.save();c.translate(x,220)
 const ink='#151425',wood='#55363a',gold='#ac7651'
 // Both work surfaces share a vanishing plane and the same four foot contacts.
 for(let i=0;i<4;i++)box(-4+i,38+i,w+8-i*2,9-i,'#080c1d36')
 for(let a of [8,w-15]){
 box(a+2,4,5,36,'#241c2a')
 box(a-3,44,13,2,'#0b0d1ace')
 box(a,5,7,40,ink);box(a+1,7,4,37,wood);box(a+1,15,1,26,'#92604a')
 box(a,40,7,2,'#312333');box(a+1,40,5,1,gold)
 }
 box(14,29,w-28,4,'#271c29');box(14,29,w-28,1,'#865445')
 box(6,4,w-12,12,ink);box(7,5,w-14,9,wood)
 for(let a of [8,w-30]){
 box(a,6,22,8,'#301f2c');box(a+1,7,20,6,'#68423e')
 box(a+9,9,4,2,gold);box(a+10,9,2,1,'#dbad70')
 }
 for(let j=0;j<6;j++){box(14,16+j,7-j,1,wood);box(w-21+j,16+j,7-j,1,wood)}
 poly([0,1,6,-5,w-6,-5,w,1], '#88604a')
 box(0,1,w,5,ink);box(1,1,w-2,3,'#58353a');box(1,1,w-2,1,'#ce9163')
 for(let j=0;j<15;j++)box(6+Math.floor(rnd(j)*(w-21)),-4+j%5,3+j%11,1,'#3c24344d')
 if(writing){
 box(10,-1,24,2,'#3a222c');box(14,-4,15,4,'#40303a');box(16,-5,11,2,'#c18b51')
 box(20,-12,3,7,'#8e583b');box(16,-15,11,4,'#bc8048');box(18,-20,7,6,'#ffb950')
 box(20,-23,3,9,'#fff0ad');box(21,-25,1,4,'#fff7d0')
 box(35,-4,14,4,'#28202a');box(37,-4,9,1,'#746368')
 poly([53,-6,68,-7,71,-6,86,-7,89,0,71,1,52,0],'#d6b492')
 box(70,-6,1,7,'#92694f');for(let i=0;i<5;i++)box(56+i*3,-5,1,3+i%2,'#805845')
 for(let i=0;i<3;i++)limb(97+i*2,-6,93+i*6,-21+i*2,.8,.6,'#b58d69')
 box(94,-10,10,10,'#455165');box(95,-10,3,9,'#95a3a3');box(93,-11,12,2,'#a7ac9d')
 }else{
 for(let a of [49]){box(a,-16,24,16,ink);box(a+1,-15,22,14,wood);box(a+1,-15,22,2,'#946450');box(a,-11,24,2,ink);box(a+10,-12,4,5,gold);box(a+11,-10,2,2,ink)}
 }
 c.restore()
}
function shadowWork(mode){const S={t,age:s.flash||1,thread:s.thread||0,scene:"mend",litTime:s.burn||0,lamp:ease(((s.burn||0)-.25)/2),shadow:ease(((s.burn||0)-2)/1.7)},g=c;
const pi=Math.PI,tau=2*pi,si=Math.sin,co=Math.cos,min=Math.min,max=Math.max,abs=Math.abs,sq=Math.sqrt;
const clamp=(n,l=0,h=1)=>min(h,max(l,n)),lerp=(a,b,t)=>a+(b-a)*t,ss=t=>(t=clamp(t),t*t*(3-2*t)),ramp=(t,a,b)=>ss((t-a)/(b-a)),frac=n=>n-Math.floor(n),rand=n=>frac(si(n*735.354+122.27)*28754.278);
const gold='#f3c680',ivory='#fff0ce',wine='#50151e',ink='#180f19',sun='#ffc479';
const fontSong='"Songti SC","STSong","Noto Serif CJK SC","SimSun","Source Han Serif SC",serif',fontSans='"PingFang SC","Microsoft YaHei","Noto Sans CJK SC",sans-serif';
function rect(x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}
function box(x,y,w,h,c){rect(Math.round(x*2)/2,Math.round(y*2)/2,w,h,c)}
function ell(x,y,r,q,c){g.fillStyle=c;g.beginPath();g.ellipse(x,y,r,q,0,0,tau);g.fill()}
function disk(x,y,r,c){ell(x,y,r,r,c)}
function seg(ax,ay,bx,by,w,c){g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(ax,ay);g.lineTo(bx,by);g.stroke()}
function poly(a,c,s,w=1){g.beginPath();for(let i=0;i<a.length;i+=2)g.lineTo(a[i],a[i+1]);g.closePath();if(c){g.fillStyle=c;g.fill()}if(s){g.strokeStyle=s;g.lineWidth=w;g.stroke()}}
function curve(x,y,cx,cy,dx,dy,ex,ey,w,c){g.beginPath();g.moveTo(x,y);g.bezierCurveTo(cx,cy,dx,dy,ex,ey);g.lineWidth=w;g.strokeStyle=c;g.stroke()}
function ring(x,y,r,w,c,a=0,b=tau){g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.arc(x,y,r,a,b);g.stroke()}
function rounded(x,y,w,h,r,fill,edge,l=.5){g.beginPath();g.roundRect(x,y,w,h,r);if(fill){g.fillStyle=fill;g.fill()}if(edge){g.strokeStyle=edge;g.lineWidth=l;g.stroke()}}
function grad(x,y,X,Y,...cl){const a=g.createLinearGradient(x,y,X,Y);cl.forEach((c,i)=>a.addColorStop(i/(cl.length-1),c));return a}
function glow(x,y,r,c,ry=r){g.save();g.translate(x,y);g.scale(1,ry/r);const a=g.createRadialGradient(0,0,0,0,0,r);a.addColorStop(0,c);a.addColorStop(1,c.slice(0,7)+'00');rect(-r,-r,r*2,r*2,a);g.restore()}
function alpha(a,fn){if(a<=0)return;g.save();g.globalAlpha*=clamp(a);fn();g.restore()}
function on(x,y,ang,fn,sx=1,sy=sx){g.save();g.translate(x,y);if(ang)g.rotate(ang);g.scale(sx,sy);fn();g.restore()}
function text(s,x,y,size,color=ivory,align='left',weight=500,family=fontSong,track=0){
 g.save();g.fillStyle=color;g.font=(Math.round(weight/100)*100)+' '+Math.round(size*10)/10+'px '+family;g.textBaseline='middle';g.textAlign=align;
 if(track){const a=Array.from(s),w=a.map(k=>g.measureText(k).width),d=w.reduce((sum,v)=>sum+v,0)+track*(w.length-1);g.textAlign='left';let xx=x-(align==='center'?d/2:align==='right'?d:0);a.forEach((k,i)=>{g.fillText(k,xx,y);xx+=w[i]+track})}
 else g.fillText(s,x,y);
 g.restore()
}
function flower(x,y,r,c='#cd392d',hi='#ffbb6b',rot=0){
 on(x,y,rot,()=>{
 for(let i=0;i<5;i++)on(0,0,i*tau/5,()=>{
 ell(-.119,-.58,.275,.43,c);ell(.139,-.58,.272,.405,c);
 seg(0,-.17,-.07,-.58,.045,hi);seg(.04,-.14,.16,-.44,.034,hi)
 });
 disk(0,0,.19,hi)
 },r)
}
function sprig(x,y,s,ang=0,c='#eabc70'){
 on(x,y,ang,()=>{
 curve(-22,5,-14,-1,-6,2,0,-2,.6,c);
 curve(-16,2,-11,-2,-10,-6,-10,-6,.45,c);
 for(let [a,b,d] of [[-16,2,1.22],[-9,-4,.68],[-6,3,1.95]])on(a,b,d,()=>ell(0,0,1.1,3.1,c));
 flower(0,-2,5,'#ce4532',c);flower(-11,-7,2.7,'#b33021',c,.6);disk(-5,-6,1,c)
 },s)
}
function paperPerson(x,y,scale,dir,girl,angle,t,wide=false,grips=null){
 on(x,y,angle,()=>{
  const outline='#47141b',c=girl?'#ae321d':'#4c3940',p=girl?'#ea6630':'#5f7266',light='#ffda81',rivet='#e5a443';
  function pin(x,y){disk(x,y,1.76,outline);disk(x,y,1.22,rivet);disk(x,y,.54,outline)}
  function motif(x,y,r){on(x,y,0,()=>{for(let k=0;k<7;k++)on(0,0,tau*k/7,()=>ell(0,-.68,.12,.28,light));disk(0,0,.27,light)},r)}
  for(let dx of [-6,5]){
   poly([dx-4,-18,dx+3,-14,dx+3,-5,dx+8,-5,dx+10,-7,dx+10,-3,dx+5,-1,dx-4,-1],c,outline,.9);
   seg(dx-3,-2,dx+6,-2,.7,light)
  }
  // Back ribbons and headdress
  poly([-4,-74,-11,-77,-24,-63,-18,-61,-13,-65,-13,-55,-9,-56,-7,-66],c,outline,.9);
  poly([-4,-58,-11,-50,-6,-37,-14,-11,-6,-9,6,-8,16,-12,10,-34,8,-54,5,-58],c,outline,1);
  poly([-2,-57,-5,-54,4,-39,0,-55],light,outline,.5);
  for(let j=-2;j<=2;j++){
   let dx=j*4.7;
   seg(dx*.59,-32,dx,-14,.65,light);
   motif(dx,-17-abs(j)*.5,2)
  }
  curve(-13,-14,-8,-12,4,-10,15,-14,.8,light);curve(-12,-16,-8,-14,7,-12,14,-16,.5,light);
  poly([-7,-72,7,-72,9,-69,8,-67,12,-64,9,-64,9,-62.2,7.1,-61.7,9,-61,8,-59,3,-59,1,-55,-3,-54,-4,-60,-8,-63],'#f7b555',outline,1);
  poly([1,-68,5,-69.3,7,-68.4,4,-68],outline);seg(2,-66.3,6.7,-67,.72,outline);disk(5,-66.2,.95,outline);
  curve(-.5,-71,2,-75,6,-74,9,-70,.76,outline);seg(5.5,-61.7,8.6,-61.8,.75,c);
  poly([-9,-60,-12,-73,-6,-81,4,-79,9,-73,4,-72,-2,-69,-2,-64,-5,-64,-6,-59],outline);
  if(girl){
   disk(-10,-73,6,outline);disk(-6,-81,5,outline);
   poly([-14,-76,-12,-86,-7,-82,-1,-88,3,-82,8,-85,10,-74,-1,-74],p,outline,1);
   for(let i=0;i<5;i++){
    let xx=-11+4.7*i;motif(xx,-77.4-abs(2-i)*.75,2.17);
    curve(xx,-80,xx+1,-86,xx+3,-85,xx+4,-87,.69,outline);disk(xx+4,-87,1.3,p)
   }
   for(let j=0;j<3;j++){let xx=-11-j*1.95;seg(xx,-76,xx-1,-57+j*3,.61,rivet);disk(xx-1,-57+j*3,1.26,p)}
   motif(-7,-71,3.5);seg(-3,-65,-4,-60,.8,light);disk(-4,-60,1.4,light);
  }else{
   poly([-11,-82,-9,-88,5,-88,8,-75,-10,-74],c,outline,1);
   rect(-10,-82,16,2,rivet);motif(0,-81,3.4);
   poly([-10,-82,-28,-84,-30,-81,-10,-79],c,outline,.84);
   flower(6,-77,3.8,'#bf391d',rivet)
  }
  poly([-6,-58,-3,-55,9,-49,7,-45,-9,-54],'#be381e',outline,.77);
  motif(4,-45,3.8);
  let h=wide?0:si(t*1.92)*2+si(t*.54),ex=11,ey=-35+h*.38,wx=24+h*.6,wy=-41+h;
  poly([-8,-53,0,-54,ex+4,ey-2,ex-2,ey+5,-8,-42],p,outline,1);
  pin(-3,-51);motif(2,-44,3.6);
  if(!wide)poly([wx-1,wy-2,wx+4,wy-5,wx+6,wy-5.8,wx+5.4,wy-3.6,wx+9,wy-4.2,wx+10,wy-3,wx+6,wy-.4,wx+2,wy+.4],light,outline,.78);
  poly([ex-3,ey-3,wx-3,wy-4,wx+2,wy+6,ex+3,ey+6,ex-4,ey+5],c,outline,1);
  seg(wx-5,wy-3,wx,wy+6,.8,light);motif(17,-36+h,3.4);pin(ex,ey);pin(wx,wy);
  if(grips){
   const rod=(u,v,[gx,gy])=>{const dx=gx-x,dy=gy-y;seg(u,v,(dx*co(angle)+dy*si(angle))/(scale*dir),(dy*co(angle)-dx*si(angle))/scale,1.15,outline)};
   rod(wx,wy,grips[0]);rod(-3,-51,grips[1])
  }else if(!wide){seg(wx,wy,wx+15,4,.49,outline);seg(-3,-51,-12,6,.6,outline)}
 },scale*dir,scale)
}
function jointStudy(){
 const a=S.age,t=S.t,f=S.thread;
 const k=S.scene==='mend'?ramp(a,0,.57):1-ramp(a,2.19,2.86);
 alpha(k,()=>{
  rect(0,0,640,360,'#0a0918ba');
  on(320,175,.008*si(t*.42),()=>{
   rounded(-219,-111,438,219,3,'#1d1220','#ac6e41',1.05);
   rect(-214,-106,428,208,grad(-200,-110,174,114,'#773829','#b86a3c','#5a2b2a','#311d2b'));
   g.save();rect(-214,-106,428,208,'#ff641007');g.beginPath();g.rect(-214,-106,428,208);g.clip();
   for(let i=0;i<95;i++){
    let y=rand(i+82)*208-106;
    curve(-215,y,-95,y+rand(i+3)*4,68,y-7,215,y-1,rand(i)*1.2,'#280f1933')
   }
   glow(-28,-15,213,'#ffc657c0');
   on(-141,142,-.145,()=>paperPerson(0,0,4.55,1,true,0,0,true));
   let wx=-141+4.55*(24*co(-.145)-41*si(.145)),wy=142-4.55*(41*co(.145)+24*si(.145));
   // Pivot the detached hand into the wrist and close its red loop.
   let jx=wx+(f?0:32),jy=wy+(f?0:18);
   curve(wx,wy,wx+5,wy+29*(1-f),jx-3,jy+37*(1-f),jx,jy,2.02,'#8a0c1c');
   curve(wx,wy-1,wx+5,wy+29*(1-f)-1,jx-3,jy+37*(1-f)-1,jx,jy-1,.81,'#fa5e33');
   on(jx,jy,lerp(.34,-.17,f?1:0),()=>{
    poly([-6,0,1,-11,12,-11,23,-22,31,-22,30,-18,27,-13,44,-16,50,-14,48,-9,33,-5,46,-5,47,-.8,30,4,16,6,7,4,0,7,-6,6],'#f8b25e','#481b21',2);
    seg(29,-.8,40,-4,.77,'#8c3225');curve(14,-9,17,-7,20,-6,26,-9,1,'#8c3225');disk(0,0,5,'#421821');ring(0,0,5.4,1,'#ffcf77')
   });
   on(143,56,.26,()=>{
    rect(-15,-24,30,48,'#722234');for(let i=0;i<22;i++)seg(-15,-21+i*2,15,-23+i*2,.8,i%2?'#a31324':'#ee352a');
    for(let j of [-1,1]){ell(0,j*24,20,5,'#5d2b24');ell(0,j*24-2,20,4,'#d9934f');ell(0,j*24-2,6,1.6,'#32161b')}
   });
   curve(129,55,66,49,45,99,13,58,2.3,'#730f20');curve(129,54,66,48,45,98,13,57,1.15,'#ff4a32');
   let ty=wy+24*(1-f);
   curve(13,58,-12,25,wx+si(t*2)*8+64*(1-f),50,wx,ty,2.55,'#78111e');curve(13,57,-12,24,wx+si(t*2)*8+64*(1-f),49,wx,ty-.9,1.22,'#fa3f28');
   if(f>.5){
    ring(wx,wy,12-5.5*f,2.5,'#bc1b20',-.7,-.7+f*tau*2.2);seg(wx+3,wy,wx+12*f,wy-9*f,2,'#d32219');
    alpha(ramp(f,.7,1),()=>flower(wx,wy,6.4,'#ce2722','#ffcb65'))
   }else{glow(wx,wy,26+si(t*3)*6,'#ffe189b8');ring(wx,wy,13+2*si(t*4),.93,'#ffe6a8')}
   for(let i=0;i<28;i++)ell(181-311*rand(i),-73+155*rand(i+52)-17*si(t*.45+i),.73,.42,'#ffefc770');
   g.restore()
  },.93+.07*k)
 })
}
function paperStage(){
 let t=S.litTime;
 alpha(S.lamp,()=>{
  g.save();g.beginPath();g.moveTo(267,168);g.lineTo(314,66);g.lineTo(511,66);g.lineTo(550,158);g.lineTo(550,251);g.lineTo(267,251);g.clip();
  glow(425,182,207+si(S.t*3),'#ffba4fe8',164);glow(424,169,145,'#fff5abc5');glow(473,199,125,'#ffd88e99');
  rect(264,60,290,195,'#ffce6550');
  for(let i=0;i<5;i++)curve(278,216+i*5,378,211,425,228,550,213+i*6,.34,'#a2582033');
  for(let j=0;j<3;j++)on(317+j*9,226,-.19+j*.32,()=>{
   curve(0,0,-3,-29,-7,-41,-30,-55,.95,'#8c471c74');sprig(-9,-33,.83,-.32,'#b37540')
  });
  let q=ramp(t,.31,5.96);
  for(let i=0;i<2;i++){
   let d=i?-1:1,x=405-d*(62-23*q),y=232+si(t*2.7+i)*.83;
   alpha(S.shadow,()=>{
    paperPerson(x,y,1.1,d,i===1,-.036*si(t*1.6+i),t)
   })
  }
  g.restore();
  glow(410,283,191,'#ff9f4036',54)
 })
}
function titleFlower(x,y,s){
 on(x,y,-.28,()=>{
   for(let i=0;i<2;i++)on(0,0,i*.41,()=>{
    for(let k=0;k<8;k++)on(0,0,k*pi/4,()=>{
     let c=i?'#e2482d':'#9d1720';ell(0,-(i?4.6:7),i?3:4.1,i?3.6:6,c);
     curve(0,-3,-2,-4,-2.5,-8,-.8,-(i?7:11),.57,i?'#ff9550':'#d84326')
    })
   });
   for(let j=0;j<8;j++)on(0,0,j*pi/4,()=>disk(0,-3,.66,'#ffe4a5'));disk(0,0,2,'#f4b352')
 },s)
}
function theatricalTitle(){
 let a=S.age,k=ramp(a,.65,2.1)*(1-ramp(a,4.93,6.44));
 alpha(k,()=>{
  glow(320,171,218,'#140b16e5',136);
  const v=ss((a-.58)/4.9);
  on(320,172,0,()=>{
   let spacing=13+8*v;
   const c=grad(0,-36,0,32,'#fff4d2','#ffe0a0','#f5b769');
   g.shadowColor='#410b0e';g.shadowBlur=9;g.shadowOffsetY=3;
   text('红绣花',-2,-1,53,c,'center',700,fontSong,spacing);
   g.shadowBlur=0;g.shadowOffsetY=0;
   curve(-158,32,-94,31,-75,40,-16,32,1.22,'#bd271e');
   curve(-16,32,34,25,40,47,97,31,1.48,'#d83322');curve(97,31,107,28,118,22,132,31,.8,'#fc8b51');
   sprig(113,27,1.1,-.35);titleFlower(98,29,.91);titleFlower(111,23,.36);
   text('六十年前　·　仲夏',0,61,11.6,ivory,'center',550,fontSong,2.5)
  },.974+v*.048)
 })
}
 if(mode==='title'){theatricalTitle();return}
 if(mode==='screen'){paperStage();return}
 jointStudy()
 const f=s.thread||0
 let i=f<.4?0:f<.7?1:f<1?2:3
 let x=[297,261,463,320][i],y=[135,117,230,310][i]
 if(i<3){ring(x,y,16+si(t*3)*2,1,'#ffedb4');glow(x,y,22,'#ffe2a440')}
 if(i===1){seg(262,117,317,151,1.7,'#401623');seg(262,116,317,150,1,'#fff6d1');ring(317,150,2,1,'#ffe4ba')}
 if(i===2){let dx=456+185*(f-.7);seg(451,230,dx,230,2,'#f45239');disk(dx,230,4,'#ffdf92');text('→',500,232,19,ivory,'center')}
 text('糖 饼　 ／　 修 补 皮 影',320,43,13,gold,'center')
 text(['轻点手腕，把两处旧眼对齐','轻点旧针眼，穿入红线','按住线轴向右拉，留一点松','活结系好了。　轻点继续'][i],320,310,15,ivory,'center')
}
let mending=false
function stitch(x,y,keyPress=false){
 let f=s.thread||0
 if(f>=1){delete s.thread;stop();say(['糖饼｜您瞧，这回能牵得住了。','糖饼｜得给她留一点儿松。','糖饼｜线系死了，她就牵不住他了。'],'repaired');return}
 if(f<.7){
 if(!keyPress&&Math.hypot(x-(f<.4?297:261),y-(f<.4?135:117))>47)return
 s.thread=f<.4?.46:.72;fx('cloth')
 }else if(keyPress){s.thread=Math.min(1,f+.15);fx('cloth')}
 else if(Math.hypot(x-(456+185*(f-.7)),y-230)<55){mending=x;return}
 save()
}
function fire(x,y,k){
 if(k<=0)return
 c.save();c.translate(x,y);c.scale(k,k)
 const flick=Math.sin(t*5)*.64+Math.sin(t*11)*.45
 glow(0,-5,27+flick,'#ff9c3d99')
 poly([-3,-2,-2,-6,flick,-12+flick,3,-4,2,0,-2,0],'#ffad49')
 poly([-1.8,-1,flick,-8,1.8,-2,1,0,-1,0],'#fff8cb');c.restore()
}
function candle(){
 let k=ease((s.burn||0)/.42)
 c.save();c.translate(526,218)
 c.save();c.scale(1,.17);dot(2,0,15,'#130f2088');c.restore()
 box(-11,-3,22,4,'#291b24');box(-9,-4,18,3,'#865338');box(-7,-4,10,1,'#e6ac68')
 box(-3,-11,6,7,'#633b30');box(-2,-11,2,7,'#ce8e50')
 poly([-10,-13,10,-13,6,-9,-5,-9],'#935230');box(-10,-14,20,2,'#d39a5b')
 box(-5,-35,10,21,'#793d35');box(-4,-35,8,21,'#d99870');box(-3,-35,4,21,'#f2c691')
 box(-5,-35,10,2,'#ffe0a9');box(2,-34,2,8,'#f4cda0');box(-4,-34,2,5,'#ffe0a9')
 box(-1,-38,2,4,'#341c23')
 if(k){c.save();c.globalAlpha=k;glow(0,-41,70,'#ffae504f');glow(-1,-8,28,'#ffb24d59');c.restore();fire(0,-37,k)}
 c.restore()
}
function stage(){
 c.drawImage(art.night,0,0)
 for(let i=0;i<78;i++){let y=67+(i*97+t*(91+i%6*15))%131,x=65+(i*37+196-y*.18)%112;box(x|0,y|0,1,3+i%6,'#addafb4d')}
 let lit=s.burn>0
 box(0,0,640,360,'#07153560')
 if(lit)shadowWork('screen')
 workbench(79,116,true);workbench(501,78,false)
 glow(100,203,57+Math.sin(t*4)*2,'#ffac5266')
 glow(100,209,16,'#ffc46c72');if(lit){c.save();c.globalAlpha=ease(s.burn/.5);glow(530,211,59,'#e4995842');box(514,221,23,1,'#ffd39775');c.restore()}
 box(99,265,2,9,'#ffc98d20');box(95,275,12,1,'#ffc98d22')
 let bx=Math.round(s.crate||236);box(bx-32,265,64,5,'#0a0a1a80')
 glow(595,115,lit?90:41,lit?'#ff9c4466':'#fc70452b')
 c.drawImage(art.chest,Math.round((s.crate||236)-280),-4)
 {limb(bx+25,245,bx+34,243,1.6,1.1,'#ba8b57');limb(bx+34,243,bx+26,249,1,1,'#835636')}
 if(s.scene===-2||s.scene===0&&s.approach){c.save();c.translate(327,264);c.scale(-1,1);littleBride(0,0,1.37);c.restore()}
 if(s.scene===1&&!s.approach){
 c.save();c.translate(164,216);c.scale(-1,1);littleBride(0,0,1.38);c.restore()
 }
 candle()
 player('old')
}
// The sweet is one object. Ownership passes at the instant the two palms meet.
function sugarBeat(){
 const age=s.treatTime??(s.scene===8?5:0)
 const extend=ease(age/.68),take=ease((age-.8)/.72),eaten=ease((age-2.18)/.5)
 return {age,extend,take,eaten,open:extend*(1-take)}
}
function osmanthus(x,y,size=1){
 c.save();c.translate(x,y);c.scale(size,size);c.rotate(-.08)
 poly([-4,0,-3,-3,2,-3,4,-1,3,1,-3,1],'#8d4423');box(-3.5,-2.7,6.7,2.8,'#e7a455')
 box(-3,-3.2,5.5,.9,'#f8da93');box(-2,-1.7,.8,.67,'#ae5733');box(.5,-2,.8,.65,'#8c4938')
 c.restore()
}
function boy(x,y,mode='stall',walking=0,phase=0){
 const roof=mode==='roof',play=mode==='learn',call=roof||mode==='call',stall=mode==='stall'
 const z=Math.sin(t*3),swing=walking*Math.sin(phase),{age,extend,take,eaten,open}=sugarBeat()
 const wait=stall&&age===0?s.reach||0:0
 const reach=stall?Math.max(wait*.77,open,age>0?(.77+.23*extend)*(1-take):0):0
 const chew=stall?take*(1-ease((age-2.66)/.6)):0
 const speaking=s.lines[0]?.startsWith('糖饼｜')
 const shout=call?(s.cubCall??(speaking?1:.73)):0
 const up=reach*2.7+shout*1.15
 const lean=reach*.09+walking*.2-.067*shout
 const hip=-30-up+.35*z-walking*1.15*Math.cos(2*phase)
 const place=(xx,yy)=>[xx*Math.cos(lean)-yy*Math.sin(lean),hip+xx*Math.sin(lean)+yy*Math.cos(lean)]
 c.save();c.translate(x,y)
 if(!roof){c.save();c.scale(1,.18);dot(0,0,12,'#10132488');dot(-1,0,7,'#1814218a');c.restore()}
 for(const sign of [-1,1]){
  const p=phase+(sign===1?0:Math.PI),v=((p/(2*Math.PI)+.75)%1+1)%1,fly=v<.43?0:(v-.43)/.57,lift=Math.sin(Math.PI*fly)**2
  const ax=sign*(1-walking)*3.1+walking*(v<.43?10-20*v/.43:-10*Math.cos(fly*Math.PI)-5*lift)
  const ay=-3-1.96*reach-8*lift*walking,thigh=sign*1.7
  let [kx,ky]=joint(thigh,hip,ax,ay,14.5,-1)
  linkPart(art.cubShin,kx,ky,ax,ay,5.8,0,44,.8,1)
  linkPart(art.cubPant,thigh,hip,kx,ky+4,10.2,0,106,1.4,2)
  c.save();c.translate(ax,ay);c.rotate(.28*reach+lift*walking*(.73-1.1*fly))
  c.drawImage(art.cubFoot,-3.5,-2.3,11.2,5.4);c.restore()
 }
 function sleeve(far){
  const [sx,sy]=place(far?2.5:-1,-18.8)
  let wx=sx+2+(far?1:-1)*swing*13,wy=sy+19.5-5*Math.abs(swing),rotation=null
  if(stall){
   const f=far?reach*.77:reach
   wx=blend(wx,far?16:18.6,f);wy=blend(wy,far?-55:-58,f)
   if(f>0)rotation=-f*1.95
   if(!far&&chew){
    const eat=ease((age-.8)/.72),lower=ease((age-2.66)/.6);wx=blend(blend(18.6,10,eat),wx,lower);wy=blend(blend(-58,-52.4+z*.42,eat)-3*Math.sin(eat*Math.PI),wy,lower);rotation=-1.95*reach-2.82*chew
   }
  }
  if(call){
   wx=blend(wx,far?8.3:5.4,shout);wy=blend(wy,far?-56:-54.2,shout)
   rotation=-shout*3.09
  }
  if(play){
   wx=far?18+2*z:12;wy=far?-43+Math.sin(t*2.5)*3:-39+1.5*z
   rotation=-1.9
  }
  castArm(true,sx,sy,wx,wy,far,rotation)
 }
 sleeve(true)
 c.save();c.translate(0,hip);c.rotate(lean)
 c.drawImage(art.cubTorso,-6.9,-23.5,13.8,25.5)
 c.save();c.translate(-3,-8.8);c.rotate(.093*z+.36*swing-lean)
 c.drawImage(art.cubPouch,-2.9,0,5.5,10.5)
 c.drawImage(art.coin,1.15,-.3,3.6,7);c.restore()
 c.save();c.translate(.1,-22.65)
 c.rotate(.035*z-.13*walking-.48*shout-.23*reach+.18*chew-(stall?.08*(s.peek||0):0)-(play?.16:0))
 c.drawImage(art.cubHead,-8.4,-13.9,15.6,15.1)
 if(Math.sin(1.46*t+.1)>.993)limb(3.8,-6.1,5.1,-6,.41,.45,'#b47859')
 if(speaking&&Math.sin(t*13)>.02)dot(5.15,-2.73,.46,'#773a3c')
 c.restore();c.restore()
 if(play){
  const px=21+z*1.7,py=-60+2*Math.sin(2.5*t)
  limb(13,-36+z,px,py+2,.47,.42,'#57362c')
  limb(19+z,-42,px+6,py-2,.37,.37,'#b79168')
  c.save();c.translate(px,py);c.scale(-1,1);c.rotate(.18*z)
  c.drawImage(art.cubToy,-7,-10,14,19);c.restore()
 }
 sleeve(false)
 if(stall&&age>=.8&&eaten<1){
  osmanthus(blend(496-x,11.3,take),blend(194-y,-56.7+.42*z,take)-3*Math.sin(take*Math.PI),1-eaten)
 }
 c.restore()
}
function sellerArm(sx,sy,x,y,holding=false){
 const wrist=x+4.1,handY=y+.45
 let [ex,ey]=joint(sx,sy,wrist,handY,14.8,-1)
 // Elbow stays low as the vendor turns his palm up to offer the sweet.
 ex=Math.min(sx+6,ex)
 ey=Math.max(sy+9,ey)
 linkPart(art.sellerUpper,sx,sy,ex,ey,10.4,0,131,3.9,3.1)
 c.save();c.translate(ex,ey);c.rotate(Math.atan2(ey-handY,ex-wrist))
 const d=Math.hypot(wrist-ex,handY-ey)
 c.drawImage(art.sellerLower,-d-1,-4.75,d+3,9.8);c.restore()
 if(holding){c.drawImage(art.silPinch,x-3.6,y-3.35,8.3,6.9)}
 else c.drawImage(art.sellerPalm,x-6,y-3.3,11.4,6.6)
}
function confectioner(){
 const {age,extend}=sugarBeat()
 const focus=ease(s.greet||0),scoop=(1-Math.cos(t*2.33))*.5
 const serving=age>0?extend*(1-ease((age-.9)/.94)):0
 const fold=focus*.45+.55*serving
 const x=522+.75*scoop-fold*2.25-2.5*serving,y=204+.38*Math.sin(t*2)
 const look=.32+.06*Math.sin(t*2)+.18*serving-.09*focus
 const px=504,py=202
 const stop=1-.92*focus
 const lx=px+6+2.6*Math.sin(2.33*t)*stop,ly=py-19+3.2*scoop*stop
 c.save();c.beginPath();c.rect(476,142,115,62);c.clip()
 sellerArm(x-8,y-25,lx,ly,true)
 c.save();c.translate(x,y);c.rotate(-.092*fold)
 c.drawImage(art.sellerBody,-14,-34,29.5,48)
 c.save();c.translate(-1,-31.6)
 c.rotate(-look);c.drawImage(art.sellerHead,-10.35,-20.75,19.9,23.4)
 c.restore();c.restore();c.restore()
 // Copper pot further back; the candy is passed *in front* of its lip.
 c.drawImage(art.cauldron,0,31,103,85,px-7,py-12,15.6,12.8)
 limb(px,py-10,lx+2,ly-3,.78,.72,'#612f29');limb(px,py-10,lx+1.6,ly-3,.33,.34,'#f8b977')
 dot(lx-.33,ly,.93,'#e29e73')
 for(let i=0;i<3;i++){const u=((t*.51+i/3)%1);box(px-5+i*5+Math.sin(5*u+i),py-13-u*17,.68,1.7,'rgba(255,234,198,'+(.52*(1-u))+')')}
 const hx=blend(515.6+1.35*Math.sin(t*2.33),499,serving),hy=blend(199+1.12*scoop,196.6,serving)-Math.sin(serving*Math.PI)*4
 sellerArm(x+8-2*fold,y-26,hx,hy)
 if(age>0&&age<.8)osmanthus(hx-3,hy-2.6,ease(age/.19))
}
function town(){
 c.drawImage(art.street,0,0,1120,360)
 for(let i=0;i<24;i++)box(Math.floor(136+i*39%86+Math.sin(i+t)*3),188+i*17%35,2+i%6,1,'#ffe8be52')
 for(let i=0;i<26;i++){let u=(i*107+t*8)%1120;box(Math.round(u),Math.floor(90+Math.sin(i+t)*10+i*39%159),1,1,'#ffe8adad')}
 confectioner()
 for(let i=0;i<3;i++){box(551+i*7,200,6,4,'#b57848');box(551+i*7,199,5,2,'#eeb873')}
 for(let i=0;i<2;i++){box(554+i*7,196,6,4,"#ab754a");box(554+i*7,195,6,1,"#efbe79")}
 const kx=s.cubX??(s.after==='theater'?937:476)
 const arrival=ease((kx-908)/29)
 const jog=s.cubMotion||0
 const isHere=s.after==='theater'
 boy(kx,254+5.5*ease((kx-476)/24)-5.5*ease((kx-861)/76),
   kx<=476?'stall':arrival===1?(isHere&&s.lines.length>=7?'call':'learn'):'run',jog,s.cubStride||0)
 if(s.scene===8&&s.x>810)glow(1032,207,85,'#efa96221')
 if(s.after==='theater'&&s.lines.length<=6){
 let x=1031,y=166
 for(let i=-44;i<=44;i++){let dy=Math.round(2*Math.sin(i*.07+t*2)+Math.cos(i*.13+t));box(x+i,y-30+dy,1,68,i%9===0?'#d7ab7d':'#ecc996');box(x+i,y+35+dy,1,2,'#a56c50')}
 glow(x,y,58,'#ffe49544')
 for(let j=0;j<2;j++)box(x-43,y-30+j*63,86,1,'#855d42')
 }
 const hx=s.him??617
 c.save()
 actor(hx,'me',s.hFacing||-1,s.hMotion||0,s.hStride||0,s.hRun||0);c.restore()
 player('her')
}
const at=[
 [156,205,'新娘的手'],null,[171,225,'戏本'],[526,155,'点燃蜡烛'],[400,107,'看戏']
]
function points(){if(spot[s.scene])return [spot[s.scene]];if(s.scene===9)return [];if(!street())return at[s.scene]?[at[s.scene]]:[]
 return [[156,215,'石桥'],[330,190,'布店'],[555,160,'糖摊'],[805,192,'茶馆'],[1032,199,'戏台']]}
function near(){return points().filter(p=>Math.abs(s.x-p[0])<61).sort((a,b)=>Math.abs(a[0]-s.x)-Math.abs(b[0]-s.x))[0]}
function stop(){keys={};held=vel=motion=sprint=0;to=null}
function say(lines,after=''){stop();s.beat=0;s.notes=[...(s.notes||[]),lines[0]].slice(-36);s.lines=lines;s.after=after;save()}
function next(){
 if(s.scene===0&&s.pickup<.94)return
 if(s.after==='vow'&&(clock<.92||s.lines.length===5&&s.join<.98)||s.after==='sit'&&clock<2.15)return
 if(!s.lines.length||s.choice||s.approach||s.kindling||s.after==='light'&&s.burn<.55)return
 if(s.lines.length>1)s.notes=[...(s.notes||[]),s.lines[1]].slice(-36);s.lines.shift();s.beat=0;if(!s.lines.length){let a=s.after;s.after=''
 if(a==='street'){s.flash=.001;stop();ambient()}
 if(a==='sew'){s.thread=0;stop()}
 if(a==='vow'){s.fall=.001;fx('fall')}
 if(a==='theater'){s.partner=346;s.partnerDir=-1;jump(10,110)}
 if(a==='stairs')s.scene=12
 if(a==='roof')jump(13,254)
 if(a==='sit'){s.scene=14;s.rise=1.22;s.x=347;s.dir=1}
 if(a==='meet'){s.scene=8;s.treatTime??=0}
 if(a==='end'){s.scene=9;stop()}
 if(a==='light'){s.scene=4;s.burn=s.burn||.001}
 if(a==='book')s.scene=-1
 if(a==='repaired'){s.scene=2;fade=.6}
 }save()
}
// Short final step only after the player confirms an in-range interaction.
function settle(x,dir){
 const from=s.x
 s.x=x;s.dir=dir;s.approach={from,elapsed:0,duration:Math.max(.15,Math.abs(from-x)/113)}
}
function player(id,pose=0){
 const m=s.approach
 if(!m){actor(s.x,id,s.dir,motion,stride,sprint,pose);return}
 const q=ease(m.elapsed/m.duration),x=m.from+(s.x-m.from)*q
 actor(x,id,q<.68?Math.sign(s.x-m.from)||s.dir:s.dir,Math.min(1,Math.abs(s.x-m.from)/14)*Math.sin(q*Math.PI),stepAngle(Math.abs(x-m.from)),0,pose)
}
function act(){
 if(s.flash||s.scene===4&&s.burn<5)return
 if(s.thread!=null){stitch(0,0,true);return}
 let p=near();if(s.awaitStage||s.pulling||!p||s.lines.length||s.scene===6||s.fall)return
 stop();s.dir=p[0]>=s.x?1:-1;fx('cloth')
 if(special(p))return
 if(s.scene===0){s.scene=1;settle(197,-1);say(['糖饼｜新娘这只手，又松了。','糖饼｜师父教我，针得从旧眼里穿。多扎一个眼，皮子就裂了。'],'sew')}
 else if(s.scene===2){settle(181,-1);fx('page');say(['糖饼｜这是我师父的戏本。我小时候，师父都叫我糖饼。','糖饼｜每回翻到末页，他就把笔递给我，说，往后你来写。','糖饼｜这一页，空了六十年。我一直没敢落笔。'],'book')}
 else if(s.scene===3){settle(558,-1);s.ignite=0;s.kindling=true;say(['糖饼｜今夜，先把他们俩请出来。'],'light')}
 else if(s.scene===4)say(['门外｜这台底下，一个人也没有啊。','糖饼｜答应人家的戏，总得唱完。','糖饼｜师父头一回见她，手里还捏着半块糖饼。','糖饼｜后来他给我讲了好多遍。连她先迈的哪只脚，我都记得。','糖饼｜那天，戏还没开锣。'],'street')
 else if(s.scene===5&&p[2]==='糖摊'){settle(546,1);s.hFacing=-1;fx('sweet');s.choice=true;say(['我｜我刚搁下两枚铜钱，一只小手就悄悄伸向了桂花糖。'])}
 else if(p[2]==='糖摊')say(['糖摊老板｜那颗我多裹了一层纸，搁布底下也化不到衣裳上。','我｜我把给他的那颗糖，又往布底下藏了藏。'])
 else say([({'布店':'我｜临出门才把蓝布卷好，风一吹，又散了。','石桥':'我｜桥洞里有两只燕子。飞过去一只，另一只就跟上去。','茶馆':'我｜茶馆把第一排的长凳搬出来了，正好能看见戏台。','糖摊':'我｜我把给他的那颗糖，又往布底下藏了藏。','戏台':s.scene===9?'我｜第二天，我比开戏早到了一个时辰。':'我｜离开锣还早，先去糖摊看看。'})[p[2]]])
}
let audio,loops={},bank={},music=null
const tracks={5:'feifei.m4a'}
function playSong(id){
 if(!tracks[id]||s.songEnded&&s.song===id||typeof Audio==='undefined')return
 if(s.song!==id){s.song=id;s.songAt=0;s.songEnded=false}
 if(!music||music.track!==id){
 music?.pause()
 let a=music=new Audio(tracks[id]);a.track=id;
 // Fade from playback time, including on touch devices that ignore media.volume.
 let gain=null
 if(audio?.createMediaElementSource){
 try{gain=audio.createGain();const source=audio.createMediaElementSource(a);source.connect(gain);gain.connect(audio.destination)}catch{gain=null}
 }
 const level=()=>{let v=ease((a.currentTime||0)/3)
 if(gain)gain.gain.value=v;else a.volume=v
 if(v<1&&music===a&&!a.paused&&typeof requestAnimationFrame==='function')requestAnimationFrame(level)}
 level();a.onplaying=level;a.onseeked=level;a.loop=false;a.preload='auto'
 if(s.songAt>0){
   const offset=s.songAt
   const seek=()=>{try{if(music===a)a.currentTime=offset}catch{}}
   if(a.readyState>=1)seek();else a.addEventListener('loadedmetadata',seek,{once:true})
 }
 a.ontimeupdate=()=>{if(a===music&&Math.abs(a.currentTime-(s.songAt||0))>1){s.songAt=a.currentTime;save()}}
 a.onended=()=>{if(a===music){s.songEnded=true;save();ambient()}}
 }
 music.muted=muted
 if(music.paused&&!music.ended&&entered){
  try{music.play()?.catch(()=>{})}catch{}
 }
}
function resumeSong(){if(entered&&s.song&&!s.songEnded)playSong(s.song)}
if(typeof document.addEventListener==='function')for(let ev of ['pointerdown','keydown'])document.addEventListener(ev,resumeSong,true)
async function sound(){
 if(audio){audio.resume();return}
 try{audio=new AudioContext();await audio.resume()
 for(let k of ['drums','footfalls','fall','drag','page','match','cloth','sweet','willow']){
  fetch(k+'.flac').then(r=>r.arrayBuffer()).then(b=>audio.decodeAudioData(b)).then(b=>{
   bank[k]=b
   if(k==='drums'&&s.scene===-3&&entered)fx('drums')
   if(k==='willow'&&s.flash)syncSummer()
  }).catch(()=>{})
 }
 }catch{}
}
function fx(k,loop=false,offset=0){
 if(!bank[k]||muted&&!loop)return
 let a=audio.createBufferSource(),g=audio.createGain();a.buffer=bank[k];a.loop=loop;a.connect(g);g.connect(audio.destination);g.gain.value=loop?0:.32;a.onended=()=>{a.disconnect();g.disconnect()};a.start(0,offset);g.voice=a;return g
}
// 42 cloth-soled contacts in one lossless bank. Six per group: walk/run
// on boards, paving, roof tiles, then the older puppeteer's shuffling gait.
const footSets=Array.from({length:7},()=>({bag:[],last:-1}))
let lastContact=-1
function footVariant(group){
 const set=footSets[group]
 if(!set.bag.length)set.bag=[0,1,2,3,4,5]
 let pick=Math.floor(Math.random()*set.bag.length)
 if(set.bag[pick]===set.last)pick=(pick+1)%set.bag.length
 set.last=set.bag.splice(pick,1)[0]
 return group*6+set.last
}
function footContact(before,after,speed,run=0,weight=1){
 // Both leg rigs plant at phase π/2 + kπ. Count crossings even in reverse.
 const landing=Math.floor(after/Math.PI+.5)
 if(landing===Math.floor(before/Math.PI+.5)||speed<9||t-lastContact<.12)return
 if(!entered||menu||muted||document.hidden||s.flash||!bank.footfalls||audio.state!=='running')return
 const old=s.scene>=-2&&s.scene<5,roof=s.scene===13||s.scene===14
 const group=old?6:(inLane()?2:roof?4:0)+(run>.52?1:0)
 const take=footVariant(group),side=((landing+(after<before?1:0))&1)?1:-1
 const source=audio.createBufferSource(),gain=audio.createGain()
 const rate=(old?.935:s.scene===-3?.95:1)+run*.055+side*.011+(Math.random()-.5)*.033
 source.buffer=bank.footfalls
 source.playbackRate.value=rate
 const drive=.55+.45*Math.min(1,speed/84)
 const level=old?.206:roof?.152:inLane()?.181:.171
 gain.gain.value=level*weight*drive*(1+run*.095)*(1+side*.036+(Math.random()-.5)*.086)
 source.connect(gain)
 const pan=audio.createStereoPanner?.()
 if(pan){
  pan.pan.value=Math.max(-.2,Math.min(.2,(s.x-cam()-320)*.00066+side*.017))
  gain.connect(pan);pan.connect(audio.destination)
 }else gain.connect(audio.destination)
 source.onended=()=>{source.disconnect();gain.disconnect();pan?.disconnect()}
 // Each 280 ms cell ends with silence. Never queue the next step on a timer.
 source.start(0,take*.28,.266)
 lastContact=t
}
function moveFeet(delta,speed,run=0,weight=1){
 const from=stride
 stride+=delta
 footContact(from,stride,speed,run,weight)
}
// The short willow chorus belongs to the title, never to the looping room tone.
// Seek to the current title frame on a restored save, unpause or late decode.
let summer=null
function syncSummer(){
 const at=s.flash||0
 if(!entered||!at||menu||muted){
  if(summer){
   const now=audio.currentTime
   summer.gain.cancelScheduledValues(now)
   summer.gain.setTargetAtTime(0,now,.012)
   summer.voice.stop(now+.08)
   summer=null
  }
  return
 }
 if(!audio||summer||!bank.willow||at>=bank.willow.duration)return
 summer=fx('willow',false,at)
 const now=audio.currentTime
 summer.gain.setValueAtTime(0,now)
 summer.gain.linearRampToValueAtTime(.32,now+.08)
}
const loadingBeds=new Set()
function bedName(){return s.flash?'hall':s.scene===-3?'':inLane()?'market':street()?[9,13,14].includes(s.scene)?'breeze':'hall':'theatre'}
function ambient(){
 syncSummer()
 const target=bedName()
 if(audio&&target&&!loops[target]&&!loadingBeds.has(target)){
  loadingBeds.add(target)
  fetch(target+'.flac').then(r=>r.arrayBuffer()).then(b=>audio.decodeAudioData(b)).then(b=>{
   if(target!==bedName())return
   bank[target]=b;loops[target]=fx(target,true);delete bank[target];ambient()
  }).catch(()=>{}).finally(()=>loadingBeds.delete(target))
 }
 for(const k of Object.keys(loops)){
  const bus=loops[k],active=k===target
  const fadeTime=s.flash?(active?.60:.53):.35
  bus.gain.setTargetAtTime(active&&!muted?(s.song&&!s.songEnded?.22:.68):0,audio.currentTime,fadeTime)
  if(!active){bus.voice.stop(audio.currentTime+2.2);delete loops[k]}
 }
 if(s.scene===5&&!s.song)playSong(5)
 if(music)music.muted=muted

}
let phone=/iPhone|Android.*Mobile/.test(navigator.userAgent)
function draw(wide=false){
 if(!ready)return
 if(!entered){
  wedding(titleScene);shade(70,-70,'#090917df');shade(278,82,'#0a0a19e8');return
 }
 if(s.flash>=1){c.drawImage(art.home,0,0);actor(208,'plain',-1);box(0,0,640,360,'#15112255');shadowWork('title');box(0,0,640,360,'rgba(255,237,198,'+(1-ease((s.flash-1)/1.26))+')');return}
 if(s.scene===-3)wedding();else if(s.scene>=9)indoor();
 else if(street()){c.save();if(!wide)c.translate(-cam(),0);town();c.restore()}
 else stage()
 if(wide){for(let j=0;j<2;j++){c.save();c.translate(640*j,0);c.beginPath();c.rect(0,0,640,360);c.clip();surfaceGlow();shade(70,-70,'#090917df');shade(278,82,'#0a0a19e8');c.restore()}return}
 if(![9,13,14].includes(s.scene))surfaceGlow()
 if(s.after==='theater'&&s.lines.length<=5){
 c.save();c.translate(1031-cam()+Math.sin(t)*16,166+Math.sin(3*t)*3)
 for(let d of [-1,1]){c.save();c.scale(d,1);c.rotate(.39*Math.sin(t*7));poly([0,0,7,-5,20,-8,10,-1,0,2],'#191628');c.restore()}
 poly([0,-2,-4,9,0,5,4,9],'#191628');c.restore()
 }
 shade(70,-70,'#090917df');shade(278,82,'#0a0a19e8')
 if(entered&&!s.lines.length&&!s.fall&&!s.flash&&!(s.scene===4&&s.burn<5))for(let [x,y,name] of points()){
 let px=x-cam();if(px<15||px>625||s.pulling)continue
 glow(px,y,11,'#f4b65770');txt('◇',px,y+4,13,'#ffdb91')
 }
 if(s.scene===9&&entered){shade(236,124,'#050b1aff');txt('第一章　／　飞飞　 ·　 完',320,312,13,'#ffe0aa')}
 if(s.flash)box(0,0,640,360,'rgba(255,237,198,'+ease(s.flash)+')')
 if(s.thread!=null)shadowWork('repair')
 if(badSave)txt('存档不可用',320,30,11)
 if(fade>0)box(0,0,640,360,'rgba(10,9,19,'+fade+')')
}
// His route has its own stride, two pauses and a destination. No tether.
function walkToStage(dt){
 const x=s.him
 if(!s.departed&&(s.x>568||s.x<480)){s.departed=true;s.delay=.36}
 s.delay=Math.max(0,(s.delay||0)-dt)
 let destination=!s.departed||s.delay?x:s.atTea?1080:790
 let remaining=Math.max(0,destination-x)
 let pace=s.x>x+40?153:86
 let v=Math.min(Math.sqrt(900*remaining),(s.hSpeed||0)+dt*375,pace)
 let d=Math.min(remaining,dt*v)
 s.hSpeed=v;s.him+=d
 if(destination===790&&s.him>=790&&!s.atTea){s.atTea=true;s.delay=s.x>790?.16:.85}
 if(s.atTea&&!s.awaitStage&&s.x<700&&s.him===790)s.delay=.18
 if(d>.02)s.hFacing=1
 else if(s.delay||s.him>=1080||!s.departed)s.hFacing=s.x<s.him?-1:1
 s.hMotion=((s.hMotion||0)+(Math.min(1,v/78)-(s.hMotion||0))*(1-Math.exp(-20*dt)))
 s.hRun=Math.max(0,(v-86)/76)
 s.hStride=(s.hStride||0)+stepAngle(d,s.hRun)
 if(s.awaitStage&&s.him>=1080){s.awaitStage=false;special([1032,199,'戏台'])}
}
function tick(dt){
 t+=dt;fade=Math.max(0,fade-dt*1.4)
 if(!entered||menu)return
 clock+=dt
 s.silkLag=(s.silkLag||0)+(motion-(s.silkLag||0))*(1-Math.exp(-dt*7))
 if(inLane()){
  const cycle=t%5.8
  const glance=ease((cycle-.28)/.85)*(1-ease((cycle-3.2)/1.05))
  const lean=ease((cycle-.88)/1.12)*(1-ease((cycle-2.85)/.78))
  const sweet=s.scene===8||s.after==='meet'
  s.peek=(s.peek||0)+((s.choice?1:glance)-(s.peek||0))*(1-Math.exp(-dt*6))
  s.reach=(s.reach||0)+((s.after==='meet'||s.choice?1:sweet?0:lean)-(s.reach||0))*(1-Math.exp(-dt*7))

 }
 s.beat=s.lines.length?Math.min(1,(s.beat||0)+dt):0
 if(inLane()){
  const speaking=s.lines[0]?.startsWith('糖摊老板｜')
  if(s.scene===5&&s.after==='meet'&&(speaking||s.lines.length<9)&&s.treatTime==null)s.treatTime=0
  if(s.scene===8&&s.treatTime==null)s.treatTime=4
  if(s.treatTime!=null&&s.treatTime<5)s.treatTime=Math.min(5,s.treatTime+dt)
  if(s.scene===8&&(s.departed||s.after==='theater')&&s.treatTime>3.24){
   s.cubX??=s.after==='theater'?937:476
   const gap=Math.max(0,937-s.cubX)
   const v=Math.min((s.kSpeed||0)+dt*392,164,Math.sqrt(940*gap))
   const step=Math.min(v*dt,gap)
   s.kSpeed=v;s.cubX+=step;s.cubStride=(s.cubStride||0)+step*Math.PI/23.25
   s.cubMotion=(s.cubMotion||0)+(Math.min(1,v/107)-(s.cubMotion||0))*(1-Math.exp(-dt*18))
  }
  s.greet=Math.min(1,Math.max(0,(s.greet||0)+dt*(Math.abs(s.x-560)<68?2:-1.2)))
  s.sweets=Math.min(1,Math.max(0,(s.sweets||0)+dt*(speaking?1.6:-1.25)))
 }
 if(s.scene===14||s.scene===9||s.after==='theater'){
  const aloud=s.lines[0]?.startsWith('糖饼｜')
  s.cubCall=(s.cubCall??.72)+((s.scene===9?.12:aloud?1:.74)-(s.cubCall??.72))*(1-Math.exp(-dt*8))
 }
 const giving=s.after==='sit'&&s.lines.length>=3&&clock>1.76
 s.offer=Math.min(1,Math.max(0,(s.offer||0)+dt*(giving?1.55:-2.35)))
 if(s.thread!=null)return
 if(s.kindling&&!s.approach){
 let before=s.ignite||0;s.ignite=before+dt
 if(before<.23&&s.ignite>=.23)fx('match')
 if(s.ignite>=.87&&!s.burn)s.burn=.001
 if(s.ignite>=1.66){s.kindling=false;save()}
 }
 if(s.scene===4&&!s.burn)s.burn=6
 if(s.burn&&s.burn<30)s.burn+=dt
 if(s.flash){s.flash+=dt;if(s.flash>6.55){delete s.flash;delete s.burn;jump(15,208,-1);fade=0}return}

 if(s.drop&&!s.approach)s.drop=Math.max(0,s.drop-dt*2.8)
 if(s.scene===0&&!s.approach&&s.pickup<1)s.pickup=Math.min(1,s.pickup+dt*1.26)
 if(s.approach){
  const m=s.approach,d=Math.abs(s.x-m.from),before=d*ease(m.elapsed/m.duration)
  m.elapsed+=dt
  const after=d*ease(m.elapsed/m.duration)
  footContact(stepAngle(before),stepAngle(after),(after-before)/Math.max(dt,.001),0,.57)
  if(m.elapsed>=m.duration)delete s.approach
 }
 if(s.after==='vow'&&s.lines.length<=5||s.fall)s.join=Math.min(1,(s.join||0)+dt*1.7)
 if(s.fall){s.fall+=dt;if(s.fall>=1.72){s.fall=0;jump(-2,387,-1)}return}
 if(s.scene>=10&&s.scene<=12){
 const target=s.scene===10?346:s.scene===11?496:163,dx=target-(s.partner??346)
 const v=Math.min(102,(s.pSpeed||0)+dt*490,Math.sqrt(960*Math.abs(dx)))
 const d=Math.min(Math.abs(dx),v*dt)
 s.pSpeed=v;s.pPhase=(s.pPhase||0)+stepAngle(d)
 s.pWalk=(s.pWalk||0)+(Math.min(1,v/84)-(s.pWalk||0))*(1-Math.exp(-dt*16))
 s.partnerDir=Math.abs(dx)>1?Math.sign(dx):s.x<target?-1:1
 s.partner=(s.partner??346)+Math.sign(dx)*d
 }
 if(s.lines.length)return
 if(s.scene===9||s.scene===4&&s.burn<5)return
 if(s.rise>0){s.rise=Math.max(0,s.rise-dt);if(s.rise<=0)s.dir=-1;return}
 if(s.pulling){
 s.crate??=236;const target=s.crate+46
 if(s.toHandle){
   const dx=target-s.x
   if(Math.abs(dx)>.01){
     const v=Math.min((s.pullSpeed||0)+480*dt,81,Math.sqrt(880*Math.abs(dx)))
     const d=Math.min(Math.abs(dx),dt*v)
     s.pullSpeed=v;s.dir=Math.sign(dx);s.x+=s.dir*d;moveFeet(stepAngle(d),v,0,.86)
     motion=Math.min(1,v/81);step=(step+d)%26
     return
   }
   s.x=target;s.toHandle=false;s.pullSpeed=motion=0;s.dir=-1;save()
 }
 if(s.crate>=364){
   motion*=Math.exp(-18*dt);s.grip=Math.max(0,(s.grip??1)-dt*2.35)
   if(!s.grip){s.pulling=false;s.scene=3;say(['门外｜您要垫脚？我给您搬把凳子吧。','糖饼｜不用。','糖饼｜如今够得着了。'])}
   return
 }
 if(s.grip<1){s.grip=Math.min(1,s.grip+dt*1.95);if(s.grip===1){fx('cloth');save()}return}
 const dir=held>0||keys.ArrowRight||keys.KeyD||to!==null&&to>s.x
 if(dir){
   if(!s.pullSpeed)fx('drag')
   s.pullSpeed=Math.min(1,(s.pullSpeed||0)+dt*4)
   const d=Math.min(364-s.crate,dt*43*s.pullSpeed*(.91+.16*Math.cos(2*stride)))
   s.crate+=d;s.x=s.crate+46;s.dir=-1;moveFeet(-stepAngle(d/.68),d/Math.max(dt,.001),0,.78)
   motion+= (.68-motion)*(1-Math.exp(-dt*18))
   if(Math.floor(s.crate/8)!==s.lastDrag){s.lastDrag=Math.floor(s.crate/8);save()}
 }else{s.pullSpeed=0;motion*=Math.exp(-dt*16)}
 return}
 if(s.scene===8){walkToStage(dt);if(s.awaitStage||s.lines.length)return}
 let sign=held||+(keys.ArrowRight||keys.KeyD||false)-(keys.ArrowLeft||keys.KeyA||false)
 if(to!==null){sign=Math.sign(to-s.x);if(Math.abs(to-s.x)<1.2){s.x=to;to=null;sign=vel=0;save()}}
 let speed=keys.ShiftLeft||keys.ShiftRight||to!==null&&Math.abs(to-s.x)>164?174:94
 vel+=(sign*speed-vel)*(1-Math.exp(-(sign===0?32:sign*vel<0?30:21)*dt));if(Math.abs(vel)<.3)vel=0;if(Math.abs(vel)>5)s.dir=Math.sign(vel)
 let old=s.x,delta=vel*dt
 if(to!==null&&Math.abs(delta)>=Math.abs(to-s.x)&&Math.sign(delta)===Math.sign(to-s.x))delta=to-s.x
 s.x=Math.max(inLane()?22:70,Math.min(inLane()?1034:s.scene===-3?390:[13,14].includes(s.scene)?368:562,s.x+delta))
 if([13,14].includes(s.scene)&&s.x>=368&&to>=368){to=null;vel=0}
 if(inLane()&&s.x>=1034&&to>=1034){to=null;vel=0}
 let dist=Math.abs(old-s.x),v=dist/Math.max(.001,dt)
 motion+=(Math.min(1,v/82)-motion)*(1-Math.exp(-dt*22));sprint+=(Math.min(1,Math.max(0,(v-93)/73))-sprint)*(1-Math.exp(-dt*14))
 moveFeet(stepAngle(dist,sprint),sign?v:0,sprint)
 // Keep the existing autosave interval independent of contact timing.
 step+=dist;if(step>26){step-=26;save()}
}
function press(x,y){
 if(!ready)return
 sound()
 if(!entered||menu||s.fall||s.choice)return
 if(s.flash)return
 if(s.thread!=null){stitch(x,y);return}
 if(s.lines.length){next();return}
 if(s.awaitStage||s.scene===6||s.fall||s.scene===9)return
 if(s.pulling){to=x;return}
 let p=near();if(p&&(s.scene===3&&x>490&&y>70&&y<233||Math.abs(x+cam()-p[0])<49&&y>p[1]-45&&y<278||phone&&x>514&&y>292)){act();return}
 if(y>176&&y<317)to=Math.max(inLane()?22:70,Math.min(inLane()?1034:s.scene===-3?390:562,x+cam()))
}
canvas.onpointerdown=e=>{e.preventDefault();let b=canvas.getBoundingClientRect();canvas.setPointerCapture(e.pointerId);press((e.clientX-b.left)*640/b.width,(e.clientY-b.top)*360/b.height)}
canvas.onpointermove=e=>{
 if(mending!==false&&s.thread!=null&&canvas.hasPointerCapture(e.pointerId)){let x=(e.clientX-canvas.getBoundingClientRect().left)*640/canvas.clientWidth
 s.thread=Math.min(1,s.thread+Math.max(0,x-mending)*.005);mending=Math.max(mending,x)
 if(s.thread>=1){fx('cloth');mending=false;save()}return}
if(s.pulling&&canvas.hasPointerCapture(e.pointerId))to=(e.clientX-canvas.getBoundingClientRect().left)*640/canvas.clientWidth};canvas.onpointerup=canvas.onpointercancel=()=>{if(mending!==false){mending=false;save()}held=0;if(s.pulling){to=null;save()}}
window.onkeydown=e=>{if(e.repeat)return;if(e.code==='Escape'){if(!$('creditInfo').hidden){showCredit(false);$('creditButton').focus();return}if(menu)panel(0);else if(entered)panel(4);return}if(menu)return;if(!entered){if(e.code==='Enter'&&e.target?.tagName!=='BUTTON')start(false);return}if(!ready||s.fall)return;if(['KeyF','Space','Enter'].includes(e.code)){if(s.lines.length)next();else act();return}keys[e.code]=true;to=null}
window.onkeyup=e=>keys[e.code]=false
window.onblur=window.onpagehide=()=>{stop();if(entered)save()}
document.onvisibilitychange=()=>{if(document.hidden){stop();if(entered)save();audio?.suspend()}else if(entered)audio?.resume()}
const $=id=>document.getElementById(id),inLane=()=>s.scene>=5&&s.scene<=8
let clock=0,dirty='',hasSave=!!s.played
const spot={
 '-3':[418,163,'牵她的手'],'-2':[330,218,'拾起新娘'],'-1':[236,218,'拖木箱'],
 10:[247,175,'放下戏服'],11:[462,166,'看皮影'],12:[110,162,'上屋顶'],13:[391,161,'坐下分糖'],14:[235,161,'往下看'],
 15:[125,170,'取戏服'],16:[521,156,'出门'],17:[510,176,'掀开门帘']
}
const goal={'-3':'她在等我','-2':'落在幕前的皮影','-1':'把木箱拖到幕前',0:'修补新娘的手',2:'戏本末页',3:'点燃右桌的蜡烛',4:'看一场旧戏',5:'桂花糖摊',6:'布店门前',7:'初遇',8:'去戏院',9:'第一章完',10:'窗下的木案',11:'幕前的小人',12:'木梯',13:'屋脊上分糖',14:'檐下的声音',15:'绣案上的戏服',16:'去戏班送戏服'}
function jump(n,x,d=1){stop();delete s.approach;s.scene=n;s.x=x;s.dir=d;clock=0;fade=.5;ambient();save()}
// The title has its own wedding tableau. Never advance or paint a saved scene behind it.
const titleScene=fresh()
function wedding(view=s){
 c.drawImage(art.night,0,0);let f=view.fall||0
 c.save();c.globalAlpha=1-ease(f-.68)
 c.drawImage(art.festo,0,0);glow(409,235,204,'#e5aa6b27')
 for(let x of [71,175,269,540])glow(x,102,41+Math.sin(t*3+x)*4,'#eeb67539')
 for(let i=0;i<108;i++){let k=i/108,q=ease((f-.1*Math.sin(k*7))/.82),y=Math.round(59+201*q*q);if(y<258)c.drawImage(art.drape,i*2,0,2,198,299+i*2,y,2,259-y)}
 for(let j=0;j<21;j++){let x=j*199%640+13*Math.sin(t+j),y=(j*67+t*(8+j%7))%286;box(x|0,y|0,2,1,'#ffdcaa74')}
 let link=view.after==='vow'||f>0
 let x=link?Math.round(view.x+(390-view.x)*ease(clock/.56)):view.x
 actor(x,'husband',link?1:view.dir,link?Math.sin(Math.PI*ease(clock/.52))*.45:motion,link?(x-view.x)*.13:stride,sprint,0,view)
 actor(426,'wife',-1,0,0,0,0,view)
 c.restore()
}
function ease(v){v=Math.min(1,Math.max(0,v));return v*v*(3-2*v)}
function indoor(){
 let n=s.scene,roof=[9,13,14].includes(n),home=n>=15
 c.drawImage(art[roof?'roof':home?'home':'back'],0,0)
 if(roof){
 for(let j=0;j<27;j++)box((t*10+j*89)%640|0,110+Math.sin(j*43)*80+Math.sin(t+j)*4|0,1,1,'#fff1bf95')
 const sitting=s.after==='sit',align=sitting?ease(clock/.34):1
 const u=sitting?Math.min(1,Math.max(0,(clock-.35)/1.13)):Math.max(0,s.rise||0)/1.22
 const him=sitting?Math.max(0,Math.min(1,(clock-.64)/1.18)):n===14||n===9?1:0
 const xx=sitting?s.x+(347-s.x)*align:s.x
 actor(401,'me',-1,0,0,0,him)
 actor(xx,'plain',u||sitting?1:s.dir,sitting?Math.sin(align*Math.PI)*Math.min(1,Math.abs(347-s.x)/12):motion,sitting?stepAngle(Math.abs(xx-s.x)):stride,sprint,u)
 if(n===14||n===9){
 const pop=n===9?1:ease((1.22-(s.rise||0))/.83)
 box(157,269,56,12,'#110f1d');box(158,269,55,2,'#a1755c')
 for(let i of [158,209]){box(i,263,5,17,'#392832');box(i+1,263,3,14,'#745342')}
 c.save();c.beginPath();c.rect(150,186,75,89);c.clip()
 boy(185,301+42*(1-pop),'roof');c.restore()
 box(155,274,61,7,'#392938');box(156,274,59,2,'#b68966');box(159,277,53,1,'#664a47')
 }
 }else{
 if(!home){let gx=s.partner??346;actor(gx,'me',s.partnerDir||-1,s.pWalk||0,s.pPhase||0);if(n===11&&s.partnerDir===-1&&(!s.lines.length||s.lines.length>=5)){c.save();c.translate(gx-26,183);c.rotate(.06*Math.sin(t*2));c.drawImage(art.bride,-13,-25,25,50);box(-1,23,1,26,'#442a26');c.restore()}}
 if((n===11||n===12)&&!(s.approach&&s.after==='')){let drop=s.drop||0;for(let i=0;i<3;i++){box(252-3*drop,214-3*i-7*drop,20,3,['#ae7962','#405265','#cfad86'][i]);box(253-3*drop,214-3*i-7*drop,16,1,'#ffe6ba70')}}
 player(n===16||n===10||n===11&&s.approach&&s.after===''?'her':'plain')
 }
}
function special(p){
 if(s.scene===-3){s.dir=1;s.join=0;clock=0;say(['她｜喂。','我｜嗯？','她｜你牵的是我的袖子。','我｜……我头一回成亲，有点儿慌。','她｜巧了，我也是头一回。','她｜我数到三，咱俩一块儿低头。','她｜一。','她｜二。'],'vow')}
 else if(s.scene===-2){s.scene=0;s.pickup=0;settle(344,-1);say(['门外｜老师傅，明早就拆台了。','门外｜雨越下越大，您还不走啊？','糖饼｜等一等。新娘子的手松了。'])}
 else if(s.scene===-1){s.crate=236;s.pulling=true;s.grip=0;s.pullSpeed=0;s.toHandle=true;save()}
 else if(s.scene===15){s.scene=16;say(['娘｜给戏班的衣裳，别误了开锣。','我｜娘，你说……我写的戏，他们肯演吗？','娘｜把本子捎过去，问问呀。','我｜早藏在戏服底下啦。','娘｜那你可得说一声，别叫人当衬布缝上了。'])}
 else if(s.scene===16){s.him=617;s.hFacing=-1;jump(5,330,1)}
 else if(s.scene===8&&p[2]==='戏台'){
   s.dir=1
   if(s.him<1080){s.departed=true;s.awaitStage=true;save();return true}
   s.hFacing=-1;s.hMotion=0;settle(1002,1)
   say(['糖饼｜我知道你那颗给谁！','我｜再喊，连你这颗也归我。','我｜我抻开布。他把两只手交叠起来，拇指轻轻一扣。','我｜呀，燕子。','我｜日头往西挪，我就把布往高处举。','我｜明天还演吗？','他｜演。你站哪儿，我就把它往哪儿放。','我｜那我明天，带一匹长一点的布来。'],'theater')
 }
 else if(s.scene===10){settle(240,1);s.drop=1;s.scene=11;say(['他｜你娘连衬布也送来了？','我｜敢拿去裁试试。那是我写的戏。'])}
 else if(s.scene===11){settle(434,1);say(['我｜这姑娘是谁？','他｜顺便刻的。','我｜那我耳朵后面这颗痣，你也顺便刻的？','我｜他手腕一翻，就把皮影藏到了身后。','他｜……你吃糖了？','我｜你怎么知道？','他｜你一心虚，就咬糖。'],'stairs')}
 else if(s.scene===12)say(['我｜走。给你留了一半。'],'roof')
 else if(s.scene===13){clock=0;say(['他｜怎么只剩这么点儿？','我｜路远。','他｜绣铺到戏班，一百来步。','我｜那你还数。'],'sit')}
 else if(s.scene===14)say(['糖饼｜你们俩什么时候成亲啊？','我｜你急什么？','糖饼｜我好去吃席呀！','他｜那你先替我问问她。','我｜糖饼，糖给你。把嘴堵上。',...(s.wink?['糖饼｜姐姐，这回我也假装没看见！']:[])],'end')
 else return false
 return true
}
function choose(w){
 s.choice=false;s.wink=w
 say([...(w?['糖饼｜姐姐，你的钱掉人家碗里了。','我｜嗯，碰巧掉了两颗糖的钱。','糖饼｜那我帮你捡一颗。']:['我｜糖饼，手摊开。','糖饼｜姐姐，我就闻闻。','我｜鼻子长手心里啦？']), '糖摊老板｜小丫头，你付的是两颗的钱。','我｜一颗给他。另一颗……您小点声。','糖饼｜哦——偷糖的姑娘！','我｜借过一下。','我｜我往左让了半步，他偏偏也往左。','我｜……你是照着我的影子走的？','他｜做这行的，见了影子总得跟两步。','我｜那你能让它飞吗？','他｜能。借你这匹布挡一挡太阳。'],'meet')
}
function area(){return s.scene<0&&s.scene===-3?'成亲那日':s.scene>=15?'绣铺':s.scene<5?'老戏院 · 雨夜':inLane()?s.x<230?'桥边':s.x<440?'布店':s.x<682?'桂花糖摊':s.x<920?'茶馆':'戏台前':s.scene>=10&&s.scene<=12?'戏院后台':'戏院屋脊'}
// Use a completed touch directly in embedded iPad views, without depending on
// a generated mouse click. A drag or a cancelled touch is never a selection.
function activate(el,action){
 let origin=null
 el.addEventListener('touchstart',e=>{origin=e.touches.length===1?e.touches[0]:null},{passive:true})
 el.addEventListener('touchcancel',()=>{origin=null})
 el.addEventListener('touchend',e=>{
  const first=origin,last=e.changedTouches[0];origin=null
  if(!first||!last||first.identifier!==last.identifier||!e.cancelable)return
  e.preventDefault()
  const r=el.getBoundingClientRect()
  if(!el.disabled&&last.clientX>=r.left&&last.clientX<=r.right&&last.clientY>=r.top&&last.clientY<=r.bottom&&Math.hypot(first.clientX-last.clientX,first.clientY-last.clientY)<18)action()
 },{passive:false})
 el.onclick=()=>{if(!el.disabled)action()}
}
function showCredit(open){
 $('creditInfo').hidden=!open
 $('creditButton').setAttribute('aria-expanded',String(open))
}
function panel(k,chapter=-3){
 if(k&&!entered)showCredit(false)
 stop();menu=k;if(s.flash)syncSummer();let page=$('page');$('book').hidden=!k;if(!k)return
 let label=['','地图','手记','♫ 随身听','暂停','章节选择','已有旅程'][k]
 page.innerHTML='<h2>'+label+'</h2>'
 const para=str=>{let el=document.createElement('p');el.textContent=str;page.append(el)}
 function btn(name,fn){let el=document.createElement('button');el.textContent=name;activate(el,()=>{panel(0);fn()});page.append(el)}
 if(k===1){para('当前位置　◇ '+area());para(inLane()?'石桥　─　布店　─　桂花糖摊　─　茶馆　─　戏台\n　'+ '　'.repeat(Math.floor(s.x/31))+'◆':s.scene>=15?'绣案　────　门口':s.scene<5?'左窗　─　木案　─　白幕　─　蜡烛':s.scene>=10&&s.scene<=12?'木梯　─　木案　─　影窗':'左檐　────　屋脊');para('主线　'+(goal[s.scene]||'修补皮影'))}
 if(k===2)para((s.notes||[]).join('\n')||'戏本的末页，还是空的。')
 if(k===3){para('序章　／　无歌\n第一章　／　门尼《飞飞》');btn(muted?'打开声音':'静音',()=>{muted=!muted;ambient()})}
 if(k===4){para(badSave?'无法保存进度':'已在本机保存');btn('回到标题',()=>{save();entered=false;syncSummer();music?.pause();audio?.suspend()});btn('从头开始',()=>start(true))}
 if(k===5){btn('序章　最后一场戏',()=>start(true));btn('第一章　飞飞',()=>start(true,5))}
 if(k===6){
  para('进度保存在「'+area()+'」。'+(chapter===5?'从第一章开始':'从头开始')+'会覆盖这份存档。')
  if(!entered)btn('继续原来的旅程',()=>start(false))
  btn(chapter===5?'确认从第一章开始':'确认从头开始',()=>start(true,chapter,true))
 }
 btn(k===4?'继续':'返回',()=>{})
}
function start(reset,n=-3,approved=false){
 showCredit(false)
 if(reset&&s.played&&!approved){panel(6,n);return}
 if(!ready){
  if(pendingStart)return
  pendingStart={reset,n,approved}
  sound()
  for(const id of ['new','resume','chapters'])$(id).disabled=true
  if(loadFailed)loadArt();else progress()
  return
 }
 if(reset){music?.pause();music=null;s=fresh();if(n===5)Object.assign(s,{scene:15,x:208,dir:-1});clock=0;fade=0}
 entered=true;s.played=true;stop();dirty='';hud();save()
 // Show the game immediately, independent of audio permissions and media loading.
 sound()
 try{
  if(s.scene>=5&&s.scene<=14&&!s.song)playSong(5);else resumeSong()
  ambient();if(s.scene===-3)fx('drums')
 }catch(err){console.warn('Audio unavailable',err)}

}
function hud(){
 let p=near(),l=s.lines[0],id=[s.scene,area(),s.after,l,s.choice,entered,menu,p?.[2],s.pulling,s.awaitStage,s.thread!=null,!!s.flash,s.scene===4&&s.burn<5,s.fall>0,s.played].join(':')
 if(dirty===id)return;dirty=id
 $('cover').hidden=entered;$('resume').hidden=!s.played;$('top').hidden=!entered||!!l||!!s.fall||s.thread!=null||!!s.flash||s.scene===4&&s.burn<5;$('talk').hidden=!entered||!l
 if(!entered)return
 $('place').textContent=(street()?'第一章　飞飞':'序章　最后一场戏')+'　 /　'+area()+(street()?'　·　她':'')
 $('task').textContent='◇　主线　'+(s.pulling?(phone?'按住右键拖木箱':'按住右侧地面拖木箱'):goal[s.scene]||'')+(inLane()?'　 /　支线　桥边燕子':'')
 $('hint').hidden=!p||s.awaitStage||s.pulling;$('hint').textContent=p?.[2]||''
 $('touch').hidden=!phone
 if(l){showPortrait(l.split('｜')[0]);[$('who').textContent,$('line').textContent]=l.split('｜');$('talk').classList.toggle('branch',!!s.choice);$('choices').innerHTML=s.choice?'<button>轻轻捉住袖口</button><button>假装没看见</button>':'<button>继续</button>'}
}
function portraitKey(who){
 if(s.scene===-3)return ({我:1,她:0})[who]
 if(s.scene<5)return who==='糖饼'?2:undefined
 return ({我:3,她:3,他:4,糖饼:5,糖摊老板:6,娘:7})[who]
}
function showPortrait(who){
 const face=art['face'+portraitKey(who)],portrait=$('portrait')
 $('talk').classList.toggle('pictured',!!face)
 if(face){const p=portrait.getContext('2d');portrait.width=portrait.height=face.width;p.drawImage(face,0,0)}
}
function initUI(){
 activate($('creditButton'),()=>showCredit($('creditInfo').hidden))
 document.addEventListener('pointerdown',e=>{
  if(!$('creditInfo').hidden&&!$('creator').contains(e.target))showCredit(false)
 },true)
 document.documentElement.classList.toggle('phone',phone)
 $('instructions').textContent=phone?'按住方向键走　 /　 轻点继续':navigator.maxTouchPoints?'点地面行走　 /　 走近后互动　 /　 轻点继续':'← → 或 A D 移动　 /　 Shift 奔跑　 /　 F 互动　 /　 点地面行走'
 for(let [i,k] of ['mapBtn','journal','radio','pause','chapters'].entries())activate($(k),()=>panel(i+1))
 activate($('new'),()=>start(true));activate($('resume'),()=>start(false))
 $('talk').onclick=e=>{if(!s.choice)next();else if(e.target.tagName==='BUTTON')choose(e.target===$('choices').lastChild)}
 $('hint').onclick=$('act').onclick=()=>act()
 for(let [i,k] of ['left','right','run'].entries()){
 let el=$(k);el.onpointerdown=e=>{el.setPointerCapture(e.pointerId);to=null;if(i===2)keys.ShiftLeft=true;else held=i?1:-1}
 el.onpointerup=el.onpointercancel=()=>{if(i===2)keys.ShiftLeft=false;else held=0}}
 hud()
}

let prev=0
function loop(ms){tick(Math.min(.067,(ms-prev)*.001));prev=ms;draw();hud();requestAnimationFrame(loop)}
// One pending action per visit. No save is touched until every scene asset is ready.
const loaded=new Array(names.length)
let pendingStart=null,loadFailed=false,loading=false,done=0
function progress(){
 $('loadText').textContent=(pendingStart?(pendingStart.reset?'正在开场':'正在读取旅程'):'正在准备戏台')+'　'+done+' / '+names.length
}
function readArt(path,again){
 return new Promise((resolve,reject)=>{
  const im=new Image()
  const finish=ok=>{
   clearTimeout(timer);im.onload=im.onerror=null
   if(ok)resolve(im);else reject(new Error(path))
  }
  const timer=setTimeout(()=>finish(false),12000)
  im.onload=()=>finish(true)
  im.onerror=()=>finish(false)
  im.src=path+(again?'?retry='+Date.now():'')
 })
}
async function loadArt(){
 if(ready||loading)return
 loading=true
 const retry=loadFailed;loadFailed=false
 $('retry').hidden=true;progress()
 await Promise.all(names.map(async(path,i)=>{
  if(loaded[i])return
  for(let attempt=0;attempt<2;attempt++){
   try{
    loaded[i]=await readArt(path,retry||attempt>0)
    done++;progress();return
   }catch(err){if(attempt)console.warn('Missing art',path)}
  }
 }))
 loading=false
 if(done!==names.length){
  loadFailed=true
  $('loadText').textContent='还有 '+(names.length-done)+' 张画面未载入，进度已保留。'
  $('retry').hidden=false
  return
 }
 try{
  build(loaded);loaded.length=0
  $('boot').hidden=true
  for(const id of ['new','resume','chapters'])$(id).disabled=false
  const queued=pendingStart;pendingStart=null
  if(queued)start(queued.reset,queued.n,queued.approved)
  requestAnimationFrame(loop)
 }catch(err){
  console.error(err);$('entries').hidden=true;$('boot').hidden=false
  $('loadText').textContent='戏台打开失败，请重新载入。'
  $('reload').hidden=false
 }
}
// Boot entry
initUI()
$('entries').hidden=false
$('reload').hidden=true
activate($('retry'),loadArt)
loadArt()
