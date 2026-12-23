// salin index.html ke tiap rute agar URL bisa dibuka langsung di GitHub Pages
import fs from 'fs'
const posts=JSON.parse(fs.readFileSync('public/data/posts.json','utf8'))
const routes=['login','sertifikat','skills','experience','organisasi','artikel',...posts.map(p=>`${p.section}/${p.id}`)]
for(const r of routes){fs.mkdirSync('dist/'+r,{recursive:true});fs.copyFileSync('dist/index.html',`dist/${r}/index.html`)}
fs.copyFileSync('dist/index.html','dist/404.html')
