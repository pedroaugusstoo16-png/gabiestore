/* Gabie Store - categorias oficiais do catálogo
   Carregue este arquivo DEPOIS de config.js e ANTES de layout.js/admin.js. */
(() => {
  const config = window.GABIESTORE || window.GTECH;

  if (!config) {
    console.error("Configuração da Gabie Store não encontrada antes de menu-oficial.js.");
    return;
  }

  config.MENU = [
    {
      id: "acessorios",
      nome: "Acessórios para celular",
      icon: "cel",
      subs: [
        "Capinhas e Películas",
        "Acessórios Celular",
        "Carregamento e Energia"
      ]
    },
    {
      id: "servicos",
      nome: "Serviços",
      icon: "tool",
      subs: [
        "iPhone",
        "Android",
        "Tablet"
      ]
    },
    {
      id: "diversos",
      nome: "Diversos",
      icon: "box",
      subs: [
        "Áudio e Som",
        "Vídeo, Cabos e TV",
        "Informática e Games",
        "Casa e Utilidades",
        "Iluminação",
        "Papelaria e Serviços",
        "Beleza e Cuidados",
        "Perfumaria",
        "Moda e Acessórios",
        "Bijuterias e Presentes"
      ]
    }
  ];
})();
