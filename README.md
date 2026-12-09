# TV Paz Angola — Portal Oficial & Painel ADM

Portal digital e aplicação web progressiva (PWA) da **TV Paz Angola** (*"Levando Esperança, Fé e Amor a Todos!"*), dedicada à promoção e valorização da arte gospel, em especial no canto coral, jornalismo cristão, transmissões ao vivo (lives) e produção de eventos corais em Angola[span_1](start_span)[span_1](end_span)[span_2](start_span)[span_2](end_span).

---

## Estrutura do Projeto

- `index.html` — Estrutura principal do portal, secções de vídeos, galeria, agenda, pedido de cobertura e Painel ADM[span_3](start_span)[span_3](end_span).
- `style.css` — Estilos visuais, modo escuro, layout responsivo e componentes da interface[span_4](start_span)[span_4](end_span).
- `app.js` — Lógica da aplicação, gestão de conteúdos, cadastro/início de sessão do ADM, segurança e registo de pedidos de cobertura.
- `manifest.json` — Configuração PWA para instalação no dispositivo e empacotamento APK[span_5](start_span)[span_5](end_span).
- `sw.js` — Service Worker para cache e suporte offline.
- `logo.png` — Identidade visual oficial da TV Paz Angola[span_6](start_span)[span_6](end_span)[span_7](start_span)[span_7](end_span).

---

## Funcionalidades Principais

- **Início & Vídeos:** Reprodução de conteúdos em destaque, filtro por categorias (*Canto Coral*, *Produção de Eventos*, *Jornalismo*, *Missões*) e acesso rápido às redes oficiais[span_8](start_span)[span_8](end_span).
- **Galeria & Lives:** Visualização de ficheiros (imagens, vídeos e documentos), links partilhados e apresentação institucional da TV Paz Angola[span_9](start_span)[span_9](end_span).
- **Agenda & Cobertura:** Formulário para solicitar cobertura de eventos com envio direto para o WhatsApp (`+244 937 444 722`) e arquivo local para gestão administrativa[span_10](start_span)[span_10](end_span).
- **Painel ADM com Cibersegurança:**
  - Cadastro e guardar credenciais do administrador com hash **SHA-256** e *salt*.
  - Início de sessão com bloqueio temporário após tentativas falhadas e expiração automática por inatividade.
  - Sanitização de entradas contra XSS, validação de URLs (`http:` / `https:`) e verificação de sessão ativa nas ações de gestão.

---

## Canais e Contactos Oficiais

- **Localização:** Camama, Luanda — Angola[span_11](start_span)[span_11](end_span)
- **Telefone / WhatsApp:** `+244 937 444 722`[span_12](start_span)[span_12](end_span)
- **Facebook Oficial:** [TV Paz Angola (Utukayani)](https://www.facebook.com/Utukayani)[span_13](start_span)[span_13](end_span)
- **YouTube Oficial:** [@tvpaz-angola](https://youtube.com/@tvpaz-angola)[span_14](start_span)[span_14](end_span)
