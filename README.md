# Portofolio Pixel
1. Edit `src/config.js` (username, nama repo, nama, tagline).
2. Buat repo di GitHub, lalu: `git init && git add . && git commit -m init && git branch -M main && git remote add origin URL_REPO && git push -u origin main`
3. Repo > Settings > Pages > Source: **GitHub Actions**. Lalu tab Actions > Deploy > Run workflow.
4. Domain: Settings > Pages > Custom domain, atur DNS di penjual domain sesuai panduan GitHub, lalu jalankan Deploy lagi.
5. Token: GitHub > Settings > Developer settings > Fine-grained tokens. Pilih HANYA repo ini, izin Contents: Read and write.
6. Buka `domainmu/login`, tempel token. Jangan pernah menyimpan token di dalam kode.

Coba di komputer: `npm install && npm run dev`. Sebelum `git push` berikutnya, jalankan `git pull` dulu (postingan dari /login membuat commit).
