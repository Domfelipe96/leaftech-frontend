function escaparHtml(texto) {
    return String(texto == null ? '' : texto).replace(/[&<>"']/g, (c) => (
        { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
async function createSale(clienteId, produtosComQuantidade, endereco, formaPagamento) {
    try {
        console.log(produtosComQuantidade);
        // Conta única: o pedido é criado com o token da sessão (o servidor
        // identifica o cliente pelo token, igual no espaço Leaf Tech).
        const response = await fetch(`${API_BASE_URL}/vendas`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                Authorization: 'Bearer ' + localStorage.getItem('tokenSessao'),
            },
            body: JSON.stringify({
                cliente: clienteId,
                produtos: produtosComQuantidade,
                endereco: endereco,
                forma_pagamento: formaPagamento
            }),
        });

        const resultado = await response.json().catch(() => ({}));
        if (!response.ok) {
            const erro = new Error(resultado.message || `Erro: ${response.status}`);
            erro.documentoPendente = Boolean(resultado.documento_pendente);
            erro.sessaoExpirada = response.status === 401;
            throw erro;
        }
        return resultado;

        console.log(JSON.stringify({
            cliente: clienteId,
            produtos: produtosComQuantidade,
            endereco: endereco
        }))
       // alert('Venda registrada com sucesso!');
    } catch (error) {
        console.error('Erro ao registrar a venda:', error);
        throw error;
    }
}

function updateItemQuantity(index, quantityChange) {
    const carrinho = JSON.parse(localStorage.getItem('carrinho')) || [];
    const item = carrinho[index];

    // Atualiza a quantidade do item, garantindo que não seja menor que 1
    item.quantidade = Math.max(1, item.quantidade + quantityChange);
    if (item.estoque) item.quantidade = Math.min(item.quantidade, item.estoque);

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
        cartItemsDiv.innerHTML = '<div class="carrinho-vazio"><p>O carrinho está vazio.</p><a class="continuar-comprando" href="../Produtos/produtos.html">Ver produtos</a></div>';
        cartTotalDiv.innerHTML = '<div class="resumo-linha"><span>Itens</span><strong>0 unidade(s)</strong></div><div class="resumo-linha resumo-total"><span>Total</span><strong>R$ 0,00</strong></div>';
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
            <img class="cart-item-foto" src="${imagemProduto}" alt="" />
            <div class="cart-item-info">
                <h3>${escaparHtml(item.nome)}</h3>
                <p>R$ ${preco.toFixed(2).replace('.', ',')} × ${quantidade} = <strong>R$ ${(preco * quantidade).toFixed(2).replace('.', ',')}</strong></p>
                ${item.estoque && quantidade >= item.estoque ? `<p class="cart-estoque-aviso">Só restam ${item.estoque} em estoque.</p>` : ''}
                <button class="remover-item" onclick="removeItem(${index})">Remover</button>
            </div>
            <div class="quantity-controls">
                <button onclick="updateItemQuantity(${index}, -1)" aria-label="Diminuir quantidade de ${escaparHtml(item.nome)}">−</button>
                <span class="quantidade-atual">${quantidade}</span>
                <button onclick="updateItemQuantity(${index}, 1)" aria-label="Aumentar quantidade de ${escaparHtml(item.nome)}" ${item.estoque && quantidade >= item.estoque ? 'disabled' : ''}>+</button>
            </div>
        `;
        cartItemsDiv.appendChild(itemDiv);
        total += preco * quantidade; // Calcula o total com a quantidade
    });

    // Exibe o total do carrinho
    const unidades = carrinho.reduce((soma, item) => soma + (item.quantidade || 1), 0);
    cartTotalDiv.innerHTML = `<div class="resumo-linha"><span>Itens</span><strong>${unidades} unidade(s)</strong></div><div class="resumo-linha resumo-total"><span>Total</span><strong>R$ ${total.toFixed(2).replace('.', ',')}</strong></div>`;
    document.querySelectorAll('header a').forEach(a => {
        if (a.href.includes('carrinho.html')) a.textContent = unidades > 0 ? `Carrinho (${unidades})` : 'Carrinho';
    });
}

function removeItem(index) {
    const carrinho = JSON.parse(localStorage.getItem('carrinho')) || [];
    carrinho.splice(index, 1); // Remove o item na posição indicada
    localStorage.setItem('carrinho', JSON.stringify(carrinho)); // Atualiza o localStorage
    showCartItems(); // Atualiza a exibição do carrinho
}

let dadosCadastro = null;

function alternarIeRgLeaf() {
    const tipo = document.getElementById('tipoDocumento').value;
    document.getElementById('inscricaoEstadual').hidden = tipo !== 'CNPJ';
    document.getElementById('rg').hidden = tipo !== 'CPF';
}
function preencherEnderecoLeaf(endereco) {
    if (!endereco) return;
    const mapa = { endRua: endereco.rua, endNumero: endereco.numero, endComplemento: endereco.complemento,
        endBairro: endereco.bairro, endCidade: endereco.cidade, endCep: endereco.cep };
    Object.keys(mapa).forEach(function (id) {
        if (mapa[id]) document.getElementById(id).value = mapa[id];
    });
    if (endereco.estado) document.getElementById('endEstado').value = endereco.estado;
}
function dadosCompletarLeaf(tipo) {
    return {
        inscricao_estadual: tipo === 'CNPJ' ? (document.getElementById('inscricaoEstadual').value.trim() || 'ISENTO') : undefined,
        rg: tipo === 'CPF' ? document.getElementById('rg').value.trim() : undefined,
        endereco: {
            rua: document.getElementById('endRua').value.trim(),
            numero: document.getElementById('endNumero').value.trim(),
            complemento: document.getElementById('endComplemento').value.trim(),
            bairro: document.getElementById('endBairro').value.trim(),
            cidade: document.getElementById('endCidade').value.trim(),
            estado: document.getElementById('endEstado').value,
            cep: document.getElementById('endCep').value.replace(/\D/g, ''),
        },
    };
}

let ultimaDanfe = null;

function textoEnderecoCarrinho(endereco) {
    if (!endereco) return 'Endereço não informado';
    return [[endereco.rua, endereco.numero].filter(Boolean).join(', '), endereco.bairro,
        [endereco.cidade, endereco.estado].filter(Boolean).join(' - '),
        endereco.cep ? 'CEP ' + endereco.cep : ''].filter(Boolean).join(' · ') || 'Endereço não informado';
}

async function carregarResumoCadastro() {
    const token = localStorage.getItem('tokenSessao');
    const resumo = document.getElementById('resumo-dados');
    if (!token) {
        resumo.textContent = 'Faça login para ver os dados do cadastro e finalizar o pedido.';
        return null;
    }
    try {
        const response = await fetch(`${API_BASE_URL}/meu-perfil`, {
            headers: { Authorization: 'Bearer ' + token },
        });
        if (!response.ok) throw new Error('Erro ao carregar cadastro');
        const dados = await response.json();
        dadosCadastro = dados;
        const cliente = dados.cliente || {};
        const pessoais = cliente.dados_pessoais || {};
        const documento = dados.documento;
        resumo.textContent =
            (cliente.nome || pessoais.nome || 'Cliente') +
            ' · ' + (documento ? documento.tipo + ' ' + documento.numero : 'Documento não informado (opcional)') +
            ' · ' + (pessoais.email || '-') +
            ' · ' + (pessoais.telefone || 'Telefone não informado') +
            ' · ' + textoEnderecoCarrinho(cliente.endereco);
        document.getElementById('completar-documento').hidden = Boolean(documento);
        preencherEnderecoLeaf(cliente.endereco);
        return dados;
    } catch (error) {
        resumo.textContent = 'Não foi possível carregar os dados do cadastro agora. Tente novamente em alguns segundos.';
        return null;
    }
}

async function salvarDocumento() {
    const tipo = document.getElementById('tipoDocumento').value;
    const numero = document.getElementById('numeroDocumento').value;
    if (!LeafDocumento.documentoValido(tipo, numero)) {
        alert('Informe um ' + tipo + ' válido.');
        return false;
    }
    const response = await fetch(`${API_BASE_URL}/meu-documento`, {
        method: 'PATCH',
        headers: {
            'Content-Type': 'application/json',
            Authorization: 'Bearer ' + localStorage.getItem('tokenSessao'),
        },
        body: JSON.stringify({ tipo_documento: tipo, numero_documento: LeafDocumento.digitos(numero), ...dadosCompletarLeaf(tipo) }),
    });
    const resultado = await response.json().catch(() => ({}));
    if (!response.ok) {
        alert(resultado.message || 'Não foi possível salvar o documento.');
        return false;
    }
    await carregarResumoCadastro();
    alert('Documento salvo no seu cadastro!');
    return true;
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
    if (!dadosCadastro) await carregarResumoCadastro();
    // Demonstração: documento opcional, finalizar sem ele é permitido.

    const produtosComQuantidade = carrinho.map(item => ({
        id: item.id,
        quantidade: item.quantidade || 1
    }));

    let resultado;
    try {
        resultado = await createSale(clienteId, produtosComQuantidade, endereco, paymentMethod);
    } catch (error) {
        if (error.documentoPendente) {
            document.getElementById('completar-documento').hidden = false;
            alert(error.message);
        } else if (error.sessaoExpirada) {
            alert('Sua sessão expirou. Faça login de novo para finalizar a compra — o carrinho continua salvo.');
        } else {
            alert('Não foi possível registrar o pedido. Tente novamente.');
        }
        return;
    }

    localStorage.removeItem('carrinho');
    showCartItems();
    document.getElementById('qr-pix').hidden = true;
    const btnFinalizar = document.getElementById('finalizar-pedido');
    btnFinalizar.disabled = true;
    btnFinalizar.textContent = 'Pedido finalizado ✅';
    ultimaDanfe = resultado.danfe || null;
    const secao = document.getElementById('pedido-confirmado');
    secao.hidden = false;
    const cliente = (ultimaDanfe && ultimaDanfe.cliente) || {};
    document.getElementById('confirmacao-dados').textContent =
        'Pedido registrado para ' + (cliente.nome || 'você') +
        (cliente.documento ? ' (' + cliente.documento.tipo + ' ' + cliente.documento.numero + ')' : '') +
        '. Baixe a DANFE fictícia em PDF ou acompanhe a entrega.';
    secao.scrollIntoView({ behavior: 'smooth', block: 'center' });
    if (ultimaDanfe) LeafDanfe.baixar(ultimaDanfe);
}

document.addEventListener('DOMContentLoaded', () => {
    if (window.location.pathname.includes('carrinho.html')) {
        showCartItems();
        LeafDocumento.ligarCampos(
            document.getElementById('tipoDocumento'),
            document.getElementById('numeroDocumento'));
        document.getElementById('tipoDocumento').addEventListener('change', alternarIeRgLeaf);
        alternarIeRgLeaf();
        carregarResumoCadastro();
        document.getElementById('salvar-documento').addEventListener('click', salvarDocumento);
        document.getElementById('finalizar-pedido').addEventListener('click', finalizeOrder);
        const alternarQrPix = () => {
            document.getElementById('qr-pix').hidden =
                document.getElementById('payment-method').value !== 'pix';
        };
        document.getElementById('payment-method').addEventListener('change', alternarQrPix);
        alternarQrPix();
        document.getElementById('esvaziar-carrinho').addEventListener('click', () => {
            document.getElementById('confirmar-esvaziar').hidden = false;
            document.getElementById('esvaziar-carrinho').hidden = true;
        });
        document.getElementById('manter-carrinho').addEventListener('click', () => {
            document.getElementById('confirmar-esvaziar').hidden = true;
            document.getElementById('esvaziar-carrinho').hidden = false;
        });
        document.getElementById('esvaziar-mesmo').addEventListener('click', () => {
            localStorage.removeItem('carrinho');
            document.getElementById('confirmar-esvaziar').hidden = true;
            document.getElementById('esvaziar-carrinho').hidden = false;
            showCartItems();
            document.querySelectorAll('header a').forEach(a => {
                if (a.href.includes('carrinho.html')) a.textContent = 'Carrinho';
            });
        });
        document.getElementById('baixar-danfe').addEventListener('click', () => {
            if (ultimaDanfe) LeafDanfe.baixar(ultimaDanfe);
        });
        document.getElementById('acompanhar-entrega').addEventListener('click', () => {
            window.location.href = '../Delivery/delivery.html';
        });
    }
});
