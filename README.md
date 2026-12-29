# Palavra & Fé — Edição Definitiva Independente (por MentoraHub)

Projeto **100% independente de terceiros**: a Bíblia inteira (**66 livros, 1.189 capítulos, 31.104 versículos** — Almeida ARC 1911, domínio público CC0 1.0) já está em `./texto/json/`, e os **30 devocionais** estão separados em `./data/devocionais.json` para você editar ou expandir (para 90 ou 365 dias) sem tocar no código!

## Estrutura
- `index.html` — aplicativo completo
- `manifest.json` + `icon-192.png` + `icon-512.png` — PWA instalável no celular
- `sw.js` — cache inteligente (`network-first` para devocionais/app; `cache-first` para a Bíblia imutável)
- `hero.jpg` + `og-cover.jpg` — capa matinal e cartão de compartilhamento no WhatsApp
- `data/devocionais.json` — camada editorial separada (edite ou expanda aqui!)
- `texto/json/01-GEN.json` ... `66-REV.json` — todos os 66 livros da Bíblia Almeida ARC 1911 (CC0)

## Como subir na raiz do GitHub Pages
1. Extraia o ZIP.
2. Abra a pasta e selecione **todos os itens lá de dentro** (`index.html`, `manifest.json`, `sw.js`, `hero.jpg`, `og-cover.jpg`, `icon-192.png`, `icon-512.png`, `README.md`, e as pastas `data/` e `texto/`).
3. Arraste para a **raiz** do seu repositório `palavra-e-fe` (**Add file → Upload files**) e clique em **Commit changes**.
4. Aguarde ~1 minuto e abra `https://rodrigojramosdev.github.io/palavra-e-fe/`.
