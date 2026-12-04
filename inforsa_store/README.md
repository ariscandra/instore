Ini adalah folder ruang implementasi.

Salin `.env.example` menjadi `.env` di folder ini, lalu isi nilainya di mesin sendiri. Berkas `.env` tidak ikut ke git.

```text
seed: node --env-file=.env seed/load.mjs
api:  node --env-file=.env api/src/server.js    → http://127.0.0.1:3001
web:  npm run dev          in inforsa_store/web  → http://localhost:5173
```
 