require("dotenv").config();
const express = require("express");
const session = require("express-session");
const fs = require("fs");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;
const DATA = path.join(__dirname, "data.json");

const defaults = {
  products: [
    { id: 1, name: "Panel Starter", category: "Pterodactyl Hosting", price: 15000, description: "Paket awal untuk bot atau aplikasi ringan.", features: ["1 GB RAM", "1 vCPU", "10 GB Storage"] },
    { id: 2, name: "Panel Pro", category: "Pterodactyl Hosting", price: 35000, description: "Lebih lega untuk project yang berkembang.", features: ["4 GB RAM", "2 vCPU", "30 GB Storage"] },
    { id: 3, name: "Panel Ultimate", category: "Pterodactyl Hosting", price: 75000, description: "Kapasitas besar untuk kebutuhan intensif.", features: ["8 GB RAM", "4 vCPU", "60 GB Storage"] }
  ],
  orders: []
};
if (!fs.existsSync(DATA)) fs.writeFileSync(DATA, JSON.stringify(defaults, null, 2));
const readData = () => JSON.parse(fs.readFileSync(DATA, "utf8"));
const writeData = d => fs.writeFileSync(DATA, JSON.stringify(d, null, 2));

app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(session({
  secret: process.env.SESSION_SECRET || "change-me-before-deploying",
  resave: false, saveUninitialized: false,
  cookie: { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production" }
}));
app.use(express.static(path.join(__dirname, "public")));

const money = n => new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(n);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;" }[c]));
function page(title, body, active="") {
  return `<!doctype html><html lang="id"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(title)} | Qalvv Market</title><link rel="stylesheet" href="/style.css"></head><body>
  <nav><a class="brand" href="/">QALVV<span> MARKET</span></a><div><a href="/">Beranda</a><a href="/#produk">Produk</a><a href="/order">Cek Pesanan</a><a class="navbtn" href="/admin">Admin</a></div></nav>${body}
  <footer>© ${new Date().getFullYear()} Qalvv Market · Hosting & Digital Services</footer></body></html>`;
}
app.get("/", (req,res) => {
  const {products} = readData();
  const cards = products.map(p => `<article class="card"><div class="tag">${esc(p.category)}</div><h3>${esc(p.name)}</h3><p>${esc(p.description)}</p><ul>${p.features.map(f=>`<li>${esc(f)}</li>`).join("")}</ul><div class="price">${money(p.price)}<small>/ bulan</small></div><a class="button" href="/checkout/${p.id}">Pesan Sekarang</a></article>`).join("");
  res.send(page("Beranda", `<header class="hero"><div class="glow"></div><p class="eyebrow">WELCOME TO QALVV MARKET</p><h1>Power Your Digital<br><span>World.</span></h1><p class="lead">Solusi hosting praktis untuk bot, aplikasi, dan project digital kamu.</p><a class="button" href="#produk">Jelajahi Paket</a><div class="hero-note">FAST · SIMPLE · RELIABLE</div></header><main id="produk"><div class="section-head"><p class="eyebrow">OUR PRODUCTS</p><h2>Pilih paket terbaikmu</h2><p>Harga dan spesifikasi dapat dikelola melalui halaman admin.</p></div><div class="grid">${cards || "<p>Produk belum tersedia.</p>"}</div></main>`));
});
app.get("/checkout/:id", (req,res) => {
  const p = readData().products.find(x=>x.id===Number(req.params.id));
  if(!p) return res.status(404).send(page("Tidak ditemukan","<main><h2>Produk tidak ditemukan.</h2></main>"));
  res.send(page("Checkout", `<main class="narrow"><p class="eyebrow">CHECKOUT</p><h1>${esc(p.name)}</h1><p>${esc(p.description)}</p><div class="checkout-price">${money(p.price)} <small>/ bulan</small></div><form method="post" action="/checkout/${p.id}" class="form"><label>Nama lengkap<input name="name" required maxlength="80"></label><label>Email aktif<input name="email" type="email" required maxlength="120"></label><label>Catatan (opsional)<textarea name="note" maxlength="500"></textarea></label><button class="button" type="submit">Buat Pesanan</button></form><p class="muted">Pembayaran belum diproses otomatis. Admin akan menghubungi kamu untuk instruksi pembayaran.</p></main>`));
});
app.post("/checkout/:id", (req,res) => {
  const d=readData(), p=d.products.find(x=>x.id===Number(req.params.id));
  if(!p) return res.status(404).send("Produk tidak ditemukan");
  const {name,email,note=""}=req.body;
  if(!name || !email) return res.status(400).send("Nama dan email wajib diisi.");
  const order={id:"QM"+Date.now().toString().slice(-8), productId:p.id, product:p.name, price:p.price, name:name.trim(), email:email.trim(), note:note.trim(), status:"Menunggu konfirmasi admin", createdAt:new Date().toISOString()};
  d.orders.unshift(order); writeData(d);
  res.send(page("Pesanan dibuat", `<main class="narrow success"><div class="check">✓</div><p class="eyebrow">ORDER CREATED</p><h1>Pesanan berhasil dibuat</h1><p>Simpan nomor pesanan ini untuk mengecek status.</p><div class="order-id">${order.id}</div><p>${esc(p.name)} · ${money(p.price)}</p><a class="button" href="/order">Cek Pesanan</a></main>`));
});
app.get("/order", (req,res)=>res.send(page("Cek Pesanan", `<main class="narrow"><p class="eyebrow">ORDER TRACKING</p><h1>Cek pesanan</h1><form class="form" method="get" action="/order"><label>Nomor pesanan<input name="id" placeholder="Contoh: QM12345678" value="${esc(req.query.id||"")}" required></label><button class="button">Cari Pesanan</button></form>${req.query.id ? (()=>{const o=readData().orders.find(x=>x.id===req.query.id.trim());return o?`<div class="order-box"><b>${esc(o.product)}</b><p>${esc(o.name)} · ${money(o.price)}</p><span class="status">${esc(o.status)}</span></div>`:"<p class='error'>Pesanan tidak ditemukan.</p>"})():""}</main>`));
});
function admin(req,res,next){ if(req.session.admin) return next(); res.redirect("/admin/login"); }
app.get("/admin/login",(req,res)=>res.send(page("Admin Login",`<main class="narrow"><p class="eyebrow">PRIVATE AREA</p><h1>Admin login</h1><form class="form" method="post"><label>Username<input name="username" required></label><label>Password<input name="password" type="password" required></label><button class="button">Masuk</button></form></main>`)));
app.post("/admin/login",(req,res)=>{if(req.body.username===process.env.ADMIN_USER && req.body.password===process.env.ADMIN_PASSWORD){req.session.admin=true;return res.redirect("/admin")}res.status(401).send(page("Login gagal","<main class='narrow'><h2>Login gagal.</h2><a href='/admin/login'>Coba lagi</a></main>"))});
app.post("/admin/logout",admin,(req,res)=>req.session.destroy(()=>res.redirect("/")));
app.get("/admin",admin,(req,res)=>{
 const d=readData();
 const rows=d.orders.map(o=>`<tr><td>${esc(o.id)}</td><td>${esc(o.name)}<br><small>${esc(o.email)}</small></td><td>${esc(o.product)}</td><td>${money(o.price)}</td><td>${esc(o.status)}</td><td><form method="post" action="/admin/order/${esc(o.id)}"><select name="status"><option>Menunggu konfirmasi admin</option><option>Menunggu pembayaran</option><option>Pembayaran diterima</option><option>Diproses</option><option>Selesai</option><option>Dibatalkan</option></select><button class="mini">Update</button></form></td></tr>`).join("");
 const products=d.products.map(p=>`<div class="admin-product"><b>${esc(p.name)}</b> — ${money(p.price)} <form method="post" action="/admin/product/${p.id}/delete" style="display:inline"><button class="mini danger">Hapus</button></form></div>`).join("");
 res.send(page("Admin",`<main><div class="admin-top"><div><p class="eyebrow">CONTROL CENTER</p><h1>Dashboard Admin</h1></div><form method="post" action="/admin/logout"><button class="mini">Keluar</button></form></div><section class="admin-panel"><h2>Tambah produk</h2><form class="form inline" method="post" action="/admin/product"><label>Nama<input name="name" required></label><label>Kategori<input name="category" value="Pterodactyl Hosting" required></label><label>Harga (IDR)<input name="price" type="number" min="0" required></label><label>Deskripsi<input name="description" required></label><label>Fitur (pisahkan koma)<input name="features" placeholder="2 GB RAM, 1 vCPU, 20 GB Storage"></label><button class="button">Tambah</button></form><h3>Produk aktif</h3>${products}</section><section class="admin-panel"><h2>Pesanan masuk</h2><div class="table-wrap"><table><thead><tr><th>ID</th><th>Pelanggan</th><th>Produk</th><th>Harga</th><th>Status</th><th>Ubah status</th></tr></thead><tbody>${rows||"<tr><td colspan='6'>Belum ada pesanan.</td></tr>"}</tbody></table></div></section><p class="muted">Catatan: verifikasi pembayaran dan provisioning server masih manual pada starter ini.</p></main>`));
});
app.post("/admin/product",admin,(req,res)=>{const d=readData();d.products.push({id:Date.now(),name:req.body.name,category:req.body.category,price:Number(req.body.price),description:req.body.description,features:(req.body.features||"").split(",").map(x=>x.trim()).filter(Boolean)});writeData(d);res.redirect("/admin")});
app.post("/admin/product/:id/delete",admin,(req,res)=>{const d=readData();d.products=d.products.filter(p=>p.id!==Number(req.params.id));writeData(d);res.redirect("/admin")});
app.post("/admin/order/:id",admin,(req,res)=>{const d=readData(),o=d.orders.find(x=>x.id===req.params.id);if(o){o.status=req.body.status;writeData(d)}res.redirect("/admin")});
app.get("/health",(req,res)=>res.json({ok:true,service:"Qalvv Market"}));
app.listen(PORT,()=>console.log(`Qalvv Market running on http://localhost:${PORT}`));
