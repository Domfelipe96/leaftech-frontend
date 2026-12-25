# leaftech-frontend
Projeto frontend para a criação de um site de fazenda urbana.

Site público é só loja de cliente (catálogo, carrinho, cadastro, login,
Meu Perfil, entrega e recuperação de senha). Não há área de gestão
neste site, para nenhuma conta: a gestão da loja vive só no espaço
Leaf Tech. O CI (`scripts/verificar.mjs`) falha se qualquer página,
script ou estilo voltar a mencionar área de gestão.

## CI e fluxo de trabalho

Alterações direto na `main` (deploy GitHub Pages). A cada push o CI confere sintaxe JS e links internos; fluxo opcional com branch/PR em [docs/fluxo-branch-pr-ci.md](docs/fluxo-branch-pr-ci.md).
