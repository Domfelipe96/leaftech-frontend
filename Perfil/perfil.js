// Meu Perfil: dados do cliente logado + lista dos pedidos dele.
// Os dados vêm de GET /meu-perfil com o token de sessão; o servidor
// filtra os pedidos pelo cliente do token.
(function () {
    function formatarPreco(valor) {
        return Number(valor || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
    }

    function textoEndereco(endereco) {
        if (!endereco) return 'Endereço não informado';
        const partes = [
            [endereco.rua, endereco.numero].filter(Boolean).join(', '),
            endereco.bairro,
            [endereco.cidade, endereco.estado].filter(Boolean).join(' - '),
            endereco.cep ? 'CEP ' + endereco.cep : '',
        ].filter(Boolean);
        return partes.length ? partes.join(' · ') : 'Endereço não informado';
    }

    function sair() {
        ['isLoggedIn', 'idCliente', 'nomeCliente', 'clienteEndereco', 'perfilCliente', 'tokenSessao']
            .forEach(function (chave) { localStorage.removeItem(chave); });
        window.location.href = '../index.html';
    }

    document.getElementById('sairBtn').addEventListener('click', function (event) {
        event.preventDefault();
        sair();
    });

    async function carregarPerfil() {
        const token = localStorage.getItem('tokenSessao');
        if (localStorage.getItem('isLoggedIn') !== 'true' || !token) {
            window.location.href = '../index.html';
            return;
        }
        try {
            const response = await fetch(API_BASE_URL + '/meu-perfil', {
                headers: { Authorization: 'Bearer ' + token },
            });
            if (response.status === 401) {
                sair();
                return;
            }
            if (!response.ok) throw new Error('Erro ao carregar perfil');
            const dados = await response.json();
            const cliente = dados.cliente || {};
            const pessoais = cliente.dados_pessoais || {};
            const nome = cliente.nome || pessoais.nome || 'Cliente Leaf Tech';

            document.getElementById('nomeCliente').textContent = nome;
            document.getElementById('descricaoPerfil').textContent =
                'Olá, ' + nome.split(' ')[0] + '! Aqui ficam seus dados de cadastro e o histórico das suas compras na Leaf Tech.';
            document.getElementById('emailCliente').textContent = pessoais.email || '-';
            document.getElementById('telefoneCliente').textContent = pessoais.telefone || 'Não informado';
            document.getElementById('enderecoCliente').textContent = textoEndereco(cliente.endereco);

            const aviso = document.getElementById('avisoPedidos');
            const lista = document.getElementById('listaPedidos');
            const pedidos = dados.pedidos || [];
            if (!pedidos.length) {
                aviso.textContent = 'Você ainda não fez nenhum pedido. Que tal conhecer a loja?';
                return;
            }
            aviso.textContent = pedidos.length === 1
                ? 'Você tem 1 pedido na Leaf Tech:'
                : 'Você tem ' + pedidos.length + ' pedidos na Leaf Tech:';
            const rotulosStatus = {
                recebido: 'Pedido recebido', preparando: 'Preparando seu pedido',
                saiu_para_entrega: 'Saiu para entrega', entregue: 'Entregue', cancelado: 'Cancelado',
            };
            const etapas = ['recebido', 'preparando', 'saiu_para_entrega', 'entregue'];
            lista.innerHTML = pedidos.map(function (pedido) {
                const status = pedido.status || 'recebido';
                const indice = etapas.indexOf(status);
                const progresso = status === 'cancelado'
                    ? '<p class="pedido-status cancelado">✕ ' + rotulosStatus[status] + '</p>'
                    : '<p class="pedido-status">● ' + (rotulosStatus[status] || status) + '</p>' +
                      '<ol class="pedido-etapas">' + etapas.map(function (etapa, i) {
                          return '<li class="' + (i <= indice ? 'feita' : '') + '">' + rotulosStatus[etapa] + '</li>';
                      }).join('') + '</ol>';
                const data = pedido.data
                    ? new Date(pedido.data).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' })
                    : 'Data não informada';
                const itens = (pedido.itens || []).map(function (item) {
                    const nomeItem = document.createElement('span');
                    nomeItem.textContent = item.quantidade + ' × ' + item.nome;
                    const precoItem = document.createElement('span');
                    precoItem.textContent = formatarPreco(item.preco * item.quantidade);
                    return '<li>' + nomeItem.outerHTML + precoItem.outerHTML + '</li>';
                }).join('');
                return '<article class="pedido">' +
                    '<div class="pedido-cabecalho"><strong>' + data + '</strong>' +
                    '<span>Pagamento: ' + (pedido.forma_pagamento || 'Não informado') + '</span></div>' +
                    progresso +
                    '<ul class="pedido-itens">' + itens + '</ul>' +
                    '<p class="pedido-total">Total: ' + formatarPreco(pedido.valor_total) + '</p>' +
                    '</article>';
            }).join('');
        } catch (error) {
            document.getElementById('descricaoPerfil').textContent =
                'Não foi possível carregar seu perfil agora. Tente novamente em alguns segundos.';
            document.getElementById('avisoPedidos').textContent =
                'Não foi possível carregar seus pedidos agora.';
        }
    }

    document.addEventListener('DOMContentLoaded', carregarPerfil);
})();
