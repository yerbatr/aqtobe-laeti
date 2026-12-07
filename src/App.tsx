import { useRef, useState } from 'react'
import { Canvas } from '@react-three/fiber'
import { OrbitControls, Environment } from '@react-three/drei'
import { Landmark, Rotate3D, MapPin, X } from 'lucide-react'
import { MuseumScene } from './scene/MuseumScene'
import './style.css'

type Place = 'blacksmith'|'jeweler'|'bathhouse'|'pottery'|'house'|'courtyard'|'river'
const places: {id:Place;name:string;description:string}[]=[
 {id:'blacksmith',name:'Темір ұстаханасы',description:'Қала шеберлері темірден еңбек құралдары мен тұрмысқа қажетті бұйымдар соққан.'},
 {id:'jeweler',name:'Зергер шеберханасы',description:'Зергерлер металл өңдеп, әшекейлер мен сәндік бұйымдар жасаған.'},
 {id:'bathhouse',name:'Монша',description:'Күмбезді монша қала тұрғындарының жуынуына әрі демалуына арналған қоғамдық орын болған.'},
 {id:'pottery',name:'Қыш шеберханасы',description:'Қыш шеберханасында ыдыс-аяқ пен құрылысқа қажет күйдірілген бұйымдар әзірленген.'},
 {id:'house',name:'Тұрғын үй',description:'Қала тұрғындары шикі кірпіштен салынған үйлерде өмір сүрген.'},
 {id:'courtyard',name:'Қоршалған аула',description:'Ішкі аула үй тіршілігі мен қолөнер жұмыстарына арналған ортақ кеңістік болған.'},
 {id:'river',name:'Жайық өзені',description:'Жайық өзені қалаға су көзі болып, сауда мен қатынасқа жол ашқан.'}
]
const icons=['⚒','✧','♨','◉','⌂','▦','≈']
export default function App(){
 const [active,setActive]=useState<Place|null>(null); const controls=useRef<any>(null); const place=places.find(x=>x.id===active)
 return <main className="app-shell"><header className="topbar"><a className="brand" href="#"><span className="brand-mark"><Landmark size={20}/></span><span>АҚТӨБЕ-ЛАЭТИ</span></a><div className="top-meta"><span className="status-dot"/> ИНТЕРАКТИВТІ 3D ТУР <span className="divider"/> 01 / 01</div><span className="museum-seal">ЖАЙЫҚ БОЙЫНДАҒЫ ҚАЛА</span></header>
 <section className="hero"><div><p className="eyebrow">ЖАЙЫҚ БОЙЫНДАҒЫ ОРТА ҒАСЫРЛЫҚ ҚАЛА</p><h1>Ақтөбе-Лаэти<span>.</span></h1><p className="subtitle">Уақыт қойнауына саяхат <i>—</i> XIII–XV ғасырлар</p></div><div className="hero-note"><span className="note-line"/><span>КӨРКЕМ ҚАЙТА ЖАСАЛҒАН МАКЕТ</span><p>Қаланы айналдырып, тарихи орындармен танысыңыз.</p></div></section>
 <section className="museum-layout"><aside className="sidebar"><div className="side-heading"><span>Нысандар</span><span className="count">07</span></div><p className="side-label">ЗЕРТТЕУ ҮШІН ТАҢДАҢЫЗ</p><nav>{places.map((p,i)=><button key={p.id} className={'place-link '+(active===p.id?'selected':'')} onClick={()=>setActive(p.id)}><span className="place-icon">{icons[i]}</span><span>{p.name}</span><span className="place-chevron">›</span></button>)}</nav><div className="side-bottom"><span className="mini-pulse"/><span>ИЛЛЮСТРАЦИЯЛЫҚ ҚАЛПЫНА КЕЛТІРУ</span></div></aside>
 <div className="viewer"><Canvas shadows dpr={[1,1.6]} camera={{position:[39,34,46],fov:44}}><color attach="background" args={['#d9e3dc']}/><ambientLight intensity={0.82}/><hemisphereLight args={['#fff0d2','#8b7052',0.65]}/><directionalLight color="#ffe3bd" position={[8,15,7]} intensity={2.1} castShadow shadow-mapSize-width={2048} shadow-mapSize-height={2048}/><Environment preset="sunset"/><MuseumScene active={active} onSelect={setActive}/><OrbitControls ref={controls} makeDefault minDistance={8} maxDistance={115} maxPolarAngle={Math.PI/2.08} minPolarAngle={0.25} target={[0,0,0]} enableDamping dampingFactor={0.06}/></Canvas>
 <div className="viewer-top"><span className="scene-index">01 <b>/</b> 01</span><span className="viewer-caption">ИЛЛЮСТРАЦИЯЛЫҚ ҚАЙТА ЖАСАЛҒАН МАКЕТ</span></div><button className="viewer-reset" onClick={()=>controls.current?.reset()}><Rotate3D size={15}/> Бастапқы көрініс</button><div className="viewer-hint"><span className="mouse-glyph">↔</span>Айналдыру үшін сүйреңіз · Жақындату үшін дөңгелекті пайдаланыңыз</div>
 {place&&<article className="info-card"><button aria-label="Жабу" className="close-card" onClick={()=>setActive(null)}><X size={17}/></button><div className="card-kicker"><MapPin size={13}/>{String(places.indexOf(place)+1).padStart(2,'0')} / 07</div><h2>{place.name}</h2><span className="card-rule"/><p>{place.description}</p><div className="card-footer"><span>Ақтөбе-Лаэти</span><span>XIII–XV ғасырлар</span></div></article>}</div></section><footer><span>Ақтөбе-Лаэти <span className="footer-mark">·</span> Виртуалды музей</span><span className="footer-right">Қазақша</span></footer></main>
}


