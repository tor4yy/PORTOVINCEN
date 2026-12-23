import React,{useEffect,useState} from 'react'
import {createRoot} from 'react-dom/client'
import {BrowserRouter,Routes,Route,Link,NavLink,useParams} from 'react-router-dom'
import Markdown from 'react-markdown'
import {CONFIG,SECTIONS} from './config'
import Admin from './Admin'
import './style.css'
const BASE=import.meta.env.BASE_URL
const src=u=>!u||u.startsWith('http')?u:BASE+u.replace(/^\//,'')
const newest=a=>[...a].sort((x,y)=>y.date.localeCompare(x.date))

function Card({p}){const s=SECTIONS[p.section]
 return <Link className="card" to={`/${p.section}/${p.id}`} style={{'--c':s.color}}>
  <div className="thumb">{p.image?<img src={src(p.image)} alt=""/>:<span>{s.icon}</span>}</div>
  <h3>{p.title}</h3><p className="meta">{p.meta}</p><p>{p.summary}</p></Link>}
const Grid=({list})=>list.length?<div className="grid">{list.map(p=><Card key={p.section+p.id} p={p}/>)}</div>:<p className="box">Level ini masih kosong.</p>

function Home({posts}){return <>
 <header className="hero"><button className="qblock" onClick={e=>e.currentTarget.classList.toggle('hit')} aria-label="Pukul blok">?</button>
  <h1>Halo, aku {CONFIG.name}!</h1><p>{CONFIG.tagline}</p></header>
 <div className="levels">{Object.entries(SECTIONS).map(([k,s])=><Link key={k} to={'/'+k} style={{'--c':s.color}}><span>{s.icon}</span>{s.label}</Link>)}</div>
 <h2>Postingan terbaru</h2><Grid list={newest(posts).slice(0,3)}/></>}

function Section({posts}){const {section}=useParams(),s=SECTIONS[section]
 const [q,setQ]=useState('')
 useEffect(()=>setQ(''),[section])
 if(!s)return <NotFound/>
 return <><h1>{s.icon} {s.label}</h1><input className="search" placeholder="Cari judul" value={q} onChange={e=>setQ(e.target.value)}/>
 <Grid list={newest(posts).filter(p=>p.section===section&&p.title.toLowerCase().includes(q.toLowerCase()))}/></>}

function Detail({posts}){const {section,id}=useParams(),p=posts.find(x=>x.section===section&&x.id===id)
 if(!p)return <NotFound/>
 return <article className="box"><Link to={'/'+section}>Kembali ke {SECTIONS[section].label}</Link>
  <h1>{p.title}</h1><p className="meta">{p.meta}, {p.date}</p>
  {p.image&&<img src={src(p.image)} alt={p.title}/>}
  <Markdown urlTransform={u=>/^(javascript|data):/i.test(u)?'':src(u)}>{p.body}</Markdown></article>}
const NotFound=()=><p className="box">Game over: halaman tidak ditemukan. <Link to="/">Ke beranda</Link></p>

function App(){const [posts,setPosts]=useState(null),[err,setErr]=useState(false)
 useEffect(()=>{fetch(BASE+'data/posts.json',{cache:'no-store'}).then(r=>r.json()).then(setPosts).catch(()=>setErr(true))},[])
 return <BrowserRouter basename={BASE}>
  <nav><Link to="/" className="logo">🍄 {CONFIG.name}</Link>{Object.entries(SECTIONS).map(([k,s])=><NavLink key={k} to={'/'+k}>{s.label}</NavLink>)}</nav>
  <main>{err?<p className="box">Data gagal dimuat. Muat ulang halaman.</p>:!posts?<p className="box">Loading...</p>:<Routes>
   <Route path="/" element={<Home posts={posts}/>}/><Route path="/login" element={<Admin/>}/>
   <Route path="/:section" element={<Section posts={posts}/>}/><Route path="/:section/:id" element={<Detail posts={posts}/>}/>
   <Route path="*" element={<NotFound/>}/></Routes>}</main><footer/></BrowserRouter>}
createRoot(document.getElementById('root')).render(<App/>)
