import React,{useState,useEffect} from 'react'
import {CONFIG,SECTIONS} from './config'
const API=`https://api.github.com/repos/${CONFIG.owner}/${CONFIG.repo}`
const FILE='public/data/posts.json'
const b64=s=>{let b='';new TextEncoder().encode(s).forEach(c=>b+=String.fromCharCode(c));return btoa(b)}
const unb64=s=>new TextDecoder().decode(Uint8Array.from(atob(s.replace(/\n/g,'')),c=>c.charCodeAt(0)))
const blank={id:'',section:'artikel',title:'',date:new Date().toLocaleDateString('en-CA'),meta:'',summary:'',body:'',image:''}

export default function Admin(){
 const [token,setToken]=useState(sessionStorage.getItem('t')||''),[input,setInput]=useState('')
 const [posts,setPosts]=useState(null),[f,setF]=useState(blank),[file,setFile]=useState(null)
 const [msg,setMsg]=useState(''),[busy,setBusy]=useState(false)
 async function gh(path,opt={},t=token){
  const r=await fetch(API+path,{...opt,cache:'no-store',headers:{Authorization:'Bearer '+t,Accept:'application/vnd.github+json'}})
  if(!r.ok)throw new Error(r.status===401?'Token salah atau kedaluwarsa.':`GitHub menolak (${r.status}). Cek config.js dan izin token.`)
  return r.json()}
 async function read(t){const d=await gh(`/contents/${FILE}?ref=${CONFIG.branch}`,{},t);return{sha:d.sha,list:JSON.parse(unb64(d.content))}}
 const put=(path,content,message,sha)=>gh('/contents/'+path,{method:'PUT',body:JSON.stringify({content,message,sha,branch:CONFIG.branch})})
 async function login(t){try{const repo=await gh('',{},t)
   if(!repo.permissions?.push)throw new Error('Token ini tidak punya izin menulis.')
   setPosts((await read(t)).list);setToken(t);sessionStorage.setItem('t',t);setMsg('')
  }catch(e){setMsg(e.message)}}
 useEffect(()=>{if(token)login(token)},[])
 async function save(change,message){setBusy(true);setMsg('Menyimpan...')
  try{const {sha,list}=await read(token),next=change(list)
   await put(FILE,b64(JSON.stringify(next,null,1)),message,sha)
   setPosts(next);setF(blank);setFile(null);setMsg('Tersimpan. Tampil di web sekitar 1–2 menit.')
  }catch(e){setMsg(e.message)}setBusy(false)}
 async function publish(e){e.preventDefault();setBusy(true)
  try{let image=f.image
   if(file){if(file.size>900000)throw new Error('Gambar maksimal 900 KB.')
    const name=Date.now()+'.'+file.name.split('.').pop().toLowerCase()
    const data=await new Promise((ok,no)=>{const r=new FileReader();r.onload=()=>ok(r.result.split(',')[1]);r.onerror=no;r.readAsDataURL(file)})
    await put('public/uploads/'+name,data,'upload '+name);image='uploads/'+name}
   const id=f.id||(f.title.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')||'post')+'-'+Date.now().toString(36)
   const post={...f,id,image}
   await save(l=>[...l.filter(p=>p.id!==id),post],'post: '+f.title)
  }catch(err){setMsg(err.message);setBusy(false)}}
 const field=(k,label,props={})=><label>{label}<input value={f[k]} onChange={e=>setF({...f,[k]:e.target.value})} {...props}/></label>

 if(!posts)return <form className="box" onSubmit={e=>{e.preventDefault();login(input.trim())}}>
  <h1>Login</h1><label>Token GitHub<input type="password" value={input} onChange={e=>setInput(e.target.value)} required/></label>
  <button className="btn">Masuk</button><p role="status">{msg}</p></form>
 return <><form className="box" onSubmit={publish}>
  <h1>{f.id?'Edit postingan':'Postingan baru'}</h1>
  <label>Halaman<select value={f.section} onChange={e=>setF({...f,section:e.target.value})} disabled={!!f.id}>{Object.entries(SECTIONS).map(([k,s])=><option key={k} value={k}>{s.label}</option>)}</select></label>
  {field('title','Judul',{required:true})}{field('meta',SECTIONS[f.section].meta)}{field('date','Tanggal',{type:'date',required:true})}
  {field('summary','Ringkasan',{required:true,maxLength:160})}
  <label>Isi (## subjudul, **tebal**, - daftar)<textarea rows="10" value={f.body} onChange={e=>setF({...f,body:e.target.value})} required/></label>
  <label>Gambar (opsional)<input key={posts.length+f.id} type="file" accept="image/*" onChange={e=>setFile(e.target.files[0])}/></label>
  <button className="btn" disabled={busy}>{f.id?'Simpan perubahan':'Terbitkan'}</button>
  {f.id&&<button type="button" className="btn" onClick={()=>setF(blank)}>Batal</button>}
  <button type="button" className="btn" onClick={()=>{sessionStorage.removeItem('t');setToken('');setPosts(null);setInput('')}}>Keluar</button>
  <p role="status">{msg}</p></form>
  <div className="box">{posts.map(p=><div className="row" key={p.id}><span>{SECTIONS[p.section].icon} {p.title}</span>
   <button className="btn" onClick={()=>{setF(p);setFile(null);scrollTo(0,0)}}>Edit</button>
   <button className="btn" disabled={busy} onClick={()=>window.confirm(`Hapus "${p.title}"?`)&&save(l=>l.filter(x=>x.id!==p.id),'hapus: '+p.title)}>Hapus</button></div>)}</div></>}
