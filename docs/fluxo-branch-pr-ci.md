# Fluxo de branch, PR e CI na Leaf Tech

Inspirado no Football Predict, adaptado à regra atual do projeto.

## Regra que continua valendo

**Alterações vão direto na `main`, sem branch separada nem PR.**
Frontend publica pelo GitHub Pages a partir da `main`; backend pelo Render
também a partir da `main`. Nada aqui muda isso sem aprovação do Felipe.

## O que o CI faz (novo)

A cada push na `main` — e também em qualquer PR, se um dia ela existir — o
GitHub Actions roda o workflow `.github/workflows/ci.yml`:

- **Frontend:** sintaxe de todos os arquivos JS (`node --check`) e conferência
  de que todo link/arquivo local referenciado nos HTML/CSS existe
  (`scripts/verificar.mjs`, rodável localmente com `node scripts/verificar.mjs`).
- **Backend:** sintaxe de todos os JS + testes (`npm test`): hash de senha,
  token de sessão e smoke da API (sobe sem banco real e confere que vendas e
  criação de produto recusam quem não é gestor/admin).

O CI é um **sinal**, não um cadeado: ele não bloqueia push na `main` nem o
deploy. Se ficar vermelho, a correção vai direto na `main` em seguida,
como qualquer outra alteração. Acompanhar em
https://github.com/Domfelipe96/leaftech-frontend/actions e
https://github.com/Domfelipe96/leaftech-backend/actions

## Fluxo opcional com branch + PR (quando fizer sentido)

Para uma mudança grande ou arriscada, dá para usar o padrão do Football
Predict sem virar obrigação:

1. Atualizar a `main` local (`git pull`) e criar branch `feat/...` ou `fix/...`.
2. Abrir PR (rascunho enquanto estiver em andamento) — o template já traz o
   checklist; o CI roda sozinho na PR.
3. Só tirar de rascunho com CI verde e checklist completo com evidência.
4. Conferir conflitos com a `main` nova e comentários de revisão, corrigindo
   na mesma branch.
5. Merge na `main` dispara o deploy (Pages/Render); validar em produção no
   link oficial e registrar a evidência.

Tornar esse fluxo obrigatório (proteger a `main`, exigir PR/CI verde para
merge) é uma decisão separada, que só entra com aprovação explícita do Felipe.
