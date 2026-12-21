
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
    const salesByItem = {}; // Para armazenar a quantidade total vendida de cada produto
    const revenueByPaymentMethod = {}; // Para armazenar a receita por forma de pagamento
    let totalRevenue = 0;

    allSales.forEach(sale => {
        const saleTotal = sale.total != null ? sale.total : sale.items.reduce((acc, item) => {
            const itemTotal = parseFloat(item.preco) * (item.quantidade || 1);
            acc += itemTotal;
            return acc;
        }, 0);
        totalRevenue += saleTotal;

        // Agrupa vendas por item com base na quantidade
        sale.items.forEach(item => {
            if (!salesByItem[item.nome]) {
                salesByItem[item.nome] = 0;
            }
            salesByItem[item.nome] += item.quantidade || 1; // Soma as quantidades de cada produto
        });

        // Agrupa receita por forma de pagamento
        if (!revenueByPaymentMethod[sale.paymentMethod]) {
            revenueByPaymentMethod[sale.paymentMethod] = 0;
        }
        revenueByPaymentMethod[sale.paymentMethod] += saleTotal;
    });

    // Cores fixas para os gráficos
    const colors = [
        'rgba(255, 99, 132, 0.2)', 'rgba(54, 162, 235, 0.2)', 'rgba(75, 192, 192, 0.2)',
        'rgba(153, 102, 255, 0.2)', 'rgba(255, 159, 64, 0.2)', 'rgba(255, 206, 86, 0.2)',
        'rgba(75, 192, 192, 0.2)', 'rgba(153, 102, 255, 0.2)'
    ];
    const borderColors = [
        'rgba(255, 99, 132, 1)', 'rgba(54, 162, 235, 1)', 'rgba(75, 192, 192, 1)',
        'rgba(153, 102, 255, 1)', 'rgba(255, 159, 64, 1)', 'rgba(255, 206, 86, 1)',
        'rgba(75, 192, 192, 1)', 'rgba(153, 102, 255, 1)'
    ];

    // Dados dinâmicos para o gráfico de vendas por produto
    const productLabels = Object.keys(salesByItem); // Produtos vendidos
    const productData = Object.values(salesByItem); // Quantidade total de cada produto

    // Dados dinâmicos para o gráfico de receita por método de pagamento
    const paymentLabels = Object.keys(revenueByPaymentMethod); // Métodos de pagamento
    const paymentData = Object.values(revenueByPaymentMethod); // Receita de cada forma de pagamento

    // Primeiro gráfico: Vendas por produto
    const salesChartCtx = document.getElementById('salesChart').getContext('2d');
    new Chart(salesChartCtx, {
        type: 'bar',
        data: {
            labels: productLabels, // Produtos dinâmicos
            datasets: [{
                label: 'Quantidade Vendida',
                data: productData, // Quantidades dinâmicas
                backgroundColor: colors.slice(0, productLabels.length), // Cores fixas
                borderColor: borderColors.slice(0, productLabels.length), // Bordas fixas
                borderWidth: 1
            }]
        },
        options: {
            scales: {
                y: {
                    beginAtZero: true
                }
            }
        }
    });

    // Segundo gráfico: Receita por método de pagamento
    const revenueChartCtx = document.getElementById('revenueChart').getContext('2d');
    new Chart(revenueChartCtx, {
        type: 'pie',
        data: {
            labels: paymentLabels, // Métodos de pagamento dinâmicos
            datasets: [{
                label: 'Valor em reais R$',
                data: paymentData, // Receitas dinâmicas
                backgroundColor: colors.slice(0, paymentLabels.length), // Cores fixas
                borderColor: borderColors.slice(0, paymentLabels.length), // Bordas fixas
                borderWidth: 1
            }]
        },
        options: {
            responsive: true,
            plugins: {
                legend: {
                    display: true,
                    position: 'top'
                }
            }
        }
    });
}
