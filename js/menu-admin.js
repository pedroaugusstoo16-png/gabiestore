(() => {
  const $ = (s) => document.querySelector(s);
  const C = window.GABIESTORE || window.GTECH;
  if (!C || !window.supabase) return console.error("Configuração/Supabase indisponível.");
  const db = window.supabase.createClient(C.SUPABASE_URL, C.SUPABASE_KEY);
  let deps = [], cats = [], editDep = null, editCat = null;
  const esc = (v="") => String(v ?? "").replace(/[&<>"']/g,m=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[m]));
  const slug = (v="") => String(v).normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().trim().replace(/[^a-z0-9]+/g,"-").replace(/^-+|-+$/g,"");
  const toast = (m) => { const t=$("#toast"); if(!t)return; t.textContent=m;t.classList.add("show");setTimeout(()=>t.classList.remove("show"),2200); };
  async function loadMenu(){
    const [d,c]=await Promise.all([
      db.from("departments").select("*").order("position").order("name"),
      db.from("categories").select("*").order("position").order("name")
    ]);
    if(d.error||c.error){console.error(d.error||c.error);$("#department-list").innerHTML='<div class="empty-card">Não foi possível carregar o menu. Confirme se o SQL foi executado.</div>';return;}
    deps=d.data||[];cats=c.data||[];render();
  }
  function render(){
    const el=$("#department-list");
    if(!deps.length){el.innerHTML='<div class="empty-card">Nenhum departamento cadastrado.</div>';return;}
    el.innerHTML=deps.map(d=>{
      const dc=cats.filter(c=>c.department_id===d.id);
      const rows=dc.length?dc.map(c=>`<div class="category-admin-row"><div class="category-admin-info"><strong>${esc(c.name)}</strong><span>${esc(c.slug)}</span></div><div class="category-admin-actions"><label class="switch"><input type="checkbox" data-category-active="${c.id}" ${c.active?"checked":""}><i></i></label><button type="button" class="btn ghost compact" data-category-edit="${c.id}">Editar</button><button type="button" class="btn danger compact" data-category-delete="${c.id}">Excluir</button></div></div>`).join(""):'<div class="category-empty">Nenhuma categoria cadastrada.</div>';
      return `<article class="department-admin-card"><header class="department-admin-header"><div><div class="department-title-line"><h3>${esc(d.name)}</h3><span class="status-badge ${d.active?"active":"inactive"}">${d.active?"Visível":"Oculto"}</span></div><p>Identificador: <code>${esc(d.slug)}</code> · Posição: ${Number(d.position||0)}</p></div><div class="department-admin-actions"><label class="switch"><input type="checkbox" data-department-active="${d.id}" ${d.active?"checked":""}><i></i></label><button type="button" class="btn ghost compact" data-department-edit="${d.id}">Editar</button><button type="button" class="btn danger compact" data-department-delete="${d.id}">Excluir</button></div></header><div class="department-categories">${rows}</div><footer class="department-admin-footer"><button type="button" class="btn ghost" data-category-new="${d.id}">+ Nova categoria</button></footer></article>`;
    }).join("");
  }
  function openDep(d=null){editDep=d?.id||null;$("#department-form").reset();$("#department-error").textContent="";$("#department-modal-title").textContent=d?"Editar departamento":"Novo departamento";$("#department-name").value=d?.name||"";$("#department-slug").value=d?.slug||"";$("#department-icon").value=d?.icon||"box";$("#department-position").value=d?.position??0;$("#department-active").checked=d?!!d.active:true;$("#department-modal").showModal();}
  function openCat(depId,c=null){editCat=c?.id||null;$("#category-form").reset();$("#category-error").textContent="";$("#category-modal-title").textContent=c?"Editar categoria":"Nova categoria";$("#category-department-id").value=depId;$("#category-name").value=c?.name||"";$("#category-slug").value=c?.slug||"";$("#category-position").value=c?.position??0;$("#category-active").checked=c?!!c.active:true;$("#category-modal").showModal();}
  $("#new-department")?.addEventListener("click",()=>openDep());
  $("#department-cancel")?.addEventListener("click",()=>$("#department-modal").close());
  $("#category-cancel")?.addEventListener("click",()=>$("#category-modal").close());
  $("#department-name")?.addEventListener("input",()=>{if(!editDep)$("#department-slug").value=slug($("#department-name").value);});
  $("#category-name")?.addEventListener("input",()=>{if(!editCat)$("#category-slug").value=slug($("#category-name").value);});
  $("#department-form")?.addEventListener("submit",async e=>{e.preventDefault();const b=$("#department-save"),er=$("#department-error");b.disabled=true;b.textContent="Salvando…";er.textContent="";const row={name:$("#department-name").value.trim(),slug:slug($("#department-slug").value),icon:$("#department-icon").value,position:Number($("#department-position").value||0),active:$("#department-active").checked,updated_at:new Date().toISOString()};const r=editDep?await db.from("departments").update(row).eq("id",editDep):await db.from("departments").insert(row);b.disabled=false;b.textContent="Salvar";if(r.error){console.error(r.error);er.textContent=r.error.code==="23505"?"Identificador já utilizado.":"Não foi possível salvar.";return;}$("#department-modal").close();toast("Departamento salvo");loadMenu();});
  $("#category-form")?.addEventListener("submit",async e=>{e.preventDefault();const b=$("#category-save"),er=$("#category-error");b.disabled=true;b.textContent="Salvando…";er.textContent="";const row={department_id:$("#category-department-id").value,name:$("#category-name").value.trim(),slug:slug($("#category-slug").value),position:Number($("#category-position").value||0),active:$("#category-active").checked,updated_at:new Date().toISOString()};const r=editCat?await db.from("categories").update(row).eq("id",editCat):await db.from("categories").insert(row);b.disabled=false;b.textContent="Salvar";if(r.error){console.error(r.error);er.textContent=r.error.code==="23505"?"Categoria já existente.":"Não foi possível salvar.";return;}$("#category-modal").close();toast("Categoria salva");loadMenu();});
  $("#department-list")?.addEventListener("change",async e=>{const t=e.target;if(t.dataset.departmentActive){const r=await db.from("departments").update({active:t.checked,updated_at:new Date().toISOString()}).eq("id",t.dataset.departmentActive);if(r.error){t.checked=!t.checked;toast("Erro ao atualizar");}else{toast(t.checked?"Departamento visível":"Departamento oculto");loadMenu();}}if(t.dataset.categoryActive){const r=await db.from("categories").update({active:t.checked,updated_at:new Date().toISOString()}).eq("id",t.dataset.categoryActive);if(r.error){t.checked=!t.checked;toast("Erro ao atualizar");}else{toast(t.checked?"Categoria visível":"Categoria oculta");loadMenu();}}});
  async function countProductsByCategory(category) {
    const { count, error } = await db
      .from("products")
      .select("id", { count: "exact", head: true })
      .or(`category.eq.${category.slug},category.eq.${category.name}`);
    if (error) throw error;
    return count || 0;
  }

  async function countProductsByDepartment(department) {
    const { count, error } = await db
      .from("products")
      .select("id", { count: "exact", head: true })
      .or(`department.eq.${department.slug},department.eq.${department.name}`);
    if (error) throw error;
    return count || 0;
  }

  async function hideCategory(category) {
    const { error } = await db
      .from("categories")
      .update({ active: false, updated_at: new Date().toISOString() })
      .eq("id", category.id);
    if (error) throw error;
    toast("Categoria ocultada. Os produtos foram mantidos.");
    await loadMenu();
  }

  async function hideDepartment(department) {
    const { error } = await db
      .from("departments")
      .update({ active: false, updated_at: new Date().toISOString() })
      .eq("id", department.id);
    if (error) throw error;
    toast("Departamento ocultado. Categorias e produtos foram mantidos.");
    await loadMenu();
  }

  $("#department-list")?.addEventListener("click", async (event) => {
    const button = event.target.closest("button");
    if (!button) return;

    if (button.dataset.departmentEdit) {
      return openDep(deps.find((item) => item.id === button.dataset.departmentEdit));
    }

    if (button.dataset.categoryNew) {
      return openCat(button.dataset.categoryNew);
    }

    if (button.dataset.categoryEdit) {
      const category = cats.find((item) => item.id === button.dataset.categoryEdit);
      return category && openCat(category.department_id, category);
    }

    if (button.dataset.categoryDelete) {
      const category = cats.find((item) => item.id === button.dataset.categoryDelete);
      if (!category) return;

      try {
        const productCount = await countProductsByCategory(category);

        if (productCount > 0) {
          const hideInstead = window.confirm(
            `A categoria “${category.name}” possui ${productCount} produto(s) vinculado(s) e não pode ser excluída.\n\nClique em OK para ocultá-la sem apagar os produtos, ou em Cancelar para manter como está.`
          );
          if (hideInstead) await hideCategory(category);
          return;
        }

        const confirmation = window.prompt(
          `Esta ação apaga definitivamente a categoria. Para confirmar, digite exatamente:\n${category.name}`
        );
        if (confirmation !== category.name) {
          toast("Exclusão cancelada.");
          return;
        }

        const { error } = await db.from("categories").delete().eq("id", category.id);
        if (error) throw error;
        toast("Categoria excluída permanentemente.");
        await loadMenu();
      } catch (error) {
        console.error(error);
        toast("Não foi possível verificar ou excluir a categoria.");
      }
      return;
    }

    if (button.dataset.departmentDelete) {
      const department = deps.find((item) => item.id === button.dataset.departmentDelete);
      if (!department) return;

      try {
        const categoryCount = cats.filter((item) => item.department_id === department.id).length;
        const productCount = await countProductsByDepartment(department);

        if (categoryCount > 0 || productCount > 0) {
          const hideInstead = window.confirm(
            `O departamento “${department.name}” possui ${categoryCount} categoria(s) e ${productCount} produto(s) vinculado(s), por isso não pode ser excluído.\n\nClique em OK para ocultá-lo sem apagar nada, ou em Cancelar para manter como está.`
          );
          if (hideInstead) await hideDepartment(department);
          return;
        }

        const confirmation = window.prompt(
          `Esta ação apaga definitivamente o departamento. Para confirmar, digite exatamente:\n${department.name}`
        );
        if (confirmation !== department.name) {
          toast("Exclusão cancelada.");
          return;
        }

        const { error } = await db.from("departments").delete().eq("id", department.id);
        if (error) throw error;
        toast("Departamento excluído permanentemente.");
        await loadMenu();
      } catch (error) {
        console.error(error);
        toast("Não foi possível verificar ou excluir o departamento.");
      }
    }
  });

  document.querySelectorAll(".tab").forEach(b=>b.addEventListener("click",()=>{if(b.dataset.tab==="menu")loadMenu();}));
  db.auth.onAuthStateChange((_e,s)=>{if(s)loadMenu();});
})();
