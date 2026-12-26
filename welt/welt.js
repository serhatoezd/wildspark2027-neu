(()=>{'use strict';
const canvas=document.getElementById('welt'),ctx=canvas.getContext('2d',{alpha:false});
ctx.imageSmoothingEnabled=false;
const TW=16,MW=640,MH=480,VIEW_W=canvas.width,VIEW_H=canvas.height;
const colors={grass:['#37584b','#3a5d50','#345548','#416151'],stone:['#707c80','#7e898b','#899294','#747f83'],edge:'#a9b5ad',ink:'#263541',leaf:'#315848',leaf2:'#47704e',gold:'#ecc575'};
const player={x:320,y:244,dir:'down',walk:0,step:0};
const keys=new Set();
let dialogOpen=false, noticeTimer=0;
const notice=document.getElementById('notice'),dialog=document.getElementById('dialog');
const buildings=[
 {x:48,y:48,w:144,h:104,kind:'lab',name:'Forschungszentrum',short:'LABOR',color:'#9aaeb0',roof:'#40596a',door:'#775e4b',line:'Dr. Linde forscht hier an den Sparks. Das Labor wird für dein Abenteuer später wichtig.'},
 {x:448,y:48,w:144,h:104,kind:'clinic',name:'Stadtklinik',short:'KLINIK',color:'#cad1c9',roof:'#4b6476',door:'#7d634d',line:'Die neue Stadtklinik. Hier wird sich dein Team ausruhen können.'},
 {x:48,y:352,w:128,h:96,kind:'shop',name:'Marktladen',short:'MARKT',color:'#c7c4b1',roof:'#526575',door:'#735842',line:'Im Laden gibt es frisches Obst und alles für einen langen Tag.'},
 {x:464,y:352,w:128,h:96,kind:'home',name:'Wohnhaus',short:'WOHNEN',color:'#b8c2bb',roof:'#4b5d68',door:'#735c4b',line:'Ein modernes Wohnhaus. Warmes Licht fällt durch die Fenster.'}
];
const npcs=[
 {x:226,y:221,name:'Mila',coat:'#cf8765',hair:'#513d36',line:'Willkommen in Lichtenau! Der neue Stadtplatz ist unser Treffpunkt.'},
 {x:394,y:225,name:'Tarek',coat:'#708d9b',hair:'#38434b',line:'Von hier führt die Straße nach Norden. Dort beginnt die Reise durch die Region.'},
 {x:179,y:391,name:'Händler Niko',coat:'#d4a557',hair:'#514238',line:'Der Laden ist noch im Aufbau. Bald findest du hier alles für deine Reise.'}
];
const solidTrees=[{x:28,y:191},{x:610,y:191},{x:23,y:307},{x:615,y:307},{x:217,y:310},{x:423,y:310},{x:28,y:462},{x:612,y:462}];
function rect(x,y,w,h,c){ctx.fillStyle=c;ctx.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))}
function line(x,y,w,h,c){rect(x,y,w,h,c)}
function paved(x,y){
 return (x>=48&&x<592&&y>=160&&y<336)||(x>=288&&x<352&&(y<160||y>=320))||
   (x>=104&&x<136&&y>=336&&y<352)||(x>=504&&x<536&&y>=336&&y<352);
}
function drawGround(cx,cy){
 rect(cx-20,cy-20,VIEW_W+40,VIEW_H+40,'#345447');
 const sx=Math.floor((cx-20)/TW)*TW,sy=Math.floor((cy-20)/TW)*TW;
 for(let y=sy;y<cy+VIEW_H+24;y+=TW)for(let x=sx;x<cx+VIEW_W+24;x+=TW){
  const gx=Math.floor(x/TW),gy=Math.floor(y/TW),n=Math.abs((gx*19+gy*13+gx*gy*3)%4);
  if(paved(x+TW/2,y+TW/2)){
   rect(x,y,TW,TW,colors.stone[n]);line(x,y,TW,1,'#aab2ad55');line(x,y,1,TW,'#aab2ad35');
   if((gx+gy)%3===0)rect(x+5,y+7,2,1,'#596970');
  }else{
   rect(x,y,TW,TW,colors.grass[n]);
   if((gx*7+gy*3)%5===0){rect(x+3,y+5,2,1,'#6c8b62');rect(x+10,y+11,1,1,'#294638')}
  }
 }
}
function drawRoadDetails(){
 // central paving medallion
 rect(283,210,74,2,'#5e6a70');rect(283,268,74,2,'#5e6a70');rect(283,212,2,56,'#5e6a70');rect(355,212,2,56,'#5e6a70');
 rect(307,225,26,2,'#c6b995');rect(305,227,30,2,'#c6b995');rect(303,229,34,2,'#c6b995');rect(301,231,38,2,'#c6b995');
 rect(303,233,34,2,'#b3b0a1');rect(305,235,30,2,'#b3b0a1');rect(307,237,26,2,'#b3b0a1');
 // modern entry sign, no arch or medieval props
 rect(277,12,86,20,'#253b46');rect(279,14,82,16,'#aab9b5');rect(281,16,78,12,'#233c4b');
 ctx.fillStyle='#f0cb83';ctx.font='bold 8px monospace';ctx.textAlign='center';ctx.fillText('LICHTENAU',320,25);
 rect(269,30,5,11,'#385448');rect(366,30,5,11,'#385448');
}
function drawBuilding(b){
 rect(b.x+7,b.y+b.h-1,b.w-14,6,'#233a3780');
 // flat stepped roof, modern rectangular footprint
 rect(b.x,b.y+8,b.w,b.h-24,'#273b48');rect(b.x+3,b.y+3,b.w-6,b.h-26,b.roof);
 rect(b.x+8,b.y+8,b.w-16,b.h-40,'#637785');rect(b.x+11,b.y+11,b.w-22,b.h-46,b.roof);
 // small rooftop equipment
 if(b.kind==='lab'){rect(b.x+17,b.y+15,28,12,'#344a51');rect(b.x+19,b.y+17,24,8,'#6c9595');rect(b.x+b.w-38,b.y+14,22,10,'#435b67')}
 else {rect(b.x+b.w-31,b.y+13,17,9,'#354954');rect(b.x+b.w-29,b.y+15,13,5,'#72848a')}
 // front wall faces the plaza, all doors on south facade
 rect(b.x+5,b.y+b.h-37,b.w-10,32,b.color);rect(b.x+5,b.y+b.h-39,b.w-10,3,'#e1d8c3');rect(b.x+5,b.y+b.h-7,b.w-10,4,'#59656a');
 const doorX=b.x+b.w/2-9,doorY=b.y+b.h-30;
 rect(doorX-2,doorY-2,22,29,'#53636a');rect(doorX,doorY,18,27,b.door);rect(doorX+3,doorY+3,12,7,'#8dc0c3');rect(doorX+3,doorY+12,12,12,'#4e4b48');rect(doorX+14,doorY+15,2,2,'#e9c477');
 // street-facing windows; lower sill, warm interior
 const wins=b.kind==='shop'?[b.x+13,b.x+b.w-37]:[b.x+15,b.x+b.w-39];
 for(const wx of wins){rect(wx,doorY-1,24,19,'#465b61');rect(wx+2,doorY+1,20,15,'#edc781');rect(wx+4,doorY+3,7,11,'#f8dda0');rect(wx+12,doorY+3,7,11,'#d7aa69');rect(wx+11,doorY+1,2,15,'#697779');rect(wx+2,doorY+8,20,2,'#697779')}
 if(b.kind==='clinic'){rect(b.x+b.w/2-8,b.y+b.h-42,16,3,'#c45f58');rect(b.x+b.w/2-2,b.y+b.h-48,4,15,'#c45f58')}
 if(b.kind==='shop'){rect(b.x+8,b.y+b.h-46,b.w-16,6,'#d58b76');for(let i=0;i<5;i++)rect(b.x+10+i*20,b.y+b.h-46,10,6,i%2?'#e7d8c0':'#c96f65')}
 // clean wall sign
 rect(b.x+b.w/2-22,b.y+b.h-57,44,10,'#d9d8c9');rect(b.x+b.w/2-20,b.y+b.h-55,40,6,'#38515c');
 ctx.fillStyle='#f7e6bd';ctx.font='bold 5px monospace';ctx.textAlign='center';ctx.fillText(b.short,b.x+b.w/2,b.y+b.h-50);
 rect(b.x+2,b.y+4,b.w-4,2,'#a6b1b855');
}
function drawTree(t){
 rect(t.x-11,t.y-3,22,8,'#2d473c');rect(t.x-7,t.y-11,14,9,'#6c6955');
 rect(t.x-13,t.y-27,26,20,'#254638');rect(t.x-10,t.y-31,20,19,'#315a45');rect(t.x-6,t.y-36,13,14,'#426b4e');
 rect(t.x-7,t.y-29,5,4,'#63855a');rect(t.x+4,t.y-22,5,4,'#244736');rect(t.x-2,t.y-36,3,3,'#7c925d');
}
function drawFlowerbed(x,y,w=30){
 rect(x,y,w,18,'#52695b');rect(x+2,y+2,w-4,14,'#304b3e');
 for(let i=0;i<Math.floor((w-8)/8);i++){const fx=x+5+i*8;rect(fx,y+5,3,3,i%2?'#e8c5a9':'#d99a91');rect(fx+1,y+4,1,5,'#f1dfb8');rect(fx+2,y+8,2,2,'#6f9867')}
}
function drawLamp(x,y){
 rect(x-5,y+11,10,3,'#52626a');rect(x-1,y-5,3,17,'#40535c');rect(x-4,y-8,9,5,'#384a55');rect(x-3,y-7,7,3,'#f3d48f');rect(x-1,y-6,3,1,'#fff0c1');
 rect(x-7,y+10,14,2,'#243744');
}
function drawBench(x,y){
 rect(x-13,y-5,26,4,'#735e49');rect(x-13,y,26,4,'#94785a');rect(x-10,y+4,3,5,'#4a4b48');rect(x+7,y+4,3,5,'#4a4b48');rect(x-13,y-7,26,2,'#c1a17a');
}
function drawFountain(){
 rect(286,277,68,33,'#445760');rect(290,280,60,27,'#91a7a5');rect(294,283,52,21,'#386a79');rect(299,286,42,15,'#5695a0');
 rect(311,288,18,8,'#a4c4bf');rect(315,281,10,8,'#d0d5c9');rect(318,274,4,10,'#86cfcc');rect(313,278,3,5,'#75b9be');rect(326,277,3,5,'#75b9be');
}
function drawPerson(x,y,palette,frame=0,playerFacing='down'){
 rect(x-6,y-2,12,4,'#1c2a2a80');
 const leg=frame%2?1:0;
 rect(x-4,y-8,3,6+leg,'#33414b');rect(x+1,y-8,3,6-leg,'#33414b');
 rect(x-5,y-16,10,9,palette.coat);rect(x-6,y-16,2,7,palette.trim||'#d9c48e');rect(x+4,y-16,2,7,palette.trim||'#d9c48e');
 rect(x-4,y-24,8,8,palette.skin||'#e4b28d');rect(x-5,y-23,2,5,palette.hair);rect(x+3,y-23,2,5,palette.hair);rect(x-4,y-26,8,3,palette.hair);
 if(playerFacing==='left')rect(x-5,y-21,2,2,'#253039');else if(playerFacing==='right')rect(x+3,y-21,2,2,'#253039');else{rect(x-3,y-21,1,1,'#253039');rect(x+2,y-21,1,1,'#253039')}
 rect(x-4,y-2,4,2,'#263440');rect(x+1,y-2,4,2,'#263440');
}
function drawCanopy(){
 // compact leafy garden clusters, geometric pixels rather than oversized round trees
 const spots=[[68,192],[572,192],[68,304],[572,304]];
 for(const [x,y] of spots)drawFlowerbed(x,y,30);
}
function drawTown(cx,cy){
 drawGround(cx,cy);drawRoadDetails();
 for(const b of buildings)drawBuilding(b);
 drawCanopy();
 drawFountain();
 [[224,182],[416,182],[222,319],[418,319],[257,343],[383,343]].forEach(([x,y])=>drawLamp(x,y));
 drawBench(211,279);drawBench(429,252);
 // a restrained crosswalk at the southern edge
 for(let i=0;i<5;i++)rect(286+i*14,455,8,3,'#d8d6c6');
 for(const t of solidTrees)drawTree(t);
 // NPCs, sorted loosely by depth
 for(const n of npcs)drawPerson(n.x,n.y,{coat:n.coat,hair:n.hair,skin:'#dcb18d',trim:'#ded0ae'},0,'down');
 drawPerson(player.x,player.y,{coat:'#d26f5d',hair:'#3b3541',skin:'#e6bc9d',trim:'#e9cf87'},player.step,player.dir);
}
const blocked=[...buildings.map(b=>({x:b.x+2,y:b.y+4,w:b.w-4,h:b.h-4})),
 {x:286,y:274,w:68,h:38},{x:198,y:271,w:27,h:18},{x:416,y:244,w:27,h:18},
 ...solidTrees.map(t=>({x:t.x-12,y:t.y-27,w:24,h:30}))];
function collides(x,y){
 const r=5;
 if(x<8||y<8||x>MW-8||y>MH-8)return true;
 return blocked.some(b=>x+r>b.x&&x-r<b.x+b.w&&y>b.y&&y-r<b.y+b.h);
}
function showNotice(text){notice.textContent=text;notice.hidden=false;noticeTimer=2.8}
function showDialog(name,text){dialogOpen=true;document.getElementById('dialog-name').textContent=name;document.getElementById('dialog-text').textContent=text;dialog.hidden=false}
function closeDialog(){dialogOpen=false;dialog.hidden=true}
function interact(){
 if(dialogOpen){closeDialog();return}
 let nearest=null,best=30;
 for(const n of npcs){const d=Math.hypot(n.x-player.x,n.y-player.y);if(d<best){nearest=n;best=d}}
 if(nearest){showDialog(nearest.name,nearest.line);return}
 for(const b of buildings){const d=Math.hypot(b.x+b.w/2-player.x,b.y+b.h-player.y);if(d<34){showDialog(b.name,b.line);return}}
 showNotice('Ein stiller Abend in Lichtenau.');
}
document.getElementById('aktion').addEventListener('click',interact);
document.getElementById('dialog-close').addEventListener('click',closeDialog);
const keyMap={ArrowUp:'up',w:'up',W:'up',ArrowDown:'down',s:'down',S:'down',ArrowLeft:'left',a:'left',A:'left',ArrowRight:'right',d:'right',D:'right'};
window.addEventListener('keydown',e=>{
 if(keyMap[e.key]){keys.add(keyMap[e.key]);e.preventDefault()}
 if([' ','Enter','e','E'].includes(e.key)){e.preventDefault();interact()}
});
window.addEventListener('keyup',e=>{if(keyMap[e.key])keys.delete(keyMap[e.key])});
window.addEventListener('blur',()=>keys.clear());
document.querySelectorAll('.dpad button').forEach(button=>{
 const dir=button.dataset.dir;
 const start=e=>{e.preventDefault();keys.add(dir);button.setPointerCapture?.(e.pointerId)};
 const stop=e=>{e.preventDefault();keys.delete(dir)};
 button.addEventListener('pointerdown',start);button.addEventListener('pointerup',stop);button.addEventListener('pointercancel',stop);button.addEventListener('lostpointercapture',()=>keys.delete(dir));
});
let last=performance.now();
function frame(now){
 const dt=Math.min(.04,(now-last)/1000);last=now;
 if(!dialogOpen){
  let dx=(keys.has('right')?1:0)-(keys.has('left')?1:0),dy=(keys.has('down')?1:0)-(keys.has('up')?1:0);
  if(dx||dy){const len=Math.hypot(dx,dy);dx/=len;dy/=len;player.dir=Math.abs(dx)>Math.abs(dy)?(dx<0?'left':'right'):(dy<0?'up':'down');const speed=74*dt;
   if(!collides(player.x+dx*speed,player.y))player.x+=dx*speed;
   if(!collides(player.x,player.y+dy*speed))player.y+=dy*speed;
   player.walk+=dt;player.step=Math.floor(player.walk*7)%2;
  }else{player.walk=0;player.step=0}
 }
 if(noticeTimer>0){noticeTimer-=dt;if(noticeTimer<=0)notice.hidden=true}
 const camX=Math.max(0,Math.min(MW-VIEW_W,player.x-VIEW_W/2)),camY=Math.max(0,Math.min(MH-VIEW_H,player.y-VIEW_H/2));
 ctx.clearRect(0,0,VIEW_W,VIEW_H);ctx.save();ctx.translate(-Math.floor(camX),-Math.floor(camY));drawTown(camX,camY);ctx.restore();
 requestAnimationFrame(frame)
}
requestAnimationFrame(frame);
})();