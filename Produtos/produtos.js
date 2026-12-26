let todosProdutos = [];
let categoriaSelecionada = 'Todos';
let termoBusca = '';
let ordenacaoSelecionada = 'nome';
let visualizacaoSelecionada = localStorage.getItem('leaftech-visualizacao-produtos') === 'resumida'
    ? 'resumida' : 'detalhada';
let produtoModal = null;
let ultimoFocoAntesModal = null;

const CAMINHO_IMAGEM = {
    "Banana": "../Imagens/banana.png",
    "Maçã": "../Imagens/maça.png",
    "Manjericão": "../Imagens/manjericao.png",
    "Hortelã": "../Imagens/hortela.png",
    "Batata": "../Imagens/batata.png",
    "Tomate": "../Imagens/tomate.png",
    "Alface": "../Imagens/alface.png",
    "Cenoura": "../Imagens/cenoura.png",
    "Laranja": "../Imagens/laranja.png",
    "Limão": "../Imagens/limao.png",
    "Abacaxi": "../Imagens/abacaxi.png",
    "Morango": "../Imagens/morango.png",
    "Cebola": "../Imagens/cebola.png",
    "Pimentão": "../Imagens/pimentao.png",
    "Couve": "../Imagens/couve.png",
    "Salsinha": "../Imagens/salsinha.png",
    "Alecrim": "../Imagens/alecrim.png",
    "Coentro": "../Imagens/coentro.png",
    "Cebolinha": "../Imagens/cebolinha.png",
    "Louro": "../Imagens/louro.png"
};

function imagemDoProduto(produto) {
    return CAMINHO_IMAGEM[produto.nome] || '../Imagens/logo.jpg';
}

function escaparHtml(texto) {
    return String(texto ?? '').replace(/[&<>"']/g, c => ({
        '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[c]));
}

function normalizarTexto(texto) {
    return (texto || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
}

function formatarPreco(valor) {
    return (valor ?? 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}
function textoEstoque(produto) {
    const estoque = produto.estoque ?? 0;
    if (estoque <= 0) return 'Esgotado';
    if (estoque <= 15) return `Últimas ${estoque} unidades`;
    return `${estoque} em estoque`;
}
function classeEstoque(produto) {
    const estoque = produto.estoque ?? 0;
    if (estoque <= 0) return 'esgotado';
    if (estoque <= 15) return 'baixo';
    return '';
}
function quantidadeNoCarrinho(produtoId) {
    const carrinho = JSON.parse(localStorage.getItem('carrinho')) || [];
    return carrinho.find(item => item.id === produtoId)?.quantidade || 0;
}
function controleProdutoHtml(produto) {
    const estoque = produto.estoque ?? 0;
    const quantidade = quantidadeNoCarrinho(produto._id);
    if (estoque <= 0) return '<button type="button" class="btn-adicionar" disabled>Esgotado</button>';
    if (quantidade <= 0) return `<button type="button" class="btn-adicionar add-to-cart" data-id="${produto._id}" aria-label="Adicionar ${escaparHtml(produto.nome)} ao carrinho">Adicionar</button>`;
    return `<div class="seletor-quantidade" aria-label="Quantidade de ${escaparHtml(produto.nome)} no carrinho">
        <button type="button" class="quantidade-menos" data-id="${produto._id}" aria-label="Diminuir quantidade de ${escaparHtml(produto.nome)}">−</button>
        <span class="quantidade-numero">${quantidade}</span>
        <button type="button" class="quantidade-mais" data-id="${produto._id}" aria-label="Aumentar quantidade de ${escaparHtml(produto.nome)}" ${quantidade >= estoque ? 'disabled' : ''}>+</button>
    </div>`;
}
function atualizarRotuloCarrinho() {
    const carrinho = JSON.parse(localStorage.getItem('carrinho')) || [];
    const unidades = carrinho.reduce((soma, item) => soma + (item.quantidade || 1), 0);
    document.querySelectorAll('header a').forEach(a => {
        if (a.href.includes('carrinho.html')) a.textContent = unidades > 0 ? `Carrinho (${unidades})` : 'Carrinho';
    });
}
function alterarQuantidadeCarrinho(produto, delta) {
    let carrinho = JSON.parse(localStorage.getItem('carrinho')) || [];
    const existente = carrinho.find(item => item.id === produto._id);
    if (!existente && delta > 0) {
        carrinho.push({ id: produto._id, nome: produto.nome, preco: produto.preco, quantidade: 1, estoque: produto.estoque, data: new Date().toISOString() });
    } else if (existente) {
        existente.quantidade = Math.min(produto.estoque ?? Infinity, (existente.quantidade || 1) + delta);
        existente.preco = produto.preco;
        existente.estoque = produto.estoque;
        if (existente.quantidade <= 0) carrinho = carrinho.filter(item => item.id !== produto._id);
    }
    localStorage.setItem('carrinho', JSON.stringify(carrinho));
    atualizarRotuloCarrinho();
    aplicarFiltros();
}
function configurarControlesProduto() {
    document.querySelectorAll('.add-to-cart').forEach(botao => botao.addEventListener('click', () => {
        const produto = todosProdutos.find(p => p._id === botao.dataset.id);
        if (produto) alterarQuantidadeCarrinho(produto, 1);
    }));
    document.querySelectorAll('.quantidade-mais').forEach(botao => botao.addEventListener('click', () => {
        const produto = todosProdutos.find(p => p._id === botao.dataset.id);
        if (produto) alterarQuantidadeCarrinho(produto, 1);
    }));
    document.querySelectorAll('.quantidade-menos').forEach(botao => botao.addEventListener('click', () => {
        const produto = todosProdutos.find(p => p._id === botao.dataset.id);
        if (produto) alterarQuantidadeCarrinho(produto, -1);
    }));
}

// Aplica categoria + busca juntos
function aplicarFiltros() {
    const termo = normalizarTexto(termoBusca.trim());
    const filtrados = todosProdutos.filter(p =>
        (categoriaSelecionada === 'Todos' || p.categoria === categoriaSelecionada) &&
        (!termo || normalizarTexto(p.nome).includes(termo) ||
         normalizarTexto(p.descricao).includes(termo) ||
         normalizarTexto(p.categoria).includes(termo)));
    const ordenados = [...filtrados].sort((a, b) => {
        if (ordenacaoSelecionada === 'menor-preco') return (a.preco ?? 0) - (b.preco ?? 0);
        if (ordenacaoSelecionada === 'maior-preco') return (b.preco ?? 0) - (a.preco ?? 0);
        return a.nome.localeCompare(b.nome, 'pt-BR');
    });
    exibirProdutos(ordenados);
}

function configurarBusca() {
    const campo = document.getElementById('busca-produtos');
    if (!campo) return;
    campo.addEventListener('input', () => {
        termoBusca = campo.value;
        aplicarFiltros();
    });
}

// Filtro por categoria (botões em formato de pílula)
function configurarFiltroCategorias() {
    document.querySelectorAll('.filtro-categoria').forEach(botao => {
        botao.addEventListener('click', () => {
            categoriaSelecionada = botao.dataset.categoria;
            document.querySelectorAll('.filtro-categoria').forEach(b => {
                b.classList.toggle('ativo', b === botao);
                b.setAttribute('aria-pressed', String(b === botao));
            });
            aplicarFiltros();
        });
    });
}

// Alternância entre visualização detalhada e resumida (só ícones/fotos)
function configurarVisualizacao() {
    document.querySelectorAll('.btn-visualizacao').forEach(botao => {
        const ativa = botao.dataset.visualizacao === visualizacaoSelecionada;
        botao.classList.toggle('ativo', ativa);
        botao.setAttribute('aria-pressed', String(ativa));
        botao.addEventListener('click', () => {
            visualizacaoSelecionada = botao.dataset.visualizacao;
            localStorage.setItem('leaftech-visualizacao-produtos', visualizacaoSelecionada);
            document.querySelectorAll('.btn-visualizacao').forEach(b => {
                const ehAtiva = b === botao;
                b.classList.toggle('ativo', ehAtiva);
                b.setAttribute('aria-pressed', String(ehAtiva));
            });
            // Se os produtos ainda estão carregando, só guarda a preferência:
            // obterProdutos renderiza já no modo escolhido ao chegar.
            if (todosProdutos.length > 0) aplicarFiltros();
        });
    });
}

function quantidadeModalValida() {
    const input = document.getElementById('modal-quantidade');
    const estoque = produtoModal?.estoque ?? 0;
    let quantidade = parseInt(input.value, 10);
    if (!Number.isFinite(quantidade) || quantidade < 1) quantidade = 1;
    if (estoque > 0) quantidade = Math.min(quantidade, estoque);
    input.value = quantidade;
    return quantidade;
}

// Tela de descrição aberta ao selecionar um ícone na visualização resumida
function abrirModalProduto(produto, origem) {
    produtoModal = produto;
    ultimoFocoAntesModal = origem || document.activeElement;
    const estoque = produto.estoque ?? 0;

    const imagem = document.getElementById('modal-produto-imagem');
    imagem.src = imagemDoProduto(produto);
    imagem.alt = `${produto.nome} fresco da Leaf Tech`;
    document.getElementById('modal-produto-nome').textContent = produto.nome;
    const categoria = document.getElementById('modal-produto-categoria');
    categoria.textContent = produto.categoria || '';
    categoria.hidden = !produto.categoria;
    document.getElementById('modal-produto-descricao').textContent =
        produto.descricao || 'Descrição não disponível.';
    document.getElementById('modal-produto-preco').textContent =
        formatarPreco(produto.preco);
    const seloEstoque = document.getElementById('modal-produto-estoque');
    seloEstoque.textContent = textoEstoque(produto);
    seloEstoque.className = `estoque-badge ${classeEstoque(produto)}`;

    const input = document.getElementById('modal-quantidade');
    input.value = 1;
    input.max = Math.max(estoque, 1);
    input.disabled = estoque <= 0;
    document.getElementById('modal-diminuir').disabled = estoque <= 0;
    document.getElementById('modal-aumentar').disabled = estoque <= 0;
    const adicionar = document.getElementById('modal-adicionar');
    adicionar.disabled = estoque <= 0;
    adicionar.textContent = estoque > 0 ? 'Adicionar ao Carrinho' : 'Esgotado';

    document.getElementById('produto-modal').hidden = false;
    document.body.classList.add('modal-aberto');
    document.querySelector('.produto-modal-fechar').focus();
}

function fecharModalProduto() {
    document.getElementById('produto-modal').hidden = true;
    document.body.classList.remove('modal-aberto');
    produtoModal = null;
    if (ultimoFocoAntesModal?.focus) ultimoFocoAntesModal.focus();
}

function configurarModalProduto() {
    document.querySelectorAll('[data-fechar-modal]').forEach(el =>
        el.addEventListener('click', fecharModalProduto));
    document.addEventListener('keydown', evento => {
        if (evento.key === 'Escape' && !document.getElementById('produto-modal').hidden) {
            fecharModalProduto();
        }
    });
    document.getElementById('modal-diminuir').addEventListener('click', () => {
        const input = document.getElementById('modal-quantidade');
        input.value = Math.max(1, (parseInt(input.value, 10) || 1) - 1);
    });
    document.getElementById('modal-aumentar').addEventListener('click', () => {
        const input = document.getElementById('modal-quantidade');
        const estoque = produtoModal?.estoque ?? 0;
        input.value = Math.min(estoque || 1, (parseInt(input.value, 10) || 1) + 1);
    });
    document.getElementById('modal-quantidade').addEventListener('change', quantidadeModalValida);
    document.getElementById('modal-adicionar').addEventListener('click', () => {
        if (!produtoModal || (produtoModal.estoque ?? 0) <= 0) return;
        adicionarAoCarrinho({
            id: produtoModal._id,
            nome: produtoModal.nome,
            preco: produtoModal.preco,
            quantidade: quantidadeModalValida(),
            estoque: produtoModal.estoque
        });
        fecharModalProduto();
        atualizarRotuloCarrinho();
        aplicarFiltros();
    });
}

// Função para exibir os produtos na página
function exibirProdutos(produtos) {
    const produtosLista = document.getElementById('produtos-lista');
    if (!produtosLista) return;
    produtosLista.innerHTML = '';
    produtosLista.classList.toggle('modo-resumido', visualizacaoSelecionada === 'resumida');
    produtosLista.classList.toggle('modo-detalhado', visualizacaoSelecionada !== 'resumida');

    if (produtos.length === 0) {
        produtosLista.innerHTML = '<p class="produtos-vazio">Nenhum produto encontrado para essa busca.</p>';
        return;
    }

    if (visualizacaoSelecionada === 'resumida') {
        produtos.forEach(produto => {
            const linha = document.createElement('article');
            linha.classList.add('produto-linha');
            linha.innerHTML = `
                <button type="button" class="produto-linha-abrir" aria-label="Ver descrição de ${escaparHtml(produto.nome)}">
                    <img src="${imagemDoProduto(produto)}" alt="" loading="lazy" width="512" height="512" />
                    <span class="produto-linha-textos">
                        <span class="produto-linha-nome">${escaparHtml(produto.nome)}</span>
                        <span class="produto-linha-meta">${escaparHtml(produto.categoria || '')} · ${textoEstoque(produto)}</span>
                    </span>
                </button>
                <span class="produto-linha-preco">${formatarPreco(produto.preco)}</span>
                ${controleProdutoHtml(produto)}
            `;
            linha.querySelector('.produto-linha-abrir').addEventListener('click', evento =>
                abrirModalProduto(produto, evento.currentTarget));
            produtosLista.appendChild(linha);
        });
        configurarControlesProduto();
        return;
    }

    produtos.forEach(produto => {
        const produtoItem = document.createElement('article');
        produtoItem.classList.add('product-item');
        produtoItem.innerHTML = `
            <button type="button" class="produto-abrir" aria-label="Ver descrição de ${escaparHtml(produto.nome)}">
                <span class="product-image"><img src="${imagemDoProduto(produto)}" alt="" loading="lazy" width="512" height="512" /></span>
                <span class="categoria-badge">${escaparHtml(produto.categoria || '')}</span>
                <span class="product-name">${escaparHtml(produto.nome)}</span>
                <span class="product-description">${escaparHtml(produto.descricao || 'Descrição não disponível.')}</span>
            </button>
            <div class="produto-rodape">
                <div class="produto-preco-estoque">
                    <span class="produto-preco">${formatarPreco(produto.preco)}</span>
                    <span class="estoque-badge ${classeEstoque(produto)}">${textoEstoque(produto)}</span>
                </div>
                ${controleProdutoHtml(produto)}
            </div>
        `;
        produtoItem.querySelector('.produto-abrir').addEventListener('click', evento =>
            abrirModalProduto(produto, evento.currentTarget));
        produtosLista.appendChild(produtoItem);
    });
    configurarControlesProduto();
}

// Função para adicionar um produto ao carrinho
function adicionarAoCarrinho(produto) {
    const carrinho = JSON.parse(localStorage.getItem('carrinho')) || [];
    // Mesmo produto não duplica: soma a quantidade no item que já existe.
    const existente = carrinho.find(item => item.id === produto.id);
    if (existente) {
        const novaQuantidade = (existente.quantidade || 1) + produto.quantidade;
        existente.quantidade = produto.estoque
            ? Math.min(novaQuantidade, produto.estoque)
            : novaQuantidade;
        existente.preco = produto.preco;
        if (produto.estoque) existente.estoque = produto.estoque;
    } else {
        carrinho.push({
            id: produto.id,
            nome: produto.nome,
            preco: produto.preco,
            quantidade: produto.quantidade,
            estoque: produto.estoque,
            data: new Date().toISOString()
        });
    }
    localStorage.setItem('carrinho', JSON.stringify(carrinho));

}

// Função para obter produtos da API
async function obterProdutos() {
    const produtosLista = document.getElementById('produtos-lista');
    // O servidor gratuito "dorme" sem uso e demora a acordar: tenta de novo
    // algumas vezes antes de mostrar erro.
    for (let tentativa = 1; tentativa <= 5; tentativa++) {
        try {
            if (produtosLista) {
                produtosLista.innerHTML = tentativa === 1
                    ? '<p class="produtos-carregando">Carregando a loja… o servidor pode levar alguns segundos para acordar.</p>'
                    : '<p class="produtos-carregando">Acordando o servidor, só um instante...</p>';
            }
            const response = await fetch(`${API_BASE_URL}/produtos`, { method: 'GET' });
            if (!response.ok) throw new Error(`Erro: ${response.status}`);

            todosProdutos = await response.json();
            const status = document.getElementById('loja-status');
            if (status) status.textContent = `${todosProdutos.length} produtos · catálogo atualizado`;
            configurarFiltroCategorias();
            configurarBusca();
            aplicarFiltros();
            return;
        } catch (error) {
            console.error(`Tentativa ${tentativa} falhou:`, error);
            if (tentativa < 5) await new Promise(r => setTimeout(r, 5000));
        }
    }
    if (produtosLista) {
        produtosLista.innerHTML = '<div class="produtos-erro"><p>Erro ao carregar os produtos. Verifique sua conexão.</p><button type="button" class="btn-adicionar" onclick="location.reload()">Tentar de novo</button></div>';
    }
}

// Executa a função assim que a página for carregada
document.addEventListener('DOMContentLoaded', () => {
    configurarVisualizacao();
    document.getElementById('ordenacao-produtos')?.addEventListener('change', evento => {
        ordenacaoSelecionada = evento.target.value;
        if (todosProdutos.length > 0) aplicarFiltros();
    });
    configurarModalProduto();
    obterProdutos();
});
