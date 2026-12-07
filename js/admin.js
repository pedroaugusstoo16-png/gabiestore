const C = window.GABIESTORE || window.GTECH, $ = (s) => document.querySelector(s);
const esc = (t = "") => String(t ?? "").replace(/[&<>"']/g, (m) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m]));
window.GABIESTORE_DB =
  window.GABIESTORE_DB ||
  window.supabase.createClient(
    C.SUPABASE_URL,
    C.SUPABASE_KEY,
    {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
        storageKey: "gabiestore-auth"
      }
    }
  );

const db = window.GABIESTORE_DB;
let list = [], editing = null;

const toast = (m) => { const t = $("#toast"); t.textContent = m; t.classList.add("show"); setTimeout(() => t.classList.remove("show"), 2200); };

async function boot() {
  const { data } = await db.auth.getSession();
  const on = !!data.session; $("#login").hidden = on; $("#app").hidden = !on;
  if (on) { load(); loadBans(); }
}

$("#login-form").addEventListener("submit", async (e) => {
  e.preventDefault();
  const { error } = await db.auth.signInWithPassword({ email: $("#email").value, password: $("#password").value });
  $("#login-err").textContent = error ? "E-mail ou senha incorretos." : ""; if (!error) boot();
});
$("#logout").onclick = async () => { await db.auth.signOut(); boot(); };

async function load() {
  const { data, error } = await db.from("products").select("*").order("created_at", { ascending: false });
  if (error) return toast("Erro ao carregar produtos.");
  list = data; render();
}

function render() {
  const q = $("#q").value.trim().toLowerCase();
  $("#s-total").textContent = list.length;
  $("#s-on").textContent = list.filter((p) => p.active).length;
  $("#s-off").textContent = list.filter((p) => !p.active).length;
  $("#s-noprice").textContent = list.filter((p) => p.price == null).length;
  const rows = list.filter((p) => p.name.toLowerCase().includes(q));
  $("#rows").innerHTML = rows.length ? rows.map((p) => `
    <tr><td><div class="prod">${p.image_url ? `<img src="${esc(p.image_url)}" alt="">` : '<div class="ph"></div>'}<div>${esc(p.name)}<small>${p.featured ? "★ Destaque" : ""}</small></div></div></td>
    <td>${esc(p.category)}<small style="display:block;color:#64748b">${esc(p.brand || "")}</small></td>
    <td><input class="price-in" type="number" step="0.01" min="0" value="${p.price ?? ""}" placeholder="—" data-price="${p.id}" aria-label="Preço de ${esc(p.name)}"></td>
    <td><label class="switch"><input type="checkbox" data-active="${p.id}" ${p.active ? "checked" : ""} aria-label="Mostrar ${esc(p.name)} na loja"><i></i></label></td>
    <td class="act"><button class="btn ghost" data-edit="${p.id}">Editar</button> <button class="btn danger" data-del="${p.id}">Excluir</button></td></tr>`).join("")
    : '<tr><td colspan="5" class="empty">Nenhum produto. Clique em “+ Novo produto”.</td></tr>';
}

async function patch(id, fields, msg) {
  const { error } = await db.from("products").update(fields).eq("id", id);
  if (error) return toast("Erro ao salvar."); Object.assign(list.find((p) => p.id === id), fields); render(); toast(msg);
}

$("#rows").addEventListener("change", (e) => {
  const t = e.target;
  if (t.dataset.price) patch(t.dataset.price, { price: t.value === "" ? null : Number(t.value) }, "Preço atualizado");
  if (t.dataset.active) patch(t.dataset.active, { active: t.checked }, t.checked ? "Produto visível" : "Produto oculto");
});
$("#rows").addEventListener("click", async (e) => {
  const t = e.target;
  if (t.dataset.edit) openForm(list.find((p) => p.id === t.dataset.edit));
  if (t.dataset.del && confirm("Excluir este produto?")) {
    const { error } = await db.from("products").delete().eq("id", t.dataset.del);
    if (error) return toast("Erro ao excluir."); list = list.filter((p) => p.id !== t.dataset.del); render(); toast("Produto excluído");
  }
});
$("#q").addEventListener("input", render);
$("#new").onclick = () => openForm(null);
$("#cancel").onclick = () => $("#modal").close();

function openForm(p) {
  editing = p; $("#form").reset(); $("#form-err").textContent = "";
  $("#modal-title").textContent = p ? "Editar produto" : "Novo produto";
  $("#f-name").value = p?.name || ""; $("#f-price").value = p?.price ?? ""; $("#f-dep").value = p?.department || "acessorios"; fillCats($("#f-dep").value, p?.category); $("#f-brand").value = p?.brand || ""; $("#f-models").value = (p?.models || []).join(", ");
  $("#f-desc").value = p?.description || ""; $("#f-active").checked = p ? p.active : true; $("#f-feat").checked = !!p?.featured;
  $("#preview").hidden = !p?.image_url; $("#preview").src = p?.image_url || ""; $("#modal").showModal();
}
$("#f-img").onchange = (e) => { const f = e.target.files[0]; if (f) { $("#preview").src = URL.createObjectURL(f); $("#preview").hidden = false; } };

// reduz a foto antes de enviar (rápido no celular e economiza espaço)
const shrink = (file, max = 900) => new Promise((res) => {
  const img = new Image(); img.onload = () => {
    const s = Math.min(1, max / Math.max(img.width, img.height)), c = document.createElement("canvas");
    c.width = img.width * s; c.height = img.height * s; c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
    c.toBlob(res, "image/jpeg", 0.82);
  }; img.src = URL.createObjectURL(file);
});

$("#form").addEventListener("submit", async (e) => {
  e.preventDefault(); const btn = $("#save"); btn.disabled = true; btn.textContent = "Salvando…";
  try {
    let image_url = editing?.image_url || null; const f = $("#f-img").files[0];
    if (f) {
      const path = `${Date.now()}.jpg`, blob = await shrink(f);
      const up = await db.storage.from("produtos").upload(path, blob, { contentType: "image/jpeg" });
      if (up.error) throw up.error; image_url = db.storage.from("produtos").getPublicUrl(path).data.publicUrl;
    }
    const row = { name: $("#f-name").value.trim(), price: $("#f-price").value === "" ? null : Number($("#f-price").value),
      category: $("#f-cat").value, department: $("#f-dep").value, brand: $("#f-brand").value.trim() || null, models: $("#f-models").value.split(",").map((x) => x.trim()).filter(Boolean), description: $("#f-desc").value.trim(), active: $("#f-active").checked, featured: $("#f-feat").checked, image_url };
    const { error } = editing ? await db.from("products").update(row).eq("id", editing.id) : await db.from("products").insert(row);
    if (error) throw error; $("#modal").close(); toast("Produto salvo"); load();
  } catch (err) { $("#form-err").textContent = "Não foi possível salvar. Tente novamente."; }
  btn.disabled = false; btn.textContent = "Salvar";
});

// ===== categorias por departamento, abas e banners =====
const M = C.MENU;
function fillCats(dep, sel) { const m = M.find((x) => x.id === dep) || M[0]; $("#f-cat").innerHTML = m.subs.map((x) => `<option ${x === sel ? "selected" : ""}>${esc(x)}</option>`).join(""); }
$("#f-dep").innerHTML = M.map((m) => `<option value="${m.id}">${esc(m.nome)}</option>`).join("");
$("#f-dep").onchange = () => fillCats($("#f-dep").value);
$("#b-link").innerHTML = '<option value="catalogo.html">Todos os produtos</option><option value="servicos.html">Serviços</option>' + M.map((m) => `<optgroup label="${esc(m.nome)}">${m.subs.map((x) => `<option value="catalogo.html?dep=${m.id}&cat=${encodeURIComponent(x)}">${esc(x)}</option>`).join("")}</optgroup>`).join("");
document.querySelectorAll(".tab").forEach((b) => (b.onclick = () => {
  document.querySelectorAll(".tab").forEach((x) => x.classList.toggle("on", x === b));
  $("#tab-prod").hidden = b.dataset.tab !== "prod"; const menuTab = $("#tab-menu"); if (menuTab) menuTab.hidden = b.dataset.tab !== "menu"; $("#tab-ban").hidden = b.dataset.tab !== "ban";
}));
let bans = [];
async function loadBans() {
  const { data, error } = await db.from("banners").select("*").order("position").order("created_at", { ascending: false });
  if (error) { $("#brows").innerHTML = '<tr><td colspan="4" class="empty">Rode o arquivo migracao-v2.sql no Supabase para ativar os banners.</td></tr>'; return; }
  bans = data; renderBans();
}
function renderBans() {
  $("#brows").innerHTML = bans.length ? bans.map((b) => `<tr><td><div class="prod">${b.image_url ? `<img src="${esc(b.image_url)}" alt="">` : '<div class="ph"></div>'}<div>${esc(b.title)}<small>${esc(b.subtitle || "")}</small></div></div></td>
    <td>${esc(b.link || "—")}</td><td><label class="switch"><input type="checkbox" data-bact="${b.id}" ${b.active ? "checked" : ""} aria-label="Banner ativo"><i></i></label></td>
    <td class="act"><button class="btn danger" data-bdel="${b.id}">Excluir</button></td></tr>`).join("") : '<tr><td colspan="4" class="empty">Nenhum banner. Clique em “+ Novo banner”.</td></tr>';
}
$("#brows").addEventListener("change", async (e) => {
  const id = e.target.dataset.bact; if (!id) return;
  const { error } = await db.from("banners").update({ active: e.target.checked }).eq("id", id);
  if (error) return toast("Erro ao salvar."); bans.find((b) => b.id === id).active = e.target.checked; toast(e.target.checked ? "Banner ativo" : "Banner oculto");
});
$("#brows").addEventListener("click", async (e) => {
  const id = e.target.dataset.bdel; if (!id || !confirm("Excluir este banner?")) return;
  const { error } = await db.from("banners").delete().eq("id", id);
  if (error) return toast("Erro ao excluir."); bans = bans.filter((b) => b.id !== id); renderBans(); toast("Banner excluído");
});
$("#new-ban").onclick = () => { $("#bform").reset(); $("#b-err").textContent = ""; $("#bmodal").showModal(); };
$("#b-cancel").onclick = () => $("#bmodal").close();
$("#bform").addEventListener("submit", async (e) => {
  e.preventDefault(); const btn = $("#b-save"); btn.disabled = true; btn.textContent = "Publicando…";
  try {
    let image_url = null; const f = $("#b-img").files[0];
    if (f) { const path = `banner-${Date.now()}.jpg`, up = await db.storage.from("produtos").upload(path, await shrink(f, 1600), { contentType: "image/jpeg" }); if (up.error) throw up.error; image_url = db.storage.from("produtos").getPublicUrl(path).data.publicUrl; }
    const { error } = await db.from("banners").insert({ title: $("#b-title").value.trim(), subtitle: $("#b-sub").value.trim() || null, link: $("#b-link").value, image_url, position: 0 });
    if (error) throw error; $("#bmodal").close(); toast("Banner publicado"); loadBans();
  } catch (err) { $("#b-err").textContent = "Não foi possível publicar. Tente novamente."; }
  btn.disabled = false; btn.textContent = "Publicar";
});
boot();
