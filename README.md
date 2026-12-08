# Pedro M — Roupas & Acessórios

Estrutura inicial de um site institucional/vitrine, em HTML, CSS e JavaScript puro, com Vite e npm para desenvolvimento e publicação, sem backend.

## Abrir no VS Code

1. Extraia o ZIP e abra a pasta `pedro-m` no VS Code (Arquivo > Abrir Pasta).
2. Use Node.js 22.12+ (ou 20.19+ da série 20). Abra o terminal na pasta que contém `package.json`.
3. Execute `npm install` e depois `npm run dev`. Abra a URL Local indicada no terminal (normalmente http://localhost:5173).
4. Para validar a versão de produção, execute `npm run build` e `npm run preview`.
5. Envie os arquivos de código ao GitHub, incluindo `package-lock.json` gerado pelo npm. Não envie `node_modules` nem `dist`.
6. Na Vercel, importe o repositório e selecione Vite, raiz `./`, build `npm run build`, saída `dist` e instalação `npm install`. O arquivo `vercel.json` já especifica essas configurações.

## Arquivos

- `index.html`: seções, navegação e estrutura semântica.
- `css/style.css`: paleta, responsividade e efeitos cinematográficos.
- `js/config.js`: dados da loja, categorias e duração da abertura.
- `js/main.js`: navegação móvel, abertura, categorias, animações e links.
- `public/assets/images/`: logo original e recortes derivados da imagem fornecida. Adicione aqui as fotos oficiais dos produtos.
- `public/assets/videos/`: reservado para a abertura cinematográfica em vídeo, se desejado.

## Configurar atendimento e catálogo

Em `js/config.js`, insira o número oficial de WhatsApp com DDI e DDD (sem sinais) e o endereço oficial do Instagram. Os respectivos botões aparecem apenas quando configurados. As quatro categorias são provisórias; troque os nomes e descrições pelos reais da loja. Para usar fotos, adicione os arquivos à pasta de imagens e preencha `image` com o caminho relativo, por exemplo `/assets/images/camisetas.webp`.

## Abertura

A primeira versão usa apenas CSS, com a marca original, brilho e transição de opacidade. Duração configurável (padrão: 2100 ms mais transição de 650 ms), botão para pular e preferência de movimento reduzido respeitada. Não há vídeo ainda. Por padrão, exibe uma vez por sessão. Para desativar, altere `enabled` para `false` em `config.js`.

## Escopo desta versão

Base de vitrine estática. Não inclui produtos reais, preços, estoque, carrinho, pagamentos ou painel administrativo. A identidade, textos e categorias podem ser refinados na próxima etapa. Não foram inventados contatos comerciais. A página não depende de fontes ou bibliotecas externas.
