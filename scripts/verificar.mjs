// Verificações do CI do frontend (sem dependências, só Node 22).
// 1) Sintaxe de todos os arquivos .js do projeto (node --check).
// 2) Referências locais dos HTML/CSS (href/src/url) apontam para arquivos que existem.
// 3) sitemap.xml e robots.txt presentes.
// 4) Site público é só loja de cliente: nenhuma área de gestão
//    (página, link, script ou estilo) pode voltar para cá.
import { execFileSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const raiz = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const ignorar = new Set(['.git', 'node_modules', '.github']);
const arquivos = [];

function coletar(dir) {
  for (const nome of readdirSync(dir)) {
    if (ignorar.has(nome)) continue;
    const caminho = join(dir, nome);
    if (statSync(caminho).isDirectory()) coletar(caminho);
    else arquivos.push(caminho);
  }
}
coletar(raiz);

const erros = [];
const js = arquivos.filter((a) => a.endsWith('.js'));
for (const arquivo of js) {
  try {
    execFileSync(process.execPath, ['--check', arquivo], { stdio: 'pipe' });
  } catch (e) {
    erros.push(`Sintaxe inválida em ${arquivo.slice(raiz.length + 1)}:\n${e.stderr}`);
  }
}

function referenciaLocal(ref) {
  if (!ref || ref.startsWith('#')) return null;
  if (/^(https?:)?\/\//i.test(ref) || /^(mailto:|tel:|data:|javascript:)/i.test(ref)) return null;
  const limpa = decodeURIComponent(ref.split('#')[0].split('?')[0]);
  return limpa || null;
}

let referencias = 0;
for (const arquivo of arquivos.filter((a) => a.endsWith('.html') || a.endsWith('.css'))) {
  const texto = readFileSync(arquivo, 'utf8');
  const refs = arquivo.endsWith('.html')
    ? [...texto.matchAll(/(?:href|src)\s*=\s*["']([^"']+)["']/gi)].map((m) => m[1])
    : [...texto.matchAll(/url\(\s*["']?([^"')]+)["']?\s*\)/gi)].map((m) => m[1]);
  for (const ref of refs) {
    const local = referenciaLocal(ref.trim());
    if (!local) continue;
    referencias += 1;
    const destino = local.startsWith('/')
      ? join(raiz, local)
      : resolve(dirname(arquivo), local);
    if (!existsSync(destino)) {
      erros.push(`${arquivo.slice(raiz.length + 1)} referencia "${ref}", que não existe.`);
    }
  }
}

for (const arquivo of arquivos.filter((a) => /\.(html|js|css)$/.test(a))) {
  const texto = readFileSync(arquivo, 'utf8');
  if (/dashboard|gestor/i.test(texto)) {
    erros.push(`${arquivo.slice(raiz.length + 1)} menciona área de gestão; ela não existe no site público.`);
  }
}
if (existsSync(join(raiz, 'Dashboard'))) {
  erros.push('Pasta Dashboard/ presente; a gestão não fica no site público.');
}

for (const obrigatorio of ['index.html', 'sitemap.xml', 'robots.txt']) {
  if (!existsSync(join(raiz, obrigatorio))) erros.push(`Arquivo obrigatório ausente: ${obrigatorio}`);
}

if (erros.length) {
  console.error(`✗ ${erros.length} problema(s):\n- ${erros.join('\n- ')}`);
  process.exit(1);
}
console.log(`✓ ${js.length} arquivos JS com sintaxe válida; ${referencias} referências locais conferidas; sitemap/robots presentes.`);
