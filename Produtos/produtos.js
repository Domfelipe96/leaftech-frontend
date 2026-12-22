let todosProdutos = [];
let categoriaSelecionada = 'Todos';
let termoBusca = '';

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

// Função para exibir os produtos na página
function exibirProdutos(produtos) {
    const produtosLista = document.getElementById('produtos-lista');

    if (!produtosLista) {
        console.error("Elemento 'produtos-lista' não encontrado no HTML.");
        return;
    }

    // Limpa a lista antes de exibir os produtos
    produtosLista.innerHTML = '';

    if (produtos.length === 0) {
        produtosLista.innerHTML = '<p>Nenhum produto encontrado para essa busca.</p>';
        return;
    }

    // Itera sobre os produtos e cria o HTML para cada produto
    produtos.forEach(produto => {
        const produtoItem = document.createElement('div');
        produtoItem.classList.add('product-item');

        // Definir caminho da imagem diretamente no código
        const caminhoImagem = {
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

        // Usando o nome do produto para buscar o caminho da imagem
        const imagemProduto = caminhoImagem[produto.nome] || '../Imagens/logo.jpg';  // imagem padrão se o nome não corresponder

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
document.addEventListener('DOMContentLoaded', obterProdutos);
