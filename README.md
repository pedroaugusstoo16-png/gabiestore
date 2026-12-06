# Gabie Store — Site + Painel

Estrutura: index.html (institucional) · loja.html (catálogo + pedido no WhatsApp) · admin/ (painel da lojista) · supabase/schema.sql

## Passo a passo (rode schema.sql e DEPOIS migracao-v2.sql)
1. **Supabase**: crie projeto → SQL Editor → cole `supabase/schema.sql` → Run.
2. Supabase → Authentication → Users → *Add user* (e-mail e senha da sua esposa). Em Settings → Authentication, **desligue "Allow new users to sign up"**.
3. Supabase → Settings → API: copie *Project URL* e *anon public key* para `js/config.js` e coloque o WhatsApp (só números).
4. Troque `5511999999999` pelo número real nos links do `index.html` (Localizar e substituir).
5. **GitHub**: suba a pasta num repositório.
6. **Cloudflare**: Workers & Pages → Create → Pages → Connect to Git → escolha o repo → *Build command* vazio, *Output directory* `/` → Deploy. Você ganha `nome.pages.dev` (gratuito).
7. Painel: `seusite.pages.dev/admin/`

## Onde editar
- `js/config.js`: WhatsApp, endereço, Instagram, link do Google Maps, link de avaliações e a lista de departamentos/categorias do menu.
- Avaliações: no Google Meu Negócio copie o link "Pedir avaliações" e cole em REVIEW_URL.
- Painel `/admin/`: produtos, serviços (departamento Serviços) e banners da página inicial.
