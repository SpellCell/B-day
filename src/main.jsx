import React, { useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { Volume2, VolumeX, ArrowRight, ArrowLeft, DoorOpen, Camera, Sparkles } from "lucide-react";
import "./style.css";

function makeMaterial(color, roughness=.72, metalness=0) {
  return new THREE.MeshStandardMaterial({ color, roughness, metalness });
}
function box(parent, name, size, position, material, rotation) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(...size), material);
  mesh.name=name; mesh.position.set(...position);
  if(rotation) mesh.rotation.set(...rotation);
  mesh.castShadow=true; mesh.receiveShadow=true; parent.add(mesh); return mesh;
}
function cylinder(parent, name, radiusTop, radiusBottom, height, position, material, rotation=[0,0,0], radial=32) {
  const mesh=new THREE.Mesh(new THREE.CylinderGeometry(radiusTop,radiusBottom,height,radial),material);
  mesh.name=name; mesh.position.set(...position); mesh.rotation.set(...rotation);
  mesh.castShadow=true; mesh.receiveShadow=true; parent.add(mesh); return mesh;
}
function sphere(parent, name, radius, position, material, scale=[1,1,1]) {
  const mesh=new THREE.Mesh(new THREE.SphereGeometry(radius,24,16),material);
  mesh.name=name; mesh.position.set(...position); mesh.scale.set(...scale); mesh.castShadow=true; parent.add(mesh); return mesh;
}
function createTrain(scene) {
  const train=new THREE.Group(); train.name="Hogwarts Express";
  const iron=makeMaterial("#171b20",.42,.72), iron2=makeMaterial("#303941",.48,.65);
  const red=makeMaterial("#8f1728",.5,.35), brass=makeMaterial("#b18a43",.34,.72);
  const glass=new THREE.MeshStandardMaterial({color:"#172b35",roughness:.2,metalness:.25});
  // Boiler, smokebox and front face. Front points toward negative X.
  cylinder(train,"boiler",1.02,1.02,5.2,[.25,2.35,0],iron,[0,0,Math.PI/2],48);
  cylinder(train,"smokebox",1.08,1.08,.48,[-2.48,2.35,0],iron2,[0,0,Math.PI/2],48);
  cylinder(train,"front smokebox door",.91,.91,.12,[-2.76,2.35,0],iron,[0,0,Math.PI/2],48);
  cylinder(train,"front brass rim",.98,.98,.1,[-2.84,2.35,0],brass,[0,0,Math.PI/2],48);
  cylinder(train,"front dark plate",.88,.88,.08,[-2.91,2.35,0],iron,[0,0,Math.PI/2],48);
  cylinder(train,"chimney",.28,.38,.75,[-1.65,3.5,0],iron2);
  cylinder(train,"chimney cap",.42,.32,.13,[-1.65,3.9,0],iron);
  cylinder(train,"steam dome",.42,.52,.42,[-.55,3.28,0],iron2);
  cylinder(train,"boiler dome",.35,.4,.36,[.8,3.3,0],iron2);
  box(train,"running board",[6.6,.18,2.65],[.15,1.15,0],iron2);
  box(train,"red buffer beam",[.25,.55,3.2],[-2.8,.65,0],red);
  box(train,"front buffer left",[.45,.25,.38],[-3.05,.67,-1.85],iron2);
  box(train,"front buffer right",[.45,.25,.38],[-3.05,.67,1.85],iron2);
  cylinder(train,"front lamp",.22,.22,.16,[-3.0,1.18,0],brass,[0,0,Math.PI/2]);
  sphere(train,"lamp glass",.16,[-3.1,1.18,0],makeMaterial("#f8dca0",.2,.1));
  // Number plate and name plate
  box(train,"number plate",[.05,.34,.9],[-2.99,2.38,0],makeMaterial("#18212a"));
  box(train,"cab",[2.2,2.45,2.45],[3.25,2.45,0],iron2);
  box(train,"cab roof",[2.55,.2,2.8],[3.25,3.72,0],iron);
  for(const z of [-.68,.68]) {
    box(train,"cab window",[.08,.9,.72],[2.12,2.95,z],glass);
    box(train,"cab window frame",[.12,1.05,.85],[2.1,2.95,z],brass);
  }
  // Side running wheels
  for(const side of [-1,1]) {
    for(const x of [-1.7,-.15,1.4,3.2]) {
      cylinder(train,"drive wheel",.68,.68,.16,[x,.83,side*1.42],iron,[Math.PI/2,0,0],32);
      cylinder(train,"wheel hub",.2,.2,.2,[x,.83,side*1.53],brass,[Math.PI/2,0,0],24);
    }
    box(train,"side connecting rod",[3.3,.12,.12],[-.1,.85,side*1.61],brass);
  }
  // Tender and carriage behind the locomotive
  box(train,"coal tender",[3.1,2.15,2.55],[6.2,1.9,0],iron);
  box(train,"coal load",[2.7,.7,2.25],[6.15,3.0,0],makeMaterial("#101214"));
  for(const x of [5.2,7.0]) for(const z of [-1.4,1.4]) cylinder(train,"tender wheel",.48,.48,.16,[x,.72,z],iron,[Math.PI/2,0,0]);
  const carriage=new THREE.Group(); carriage.position.x=8.2; train.add(carriage);
  box(carriage,"maroon carriage body",[10,3.25,2.8],[5.1,2.25,0],makeMaterial("#3a1720",.58,.25));
  box(carriage,"carriage roof",[10.2,.22,2.95],[5.1,3.96,0],iron);
  for(let x=.9;x<9.7;x+=1.35) for(const z of [-1.43,1.43]) {
    box(carriage,"gold window frame",[.85,1.12,.09],[x,2.55,z],brass);
    box(carriage,"window glass",[.72,.98,.06],[x,2.55,z*1.035],glass);
  }
  for(const x of [2,5,8]) for(const z of [-1.48,1.48]) cylinder(carriage,"carriage wheel",.45,.45,.16,[x,.68,z],iron,[Math.PI/2,0,0]);
  // Side entrance door, visibly marked as the interaction point.
  box(carriage,"entrance door",[.9,2.25,.13],[.2,2.3,-1.51],makeMaterial("#4a1d29"));
  box(carriage,"door glass",[.52,.72,.06],[.2,2.83,-1.6],glass);
  sphere(carriage,"door handle",.07,[.52,2.2,-1.63],brass);
  train.position.set(-1.1,0,0); scene.add(train);
  return train;
}
function createPlatform(scene) {
  const stone=makeMaterial("#776b5b"), stone2=makeMaterial("#4b4b49"), warm=makeMaterial("#d8a75b",.25,.2);
  box(scene,"platform",[48,.35,10],[3,.1,-7],stone);
  box(scene,"track bed",[48,.25,6],[3,-.2,2],stone2);
  for(const z of [.8,2.5]) box(scene,"rail",[48,.16,.18],[3,-.02,z],makeMaterial("#555d62",.3,.8));
  for(let x=-18;x<26;x+=1.5) box(scene,"rail sleeper",[.28,.18,5],[x,-.18,1.65],makeMaterial("#352b26"));
  // Hogsmeade station wall, arches and lanterns
  box(scene,"station wall",[48,6,.7],[3,3,-12.2],makeMaterial("#74634e"));
  for(let x=-16;x<23;x+=5) {
    box(scene,"arch pier",[.65,5.7,.9],[x,3,-11.65],makeMaterial("#9a8669"));
    box(scene,"arch lintel",[4.9,.45,.9],[x+2.4,5.7,-11.65],makeMaterial("#a18b6a"));
    sphere(scene,"lantern glow",.12,[x+2.3,3.5,-11.05],new THREE.MeshBasicMaterial({color:"#ffce79"}),[1,1,1]);
    const light=new THREE.PointLight("#ffbe68",3,7); light.position.set(x+2.3,3.5,-10.8); scene.add(light);
  }
  // Platform lamps and signage
  for(const x of [-14,-5,5,15]) {
    cylinder(scene,"lamp post",.07,.09,3.3,[x,1.8,-4.5],makeMaterial("#242a2c",.35,.65));
    sphere(scene,"lamp",.23,[x,3.55,-4.5],warm);
    const l=new THREE.PointLight("#ffc879",1.8,9); l.position.set(x,3.6,-4.5); scene.add(l);
  }
  box(scene,"Hogsmeade sign",[3.3,1.1,.15],[-12,4.5,-11.65],makeMaterial("#6b2024"));
  box(scene,"far landscape",[70,18,.3],[3,8,-25],makeMaterial("#172733"));
  // Snowy night lighting
  scene.background=new THREE.Color("#071421");
  scene.fog=new THREE.Fog("#071421",34,78);
}
function createInterior(scene) {
  const wood=makeMaterial("#321a1c"), panel=makeMaterial("#51252a"), leather=makeMaterial("#4a2028"), gold=makeMaterial("#b18a4d",.38,.65), glass=new THREE.MeshStandardMaterial({color:"#182e38",roughness:.2});
  box(scene,"floor",[10,.18,5],[0,0,0],makeMaterial("#2a1718"));
  box(scene,"ceiling",[10,.18,5],[0,3.4,0],wood);
  box(scene,"back wall",[10,3.4,.18],[0,1.7,-2.5],wood);
  box(scene,"front wall",[10,3.4,.18],[0,1.7,2.5],wood);
  for(const x of [-4.7,4.7]) box(scene,"end wall",[.18,3.4,5],[x,1.7,0],wood);
  for(const z of [-1.65,1.65]) {
    box(scene,"sofa base",[8.6,.3,1.15],[0,.55,z],panel);
    box(scene,"plush burgundy seat",[8.2,.35,1.1],[0,.86,z],leather);
    box(scene,"sofa back",[8.5,1.25,.25],[0,1.55,z*1.23],panel);
    box(scene,"gold seat rail",[8.6,.07,.08],[0,1.1,z*1.3],gold);
  }
  for(const x of [-3.5,-1.2,1.2,3.5]) {
    box(scene,"window frame",[1.3,1.25,.12],[x,2.2,-2.38],gold);
    box(scene,"window glass",[1.1,1.05,.06],[x,2.2,-2.3],glass);
    box(scene,"window frame",[1.3,1.25,.12],[x,2.2,2.38],gold);
    box(scene,"window glass",[1.1,1.05,.06],[x,2.2,2.3],glass);
  }
  // Interactive memory frames on compartment wall
  for(let i=0;i<3;i++) {
    const frame=box(scene,"memory frame "+(i+1),[.85,.95,.12],[-2.7+i*2.7,2.1,-2.25],gold);
    frame.userData.memory=i+1;
    box(scene,"memory canvas "+(i+1),[.7,.8,.05],[-2.7+i*2.7,2.1,-2.16],makeMaterial(["#8c6570","#526d78","#9a8057"][i]));
  }
  const lamp=new THREE.PointLight("#ffc783",3,9); lamp.position.set(0,3,0); scene.add(lamp);
  scene.background=new THREE.Color("#090d13"); scene.fog=new THREE.Fog("#090d13",12,28);
}
function ThreeExperience({inside,onEnter,onMemory,onApproach}) {
  const host=useRef(null), engine=useRef(null), [ready,setReady]=useState(false);
  useEffect(()=>{
    const el=host.current; if(!el)return;
    const scene=new THREE.Scene(); const camera=new THREE.PerspectiveCamera(48,el.clientWidth/el.clientHeight,.1,150);
    camera.position.set(-12,7.2,13);
    const renderer=new THREE.WebGLRenderer({antialias:true,alpha:false});
    renderer.setPixelRatio(Math.min(window.devicePixelRatio,1.7)); renderer.setSize(el.clientWidth,el.clientHeight);
    renderer.shadowMap.enabled=true; renderer.shadowMap.type=THREE.PCFSoftShadowMap; renderer.outputColorSpace=THREE.SRGBColorSpace;
    el.appendChild(renderer.domElement);
    scene.add(new THREE.HemisphereLight("#b7d1e2","#1b1820",2.0));
    const moon=new THREE.DirectionalLight("#d3e5f0",2.8); moon.position.set(-8,14,8); moon.castShadow=true; scene.add(moon);
    createPlatform(scene); const train=createTrain(scene);
    const controls=new OrbitControls(camera,renderer.domElement); controls.enableDamping=true; controls.dampingFactor=.055;
    controls.target.set(2,1.7,-1); controls.minDistance=7; controls.maxDistance=32; controls.maxPolarAngle=Math.PI*.49;
    engine.current={scene,camera,renderer,controls,train,inside:false};
    let frame; const render=()=>{frame=requestAnimationFrame(render);controls.update();renderer.render(scene,camera)}; render(); setReady(true);
    const resize=()=>{camera.aspect=el.clientWidth/el.clientHeight;camera.updateProjectionMatrix();renderer.setSize(el.clientWidth,el.clientHeight)};
    window.addEventListener("resize",resize);
    return()=>{cancelAnimationFrame(frame);window.removeEventListener("resize",resize);controls.dispose();renderer.dispose();el.removeChild(renderer.domElement);};
  },[]);
  useEffect(()=>{
    const e=engine.current;if(!e)return;
    if(inside&&!e.inside){
      e.scene.clear(); e.scene.background=null;
      e.scene.add(new THREE.HemisphereLight("#e9c9a6","#21141a",2.2));
      const warm=new THREE.PointLight("#ffbd7a",4,12);warm.position.set(0,3,0);e.scene.add(warm);
      createInterior(e.scene);e.camera.position.set(0,1.75,1.6);e.controls.target.set(0,1.8,-2);e.controls.minDistance=.8;e.controls.maxDistance=5;e.controls.maxPolarAngle=Math.PI*.82;e.controls.minPolarAngle=.22;e.controls.update();e.inside=true;
    } else if(!inside&&e.inside) window.location.reload();
  },[inside]);
  useEffect(()=>{const handler=()=>forward();window.addEventListener("approach-train",handler);return()=>window.removeEventListener("approach-train",handler)},[inside]);\n  const forward=()=>{const e=engine.current;if(!e)return;e.controls.enabled=false;const from=e.camera.position.clone(),to=new THREE.Vector3(-1.5,2.6,-2.7),start=performance.now();const animate=(now)=>{const t=Math.min((now-start)/1250,1),s=t*t*(3-2*t);e.camera.position.lerpVectors(from,to,s);e.controls.target.set(2,1.8,-2);e.controls.update();if(t<1)requestAnimationFrame(animate);else{e.controls.enabled=true;onEnter()}};requestAnimationFrame(animate)};
  return <div className="three-wrap"><div className="three-canvas" ref={host}/>{!inside&&<div className="scene-hint"><span>DRAG TO LOOK AROUND</span><span>SCROLL TO ZOOM</span></div>}{inside&&<div className="memory-hotspots"><button onClick={()=>onMemory("photos")}>✦ Memory frames</button><button onClick={()=>onMemory("letter")}>✉ Birthday letter</button></div>}</div>;
}
function App(){
  const [inside,setInside]=useState(false),[music,setMusic]=useState(false),[muted,setMuted]=useState(false),[notice,setNotice]=useState("");
  const audio=useRef(null);
  useEffect(()=>{audio.current=new Audio("/media/landing-song.mp3");audio.current.loop=true;audio.current.volume=.38;return()=>audio.current?.pause()},[]);
  const toggleMusic=async()=>{if(!audio.current)return;try{if(music){audio.current.pause();setMusic(false)}else{await audio.current.play();setMusic(true)}}catch{setNotice("Add your song at public/media/landing-song.mp3 to enable music.")}};
  const enter=()=>{setInside(true);setNotice("Welcome aboard, Ritu.");};
  return <div className="railway-app">
    <header className="rail-header"><div className="rail-brand"><span>✦</span> HOGWARTS EXPRESS <small> A BIRTHDAY JOURNEY FOR RITU</small></div><button className="music-control" onClick={toggleMusic}>{music?<Volume2 size={16}/>:<VolumeX size={16}/>} {music?"Music on":"Play music"}</button></header>
    <main className="rail-main"><ThreeExperience inside={inside} onEnter={enter} onApproach={()=>window.dispatchEvent(new Event("approach-train"))} onMemory={(kind)=>setNotice(kind==="photos"?"Memories will live in these frames.":"The birthday letter will be placed here.")}/>
      {!inside?<section className="platform-overlay"><div className="platform-copy"><div className="rail-kicker">PLATFORM 9¾ · HOGSMEADE STATION</div><h1>The train is<br/><em>waiting for you.</em></h1><p>A little journey, a thousand memories, and a birthday surprise waiting aboard.</p><button className="rail-cta" onClick={onApproach}>Move towards the train <ArrowRight size={17}/></button><div className="platform-note">Explore the locomotive by dragging. Then step aboard.</div></div><div className="enter-panel"><span className="door-icon"><DoorOpen/></span><div><b>YOUR CARRIAGE AWAITS</b><small>When you're ready, enter the train.</small></div><button onClick={onApproach}>Enter the train <ArrowRight size={16}/></button></div></section>:<section className="inside-overlay"><div className="rail-kicker">ABOARD THE HOGWARTS EXPRESS</div><h1>Make yourself<br/><em>at home, Ritu.</em></h1><p>Look around the compartment. Your memories are waiting to be discovered.</p><button className="rail-cta" onClick={()=>setNotice("The memory gallery will be added to this carriage.")}>Explore the memories <Sparkles size={16}/></button><button className="return-platform" onClick={()=>window.location.reload()}><ArrowLeft size={15}/> Back to platform</button></section>}
      {notice&&<div className="notice"><span>{notice}</span><button onClick={()=>setNotice("")}>×</button></div>}
    </main><footer className="rail-footer"><span>✦</span> SOME JOURNEYS ARE MADE OF MAGIC <span>✦</span></footer>
  </div>
}
createRoot(document.getElementById("root")).render(<React.StrictMode><App/></React.StrictMode>);
