const C = window.GABIESTORE || window.GTECH;
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = (t = "") => String(t ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
if (!C || !window.supabase) throw new Error("Configuração da Gabie Store ou biblioteca Supabase não carregada.");

window.GABIESTORE_DB = window.GABIESTORE_DB || window.supabase.createClient(C.SUPABASE_URL, C.SUPABASE_KEY,
  { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true, storageKey: "gabiestore-auth" } });
const db = window.GABIESTORE_DB;

let list = [], editing = null, keepImg = null, bans = [], editingBan = null, banImg = null;
const toast = (m, bad) => { const el = $("#toast"); if (!el) return; el.textContent = m; el.classList.toggle("bad", !!bad); el.classList.add("show"); setTimeout(() => el.classList.remove("show"), 2600); };
const showDbError = (ctx, e) => { console.error(ctx, e); toast(`${ctx}: ${e?.message || "erro desconhecido"}`, true); };
const ico = (n) => `<svg viewBox="0 0 24 24" aria-hidden="true">${{box: '<path d="M3 7l9-4 9 4v10l-9 4-9-4z"/><path d="M3 7l9 4 9-4M12 11v10"/>', edit: '<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13.5 6.5l4 4"/>', dup: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V6a2 2 0 00-2-2H6a2 2 0 00-2 2v8a2 2 0 002 2h2"/>', del: '<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>'}[n]}</svg>`;
const depName = (id) => ((C.MENU || []).find((m) => m.id === id) || {}).nome || (id ? id.charAt(0).toUpperCase() + id.slice(1) : "—");

/* ---------- login ---------- */
async function boot() {
  const { data, error } = await db.auth.getSession();
  if (error) return showDbError("Erro ao verificar a sessão", error);
  const s = data.session;
  $("#login").hidden = !!s; $("#app").hidden = !s;
  if (s) { $("#who").textContent = s.user.email; $("#av").textContent = (s.user.email || "G")[0].toUpperCase(); await Promise.all([load(), loadBans()]); }
}
$("#login-form").addEventListener("submit", async (e) => {
  e.preventDefault(); const b = e.currentTarget.querySelector('button[type="submit"]');
  b.disabled = true; b.textContent = "Entrando…"; $("#login-err").textContent = "";
  const { error } = await db.auth.signInWithPassword({ email: $("#email").value.trim(), password: $("#password").value });
  b.disabled = false; b.textContent = "Entrar";
  if (error) { console.error(error); $("#login-err").textContent = error.message === "Invalid login credentials" ? "E-mail ou senha incorretos." : error.message; return; }
  await boot();
});
$("#logout").onclick = async () => { await db.auth.signOut(); await boot(); };

/* ---------- abas ---------- */
const TITLES = { prod: ["Produtos e serviços", "Cadastre, edite e controle o que aparece na loja."], menu: ["Menu e categorias", "Defina os departamentos e categorias exibidos no site."], ban: ["Banners e ofertas", "Painel que passa na página inicial da loja."] };
$$(".tab").forEach((b) => b.addEventListener("click", () => {
  $$(".tab").forEach((x) => x.classList.toggle("on", x === b));
  ["prod", "menu", "ban"].forEach((k) => { const el = $("#tab-" + k); if (el) el.hidden = b.dataset.tab !== k; });
  $("#page-title").textContent = TITLES[b.dataset.tab][0]; $("#page-sub").textContent = TITLES[b.dataset.tab][1];
}));

/* ---------- produtos ---------- */
async function load() {
  const { data, error } = await db.from("products").select("*").order("created_at", { ascending: false });
  if (error) return showDbError("Erro ao carregar produtos", error);
  list = (data || []).map((p) => ({ ...p, models: p.models || [] })); render();
}
function render() {
  const q = $("#q").value.trim().toLowerCase(), d = $("#fdep").value, st = $("#fst").value, set = (id, v) => { const e = $(id); if (e) e.textContent = v; };
  set("#s-total", list.length); set("#s-on", list.filter((p) => p.active).length); set("#s-off", list.filter((p) => !p.active).length);
  set("#s-feat", list.filter((p) => p.featured).length); set("#s-noprice", list.filter((p) => p.price == null).length);
  const rows = list.filter((p) => (!d || p.department === d) && (!st || (st === "on" ? p.active : st === "off" ? !p.active : st === "feat" ? p.featured : p.price == null))
    && [p.name, p.brand, p.category, ...p.models].join(" ").toLowerCase().includes(q));
  set("#fcount", `${rows.length} de ${list.length}`);
  $("#rows").innerHTML = rows.length ? rows.map((p) => `<tr>
    <td><div class="prod">${p.image_url ? `<img src="${esc(p.image_url)}" alt="">` : `<div class="ph">${ico("box")}</div>`}<div><b>${esc(p.name)}</b><small>${esc([p.brand, p.models.length ? p.models.length + " modelo(s)" : ""].filter(Boolean).join(" • "))}</small></div></div></td>
    <td><span class="chip">${esc(depName(p.department))}</span><small>${esc(p.category)}</small></td>
    <td><label class="money"><i>R$</i><input class="price-in" type="number" step="0.01" min="0" value="${p.price ?? ""}" placeholder="—" data-price="${p.id}" aria-label="Preço de ${esc(p.name)}"></label></td>
    <td class="c"><button type="button" class="star ${p.featured ? "on" : ""}" data-feat="${p.id}" aria-label="Destaque" title="Destaque na página inicial">★</button></td>
    <td class="c"><label class="switch"><input type="checkbox" data-active="${p.id}" ${p.active ? "checked" : ""} aria-label="Mostrar na loja"><i></i></label></td>
    <td class="act"><button type="button" class="ib" data-edit="${p.id}" title="Editar" aria-label="Editar">${ico("edit")}</button><button type="button" class="ib" data-dup="${p.id}" title="Duplicar" aria-label="Duplicar">${ico("dup")}</button><button type="button" class="ib bad" data-del="${p.id}" title="Excluir" aria-label="Excluir">${ico("del")}</button></td></tr>`).join("")
    : '<tr><td colspan="6" class="empty">Nenhum produto encontrado.</td></tr>';
}
async function patch(id, f, msg) {
  const { error } = await db.from("products").update(f).eq("id", id);
  if (error) return showDbError("Erro ao salvar produto", error);
  Object.assign(list.find((p) => p.id === id), f); render(); toast(msg);
}
$("#rows").addEventListener("change", (e) => {
  const t = e.target;
  if (t.dataset.price) patch(t.dataset.price, { price: t.value === "" ? null : Number(t.value) }, "Preço atualizado");
  if (t.dataset.active) patch(t.dataset.active, { active: t.checked }, t.checked ? "Produto visível" : "Produto oculto");
});
$("#rows").addEventListener("click", async (e) => {
  const b = e.target.closest("button"); if (!b) return; const d = b.dataset, p = list.find((x) => x.id === (d.feat || d.edit || d.dup || d.del));
  if (d.feat) patch(p.id, { featured: !p.featured }, p.featured ? "Destaque removido" : "Produto em destaque");
  if (d.edit) openForm(p);
  if (d.dup) openForm(p, true);
  if (d.del && confirm("Excluir este produto permanentemente?")) {
    const { error } = await db.from("products").delete().eq("id", p.id);
    if (error) return showDbError("Erro ao excluir produto", error);
    list = list.filter((x) => x.id !== p.id); render(); toast("Produto excluído");
  }
});
["#q", "#fdep", "#fst"].forEach((s) => $(s).addEventListener("input", render));
$("#new").onclick = () => openForm(null);
$("#cancel").onclick = () => $("#modal").close();

function fillCats(dep, selected) {
  const item = (C.MENU || []).find((x) => x.id === dep) || (C.MENU || [])[0], subs = [...(item?.subs || [])];
  if (selected && !subs.includes(selected)) subs.push(selected);
  $("#f-cat").innerHTML = subs.map((n) => `<option ${n === selected ? "selected" : ""}>${esc(n)}</option>`).join("");
}
function openForm(p, dup = false) {
  editing = dup ? null : p; keepImg = p?.image_url || null; $("#form").reset(); $("#form-err").textContent = "";
  $("#modal-title").textContent = editing ? "Editar produto" : dup ? "Duplicar produto" : "Novo produto";
  $("#f-name").value = p?.name || ""; $("#f-price").value = p?.price ?? "";
  const dv = p?.department || (C.MENU[0] && C.MENU[0].id) || "";
  if (dv && ![...$("#f-dep").options].some((o) => o.value === dv)) $("#f-dep").add(new Option(dv, dv));
  $("#f-dep").value = dv; fillCats(dv, p?.category);
  $("#f-brand").value = p?.brand || ""; $("#f-models").value = (p?.models || []).join(", "); $("#f-desc").value = p?.description || "";
  $("#f-active").checked = p ? p.active : true; $("#f-feat").checked = !!p?.featured;
  $("#preview").hidden = !keepImg; $("#preview").src = keepImg || ""; $("#modal").showModal();
}
$("#f-img").onchange = (e) => { const f = e.target.files[0]; if (f) { $("#preview").src = URL.createObjectURL(f); $("#preview").hidden = false; } };
const shrink = (file, max = 900) => new Promise((res) => { const img = new Image(); img.onload = () => { const s = Math.min(1, max / Math.max(img.width, img.height)), c = document.createElement("canvas"); c.width = img.width * s; c.height = img.height * s; c.getContext("2d").drawImage(img, 0, 0, c.width, c.height); c.toBlob(res, "image/jpeg", 0.82); }; img.src = URL.createObjectURL(file); });
const upload = async (file, max, prefix = "") => { const path = `${prefix}${Date.now()}.jpg`, up = await db.storage.from("produtos").upload(path, await shrink(file, max), { contentType: "image/jpeg" }); if (up.error) throw up.error; return db.storage.from("produtos").getPublicUrl(path).data.publicUrl; };

$("#form").addEventListener("submit", async (e) => {
  e.preventDefault(); const btn = $("#save"); btn.disabled = true; btn.textContent = "Salvando…";
  try {
    let image_url = keepImg; const f = $("#f-img").files[0]; if (f) image_url = await upload(f, 900);
    const row = { name: $("#f-name").value.trim(), price: $("#f-price").value === "" ? null : Number($("#f-price").value), category: $("#f-cat").value, department: $("#f-dep").value,
      brand: $("#f-brand").value.trim() || null, models: $("#f-models").value.split(",").map((x) => x.trim()).filter(Boolean), description: $("#f-desc").value.trim(), active: $("#f-active").checked, featured: $("#f-feat").checked, image_url };
    const r = editing ? await db.from("products").update(row).eq("id", editing.id) : await db.from("products").insert(row);
    if (r.error) throw r.error; $("#modal").close(); toast("Produto salvo"); await load();
  } catch (err) { console.error(err); $("#form-err").textContent = err.message || "Não foi possível salvar."; }
  btn.disabled = false; btn.textContent = "Salvar";
});

/* ---------- menu (departamentos do banco) nos seletores ---------- */
function refreshMenuSelects() {
  const M = C.MENU || [], cur = $("#f-dep").value, fd = $("#fdep").value;
  $("#f-dep").innerHTML = M.map((m) => `<option value="${esc(m.id)}">${esc(m.nome)}</option>`).join("");
  if (cur && M.some((m) => m.id === cur)) $("#f-dep").value = cur;
  fillCats($("#f-dep").value, $("#f-cat").value);
  $("#fdep").innerHTML = '<option value="">Todos os departamentos</option>' + M.map((m) => `<option value="${esc(m.id)}">${esc(m.nome)}</option>`).join("");
  $("#fdep").value = fd;
  const bl = $("#b-link"), bv = bl.value;
  bl.innerHTML = '<option value="catalogo.html">Todos os produtos</option><option value="servicos.html">Serviços</option>' + M.map((m) => `<optgroup label="${esc(m.nome)}">${m.subs.map((x) => `<option value="catalogo.html?dep=${esc(m.id)}&cat=${encodeURIComponent(x)}">${esc(x)}</option>`).join("")}</optgroup>`).join("");
  if (bv) { if (![...bl.options].some((o) => o.value === bv)) bl.add(new Option(bv, bv)); bl.value = bv; }
  render();
}
$("#f-dep").onchange = () => fillCats($("#f-dep").value);
window.addEventListener("menu-changed", async () => { await C.loadMenu(db); refreshMenuSelects(); });
refreshMenuSelects();
if (C.loadMenu) C.loadMenu(db).then(refreshMenuSelects);

/* ---------- banners ---------- */
async function loadBans() {
  const { data, error } = await db.from("banners").select("*").order("position").order("created_at", { ascending: false });
  if (error) { console.error(error); $("#brows").innerHTML = `<tr><td colspan="5" class="empty">Erro ao carregar banners: ${esc(error.message)}</td></tr>`; return; }
  bans = data || []; renderBans();
}
const linkLabel = (v) => { const o = [...$("#b-link").options].find((x) => x.value === v); return o ? o.textContent : (v || "—"); };
function renderBans() {
  $("#brows").innerHTML = bans.length ? bans.map((b) => `<tr>
    <td><div class="bn"><div class="bn-thumb" style="${b.image_url ? `background-image:url('${esc(b.image_url)}')` : ""}"></div><div><b>${esc(b.title)}</b><small>${esc(b.subtitle || "")}</small></div></div></td>
    <td><span class="pill">${esc(linkLabel(b.link))}</span></td><td class="c">${Number(b.position || 0)}</td>
    <td class="c"><label class="switch"><input type="checkbox" data-bact="${b.id}" ${b.active ? "checked" : ""} aria-label="Banner ativo"><i></i></label></td>
    <td class="act"><button type="button" class="ib" data-bedit="${b.id}" title="Editar" aria-label="Editar banner">${ico("edit")}</button><button type="button" class="ib bad" data-bdel="${b.id}" title="Excluir" aria-label="Excluir banner">${ico("del")}</button></td></tr>`).join("")
    : '<tr><td colspan="5" class="empty">Nenhum banner. Clique em “+ Novo banner”.</td></tr>';
}
$("#brows").addEventListener("change", async (e) => {
  const id = e.target.dataset.bact; if (!id) return;
  const { error } = await db.from("banners").update({ active: e.target.checked }).eq("id", id);
  if (error) return showDbError("Erro ao salvar banner", error);
  bans.find((b) => b.id === id).active = e.target.checked; toast(e.target.checked ? "Banner ativo" : "Banner oculto");
});
$("#brows").addEventListener("click", async (e) => {
  const b = e.target.closest("button"); if (!b) return;
  if (b.dataset.bedit) openBan(bans.find((x) => x.id === b.dataset.bedit));
  if (b.dataset.bdel && confirm("Excluir este banner permanentemente?")) {
    const { error } = await db.from("banners").delete().eq("id", b.dataset.bdel);
    if (error) return showDbError("Erro ao excluir banner", error);
    bans = bans.filter((x) => x.id !== b.dataset.bdel); renderBans(); toast("Banner excluído");
  }
});
function banPreview() {
  const p = $("#b-prev"); $("#b-prev-t").textContent = $("#b-title").value || "Título do banner"; $("#b-prev-s").textContent = $("#b-sub").value;
  p.classList.toggle("img", !!banImg); p.style.backgroundImage = banImg ? `url('${banImg}')` : "";
}
function openBan(b = null) {
  editingBan = b; banImg = b?.image_url || null; $("#bform").reset(); $("#b-err").textContent = "";
  $("#bmodal-title").textContent = b ? "Editar banner" : "Novo banner";
  $("#b-title").value = b?.title || ""; $("#b-sub").value = b?.subtitle || ""; $("#b-pos").value = b?.position ?? 0; $("#b-active").checked = b ? !!b.active : true;
  const bl = $("#b-link"), lv = b?.link || "catalogo.html"; if (![...bl.options].some((o) => o.value === lv)) bl.add(new Option(lv, lv)); bl.value = lv;
  $("#b-remove-wrap").hidden = !banImg; banPreview(); $("#bmodal").showModal();
}
$("#new-ban").onclick = () => openBan(null);
$("#b-cancel").onclick = () => $("#bmodal").close();
["#b-title", "#b-sub"].forEach((s) => $(s).addEventListener("input", banPreview));
$("#b-img").onchange = (e) => { const f = e.target.files[0]; if (f) { banImg = URL.createObjectURL(f); $("#b-remove").checked = false; banPreview(); } };
$("#b-remove").onchange = (e) => { banImg = e.target.checked ? null : (editingBan?.image_url || null); banPreview(); };
$("#bform").addEventListener("submit", async (e) => {
  e.preventDefault(); const btn = $("#b-save"); btn.disabled = true; btn.textContent = "Salvando…";
  try {
    let image_url = $("#b-remove").checked ? null : (editingBan?.image_url || null); const f = $("#b-img").files[0]; if (f) image_url = await upload(f, 1600, "banner-");
    const row = { title: $("#b-title").value.trim(), subtitle: $("#b-sub").value.trim() || null, link: $("#b-link").value, image_url, position: Number($("#b-pos").value || 0), active: $("#b-active").checked };
    const r = editingBan ? await db.from("banners").update(row).eq("id", editingBan.id) : await db.from("banners").insert(row);
    if (r.error) throw r.error; $("#bmodal").close(); toast(editingBan ? "Banner atualizado" : "Banner publicado"); await loadBans();
  } catch (err) { console.error(err); $("#b-err").textContent = err.message || "Não foi possível salvar."; }
  btn.disabled = false; btn.textContent = "Salvar banner";
});

$$("[data-close]").forEach((b) => b.addEventListener("click", () => b.closest("dialog").close()));
boot();
