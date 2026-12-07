const C = window.GABIESTORE, $ = (s) => document.querySelector(s);
const money = (v) => v == null ? "Consultar valor" : Number(v).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
const esc = (t = "") => String(t ?? "").replace(/[&<>"']/g, (m) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m]));
const ICONS = {
  fone: '<path d="M4 14v-2a8 8 0 0116 0v2"/><rect x="3" y="14" width="4" height="6" rx="1.5"/><rect x="17" y="14" width="4" height="6" rx="1.5"/>',
  som: '<rect x="6" y="3" width="12" height="18" rx="3"/><circle cx="12" cy="14" r="3"/><circle cx="12" cy="7" r="1"/>',
  capa: '<rect x="7" y="2" width="10" height="20" rx="2.5"/><path d="M11 18h2"/>',
  carga: '<path d="M13 2L5 14h6l-1 8 8-12h-6z"/>',
  box: '<path d="M3 7l9-4 9 4v10l-9 4-9-4z"/><path d="M3 7l9 4 9-4M12 11v10"/>'
};
const icon = (p) => { const s = (p.name + " " + p.category).toLowerCase();
  const k = /fone|ear|headset/.test(s) ? "fone" : /caixa|som|speaker/.test(s) ? "som" : /capa|pel[ií]cula/.test(s) ? "capa" : /carreg|cabo|fonte/.test(s) ? "carga" : "box";
  return `<svg viewBox="0 0 24 24" aria-hidden="true">${ICONS[k]}</svg>`; };

const DEMO = [["Fone Bluetooth TWS", "Fones", 89.9, "Som estéreo e estojo carregador.", 1], ["Caixa de som portátil", "Caixas de som", 129.9, "Bluetooth, resistente e com graves fortes."], ["Capinha anti-impacto", "Capinhas", 39.9, "Proteção reforçada nas bordas."], ["Carregador turbo 20W", "Carregadores", 59.9, "Carga rápida com cabo incluso.", 1], ["Película de vidro 3D", "Capinhas", 24.9, "Cobertura total da tela."], ["Cabo USB-C reforçado", "Carregadores", 29.9, "1 metro, trançado e durável."], ["Fone com fio P2", "Fones", null, "Consulte os modelos disponíveis."], ["Suporte veicular", "Acessórios", 34.9, "Fixação firme para o painel."]]
  .map((d, i) => ({ id: "d" + i, name: d[0], category: d[1], price: d[2], description: d[3], featured: !!d[4], active: true, image_url: null }));

let products = [], cat = "Todos", cart = JSON.parse(localStorage.getItem("gtech-cart") || "{}");
$("#grid").innerHTML = Array(4).fill('<div class="card"><div class="card-img sk"></div><div class="card-body"><h3>&nbsp;</h3></div></div>').join("");

async function load() {
  if (C.SUPABASE_URL.startsWith("COLE")) { products = DEMO; } // modo demonstração até configurar o Supabase
  else {
    const db = supabase.createClient(C.SUPABASE_URL, C.SUPABASE_KEY);
    const { data, error } = await db.from("products").select("*").eq("active", true).order("featured", { ascending: false }).order("created_at", { ascending: false });
    if (error) { $("#grid").innerHTML = '<p class="state">Não foi possível carregar os produtos.</p>'; return; }
    products = data;
  }
  render(); renderCart();
}

function render() {
  const cats = ["Todos", ...new Set(products.map((p) => p.category))];
  $("#chips").innerHTML = cats.map((c) => `<button class="chip ${c === cat ? "on" : ""}" data-cat="${esc(c)}">${esc(c)}</button>`).join("");
  const q = $("#search").value.trim().toLowerCase(), s = $("#sort").value;
  let list = products.filter((p) => (cat === "Todos" || p.category === cat) && p.name.toLowerCase().includes(q));
  if (s === "asc") list.sort((a, b) => (a.price ?? 1e9) - (b.price ?? 1e9));
  if (s === "desc") list.sort((a, b) => (b.price ?? -1) - (a.price ?? -1));
  if (s === "az") list.sort((a, b) => a.name.localeCompare(b.name));
  $("#count").textContent = `${list.length} produto${list.length === 1 ? "" : "s"}`;
  $("#grid").innerHTML = list.length ? list.map((p) => { const n = cart[p.id] || 0; return `
    <article class="card"><div class="card-img">${p.featured ? '<span class="badge hot">Destaque</span>' : ""}${p.image_url ? `<img src="${esc(p.image_url)}" alt="${esc(p.name)}" loading="lazy">` : icon(p)}</div>
    <div class="card-body"><small>${esc(p.category)}</small><h3>${esc(p.name)}</h3><p>${esc(p.description)}</p>
    <div class="buy"><span class="price ${p.price == null ? "ask" : ""}">${money(p.price)}</span>
    ${n ? `<div class="step"><button data-dec="${p.id}" aria-label="Remover um">−</button>${n}<button data-add="${p.id}" aria-label="Adicionar mais um">+</button></div>` : `<button class="add" data-add="${p.id}" aria-label="Adicionar ${esc(p.name)} ao pedido">+</button>`}</div></div></article>`; }).join("")
    : '<p class="state">Nenhum produto encontrado.</p>';
}

function renderCart() {
  const items = Object.entries(cart).map(([id, n]) => ({ p: products.find((x) => x.id === id), n })).filter((i) => i.p);
  cart = Object.fromEntries(items.map((i) => [i.p.id, i.n]));
  localStorage.setItem("gtech-cart", JSON.stringify(cart));
  const qty = items.reduce((s, i) => s + i.n, 0), total = items.reduce((s, i) => s + (i.p.price || 0) * i.n, 0);
  $("#cart-count").textContent = qty; $("#cart-total").textContent = money(total);
  $("#bar-text").textContent = `${qty} ${qty === 1 ? "item" : "itens"} · ${money(total)}`;
  $("#cart-bar").classList.toggle("show", qty > 0);
  $("#cart-items").innerHTML = items.length ? items.map(({ p, n }) => `
    <div class="item">${p.image_url ? `<img src="${esc(p.image_url)}" alt="">` : `<div class="ph">${icon(p)}</div>`}
    <div><h4>${esc(p.name)}</h4><span>${money(p.price)}</span></div>
    <div class="step"><button data-dec="${p.id}" aria-label="Remover um">−</button>${n}<button data-add="${p.id}" aria-label="Adicionar mais um">+</button></div></div>`).join("") : '<p class="state">Seu pedido está vazio.</p>';
  const lines = items.map(({ p, n }) => `• ${n}x ${p.name} — ${money(p.price)}`).join("\n");
  const msg = `Olá, G Tech! Quero fazer um pedido:\n\n${lines}\n\nTotal: ${money(total)}`;
  const send = $("#send"); send.href = `https://wa.me/${C.WHATSAPP}?text=${encodeURIComponent(msg)}`;
  send.style.pointerEvents = items.length ? "" : "none"; send.style.opacity = items.length ? 1 : .5;
}

document.addEventListener("click", (e) => {
  const t = e.target.closest("button,[data-close]"); if (!t) return;
  if (t.dataset.cat) { cat = t.dataset.cat; render(); }
  if (t.dataset.add) { cart[t.dataset.add] = (cart[t.dataset.add] || 0) + 1; renderCart(); render(); }
  if (t.dataset.dec) { cart[t.dataset.dec]--; if (cart[t.dataset.dec] <= 0) delete cart[t.dataset.dec]; renderCart(); render(); }
  if (t.id === "open-cart" || t.id === "cart-bar") $("#drawer").classList.add("open");
  if (t.hasAttribute("data-close")) $("#drawer").classList.remove("open");
  if (t.id === "clear") { cart = {}; renderCart(); render(); }
});
$("#search").addEventListener("input", render); $("#sort").addEventListener("change", render);
load();
