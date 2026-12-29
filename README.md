# Palavra & Fé (por MentoraHub)

Bíblia Almeida ARC 1911 (domínio público, CC0 1.0), devocional diário, busca, planos e caderno de oração.
Publicado em https://rodrigojramosdev.github.io/palavra-e-fe/ — 100% estático, sem servidor, login ou serviços pagos.

## Arquivos
- `index.html` — telas
- `styles.css` — aparência e temas
- `app.js` — funcionamento
- `busca-worker.js` — busca nos 66 livros
- `sw.js` — uso sem internet
- `manifest.json`, `icon-192.png`, `icon-512.png`, `hero.jpg`, `og-cover.jpg`
- `data/devocionais.json` — devocionais
- `texto/json/` — Bíblia (66 arquivos)

## Editar os devocionais
Campos: `id` (único), `mood`, `theme`, `title`, `verse`, `ref`, `reflection`, `action`, `prayer`, `declaration`.
Opcional: `simple` (explicação em palavras de hoje, mostrada separada do texto bíblico).
O campo `verse` deve ser copiado exatamente de `texto/json/`. O devocional do dia muda sozinho, à meia-noite do aparelho.
`mood` deve ser um destes: Ansiedade, Família, Finanças / Trabalho, Luta / Medo, Sabedoria, Gratidão.

## Constantes em `app.js`
- `APP_URL` — endereço do app usado nos compartilhamentos
- `MENTORAHUB_URL` — link do MentoraHub

Se o endereço mudar, atualize também as tags `canonical` e `og:` do `index.html`.

## Ao publicar uma atualização
Se mudar imagens ou quiser forçar a renovação, troque `pef-shell-v7` por `v8` no `sw.js`.

## Publicar
Envie os arquivos para a raiz do repositório (Add file → Upload files), mantendo a pasta `data/`. A pasta `texto/` não muda.
