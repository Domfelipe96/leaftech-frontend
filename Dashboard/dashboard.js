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
        row.innerHTML = `
            <td>${products}</td>
            <td>R$ ${saleTotal.toFixed(2)}</td>
            <td>${sale.date ? new Date(sale.date).toLocaleString() : '—'}</td>
            <td>${sale.paymentMethod || 'Não informado'}</td>
        `;
        salesList.appendChild(row);
    });

    // Atualiza o resumo de vendas
    document.getElementById('total-sales').textContent = allSales.length; // Total de vendas
    document.getElementById('total-revenue').textContent = `R$ ${totalRevenue.toFixed(2)}`; // Receita total calculada
}

// Carregar as vendas quando a página for aberta
document.addEventListener('DOMContentLoaded', loadSalesData);
