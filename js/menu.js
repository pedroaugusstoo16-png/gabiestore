/* Gabie Store - menu dinâmico: departamentos e categorias vêm do Supabase.
   Carregue DEPOIS de config.js e ANTES de layout.js / admin.js. */
(() => {
  const C = window.GABIESTORE;
  if (!C) return console.error("config.js precisa vir antes de menu.js");
  C.QUOTE = ["servicos"]; // departamentos que usam "Pedir orçamento"
  C.loadMenu = async (db) => {
    if (!db) return C.MENU;
    try {
      const [d, c] = await Promise.all([
        db.from("departments").select("*").order("position").order("name"),
        db.from("categories").select("*").order("position").order("name")]);
      const err = d.error || c.error;
      if (err) { console.warn("Menu: usando a lista padrão do config.js.", err.message); return C.MENU; }
      if (!(d.data || []).length) return C.MENU;   // banco vazio: mantém a lista padrão
      C.MENU = d.data.filter((x) => x.active).map((x) => ({
        id: x.slug, nome: x.name, icon: x.icon || "box", quote: C.QUOTE.includes(x.slug),
        subs: (c.data || []).filter((k) => k.active && k.department_id === x.id).map((k) => k.name)
      }));
      C.MENU_FROM_DB = true;
    } catch (e) { console.warn("Menu: falha ao consultar o banco.", e); }
    return C.MENU;
  };
})();
