# Site PIBID — Matemática e Computação (UPE)

Base em **HTML + CSS + JavaScript puro**, sem frameworks e sem etapa de build.
Todo o conteúdo do site fica centralizado no arquivo `data.json` e é renderizado dinamicamente na página.

## Como executar localmente

Como o site carrega os dados via `fetch('data.json')`, ele precisa ser aberto por um servidor HTTP local (abrir o `index.html` diretamente com `file://` é bloqueado pelos navegadores):

```bash
# Com Python
python -m http.server 8080
```

Depois acesse `http://localhost:8080` no navegador (ou use a extensão **Live Server** no VS Code).

## Estrutura

```
SITE_PIBID/
├── index.html                        ← estrutura base (containers preenchidos pelo render.js)
├── data.json                         ← "banco de dados" com todos os textos, grupos, fotos e rodapé
├── css/
│   ├── main.css                      ← ponto de entrada do CSS (@import)
│   ├── base/
│   │   ├── variables.css             ← cores, fontes, raios e larguras
│   │   ├── reset.css
│   │   └── typography.css
│   ├── layout/container.css          ← largura máxima e margens laterais
│   └── components/                   ← um arquivo por bloco da página
│       ├── header.css                cabeçalho com logos
│       ├── hero.css                  apresentação
│       ├── eyebrow.css               rótulo pequeno acima dos títulos
│       ├── carousel.css              seletores, trilho e controles do carrossel
│       ├── activity-slide.css        card de cada atividade (slide)
│       ├── photo-gallery.css         galeria de 3 fotos
│       ├── footer.css                rodapé institucional e créditos
│       └── animations.css            animações de entrada (respeita prefers-reduced-motion)
├── js/
│   ├── render.js                     ← lê o data.json e monta o conteúdo no DOM
│   └── carousel.js                   ← lógica de navegação do carrossel
└── assets/img/
    ├── logo-upe.png, logo-pibid.png, logo-capes.png
    └── atividades/<nome-da-escola>/  ← fotos de cada escola (crie conforme necessário)
```

## Como editar o conteúdo (`data.json`)

Todo o texto e mídia do site ficam em [`data.json`](data.json):

- **`site`**: título da aba (`titulo`) e meta description (`descricao`).
- **`header.logos`**: lista de logos exibidos no cabeçalho (`src`, `alt`, `classe`).
- **`hero`**: subtítulo (`eyebrow`), linhas do título principal (`titulo`) e parágrafo de apresentação (`texto`).
- **`carrossel`**:
  - `eyebrow` e `titulo`: cabeçalho da seção.
  - `grupos`: lista de atividades. Para adicionar um novo grupo/escola, basta adicionar um novo objeto ao array `grupos` — as abas, o contador (`01 / 05`), as bolinhas e os botões de navegação são gerados automaticamente.
  - Em `fotos`, deixe `"src": ""` para exibir o placeholder numerado, ou informe o caminho da imagem (ex.: `"assets/img/atividades/escola-x/foto-1.jpg"`). Use nomes de arquivo sem espaços ou acentos.
- **`footer`**:
  - Informações institucionais (`nome`, `curso`, `universidade`, `programa`).
  - **`desenvolvidoPor`**: seção opcional de créditos da equipe no rodapé.

### Créditos no rodapé (`desenvolvidoPor`)

```json
"desenvolvidoPor": {
  "mostrar": true,
  "titulo": "Site desenvolvido por",
  "membros": [
    {
      "nome": "Seu Nome",
      "papel": "Desenvolvedor",
      "link": "https://github.com/usuario"
    }
  ]
}
```

- **Para desativar/ocultar** essa seção sem apagar os nomes, basta mudar `"mostrar": false` (ou deixar `"membros": []`).
- O campo `link` é opcional: se estiver vazio (`""`), exibe apenas o nome; se preenchido, transforma o item em um link clicável em nova aba.
- O campo `papel` também é opcional.

## Como adicionar um novo bloco visual

1. Crie `css/components/nome-do-bloco.css`.
2. Adicione `@import url("components/nome-do-bloco.css");` em `css/main.css`.
3. No `index.html`, adicione a seção seguindo o padrão `<!-- ===================== BLOCO: NOME ===================== -->`.

## Convenções

- **Nomes de classe no padrão BEM:** `bloco`, `bloco__elemento`, `bloco--variação` (ex.: `slide__title`, `photo--main`).
- **Tokens centralizados:** cores, fontes e medidas ficam em `css/base/variables.css`. Use variáveis CSS (ex.: `var(--color-green-700)`) em vez de valores fixos nos componentes.
- **Acessibilidade e responsividade:** mantenha `alt` descritivo em todas as imagens e respeite `@media (prefers-reduced-motion: reduce)` em novas animações.

## Logos

Os arquivos em `assets/img/logo-*.png` são **provisórios**. Para usar os oficiais, substitua `logo-upe.png`, `logo-pibid.png` e `logo-capes.png` mantendo os mesmos nomes (ou atualize os caminhos em `data.json`).
