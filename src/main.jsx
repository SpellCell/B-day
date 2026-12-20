import React, { useEffect, useMemo, useState } from "react";
import { createRoot } from "react-dom/client";
import { AnimatePresence, motion } from "framer-motion";
import * as THREE from "three";
import { ArrowLeft, ArrowRight, Check, ChevronDown, Heart, Image as ImageIcon, KeyRound, Mic, Sparkles, Star, Volume2, VolumeX, Video } from "lucide-react";
import "./style.css";

const MEDIA = {
  song: "/media/landing-song.mp3",
  photos: [1,2,3,4].map((n)=>({src:`/media/memory-${n}.jpg`,caption:["A little moment to keep forever 💗","One of my favourite memories.","Too cute not to remember ✨","More smiles, always."][n-1]})),
  video: "/media/memory-video.mp4",
  voice: "/media/voice-note.mp3"
};
const clues = [
  {icon:"🌷",title:"The flower that remembers",question:"Where do all the prettiest memories bloom?",answers:["garden","flower","flowers"],hint:"Think of a place full of petals.",reward:"A little reminder: you make ordinary days feel lovely."},
  {icon:"🦋",title:"Follow the butterfly",question:"What do butterflies leave behind in a magical garden?",answers:["magic","sparkles","fairy dust","dust"],hint:"Something you cannot hold, but can feel.",reward:"Your laugh is a tiny kind of magic. Never lose it."},
  {icon:"⭐",title:"A star for Ritu",question:"What shines brightest even on a cloudy day?",answers:["you","ritu","smile","your smile"],hint:"One word. Look in the mirror.",reward:"The world is brighter with you in it. Always."}
];

function Cloudscape(){
  const host = React.useRef(null);
  useEffect(()=>{
    const root=host.current;if(!root)return;
    let renderer,frame=0,raf=0;
    try{
      renderer=new THREE.WebGLRenderer({alpha:true,antialias:true,powerPreference:"low-power"});
      renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.5));
      renderer.setSize(window.innerWidth,window.innerHeight);
      renderer.setClearColor(0x000000,0);
      renderer.domElement.setAttribute("aria-hidden","true");root.appendChild(renderer.domElement);
      const scene=new THREE.Scene();
      const camera=new THREE.PerspectiveCamera(42,window.innerWidth/window.innerHeight,.1,100);camera.position.z=15;
      const vertex=`varying vec3 vP; varying vec3 vN; varying vec2 vUv; uniform float uTime;\nvoid main(){vUv=uv; vec3 p=position; float wave=sin(p.x*2.4+uTime*.22)*.10+cos(p.y*3.1-uTime*.17)*.07; p+=normal*wave; vP=(modelMatrix*vec4(p,1.)).xyz; vN=normalize(normalMatrix*normal); gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`;
      const fragment=`varying vec3 vP; varying vec3 vN; varying vec2 vUv; uniform float uTime; uniform vec3 uTint;\nfloat hash(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}\nfloat noise(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(hash(i),hash(i+vec3(1,0,0)),f.x),mix(hash(i+vec3(0,1,0)),hash(i+vec3(1,1,0)),f.x),f.y),mix(mix(hash(i+vec3(0,0,1)),hash(i+vec3(1,0,1)),f.x),mix(hash(i+vec3(0,1,1)),hash(i+vec3(1,1,1)),f.x),f.y),f.z);}\nvoid main(){vec3 q=vP*.72+vec3(uTime*.018,0.,uTime*.009);float n=noise(q)+.48*noise(q*2.1)+.22*noise(q*4.2);float edge=1.-smoothstep(.28,.92,length(vUv-.5)*1.65);float density=smoothstep(.72,1.34,n)*edge;float light=.55+.45*max(dot(normalize(vN),normalize(vec3(-.35,.8,.6))),0.);vec3 col=uTint*(.72+.42*light)+vec3(.12,.18,.22)*light;gl_FragColor=vec4(col,density*.48);}`;
      const clouds=[];
      const specs=[[-5.8,-2.7,-1.8,4.5,1.7,1.15],[0,-3.5,-3.1,5.8,2.0,1.2],[5.5,-2.4,-1.4,4.2,1.6,1.1],[-3.2,2.5,-4.2,4.7,1.45,1.0],[3.8,2.8,-3.8,5.0,1.6,1.1],[0,-5.3,-5.5,7.2,1.8,1.2]];
      specs.forEach((s,i)=>{const geo=new THREE.SphereGeometry(1,40,28);const mat=new THREE.ShaderMaterial({vertexShader:vertex,fragmentShader:fragment,transparent:true,depthWrite:false,side:THREE.DoubleSide,uniforms:{uTime:{value:0},uTint:{value:new THREE.Color(i%3===0?0x9dbbc2:i%3===1?0x809da8:0xb6c6c5)}}});const mesh=new THREE.Mesh(geo,mat);mesh.position.set(s[0],s[1],s[2]);mesh.scale.set(s[3],s[4],s[5]);scene.add(mesh);clouds.push({mesh,mat,baseX:s[0],phase:i*.9,speed:.12+(i%3)*.035});});
      const resize=()=>{camera.aspect=window.innerWidth/window.innerHeight;camera.updateProjectionMatrix();renderer.setSize(window.innerWidth,window.innerHeight);};window.addEventListener("resize",resize);
      const animate=()=>{frame+=.008;clouds.forEach(({mesh,mat,baseX,phase,speed})=>{mat.uniforms.uTime.value=frame;mesh.position.x=baseX+Math.sin(frame*speed+phase)*1.1;mesh.position.y+=Math.sin(frame*.3+phase)*.0008;});renderer.render(scene,camera);raf=requestAnimationFrame(animate);};animate();
      return()=>{cancelAnimationFrame(raf);window.removeEventListener("resize",resize);clouds.forEach(({mesh,mat})=>{mesh.geometry.dispose();mat.dispose();});renderer.dispose();renderer.domElement.remove();};
    }catch(e){console.warn("3D cloud layer unavailable",e);}
  },[]);
  return <div className="cloudscape" ref={host} aria-hidden="true"/>;
}

function App(){
  const [stage,setStage]=useState("welcome"),[musicOn,setMusicOn]=useState(false),[clueIndex,setClueIndex]=useState(0),[answer,setAnswer]=useState(""),[message,setMessage]=useState(""),[found,setFound]=useState([]),[photoIndex,setPhotoIndex]=useState(0),[showHint,setShowHint]=useState(false);
  const audio=useMemo(()=>new Audio(MEDIA.song),[]);
  useEffect(()=>{audio.loop=true;audio.volume=.42;return()=>{audio.pause();audio.src=""}},[audio]);
  const toggleMusic=async()=>{if(musicOn){audio.pause();setMusicOn(false);return}try{await audio.play();setMusicOn(true)}catch{setMessage("Add your song at public/media/landing-song.mp3, then tap play again.")}};
  const go=(s)=>{setMessage("");setStage(s);window.scrollTo({top:0,behavior:"smooth"})};
  const submit=(e)=>{e.preventDefault();if(clues[clueIndex].answers.includes(answer.trim().toLowerCase())){setFound(v=>v.includes(clueIndex)?v:[...v,clueIndex]);setMessage("That's it! A little treasure is yours. ✨")}else setMessage("Not quite, fairy explorer. Try once more! 💗")};
  const nextClue=()=>{if(clueIndex<clues.length-1){setClueIndex(v=>v+1);setAnswer("");setMessage("");setShowHint(false)}else go("memories")};
  return <div className="app-shell"><div className="ambient ambient-one"/><div className="ambient ambient-two"/><Cloudscape/><div className="snow-layer" aria-hidden="true">{Array.from({length:90},(_,i)=><span key={i} style={{"--left":`${(i*37)%100}%`,"--delay":`${(i%17)*-1.3}s`,"--duration":`${9+(i%9)}s`,"--size":`${2+(i%4)}px`,"--drift":`${(i%2?1:-1)*(15+(i%6)*9)}px`}}/>)}</div><div className="sparkle-field">{Array.from({length:24},(_,i)=><span key={i} style={{"--i":i}}>{i%3===0?"✦":i%3===1?"·":"✧"}</span>)}</div>
    <header className="topbar"><a className="brand" href="#" onClick={e=>{e.preventDefault();go("welcome")}}><span>✿</span> a little world for Ritu</a><button className="sound-button" onClick={toggleMusic}>{musicOn?<Volume2 size={16}/>:<VolumeX size={16}/>} {musicOn?"Music on":"Play music"}</button></header>
    <main><AnimatePresence mode="wait">
      {stage==="welcome"&&<Welcome key="welcome" start={()=>go("map")} music={toggleMusic}/>}
      {stage==="map"&&<MapScreen key="map" found={found} select={go}/>}
      {stage==="hunt"&&<Hunt key="hunt" index={clueIndex} answer={answer} setAnswer={setAnswer} message={message} submit={submit} next={nextClue} found={found} hint={showHint} setHint={setShowHint}/>}
      {stage==="memories"&&<Memories key="memories" index={photoIndex} setIndex={setPhotoIndex} next={()=>go("video")}/>}
      {stage==="video"&&<MediaScreen key="video" type="video" next={()=>go("voice")}/>}
      {stage==="voice"&&<MediaScreen key="voice" type="voice" next={()=>go("treasure")}/>}
      {stage==="treasure"&&<Treasure key="treasure" next={()=>go("letter")}/>}
      {stage==="letter"&&<Letter key="letter" next={()=>go("final")}/>}
      {stage==="final"&&<Finale key="final" replay={()=>{setClueIndex(0);setFound([]);setAnswer("");go("welcome")}}/>}
    </AnimatePresence></main>
    <footer>✦ &nbsp; a tiny universe, made especially for you &nbsp; ✦</footer>
  </div>
}
function Scene({children,className=""}){return <motion.section className={"scene "+className} initial={{opacity:0,y:18}} animate={{opacity:1,y:0}} exit={{opacity:0,y:-12}} transition={{duration:.5,ease:[.22,1,.36,1]}}>{children}</motion.section>}
function Eyebrow({children}){return <div className="eyebrow"><span/> {children} <span/></div>}
function Button({children,onClick}){return <button className="primary-button" onClick={onClick}>{children}<ArrowRight size={17}/></button>}
function Welcome({start,music}){return <Scene className="welcome"><div className="hero-copy"><Eyebrow>you're invited to something magical</Eyebrow><h1>Once upon a time,<br/><em>there was Ritu.</em></h1><p>A little garden, a few hidden treasures, and a whole lot of love — all waiting for you.</p><div className="hero-buttons"><Button onClick={start}>Enter the enchanted garden</Button><button className="text-button" onClick={music}>♫ Play a little song</button></div><small className="footnote">✧ best explored with sound on</small></div><div className="hero-art"><div className="moon"/><div className="orbit"/><motion.div className="castle-card" animate={{y:[0,-8,0]}} transition={{duration:5,repeat:Infinity}}><div>✦　☾　✧</div><strong>🏰</strong><span>🌷　🌸　🌼</span></motion.div><b className="float-star star1">✧</b><b className="float-star star2">✦</b><b className="float-flower">❀</b><div className="float-note">♡ made for you</div></div><div className="scroll-cue"><ChevronDown size={15}/> a little adventure awaits</div></Scene>}
function MapScreen({found,select}){const nodes=[["01","The wishing garden","Begin your little quest","🌷","hunt"],["02","The memory meadow","A few moments from the heart","📸","memories"],["03","The final treasure","Something made just for you","🎁","treasure"]];return <Scene><Eyebrow>chapter one · the enchanted garden</Eyebrow><h2 className="section-title">Choose your <em>little adventure</em></h2><p className="section-intro">Three tiny stops, each hiding a piece of your birthday surprise.</p><div className="map-path">{nodes.map((n,i)=><motion.button key={n[0]} className="map-node" whileHover={{y:-5}} onClick={()=>select(n[4])}><div className="node-art">{i===0&&found.length? <Check/>:n[3]}</div><div className="node-info"><small>STOP {n[0]}</small><strong>{n[1]}</strong><span>{n[2]}</span></div><ArrowRight/></motion.button>)}</div><button className="back-link" onClick={()=>select("welcome")}><ArrowLeft size={15}/> Back to the beginning</button></Scene>}
function Hunt({index,answer,setAnswer,message,submit,next,found,hint,setHint}){const c=clues[index],done=found.includes(index);return <Scene><Eyebrow>chapter one · little riddles</Eyebrow><div className="progress"><span style={{width:((index+1)/3*100)+"%"}}/></div><div className="clue-card"><div className="clue-icon">{c.icon}</div><small>RIDDLE {index+1} OF 3</small><h2>{c.title}</h2><p>{c.question}</p>{!done?<form onSubmit={submit}><input value={answer} onChange={e=>setAnswer(e.target.value)} placeholder="Your magical answer..."/><button className="primary-button">Unlock the clue <KeyRound size={16}/></button></form>:<div className="reward-box"><Sparkles/><p>{c.reward}</p><Button onClick={next}>{index===2?"Visit the memory meadow":"Next little clue"}</Button></div>}{message&&<p className="feedback">{message}</p>}{!done&&<><button className="hint-button" onClick={()=>setHint(!hint)}>{hint?"Hide hint":"Need a tiny hint?"}</button>{hint&&<p className="hint-text">{c.hint}</p>}</>}</div><button className="back-link" onClick={()=>location.reload()}><ArrowLeft size={15}/> Start over</button></Scene>}
function Memories({index,setIndex,next}){const p=MEDIA.photos[index];return <Scene><Eyebrow>chapter two · little pieces of forever</Eyebrow><h2 className="section-title">A box full of <em>memories</em></h2><p className="section-intro">Some moments are too lovely to stay in the past.</p><div className="memory-layout"><div className="polaroid"><div className="photo"><img src={p.src} alt="A favourite memory of Ritu" onError={e=>{e.currentTarget.style.display="none";e.currentTarget.nextSibling.style.display="grid"}}/><div className="photo-empty"><ImageIcon size={34}/><span>Add Ritu's photo</span><small>public/media/memory-{index+1}.jpg</small></div></div><p>{p.caption}</p></div><div className="memory-controls"><strong className="memory-count">0{index+1} <i>/ 04</i></strong><p>Little snapshots, big feelings. Each one holds a story worth keeping.</p><div className="dots">{MEDIA.photos.map((_,i)=><button key={i} className={i===index?"active":""} onClick={()=>setIndex(i)}/>)}</div><div className="button-row"><button className="circle-button" onClick={()=>setIndex((index+3)%4)}><ArrowLeft/></button><button className="circle-button" onClick={()=>setIndex((index+1)%4)}><ArrowRight/></button></div></div></div><Button onClick={next}>A little movie awaits</Button></Scene>}
function MediaScreen({type,next}){const video=type==="video";return <Scene><Eyebrow>{video?"chapter two · the moving memories":"chapter three · a little voice note"}</Eyebrow><h2 className="section-title">{video?<>A moment that <em>moves</em></>:<>A message, <em>from the heart</em></>}</h2><p className="section-intro">{video?"Because some memories deserve a replay.":"Press play whenever you need a reminder that you're loved."}</p>{video?<div className="video-frame"><video controls playsInline preload="metadata" src={MEDIA.video}/><div className="media-label"><Video/> Add memory-video.mp4 to public/media</div></div>:<div className="voice-card"><div className="voice-icon"><Mic/></div><div><strong>A little something for you</strong><span>Your very own birthday voice note</span></div><audio controls src={MEDIA.voice}/></div>}<Button onClick={next}>{video?"One more little surprise":"Find the final treasure"}</Button></Scene>}
function Treasure({next}){const [open,setOpen]=useState(false);return <Scene><Eyebrow>the final chapter · your treasure</Eyebrow><h2 className="section-title">Something special is <em>waiting</em></h2><p className="section-intro">You followed the sparkles. You found the memories. Now, one last little wish.</p><motion.button className="big-gift" animate={{y:[0,-8,0]}} transition={{duration:3,repeat:Infinity}} onClick={()=>setOpen(true)}><span>🎁</span>✦</motion.button>{open?<div className="reward-box"><Sparkles/><p>A little letter, written just for you.</p><Button onClick={next}>Read your letter</Button></div>:<Button onClick={()=>setOpen(true)}>Open your birthday treasure</Button>}</Scene>}
function Letter({next}){return <Scene><div className="letter-paper"><div className="letter-flower">✿</div><Eyebrow>a note from someone who loves you</Eyebrow><h2>Dear Ritu,</h2><p>Happy birthday to you! 💗</p><p>I hope this new year brings you a thousand reasons to smile, beautiful surprises in unexpected places, and all the happiness your heart can hold.</p><p>Thank you for being you — for the laughter, the little moments, and all the memories that make life sweeter. No matter how much time passes, I hope you always remember how special you are.</p><p>Keep shining, keep dreaming, and never stop being your wonderfully lovely self.</p><p className="letter-sign">With lots of love,<br/><em>Your favourite person ✨</em></p></div><Button onClick={next}>One last thing...</Button></Scene>}
function Finale({replay}){return <Scene className="finale"><div className="cake">🎂</div><Eyebrow>and they lived happily ever after...</Eyebrow><h1>Happy Birthday,<br/><em>Ritu!</em></h1><p>May your days be soft, your dreams be big, and your world always feel a little magical.</p><div className="hearts">♡　♡　♡</div><Button onClick={replay}>Visit the enchanted world again</Button></Scene>}
createRoot(document.getElementById("root")).render(<React.StrictMode><App/></React.StrictMode>);
