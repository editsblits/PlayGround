import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

const canvas=document.getElementById('game');
const renderer=new THREE.WebGLRenderer({canvas,antialias:true});
renderer.setPixelRatio(Math.min(devicePixelRatio,2));
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
renderer.outputColorSpace=THREE.SRGBColorSpace;
renderer.setClearColor(0x91c8ef);
const scene=new THREE.Scene();scene.fog=new THREE.Fog(0xaed4b0,35,105);
const camera=new THREE.PerspectiveCamera(48,1,.1,500);

// Lighting
scene.add(new THREE.HemisphereLight(0xdaf2ff,0x557b45,2.1));
const sun=new THREE.DirectionalLight(0xfff1c4,3);sun.position.set(-25,40,18);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.camera.left=-45;sun.shadow.camera.right=45;sun.shadow.camera.top=45;sun.shadow.camera.bottom=-45;scene.add(sun);

// Terrain
const ground=new THREE.Mesh(new THREE.PlaneGeometry(220,220,40,40),new THREE.MeshStandardMaterial({color:0x6fa75b,roughness:.95}));
ground.rotation.x=-Math.PI/2;ground.receiveShadow=true;scene.add(ground);
const grassMat=new THREE.MeshStandardMaterial({color:0x86b668,roughness:1});
for(let i=0;i<800;i++){const x=(Math.random()-.5)*190,z=(Math.random()-.5)*190;if(Math.abs(x)<3&&Math.abs(z)<3)continue;const h=.12+Math.random()*.18;const blade=new THREE.Mesh(new THREE.ConeGeometry(.025,h,3),grassMat);blade.position.set(x,h/2,z);blade.rotation.z=(Math.random()-.5)*.15;scene.add(blade)}

// Paths and pond
const pathMat=new THREE.MeshStandardMaterial({color:0xb6b27f,roughness:1});
for(let i=-70;i<71;i+=3){const p=new THREE.Mesh(new THREE.CircleGeometry(2.5+Math.random(),12),pathMat);p.rotation.x=-Math.PI/2;p.position.set(i*.65,0.012,Math.sin(i*.12)*8);p.receiveShadow=true;scene.add(p)}
const pond=new THREE.Mesh(new THREE.CircleGeometry(9,32),new THREE.MeshStandardMaterial({color:0x62b7b2,roughness:.25,metalness:.12}));pond.rotation.x=-Math.PI/2;pond.position.set(-28,.02,18);scene.add(pond);

function makeTree(x,z,scale=1){const g=new THREE.Group();const trunk=new THREE.Mesh(new THREE.CylinderGeometry(.28*scale,.42*scale,3*scale,7),new THREE.MeshStandardMaterial({color:0x79513a,roughness:1}));trunk.position.y=1.5*scale;trunk.castShadow=true;g.add(trunk);const leafMat=new THREE.MeshStandardMaterial({color:0x477d45,roughness:.9});for(let i=0;i<3;i++){const crown=new THREE.Mesh(new THREE.ConeGeometry((2-i*.35)*scale,(2.5-i*.25)*scale,7),leafMat);crown.position.y=(3+i*1.05)*scale;crown.castShadow=true;g.add(crown)}g.position.set(x,0,z);scene.add(g);return g}
for(let i=0;i<34;i++){let x=(Math.random()-.5)*190,z=(Math.random()-.5)*190;if(Math.hypot(x,z)<12)x+=20;makeTree(x,z,.75+Math.random()*.55)}

// Rocks
const rockMat=new THREE.MeshStandardMaterial({color:0x9ba39a,roughness:.9});const rocks=[];
for(let i=0;i<18;i++){const r=new THREE.Mesh(new THREE.DodecahedronGeometry(.7+Math.random()*1.2,0),rockMat);r.position.set((Math.random()-.5)*150,1,(Math.random()-.5)*150);r.scale.y=.65;r.rotation.set(Math.random(),Math.random(),Math.random());r.castShadow=true;r.userData.hp=3;rocks.push(r);scene.add(r)}

// Player
function capsuleMat(c){return new THREE.MeshStandardMaterial({color:c,roughness:.8})}
const player=new THREE.Group();
const body=new THREE.Mesh(new THREE.CapsuleGeometry(.55,1.15,5,10),capsuleMat(0x31484a));body.position.y=1.55;body.castShadow=true;player.add(body);
const head=new THREE.Mesh(new THREE.SphereGeometry(.48,16,12),capsuleMat(0xd9a36e));head.position.y=2.55;head.castShadow=true;player.add(head);
const hat=new THREE.Mesh(new THREE.CylinderGeometry(.55,.7,.18,16),capsuleMat(0x4a6d45));hat.position.y=2.95;hat.castShadow=true;player.add(hat);
const brim=new THREE.Mesh(new THREE.CylinderGeometry(.9,.9,.08,16),capsuleMat(0x6e9a55));brim.position.y=2.88;brim.castShadow=true;player.add(brim);
scene.add(player);

function makeCreature(x,z,color,accent,kind){const g=new THREE.Group();const body=new THREE.Mesh(new THREE.SphereGeometry(.75,20,14),capsuleMat(color));body.scale.y=1.15;body.position.y=.95;body.castShadow=true;g.add(body);
for(const side of [-1,1]){const ear=new THREE.Mesh(new THREE.ConeGeometry(.28,.85,5),capsuleMat(accent));ear.position.set(side*.48,1.75,0);ear.rotation.z=side*.22;ear.castShadow=true;g.add(ear)}
for(const side of [-1,1]){const leg=new THREE.Mesh(new THREE.CapsuleGeometry(.12,.35,4,8),capsuleMat(accent));leg.position.set(side*.38,.18,.05);leg.castShadow=true;g.add(leg)}
for(const side of [-1,1]){const eye=new THREE.Mesh(new THREE.SphereGeometry(.09,8,8),new THREE.MeshBasicMaterial({color:0x26372f}));eye.position.set(side*.24,1.12,.66);g.add(eye)}
g.position.set(x,0,z);g.userData={hp:kind==='Embercub'?55:48,max:kind==='Embercub'?55:48,home:new THREE.Vector3(x,0,z),kind,color,accent,phase:Math.random()*6};scene.add(g);return g}
const creatures=[makeCreature(9,-8,0x68a95a,0xb9d06a,'Spriggle'),makeCreature(-14,7,0xd97948,0xffe08b,'Embercub'),makeCreature(25,14,0x78b965,0xd9e897,'Spriggle')];

// Clouds
const cloudMat=new THREE.MeshStandardMaterial({color:0xffffff,transparent:true,opacity:.82,roughness:1});
for(let c=0;c<8;c++){const cloud=new THREE.Group();for(let i=0;i<5;i++){const puff=new THREE.Mesh(new THREE.SphereGeometry(1.5+Math.random()*1.4,10,8),cloudMat);puff.position.x=i*1.7;puff.position.y=Math.random();cloud.add(puff)}cloud.position.set((Math.random()-.5)*160,18+Math.random()*8,(Math.random()-.5)*160);scene.add(cloud)}

let keys={};addEventListener('keydown',e=>keys[e.key.toLowerCase()]=true);addEventListener('keyup',e=>keys[e.key.toLowerCase()]=false);
let joyVec={x:0,y:0};const joy=document.getElementById('joy'),knob=document.getElementById('knob');
function joyMove(e){const q=e.touches?e.touches[0]:e,r=joy.getBoundingClientRect(),dx=q.clientX-(r.left+r.width/2),dy=q.clientY-(r.top+r.height/2),l=Math.hypot(dx,dy),m=38;const sx=l>m?dx/l*m:dx,sy=l>m?dy/l*m:dy;knob.style.left=(28+sx)+'px';knob.style.top=(28+sy)+'px';joyVec={x:sx/m,y:sy/m}}joy.addEventListener('touchstart',e=>{e.preventDefault();joyMove(e)});joy.addEventListener('touchmove',e=>{e.preventEvent?.();e.preventDefault();joyMove(e)});joy.addEventListener('touchend',()=>{knob.style.left='28px';knob.style.top='28px';joyVec={x:0,y:0}});

const toastEl=document.getElementById('toast');let toastTimer=0;function toast(s){toastEl.textContent=s;toastEl.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>toastEl.classList.remove('show'),1800)}
const inv={wood:12,stone:8,berry:6};
function nearest(list,max){let n=null,d=max;for(const o of list){const dd=o.position.distanceTo(player.position);if(dd<d){d=dd;n=o}}return n}
function actionGather(){const r=nearest(rocks,4);if(!r){toast('Move closer to a rock');return}r.userData.hp--;inv.stone++;document.getElementById('stone').textContent=inv.stone;if(r.userData.hp<=0){r.position.set((Math.random()-.5)*150,1,(Math.random()-.5)*150);r.userData.hp=3}toast('+1 Stone')}
function actionAttack(){const c=nearest(creatures,4);if(!c){toast('No creature nearby');return}c.userData.hp-=14;if(c.userData.hp<=0){toast(c.userData.kind+' defeated!');scene.remove(c);creatures.splice(creatures.indexOf(c),1)}else toast(c.userData.kind+' HP '+Math.max(0,c.userData.hp)+' / '+c.userData.max)}
function actionTame(){const c=nearest(creatures,4);if(!c){toast('Move close to a wild creature');return}if(c.userData.hp/c.userData.max>.7){toast('Weaken the creature first!');return}scene.remove(c);creatures.splice(creatures.indexOf(c),1);toast(c.userData.kind+' joined your team!')}
document.getElementById('gather').onclick=actionGather;document.getElementById('attack').onclick=actionAttack;document.getElementById('tame').onclick=actionTame;

const panel=document.getElementById('panel'),title=document.getElementById('panelTitle'),body=document.getElementById('panelBody');
function openPanel(type){panel.style.display=panel.style.display==='block'?'none':'block';title.textContent=type==='craft'?'Crafting':'Backpack';body.innerHTML=type==='craft'?'<div class="slot"><span>Campfire</span><b>8 🪵 3 🪨</b></div><div class="slot"><span>Wooden axe</span><b>5 🪵 2 🪨</b></div><div class="slot"><span>Creature bait</span><b>3 🍓</b></div>':'<div class="slot"><span>🪵 Wood</span><b>'+inv.wood+'</b></div><div class="slot"><span>🪨 Stone</span><b>'+inv.stone+'</b></div><div class="slot"><span>🍓 Berry</span><b>'+inv.berry+'</b></div>'}
document.getElementById('bag').onclick=()=>openPanel('bag');document.getElementByById('craft').onclick=()=>openPanel('craft');document.getElementById('pause').onclick=()=>toast('Exploration continues...');

function resize(){const w=innerWidth,h=innerHeight;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix()}addEventListener('resize',resize);resize();
const clock=new THREE.Clock();function animate(){requestAnimationFrame(animate);const t=clock.elapsedTime;let dx=(keys.d||keys.arrowright?1:0)-(keys.a||keys.arrowleft?1:0)+joyVec.x,dy=(keys.s||keys.arrowdown?1:0)-(keys.w||keys.arrowup?1:0)+joyVec.y;const l=Math.hypot(dx,dy);if(l>.1){dx/=l;dy/=l;player.position.x+=dx*.09;player.position.z+=dy*.09;player.rotation.y=Math.atan2(dx,dy)}player.position.x=Math.max(-95,Math.min(95,player.position.x));player.position.z=Math.max(-95,Math.min(95,player.position.z));
for(const c of creatures){c.position.x=c.userData.home.x+Math.cos(t*.35+c.userData.phase)*2;c.position.z=c.userData.home.z+Math.sin(t*.28+c.userData.phase)*2;c.rotation.y=Math.atan2(Math.cos(t*.35+c.userData.phase),Math.sin(t*.28+c.userData.phase))}
const target=player.position.clone();camera.position.lerp(new THREE.Vector3(target.x+14,target.y+12,target.z+18),.08);camera.lookAt(target.x,target.y+1,target.z);renderer.render(scene,camera)}animate();
