let todosProdutos = [];
let categoriaSelecionada = 'Todos';
let termoBusca = '';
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

// Aplica categoria + busca juntos
function aplicarFiltros() {
    const termo = normalizarTexto(termoBusca.trim());
    const filtrados = todosProdutos.filter(p =>
        (categoriaSelecionada === 'Todos' || p.categoria === categoriaSelecionada) &&
        (!termo || normalizarTexto(p.nome).includes(termo) ||
         normalizarTexto(p.descricao).includes(termo) ||
         normalizarTexto(p.categoria).includes(termo)));
    exibirProdutos(filtrados);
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
            document.querySelectorAll('.filtro-categoria').forEach(b =>
                b.classList.toggle('ativo', b === botao));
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
        `R$ ${(produto.preco ?? 0).toFixed(2)}`;
    const seloEstoque = document.getElementById('modal-produto-estoque');
    seloEstoque.textContent = estoque > 0 ? `Em estoque: ${estoque}` : 'Esgotado';
    seloEstoque.classList.toggle('esgotado', estoque <= 0);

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
    });
}

// Função para exibir os produtos na página
function exibirProdutos(produtos) {
    const produtosLista = document.getElementById('produtos-lista');

    if (!produtosLista) {
        console.error("Elemento 'produtos-lista' não encontrado no HTML.");
        return;
    }

    // Limpa a lista antes de exibir os produtos
    produtosLista.innerHTML = '';
    produtosLista.classList.toggle('modo-resumido', visualizacaoSelecionada === 'resumida');

    if (produtos.length === 0) {
        produtosLista.innerHTML = '<p class="produtos-vazio">Nenhum produto encontrado para essa busca.</p>';
        return;
    }

    // Visualização resumida: só ícone/foto (com o nome embaixo para identificar);
    // selecionar abre a tela de descrição com quantidade e carrinho.
    if (visualizacaoSelecionada === 'resumida') {
        produtos.forEach(produto => {
            const icone = document.createElement('button');
            icone.type = 'button';
            icone.classList.add('produto-icone');
            icone.setAttribute('aria-label', `Ver descrição de ${produto.nome}`);
            icone.innerHTML = `
                <span class="produto-icone-foto">
                    <img src="${imagemDoProduto(produto)}" alt="" loading="lazy" width="512" height="512" />
                    ${(produto.estoque ?? 0) > 0 ? '' : '<span class="produto-icone-esgotado">Esgotado</span>'}
                </span>
                <span class="produto-icone-nome">${escaparHtml(produto.nome)}</span>
            `;
            icone.addEventListener('click', () => abrirModalProduto(produto, icone));
            produtosLista.appendChild(icone);
        });
        return;
    }

    // Itera sobre os produtos e cria o HTML para cada produto
    produtos.forEach(produto => {
        const produtoItem = document.createElement('div');
        produtoItem.classList.add('product-item');
        const imagemProduto = imagemDoProduto(produto);

        produtoItem.innerHTML = `
            <div class="product-image">
                <img src="${imagemProduto}" alt="${produto.nome} fresco da Leaf Tech" loading="lazy" width="512" height="512" />
            </div>
            <div class="product-details">
                <h2 class="product-name">${produto.nome}</h2>
                ${produto.categoria ? `<span class="categoria-badge">${produto.categoria}</span>` : ''}
                <p class="product-description">${produto.descricao || 'Descrição não disponível.'}</p>
                <p>R$ ${produto.preco?.toFixed(2) || '0.00'}</p>
                ${(produto.estoque ?? 0) > 0
                    ? `<span class="estoque-badge">Em estoque: ${produto.estoque}</span>`
                    : '<span class="estoque-badge esgotado">Esgotado</span>'}
                <div class="quantity-selector">
                    <button class="btn decrease-quantity" data-id="${produto._id}" data-action="decrease">-</button>
                    <input type="number" class="quantity-input" value="1" min="1" max="${produto.estoque ?? 1}" data-id="${produto._id}" />
                    <button class="btn increase-quantity" data-id="${produto._id}" data-action="increase">+</button>
                </div>
                <button class="btn add-to-cart" data-id="${produto._id}" data-nome="${produto.nome}" data-preco="${produto.preco}" data-estoque="${produto.estoque ?? 0}" ${(produto.estoque ?? 0) > 0 ? '' : 'disabled'}>${(produto.estoque ?? 0) > 0 ? 'Adicionar ao Carrinho' : 'Esgotado'}</button>
            </div>
        `;

        produtosLista.appendChild(produtoItem);
    });

    // Adiciona eventos aos botões de quantidade e "Adicionar ao Carrinho"
    configurarBotoesCarrinho();
    configurarBotoesQuantidade();
}

// Função para configurar os eventos dos botões de adicionar ao carrinho
function configurarBotoesCarrinho() {
    document.querySelectorAll('.add-to-cart').forEach(button => {
        button.addEventListener('click', () => {
            const produtoId = button.getAttribute('data-id');
            const produtoNome = button.getAttribute('data-nome');
            const produtoPreco = button.getAttribute('data-preco');
            const quantidade = document.querySelector(`.quantity-input[data-id="${produtoId}"]`).value;

            adicionarAoCarrinho({ id: produtoId, nome: produtoNome, preco: produtoPreco, quantidade: parseInt(quantidade), estoque: parseInt(button.getAttribute('data-estoque')) || null });
        });
    });
}

// Função para configurar os botões de quantidade (+ e -)
function configurarBotoesQuantidade() {
    document.querySelectorAll('.increase-quantity').forEach(button => {
        button.addEventListener('click', () => {
            const input = document.querySelector(`.quantity-input[data-id="${button.getAttribute('data-id')}"]`);
            const maximo = parseInt(input.max) || Infinity;
            if (parseInt(input.value) < maximo) input.value = parseInt(input.value) + 1;
        });
    });

    document.querySelectorAll('.decrease-quantity').forEach(button => {
        button.addEventListener('click', () => {
            const input = document.querySelector(`.quantity-input[data-id="${button.getAttribute('data-id')}"]`);
            if (parseInt(input.value) > 1) {
                input.value = parseInt(input.value) - 1;
            }
        });
    });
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

    alert("Produto foi adicionado ao carrinho!");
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
                    ? '<p>Carregando produtos...</p>'
                    : '<p>Acordando o servidor, só um instante...</p>';
            }
            const response = await fetch(`${API_BASE_URL}/produtos`, { method: 'GET' });
            if (!response.ok) throw new Error(`Erro: ${response.status}`);

            todosProdutos = await response.json();
            configurarFiltroCategorias();
            configurarBusca();
            exibirProdutos(todosProdutos); // Exibe os produtos na página
            return;
        } catch (error) {
            console.error(`Tentativa ${tentativa} falhou:`, error);
            if (tentativa < 5) await new Promise(r => setTimeout(r, 5000));
        }
    }
    if (produtosLista) {
        produtosLista.innerHTML = '<p>Erro ao carregar os produtos. Verifique sua conexão e recarregue a página.</p>';
    }
}

// Executa a função assim que a página for carregada
document.addEventListener('DOMContentLoaded', () => {
    configurarVisualizacao();
    configurarModalProduto();
    obterProdutos();
});
