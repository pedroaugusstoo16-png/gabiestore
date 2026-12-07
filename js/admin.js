
const C = window.GABIESTORE || window.GTECH;
const $ = (selector) => document.querySelector(selector);
const esc = (text = "") => String(text ?? "").replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[char]));

if (!C || !window.supabase) throw new Error("Configuração da Gabie Store ou biblioteca Supabase não carregada.");

window.GABIESTORE_DB = window.GABIESTORE_DB || window.supabase.createClient(
  C.SUPABASE_URL,
  C.SUPABASE_KEY,
  { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true, storageKey: "gabiestore-auth" } }
);
const db = window.GABIESTORE_DB;

let list = [], editing = null, bans = [];
const toast = (message) => { const el = $("#toast"); if (!el) return; el.textContent = message; el.classList.add("show"); setTimeout(() => el.classList.remove("show"), 2200); };
const showDbError = (context, error) => { console.error(context, error); toast(`${context}: ${error?.message || "erro desconhecido"}`); };

async function boot() {
  const { data, error } = await db.auth.getSession();
  if (error) return showDbError("Erro ao verificar a sessão", error);
  const logged = Boolean(data.session);
  $("#login").hidden = logged;
  $("#app").hidden = !logged;
  if (logged) await Promise.all([load(), loadBans()]);
}

$("#login-form").addEventListener("submit", async (event) => {
  event.preventDefault();
  const button = event.currentTarget.querySelector('button[type="submit"]');
  button.disabled = true; button.textContent = "Entrando…"; $("#login-err").textContent = "";
  const { error } = await db.auth.signInWithPassword({ email: $("#email").value.trim(), password: $("#password").value });
  button.disabled = false; button.textContent = "Entrar";
  if (error) { console.error(error); $("#login-err").textContent = error.message === "Invalid login credentials" ? "E-mail ou senha incorretos." : error.message; return; }
  await boot();
});

$("#logout").onclick = async () => { await db.auth.signOut(); await boot(); };

async function load() {
  const { data, error } = await db.from("products").select("*").order("created_at", { ascending: false });
  if (error) return showDbError("Erro ao carregar produtos", error);
  list = data || []; render();
}

function render() {
  const q = $("#q").value.trim().toLowerCase();
  $("#s-total").textContent = list.length;
  $("#s-on").textContent = list.filter((p) => p.active).length;
  $("#s-off").textContent = list.filter((p) => !p.active).length;
  $("#s-noprice").textContent = list.filter((p) => p.price == null).length;
  const rows = list.filter((p) => p.name.toLowerCase().includes(q));
  $("#rows").innerHTML = rows.length ? rows.map((p) => `<tr><td><div class="prod">${p.image_url ? `<img src="${esc(p.image_url)}" alt="">` : '<div class="ph"></div>'}<div>${esc(p.name)}<small>${p.featured ? "★ Destaque" : ""}</small></div></div></td><td>${esc(p.category)}<small style="display:block;color:#64748b">${esc(p.brand || "")}</small></td><td><input class="price-in" type="number" step="0.01" min="0" value="${p.price ?? ""}" placeholder="—" data-price="${p.id}"></td><td><label class="switch"><input type="checkbox" data-active="${p.id}" ${p.active ? "checked" : ""}><i></i></label></td><td class="act"><button class="btn ghost" data-edit="${p.id}">Editar</button> <button class="btn danger" data-del="${p.id}">Excluir</button></td></tr>`).join("") : '<tr><td colspan="5" class="empty">Nenhum produto. Clique em “+ Novo produto”.</td></tr>';
}

async function patch(id, fields, message) {
  const { error } = await db.from("products").update(fields).eq("id", id);
  if (error) return showDbError("Erro ao salvar produto", error);
  Object.assign(list.find((p) => p.id === id), fields); render(); toast(message);
}

$("#rows").addEventListener("change", (event) => {
  const target = event.target;
  if (target.dataset.price) patch(target.dataset.price, { price: target.value === "" ? null : Number(target.value) }, "Preço atualizado");
  if (target.dataset.active) patch(target.dataset.active, { active: target.checked }, target.checked ? "Produto visível" : "Produto oculto");
});

$("#rows").addEventListener("click", async (event) => {
  const target = event.target;
  if (target.dataset.edit) openForm(list.find((p) => p.id === target.dataset.edit));
  if (target.dataset.del && confirm("Excluir este produto permanentemente?")) {
    const { error } = await db.from("products").delete().eq("id", target.dataset.del);
    if (error) return showDbError("Erro ao excluir produto", error);
    list = list.filter((p) => p.id !== target.dataset.del); render(); toast("Produto excluído");
  }
});

$("#q").addEventListener("input", render);
$("#new").onclick = () => openForm(null);
$("#cancel").onclick = () => $("#modal").close();

function fillCats(dep, selected) {
  const menu = C.MENU || [];
  const item = menu.find((x) => x.id === dep) || menu[0];
  const subs = [...(item?.subs || [])];
  if (selected && !subs.includes(selected)) subs.push(selected);
  $("#f-cat").innerHTML = subs.map((name) => `<option ${name === selected ? "selected" : ""}>${esc(name)}</option>`).join("");
}

function openForm(product) {
  editing = product; $("#form").reset(); $("#form-err").textContent = "";
  $("#modal-title").textContent = product ? "Editar produto" : "Novo produto";
  $("#f-name").value = product?.name || ""; $("#f-price").value = product?.price ?? "";
  { const dv = product?.department || (C.MENU[0] && C.MENU[0].id) || ""; if (dv && ![...$("#f-dep").options].some((o) => o.value === dv)) $("#f-dep").add(new Option(dv, dv)); $("#f-dep").value = dv; } fillCats($("#f-dep").value, product?.category);
  $("#f-brand").value = product?.brand || ""; $("#f-models").value = (product?.models || []).join(", ");
  $("#f-desc").value = product?.description || ""; $("#f-active").checked = product ? product.active : true; $("#f-feat").checked = !!product?.featured;
  $("#preview").hidden = !product?.image_url; $("#preview").src = product?.image_url || ""; $("#modal").showModal();
}

$("#f-img").onchange = (event) => { const file = event.target.files[0]; if (file) { $("#preview").src = URL.createObjectURL(file); $("#preview").hidden = false; } };
const shrink = (file, max = 900) => new Promise((resolve) => { const img = new Image(); img.onload = () => { const scale = Math.min(1, max / Math.max(img.width, img.height)); const canvas = document.createElement("canvas"); canvas.width = img.width * scale; canvas.height = img.height * scale; canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height); canvas.toBlob(resolve, "image/jpeg", 0.82); }; img.src = URL.createObjectURL(file); });

$("#form").addEventListener("submit", async (event) => {
  event.preventDefault(); const button = $("#save"); button.disabled = true; button.textContent = "Salvando…";
  try {
    let image_url = editing?.image_url || null; const file = $("#f-img").files[0];
    if (file) { const path = `${Date.now()}.jpg`; const upload = await db.storage.from("produtos").upload(path, await shrink(file), { contentType: "image/jpeg" }); if (upload.error) throw upload.error; image_url = db.storage.from("produtos").getPublicUrl(path).data.publicUrl; }
    const row = { name: $("#f-name").value.trim(), price: $("#f-price").value === "" ? null : Number($("#f-price").value), category: $("#f-cat").value, department: $("#f-dep").value, brand: $("#f-brand").value.trim() || null, models: $("#f-models").value.split(",").map((x) => x.trim()).filter(Boolean), description: $("#f-desc").value.trim(), active: $("#f-active").checked, featured: $("#f-feat").checked, image_url };
    const result = editing ? await db.from("products").update(row).eq("id", editing.id) : await db.from("products").insert(row);
    if (result.error) throw result.error; $("#modal").close(); toast("Produto salvo"); await load();
  } catch (error) { console.error(error); $("#form-err").textContent = error.message || "Não foi possível salvar."; }
  button.disabled = false; button.textContent = "Salvar";
});

function refreshMenuSelects() {
  const M = C.MENU || [], cur = $("#f-dep").value;
  $("#f-dep").innerHTML = M.map((m) => `<option value="${esc(m.id)}">${esc(m.nome)}</option>`).join("");
  if (cur && M.some((m) => m.id === cur)) $("#f-dep").value = cur;
  fillCats($("#f-dep").value, $("#f-cat").value);
  $("#b-link").innerHTML = '<option value="catalogo.html">Todos os produtos</option><option value="servicos.html">Serviços</option>' + M.map((m) => `<optgroup label="${esc(m.nome)}">${m.subs.map((x) => `<option value="catalogo.html?dep=${esc(m.id)}&cat=${encodeURIComponent(x)}">${esc(x)}</option>`).join("")}</optgroup>`).join("");
}
$("#f-dep").onchange = () => fillCats($("#f-dep").value);
window.addEventListener("menu-changed", async () => { await C.loadMenu(db); refreshMenuSelects(); });
refreshMenuSelects();
if (C.loadMenu) C.loadMenu(db).then(refreshMenuSelects);

document.querySelectorAll(".tab").forEach((button) => button.addEventListener("click", () => {
  document.querySelectorAll(".tab").forEach((item) => item.classList.toggle("on", item === button));
  $("#tab-prod").hidden = button.dataset.tab !== "prod";
  if ($("#tab-menu")) $("#tab-menu").hidden = button.dataset.tab !== "menu";
  $("#tab-ban").hidden = button.dataset.tab !== "ban";
}));

async function loadBans() {
  const { data, error } = await db.from("banners").select("*").order("position").order("created_at", { ascending: false });
  if (error) { console.error("Erro ao carregar banners", error); $("#brows").innerHTML = `<tr><td colspan="4" class="empty">Erro ao carregar banners: ${esc(error.message)}</td></tr>`; return; }
  bans = data || []; renderBans();
}

function renderBans() {
  $("#brows").innerHTML = bans.length ? bans.map((b) => `<tr><td><div class="prod">${b.image_url ? `<img src="${esc(b.image_url)}" alt="">` : '<div class="ph"></div>'}<div>${esc(b.title)}<small>${esc(b.subtitle || "")}</small></div></div></td><td>${esc(b.link || "—")}</td><td><label class="switch"><input type="checkbox" data-bact="${b.id}" ${b.active ? "checked" : ""}><i></i></label></td><td class="act"><button class="btn danger" data-bdel="${b.id}">Excluir</button></td></tr>`).join("") : '<tr><td colspan="4" class="empty">Nenhum banner. Clique em “+ Novo banner”.</td></tr>';
}

$("#brows").addEventListener("change", async (event) => { const id = event.target.dataset.bact; if (!id) return; const { error } = await db.from("banners").update({ active: event.target.checked }).eq("id", id); if (error) return showDbError("Erro ao salvar banner", error); bans.find((b) => b.id === id).active = event.target.checked; toast(event.target.checked ? "Banner ativo" : "Banner oculto"); });
$("#brows").addEventListener("click", async (event) => { const id = event.target.dataset.bdel; if (!id || !confirm("Excluir este banner permanentemente?")) return; const { error } = await db.from("banners").delete().eq("id", id); if (error) return showDbError("Erro ao excluir banner", error); bans = bans.filter((b) => b.id !== id); renderBans(); toast("Banner excluído"); });
$("#new-ban").onclick = () => { $("#bform").reset(); $("#b-err").textContent = ""; $("#bmodal").showModal(); };
$("#b-cancel").onclick = () => $("#bmodal").close();
$("#bform").addEventListener("submit", async (event) => { event.preventDefault(); const button = $("#b-save"); button.disabled = true; button.textContent = "Publicando…"; try { let image_url = null; const file = $("#b-img").files[0]; if (file) { const path = `banner-${Date.now()}.jpg`; const upload = await db.storage.from("produtos").upload(path, await shrink(file, 1600), { contentType: "image/jpeg" }); if (upload.error) throw upload.error; image_url = db.storage.from("produtos").getPublicUrl(path).data.publicUrl; } const { error } = await db.from("banners").insert({ title: $("#b-title").value.trim(), subtitle: $("#b-sub").value.trim() || null, link: $("#b-link").value, image_url, position: 0 }); if (error) throw error; $("#bmodal").close(); toast("Banner publicado"); await loadBans(); } catch (error) { console.error(error); $("#b-err").textContent = error.message || "Não foi possível publicar."; } button.disabled = false; button.textContent = "Publicar"; });

boot();
