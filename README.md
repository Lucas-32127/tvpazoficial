# TV Paz Angola — Portal Oficial & Painel ADM

Portal digital e aplicação web progressiva (PWA) da **TV Paz Angola** (*"Levando Esperança, Fé e Amor a Todos!"*), dedicada à promoção e valorização da arte gospel, em especial no canto coral, jornalismo cristão, transmissões ao vivo (lives) e produção de eventos corais em Angola.

---

## Estrutura do Projeto

- `index.html` — Estrutura principal do portal, secções de vídeos, galeria, agenda, pedido de cobertura e Painel ADM.
- `style.css` — Estilos visuais, modo escuro, layout responsivo e componentes da interface.
- `app.js` — Lógica da aplicação, gestão de conteúdos, cadastro/início de sessão do ADM, segurança e registo de pedidos de cobertura.
- `manifest.json` — Configuração PWA para instalação no dispositivo e empacotamento APK.
- `sw.js` — Service Worker para cache e suporte offline.
- `logo.png` — Identidade visual oficial da TV Paz Angola.

---

## Funcionalidades Principais

- **Início & Vídeos:** Reprodução de conteúdos em destaque, filtro por categorias (*Canto Coral*, *Produção de Eventos*, *Jornalismo*, *Missões*) e acesso rápido às redes oficiais.
- **Galeria & Lives:** Visualização de ficheiros (imagens, vídeos e documentos), links partilhados e apresentação institucional da TV Paz Angola.
- **Agenda & Cobertura:** Formulário para solicitar cobertura de eventos com envio direto para o WhatsApp (`+244 937 444 722`) e arquivo local para gestão administrativa.
- **Painel ADM com Cibersegurança:**
  - Cadastro e guardar credenciais do administrador com hash **SHA-256** e *salt*.
  - Início de sessão com bloqueio temporário após tentativas falhadas e expiração automática por inatividade.
  - Sanitização de entradas contra XSS, validação de URLs (`http:` / `https:`) e verificação de sessão ativa nas ações de gestão.

---

## Canais e Contactos Oficiais

- **Localização:** Camama, Luanda — Angola
- **Telefone / WhatsApp:** `+244 937 444 722`
- **Facebook Oficial:** [TV Paz Angola (Utukayani)](https://www.facebook.com/Utukayani)
- **YouTube Oficial:** [@tvpaz-angola](https://youtube.com/@tvpaz-angola)
