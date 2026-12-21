async function createSale(clienteId, produtosComQuantidade, endereco, formaPagamento) {
    try {
        console.log(produtosComQuantidade);
        const response = await fetch(`${API_BASE_URL}/vendas`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                cliente: clienteId,
                produtos: produtosComQuantidade,
                endereco: endereco,
                forma_pagamento: formaPagamento
            }),
        });

        if (!response.ok) throw new Error(`Erro: ${response.status}`);
        return true;

        console.log(JSON.stringify({
            cliente: clienteId,
            produtos: produtosComQuantidade,
            endereco: endereco
        }))
       // alert('Venda registrada com sucesso!');
    } catch (error) {
        console.error('Erro ao registrar a venda:', error);
        return false;
    }
}

function updateItemQuantity(index, quantityChange) {
    const carrinho = JSON.parse(localStorage.getItem('carrinho')) || [];
    const item = carrinho[index];

    // Atualiza a quantidade do item, garantindo que não seja menor que 1
    item.quantidade = Math.max(1, item.quantidade + quantityChange);

    // Atualiza o carrinho no localStorage
    localStorage.setItem('carrinho', JSON.stringify(carrinho));

    // Atualiza a exibição do carrinho
    showCartItems();
}

// Junta itens repetidos do mesmo produto somando as quantidades
// (carrinhos antigos podiam ter o mesmo produto em várias linhas).
function agruparCarrinho() {
    const carrinho = JSON.parse(localStorage.getItem('carrinho')) || [];
    const agrupado = [];
    for (const item of carrinho) {
        const existente = agrupado.find(i => i.id === item.id);
        if (existente) {
            existente.quantidade = (existente.quantidade || 1) + (item.quantidade || 1);
            if (existente.estoque) {
                existente.quantidade = Math.min(existente.quantidade, existente.estoque);
            }
        } else {
            agrupado.push({ ...item });
        }
    }
    localStorage.setItem('carrinho', JSON.stringify(agrupado));
    return agrupado;
}

function showCartItems() {
    const cartItemsDiv = document.getElementById('cart-items');
    const cartTotalDiv = document.getElementById('cart-total');
    const carrinho = agruparCarrinho();

    // Limpa o conteúdo existente
    cartItemsDiv.innerHTML = '';

    if (carrinho.length === 0) {
        cartItemsDiv.innerHTML = "<p>O carrinho está vazio.</p>";
        cartTotalDiv.innerHTML = "";
        return;
    }

    let total = 0;

    // Mapeamento das imagens para os produtos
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

    // Exibe os itens do carrinho com a quantidade
    carrinho.forEach((item, index) => {
        const preco = parseFloat(item.preco); // Converte o preço para número
        const quantidade = item.quantidade || 1; // Usa 1 se a quantidade não estiver definida

        // Obtém a imagem do produto com base no nome
        const imagemProduto = caminhoImagem[item.nome] || '../Imagens/logo.jpg'; // Imagem padrão se não encontrar

        // Exibe a quantidade e o valor total por item
        const itemDiv = document.createElement('div');
        itemDiv.classList.add('cart-item');
        itemDiv.innerHTML = `
            <div class="cart-item-topo">
                <div class="product-image">
                    <img src="${imagemProduto}" alt="${item.nome}" />
                </div>
                <div class="cart-item-info">
                    <h3>${item.nome}</h3>
                    <p>R$ ${preco.toFixed(2)} x ${quantidade} = R$ ${(preco * quantidade).toFixed(2)}</p>
                </div>
            </div>
            <div class="cart-item-acoes">
                <div class="quantity-controls">
                    <button onclick="updateItemQuantity(${index}, -1)" aria-label="Diminuir quantidade">-</button>
                    <span class="quantidade-atual">${quantidade}</span>
                    <button onclick="updateItemQuantity(${index}, 1)" aria-label="Aumentar quantidade">+</button>
                </div>
                <button class="remover-item" onclick="removeItem(${index})">Remover</button>
            </div>
        `;
        cartItemsDiv.appendChild(itemDiv);
        total += preco * quantidade; // Calcula o total com a quantidade
    });

    // Exibe o total do carrinho
    cartTotalDiv.innerHTML = `<h3>Total: R$ ${total.toFixed(2)}</h3>`;
}

function removeItem(index) {
    const carrinho = JSON.parse(localStorage.getItem('carrinho')) || [];
    carrinho.splice(index, 1); // Remove o item na posição indicada
    localStorage.setItem('carrinho', JSON.stringify(carrinho)); // Atualiza o localStorage
    showCartItems(); // Atualiza a exibição do carrinho
}

async function finalizeOrder() {
    agruparCarrinho();
    const paymentMethod = document.getElementById('payment-method').value;
    const carrinho = JSON.parse(localStorage.getItem('carrinho')) || [];
    const clienteId = localStorage.getItem('idCliente');
    const endereco = localStorage.getItem('clienteEndereco');

    if (carrinho.length === 0) {
        alert("O carrinho está vazio!");
        return;
    }

    // Extrai os IDs dos produtos e as quantidades do carrinho
    const produtosComQuantidade = carrinho.map(item => ({
        id: item.id,
        quantidade: item.quantidade || 1 // Garante que a quantidade seja enviada
    }));

    // Registra a venda na API e só avança depois da confirmação,
    // para o redirecionamento não cancelar o registro.
    const vendaRegistrada = await createSale(clienteId, produtosComQuantidade, endereco, paymentMethod);
    if (!vendaRegistrada) {
        alert('Não foi possível registrar o pedido. Tente novamente.');
        return;
    }

    // Após o registro, salva informações locais (opcional)
    const totalOrderValue = carrinho.reduce((acc, item) => acc + parseFloat(item.preco) * (item.quantidade || 1), 0);
    const purchaseData = {
        items: carrinho,
        paymentMethod,
        date: new Date()
    };

    let allSales = JSON.parse(localStorage.getItem('todasVendas')) || [];
    allSales.push(purchaseData);

    localStorage.setItem('todasVendas', JSON.stringify(allSales));

    let totalRevenue = JSON.parse(localStorage.getItem('totalRevenue')) || 0;
    totalRevenue += totalOrderValue;
    localStorage.setItem('totalRevenue', JSON.stringify(totalRevenue));

    localStorage.removeItem('carrinho');

    alert('Pedido finalizado com sucesso!');
    window.location.href = '../Delivery/delivery.html'; // Redireciona para a página delivery.html
}

document.addEventListener('DOMContentLoaded', () => {
    if (window.location.pathname.includes('carrinho.html')) {
        showCartItems();
        document.getElementById('finalizar-pedido').addEventListener('click', finalizeOrder);
    }
});
