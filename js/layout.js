
const C = window.GABIESTORE, S = C.STORE, $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const money = (v) => v == null ? "Consultar valor" : Number(v).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
const esc = (t = "") => String(t ?? "").replace(/[&<>"']/g, (m) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m]));
const db = C.SUPABASE_URL.startsWith("COLE") ? null : supabase.createClient(C.SUPABASE_URL, C.SUPABASE_KEY);
const I = { cel: '<rect x="7" y="2" width="10" height="20" rx="2.5"/><path d="M11 18h2"/>', tool: '<path d="M14.7 6.3a4 4 0 00-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 005.4-5.4l-2.4 2.4-2.6-.6-.6-2.6z"/>', box: '<path d="M3 7l9-4 9 4v10l-9 4-9-4z"/><path d="M3 7l9 4 9-4M12 11v10"/>', tablet: '<rect x="4" y="3" width="16" height="18" rx="2.5"/><path d="M11 18h2"/>', search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/>', cart: '<path d="M6 7h14l-1.5 9H8z"/><path d="M6 7L5 3H2"/><circle cx="9" cy="20" r="1"/><circle cx="17" cy="20" r="1"/>', chat: '<path d="M21 12a8 8 0 01-11.6 7.1L4 20l1-4.6A8 8 0 1121 12z"/>', pin: '<path d="M12 21s7-6 7-11a7 7 0 10-14 0c0 5 7 11 7 11z"/><circle cx="12" cy="10" r="2.5"/>', phone: '<path d="M5 4h4l2 5-2.5 1.5a11 11 0 005 5L15 13l5 2v4a2 2 0 01-2 2A16 16 0 013 6a2 2 0 012-2z"/>', star: '<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>', menu: '<path d="M4 7h16M4 12h16M4 17h16"/>', x: '<path d="M6 6l12 12M18 6L6 18"/>', ig: '<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/>', clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>', send: '<path d="M4 12l16-8-6 16-3-7z"/>', chev: '<path d="M6 9l6 6 6-6"/>', right: '<path d="M9 6l6 6-6 6"/>', home: '<path d="M3 11l9-8 9 8"/><path d="M5 10v10h5v-6h4v6h5V10"/>', left: '<path d="M15 6l-6 6 6 6"/>' };
const ic = (k) => `<svg viewBox="0 0 24 24" aria-hidden="true">${I[k] || I.box}</svg>`;
const wa = (t) => `https://wa.me/${C.WHATSAPP}?text=${encodeURIComponent(t)}`;
const maps = C.MAPS_URL || `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(S.NOME + " " + S.ENDERECO)}`;
const norm = (v) => String(v ?? "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();
const dh = (m) => m.id === "servicos" ? "servicos.html" : `catalogo.html?dep=${m.id}`;
const sh = (m, s) => `catalogo.html?dep=${m.id}&cat=${encodeURIComponent(s)}`;
const logo = '<img src="assets/images/logo-header.jpg" alt="Gabie Store">';

/* ---------- tela de carregamento ---------- */
const loader = $("#loader"); loader.innerHTML = `<div class="lg"><img src="assets/images/logo-icone.jpg" alt=""></div><div class="bar"><i></i></div>`;
const showLoader = () => loader.classList.add("show"), hideLoader = () => loader.classList.remove("show");
const go = (u) => { showLoader(); setTimeout(() => (location.href = u), 150); };
addEventListener("pageshow", (e) => { if (e.persisted) hideLoader(); });
addEventListener("load", () => setTimeout(hideLoader, 1500)); // reserva: nunca trava a tela

/* ---------- layout comum ---------- */
document.body.insertAdjacentHTML("afterbegin", `
<div class="util"><div class="wrap"><span>${S.HORARIO}</span><span>WhatsApp ${S.TELEFONE}</span></div></div>
<header class="hd"><div class="wrap hd-row">
  <button class="hb burger" data-menu aria-label="Abrir menu">${ic("menu")}</button>
  <a href="index.html" class="lg" aria-label="Gabie Store, página inicial">${logo}</a>
  <form class="search" id="sf" role="search"><input id="q" placeholder="Busque por produto, marca ou modelo" aria-label="Buscar"><button aria-label="Buscar">${ic("search")}</button></form>
  <button class="hb" data-chat>${ic("chat")}<span>Chat</span></button>
  <button class="hb" data-cart aria-label="Abrir pedido">${ic("cart")}<span>Meu pedido</span><b class="cc" hidden>0</b></button>
</div>
<nav class="nav" aria-label="Departamentos"><div class="wrap">
  <button class="all" data-menu>${ic("menu")} Tem na Gabie Store</button>
  <a href="index.html">Início</a>
  <div id="nav-deps" style="display:contents"></div>
  <button data-contact>Contatos</button><a href="${C.REVIEW_URL}" target="_blank" rel="noopener">Avaliar a loja</a>
</div></nav></header>`);

document.body.insertAdjacentHTML("beforeend", `
<footer class="ft"><div class="wrap">
  <div><b>${S.NOME}</b>${S.ENDERECO}<br>${S.HORARIO}</div>
  <div id="ft-deps"></div>
  <div><b>Atendimento</b><a href="#" data-chat>Chat</a><a href="#" data-contact>Contatos</a><a href="${C.REVIEW_URL}" target="_blank" rel="noopener">Avaliar a loja</a></div>
</div><p class="copy">© ${new Date().getFullYear()} ${S.NOME}</p></footer>
<aside class="ov" id="menu"><div class="bg" data-x></div><div class="panel"><div class="sd-top"><b>${ic("menu")} Menu</b><button class="xb" data-x aria-label="Fechar menu">${ic("x")}</button></div>
 <div class="sd">
  <a class="mi" href="index.html">${ic("home")}Início</a>
  <div id="sd-deps"></div>
  <button class="mi" data-chat>${ic("chat")}Conversar no chat</button>
  <button class="mi" data-contact>${ic("phone")}Contatos</button>
  <a class="mi" href="${maps}" target="_blank" rel="noopener">${ic("pin")}Como chegar</a>
  <a class="mi" href="${C.REVIEW_URL}" target="_blank" rel="noopener">${ic("star")}Avaliar a loja</a>
  <a class="mi" href="${S.INSTAGRAM}" target="_blank" rel="noopener">${ic("ig")}Instagram</a>
 </div></div></aside>
<aside class="ov" id="cart"><div class="bg" data-x></div><div class="panel"><div class="cart-h"><h2>Meu pedido</h2><button class="xb" data-x aria-label="Fechar">${ic("x")}</button></div>
 <div id="cart-items"></div><div class="cart-f"><div class="tot"><span>Total</span><strong id="cart-total">R$ 0,00</strong></div>
 <a id="send" class="btn" target="_blank" rel="noopener">Enviar pedido no WhatsApp</a><button class="lnk" data-clear>Limpar pedido</button></div></div></aside>
<button class="chat-tab" data-chat>${ic("chat")} Chat</button>
<section class="chat" id="chat" aria-label="Chat"><div class="ch-h"><div><b>Chat Gabie Store</b><small>Tire suas dúvidas por aqui</small></div><button class="xb" data-x aria-label="Fechar">${ic("x")}</button></div>
 <div class="ch-b"><p class="msg">Olá! Sobre o que você quer falar? A conversa continua no WhatsApp da loja.</p>
 ${["Orçamento de troca de tela", "Dúvida sobre um produto", "Disponibilidade de modelo", "Horário de atendimento"].map((q) => `<button class="qr" data-q="${q}">${q}</button>`).join("")}</div>
 <form class="ch-f" id="chat-f"><input id="chat-i" placeholder="Digite sua pergunta" required aria-label="Sua pergunta"><button aria-label="Enviar">${ic("send")}</button></form></section>
<dialog id="contact"><div class="ct"><div class="ct-h"><h2>Contatos</h2><button class="xb" data-x aria-label="Fechar">${ic("x")}</button></div>
 <a class="rw2" href="${wa("Olá, Gabie Store!")}" target="_blank" rel="noopener">${ic("chat")}<div><b>WhatsApp</b><span>${S.TELEFONE}</span></div></a>
 <a class="rw2" href="tel:+${C.WHATSAPP}">${ic("phone")}<div><b>Telefone</b><span>${S.TELEFONE}</span></div></a>
 <a class="rw2" href="${S.INSTAGRAM}" target="_blank" rel="noopener">${ic("ig")}<div><b>Instagram</b><span>Siga a loja</span></div></a>
 <a class="rw2" href="${maps}" target="_blank" rel="noopener">${ic("pin")}<div><b>Endereço</b><span>${S.ENDERECO}</span><em>Abrir no Google Maps</em></div></a>
 <div class="rw2">${ic("clock")}<div><b>Horário de atendimento</b><span>${S.HORARIO}</span></div></div>
 <a class="btn alt" href="${maps}" target="_blank" rel="noopener" style="margin-top:8px">Como chegar</a></div></dialog>
<div class="toast" id="toast" role="status"></div>`);

/* ---------- menu (departamentos e categorias do painel) ---------- */
function renderMenus() {
  const subs = (m) => m.subs.map((x) => `<a href="${sh(m, x)}">${esc(x)}</a>`).join("");
  $("#nav-deps").innerHTML = C.MENU.map((m) => `<div class="dd"><a href="${dh(m)}">${esc(m.nome)} ${ic("chev")}</a><div class="dd-box"><a href="${dh(m)}"><b>Ver tudo</b></a>${subs(m)}</div></div>`).join("");
  $("#ft-deps").innerHTML = "<b>Departamentos</b>" + C.MENU.map((m) => `<a href="${dh(m)}">${esc(m.nome)}</a>`).join("");
  $("#sd-deps").innerHTML = C.MENU.map((m) => `<details class="mi"><summary>${ic(m.icon)}<span>${esc(m.nome)}</span>${ic("chev")}</summary><a href="${dh(m)}">Ver tudo</a>${subs(m)}</details>`).join("");
}
renderMenus();
const menuReady = (C.loadMenu ? C.loadMenu(db) : Promise.resolve()).then(renderMenus);

/* ---------- pedido (carrinho) ---------- */
let cart = JSON.parse(localStorage.getItem("gtech-cart2") || "{}");
const cache = {};
function toast(m) { const t = $("#toast"); t.textContent = m; t.classList.add("show"); setTimeout(() => t.classList.remove("show"), 1800); }
function saveCart() {
  localStorage.setItem("gtech-cart2", JSON.stringify(cart));
  const L = Object.values(cart), n = L.reduce((s, i) => s + i.qty, 0), t = L.reduce((s, i) => s + (i.price || 0) * i.qty, 0);
  $$(".cc").forEach((e) => { e.textContent = n; e.hidden = !n; });
  $("#cart-items").innerHTML = L.length ? L.map((i) => `<div class="it">${i.img ? `<img src="${esc(i.img)}" alt="">` : `<div class="ph">${ic("box")}</div>`}<div><h4>${esc(i.name)}</h4><span>${money(i.price)}</span></div><div class="step"><button data-dec="${esc(i.k)}" aria-label="Remover um">−</button>${i.qty}<button data-inc="${esc(i.k)}" aria-label="Adicionar um">+</button></div></div>`).join("") : '<p class="empty">Seu pedido está vazio.</p>';
  $("#cart-total").textContent = money(t);
  const a = $("#send"); a.href = wa(`Olá, Gabie Store! Quero fazer um pedido:\n\n${L.map((i) => `• ${i.qty}x ${i.name} — ${money(i.price)}`).join("\n")}\n\nTotal: ${money(t)}`);
  a.classList.toggle("off", !L.length);
}

/* ---------- dados ---------- */
const DEMO = [
  ["Capinha anti-impacto", "acessorios", "Capinhas", 39.9, "Proteção reforçada nas bordas.", "Samsung", "Galaxy A10, Galaxy A09, Galaxy S10", 1],
  ["Capinha de silicone", "acessorios", "Capinhas", 29.9, "Toque macio e acabamento fosco.", "Apple", "iPhone 11, iPhone 12, iPhone 13"],
  ["Carregador turbo 20W", "acessorios", "Carregadores", 59.9, "Carga rápida com cabo incluso.", "Universal", "USB-C, Lightning", 1],
  ["Película de vidro 3D", "acessorios", "Películas", 24.9, "Cobertura total da tela.", "Motorola", "Moto G20, Moto G31"],
  ["Troca de tela", "servicos", "iPhone", null, "Orçamento rápido para o seu modelo.", "Apple", "iPhone 11, iPhone 12, iPhone 13", 1],
  ["Troca de tela", "servicos", "Android", null, "Samsung, Motorola, Xiaomi e outros.", "Samsung", "Galaxy A10, Galaxy A12, Galaxy S10"],
  ["Troca de tela", "servicos", "Tablet", null, "Tablets das principais marcas.", "Samsung", "Galaxy Tab A7, Galaxy Tab A8"],
  ["Caixa de som portátil", "diversos", "Caixas de som", 129.9, "Bluetooth, resistente e graves fortes.", "JBL", ""],
  ["Mouse sem fio", "diversos", "Mouse", 49.9, "Conexão estável e silencioso.", "Multilaser", ""],
  ["Garrafa térmica", "diversos", "Garrafas térmicas", 79.9, "Mantém a temperatura por horas.", "", ""]
].map((d, i) => ({ id: "d" + i, name: d[0], department: d[1], category: d[2], price: d[3], description: d[4], brand: d[5], models: d[6], featured: !!d[7], image_url: null }));
const DEFSL = [
  { title: "Troca de tela com orçamento rápido", subtitle: "Escolha o seu aparelho e fale com a gente.", link: "servicos.html" },
  { title: "Novidades toda semana", subtitle: "Capinhas, carregadores, fones e muito mais.", link: "catalogo.html", bg: "#e8590c" },
  { title: "Peça pelo WhatsApp", subtitle: "Monte seu pedido e finalize direto com a loja.", link: "catalogo.html", bg: "#2d2d30" }
];
/* Agrupamento visual: um card por nome + marca + categoria + departamento. */
const variantModel = (p) => (Array.isArray(p.models) ? p.models : String(p.models || "").split(",")).map((x) => String(x).trim()).filter(Boolean)[0] || p.model || "Modelo único";
const productGroupKey = (p) => [p.department, p.category, p.brand, p.name].map(norm).join("|");
function groupProducts(rows) {
  const map = new Map();
  rows.forEach((p) => {
    const key = productGroupKey(p);
    if (!map.has(key)) map.set(key, { ...p, id: "grp-" + key, variants: [], models: [], sku: null });
    const g = map.get(key), model = variantModel(p);
    g.variants.push({ id: p.id, sku: p.sku || "", model, price: p.price, image_url: p.image_url || null });
    if (!g.image_url && p.image_url) g.image_url = p.image_url;
    if (p.featured) g.featured = true;
  });
  return [...map.values()].map((g) => {
    g.variants.sort((a,b) => a.model.localeCompare(b.model, "pt-BR", { numeric:true, sensitivity:"base" }));
    g.models = [...new Set(g.variants.map((v) => v.model))];
    const v = g.variants[0]; if (v) { g.price = v.price; g.sku = v.sku; }
    return g;
  });
}
async function products() {
  await menuReady;
  let r = DEMO;
  if (db) { const { data, error } = await db.from("products").select("*").eq("active", true).order("featured", { ascending: false }).order("created_at", { ascending: false }); r = error ? [] : data; }
  r = r.map((p) => ({ ...p, department: p.department || "acessorios", models: Array.isArray(p.models) ? p.models : String(p.models || "").split(",").map((x) => x.trim()).filter(Boolean) }));
  const grouped = groupProducts(r); grouped.forEach((p) => cache[p.id] = p); return grouped;
}
async function banners() {
  await menuReady;
  if (db) { const { data } = await db.from("banners").select("*").eq("active", true).order("position").order("created_at", { ascending: false }); if (data && data.length) return data; }
  return DEFSL;
}
function card(p) {
  const dep = C.MENU.find((m) => norm(m.id) === norm(p.department) || norm(m.nome) === norm(p.department)), svc = dep ? !!dep.quote : p.department === "servicos";
  const vv = p.variants?.length ? p.variants : [{ id:p.id, sku:p.sku||"", model:p.models[0]||"Modelo único", price:p.price, image_url:p.image_url }], first=vv[0];
  return `<article class="pc" data-group="${esc(p.id)}"><div class="pi">${p.featured?'<span class="tag">Destaque</span>':""}${p.image_url?`<img src="${esc(p.image_url)}" alt="${esc(p.name)}" loading="lazy">`:ic(dep?dep.icon:"box")}</div>
  <div class="pb"><span class="br">${esc(p.brand||p.category)}</span><h3>${esc(p.name)}</h3>
  <select class="mdl" aria-label="Escolha o modelo">${vv.map((v)=>`<option value="${esc(v.id)}" data-sku="${esc(v.sku)}" data-price="${v.price??""}" data-image="${esc(v.image_url||"")}">${esc(v.model)}</option>`).join("")}</select>
  <small class="sku-line">SKU: <span>${esc(first.sku||"—")}</span></small><p class="availability-note">Imagem ilustrativa. Consulte as cores disponíveis no atendimento.</p><div class="pr"><b class="${first.price==null?"ask":""}">${money(first.price)}</b>${first.price==null?"":"<small>à vista</small>"}</div>
  ${svc?`<button class="pbtn q" data-quote="${p.id}">Pedir orçamento</button>`:`<button class="pbtn" data-add="${p.id}">Adicionar ao pedido</button>`}</div></article>`;
}
const grid = (el, list) => (el.innerHTML = list.length ? list.map(card).join("") : '<p class="empty">Nenhum produto encontrado.</p>');
function carousel(el, slides) {
  el.innerHTML = slides.map((s, i) => `<a class="sl ${i ? "" : "on"} ${s.image_url ? "img" : ""}" href="${esc(s.link || "catalogo.html")}" style="${s.image_url ? `background-image:url('${esc(s.image_url)}')` : `background:${s.bg || "#1a1a1c"}`}"><div><h2>${esc(s.title)}</h2><p>${esc(s.subtitle || "")}</p><span class="cta">Confira</span></div></a>`).join("")
    + (slides.length > 1 ? `<button class="ar p" aria-label="Anterior">${ic("left")}</button><button class="ar n" aria-label="Próximo">${ic("right")}</button><div class="dots">${slides.map((_, i) => `<i class="${i ? "" : "on"}"></i>`).join("")}</div>` : "");
  if (slides.length < 2) return;
  let i = 0, t, x0 = null; const s = $$(".sl", el), d = $$(".dots i", el);
  const to = (n) => { i = (n + s.length) % s.length; s.forEach((x, k) => x.classList.toggle("on", k === i)); d.forEach((x, k) => x.classList.toggle("on", k === i)); };
  const play = () => { clearInterval(t); t = setInterval(() => to(i + 1), 5500); };
  $(".p", el).onclick = () => { to(i - 1); play(); }; $(".n", el).onclick = () => { to(i + 1); play(); }; d.forEach((x, k) => (x.onclick = () => { to(k); play(); }));
  el.addEventListener("touchstart", (e) => (x0 = e.touches[0].clientX), { passive: true });
  el.addEventListener("touchend", (e) => { if (x0 !== null && Math.abs(e.changedTouches[0].clientX - x0) > 40) { to(i + (e.changedTouches[0].clientX < x0 ? 1 : -1)); play(); } x0 = null; });
  el.onmouseenter = () => clearInterval(t); el.onmouseleave = play; play();
}

document.addEventListener("change", (e) => {
  const sel=e.target.closest("select.mdl"); if(!sel)return; const card=sel.closest(".pc"),o=sel.selectedOptions[0],price=o.dataset.price===""?null:Number(o.dataset.price);
  $(".pr b",card).textContent=money(price); $(".pr b",card).classList.toggle("ask",price==null); $(".sku-line span",card).textContent=o.dataset.sku||"—"; const img=$(".pi img",card); if(img&&o.dataset.image)img.src=o.dataset.image;
});
/* ---------- eventos ---------- */
document.addEventListener("click", (e) => {
  const t = e.target.closest("[data-add],[data-quote],[data-menu],[data-cart],[data-chat],[data-contact],[data-x],[data-q],[data-inc],[data-dec],[data-clear],a[href]"); if (!t) return;
  const d = t.dataset;
  if (d.add !== undefined || d.quote !== undefined) {
    const p=cache[d.add??d.quote],pc=t.closest(".pc"),sel=$(".mdl",pc),opt=sel?.selectedOptions[0];
    const v=p.variants?.find((x)=>String(x.id)===String(opt?.value))||p.variants?.[0]||{id:p.id,sku:p.sku||"",model:opt?.textContent||"",price:p.price,image_url:p.image_url};
    if(d.quote!==undefined){window.open(wa(`Olá, Gabie Store! Quero um orçamento: ${p.name} (${p.category})${v.model?" — "+v.model:""}${v.sku?" — SKU "+v.sku:""}`),"_blank");return;}
    const k=String(v.id||p.id); cart[k]=cart[k]||{k,sku:v.sku||"",model:v.model||"",name:p.name+(v.model&&v.model!=="Modelo único"?` — ${v.model}`:"")+(v.sku?` (SKU ${v.sku})`:""),price:v.price,img:v.image_url||p.image_url,qty:0}; cart[k].qty++;saveCart();toast("Adicionado ao pedido");return;
  }
  if (d.inc !== undefined) { cart[d.inc].qty++; saveCart(); return; }
  if (d.dec !== undefined) { if (--cart[d.dec].qty <= 0) delete cart[d.dec]; saveCart(); return; }
  if (d.clear !== undefined) { cart = {}; saveCart(); return; }
  if (d.menu !== undefined) $("#menu").classList.add("open");
  if (d.cart !== undefined) $("#cart").classList.add("open");
  if (d.chat !== undefined) { e.preventDefault(); $("#menu").classList.remove("open"); $("#chat").classList.toggle("open"); }
  if (d.contact !== undefined) { e.preventDefault(); $("#menu").classList.remove("open"); $("#contact").showModal(); }
  if (d.x !== undefined) { t.closest(".ov")?.classList.remove("open"); t.closest(".chat")?.classList.remove("open"); t.closest("dialog")?.close(); }
  if (d.q !== undefined) window.open(wa("Olá, Gabie Store! " + d.q), "_blank");
  if (t.tagName === "A" && !t.target && !e.ctrlKey && !e.metaKey && !d.chat && !d.contact) {
    const u = new URL(t.href, location); if (u.origin === location.origin && (u.pathname !== location.pathname || u.search !== location.search)) showLoader();
  }
});
$("#sf").onsubmit = (e) => { e.preventDefault(); go("catalogo.html?q=" + encodeURIComponent($("#q").value.trim())); };
$("#chat-f").onsubmit = (e) => { e.preventDefault(); window.open(wa("Olá, Gabie Store! " + $("#chat-i").value), "_blank"); $("#chat-i").value = ""; };
saveCart();
window.G = { menu: menuReady, products, banners, grid, carousel, ready: () => setTimeout(hideLoader, 250) };
