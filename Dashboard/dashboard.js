// Função para carregar os dados de vendas

// Busca as vendas da API; localStorage só como reserva se a API falhar.
async function buscarVendas() {
    try {
        const token = localStorage.getItem('tokenSessao');
        const response = await fetch(`${API_BASE_URL}/vendas`, {
            headers: token ? { Authorization: `Bearer ${token}` } : {},
        });
        if (!response.ok) throw new Error('API indisponível');
        const vendas = await response.json();
        return vendas.map(venda => {
            const itens = (venda.itens && venda.itens.length)
                ? venda.itens.filter(i => i.produto).map(i => ({ nome: i.produto.nome, preco: i.produto.preco, quantidade: i.quantidade || 1 }))
                : (venda.produtos || []).map(p => ({ nome: p.nome, preco: p.preco, quantidade: 1 }));
            return {
                id: venda._id,
                status: venda.status || 'recebido',
                items: itens,
                paymentMethod: venda.forma_pagamento || 'Não informado',
                date: venda.createdAt || null,
                total: venda.valor_total
            };
        });
    } catch (error) {
        return JSON.parse(localStorage.getItem('todasVendas')) || [];
    }
}

async function loadSalesData() {
    const allSales = await buscarVendas();
    let totalRevenue = 0; // Inicializa a variável para a receita total

    // Limpa a lista antes de carregar
    const salesList = document.getElementById('sales-list');
    salesList.innerHTML = '';

    allSales.forEach(sale => {
        // Calcula o total de cada venda
        const saleTotal = sale.total != null ? sale.total : sale.items.reduce((acc, item) => acc + parseFloat(item.preco) * (item.quantidade || 1), 0);
        totalRevenue += saleTotal; // Soma o total de cada venda ao total geral

        // Exibe os produtos da venda como uma lista
        const products = sale.items.map(item => `${item.nome}`).join(', ');

        // Adiciona as informações da venda ao dashboard
        const row = document.createElement('tr');
        const rotulos = { recebido:'Pedido recebido', preparando:'Preparando', saiu_para_entrega:'Saiu para entrega', entregue:'Entregue', cancelado:'Cancelado' };
        row.innerHTML = `
            <td>${products}</td>
            <td>R$ ${saleTotal.toFixed(2)}</td>
            <td>${sale.date ? new Date(sale.date).toLocaleString() : '—'}</td>
            <td>${sale.paymentMethod || 'Não informado'}</td>
            <td>${sale.id ? `<select class="select-status" data-venda="${sale.id}" aria-label="Status do pedido">${Object.entries(rotulos).map(([v,r]) => `<option value="${v}" ${v===sale.status?'selected':''}>${r}</option>`).join('')}</select>` : '—'}</td>
        `;
        salesList.appendChild(row);
    });

    // Atualiza o resumo de vendas
    document.getElementById('total-sales').textContent = allSales.length; // Total de vendas
    document.getElementById('total-revenue').textContent = `R$ ${totalRevenue.toFixed(2)}`; // Receita total calculada
}

// Carregar as vendas quando a página for aberta
document.addEventListener('DOMContentLoaded', loadSalesData);


// Status do pedido: gestor altera, cliente acompanha no Meu Perfil.
document.addEventListener('change', async (event) => {
    const select = event.target.closest('.select-status');
    if (!select) return;
    const token = localStorage.getItem('tokenSessao');
    select.disabled = true;
    try {
        const response = await fetch(`${API_BASE_URL}/vendas/${select.dataset.venda}`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
            body: JSON.stringify({ status: select.value }),
        });
        if (!response.ok) throw new Error('Falha');
        alert('Status do pedido atualizado!');
    } catch (e) {
        alert('Não foi possível atualizar o status. Confira se está logado como gestor.');
        loadSalesData();
    } finally { select.disabled = false; }
});

// Painel do gestor editável: preço e estoque pelo site, só gestor
// (o servidor recusa quem não tem token de gestor).
async function carregarProdutosEditaveis() {
    const lista = document.getElementById('products-list');
    const aviso = document.getElementById('aviso-produtos');
    if (!lista) return;
    try {
        const response = await fetch(`${API_BASE_URL}/produtos`);
        if (!response.ok) throw new Error('API indisponível');
        const produtos = await response.json();
        aviso.textContent = 'Altere preço ou estoque e toque em Salvar. A loja atualiza na hora.';
        lista.innerHTML = produtos.map(p => `
            <tr>
                <td><strong>${p.nome}</strong></td>
                <td>${p.categoria || ''}</td>
                <td><input class="campo-editar" type="number" min="0" step="0.01" value="${Number(p.preco).toFixed(2)}" id="preco-${p._id}" aria-label="Preço de ${p.nome}"></td>
                <td><input class="campo-editar" type="number" min="0" step="1" value="${p.estoque ?? 0}" id="estoque-${p._id}" aria-label="Estoque de ${p.nome}"></td>
                <td><button class="btn-salvar" data-salvar-produto="${p._id}">Salvar</button></td>
            </tr>`).join('');
    } catch (e) {
        aviso.textContent = 'Não foi possível carregar os produtos agora.';
    }
}
document.addEventListener('click', async (event) => {
    const botao = event.target.closest('[data-salvar-produto]');
    if (!botao) return;
    const id = botao.dataset.salvarProduto;
    const token = localStorage.getItem('tokenSessao');
    botao.disabled = true; botao.textContent = 'Salvando...';
    try {
        const response = await fetch(`${API_BASE_URL}/produtos/${id}`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
            body: JSON.stringify({
                preco: Number(document.getElementById('preco-' + id).value),
                estoque: Number(document.getElementById('estoque-' + id).value),
            }),
        });
        const dados = await response.json().catch(() => ({}));
        if (!response.ok) throw new Error(dados.message || 'Falha');
        botao.textContent = 'Salvo ✓';
        setTimeout(() => { botao.textContent = 'Salvar'; botao.disabled = false; }, 1800);
    } catch (e) {
        alert('Não foi possível salvar: ' + e.message + ' Confira se está logado como gestor.');
        botao.textContent = 'Salvar'; botao.disabled = false;
    }
});
document.addEventListener('DOMContentLoaded', carregarProdutosEditaveis);
