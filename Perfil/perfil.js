// Meu Perfil: dados do cliente logado + lista dos pedidos dele.
// Os dados vêm de GET /meu-perfil com o token de sessão; o servidor
// filtra os pedidos pelo cliente do token.
(function () {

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
            const documento = dados.documento;
            document.getElementById('documentoCliente').textContent = documento
                ? documento.tipo + ' ' + documento.numero : 'Não informado';
            document.getElementById('completar-documento').hidden = Boolean(documento);
            preencherEnderecoLeaf(cliente.endereco);
            window.__leafPerfil = { cliente, documento };

            const aviso = document.getElementById('avisoPedidos');
            const lista = document.getElementById('listaPedidos');
            const pedidos = dados.pedidos || [];
            window.__leafPedidos = pedidos;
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
                const seloStatus = '<span class="pedido-selo' + (status === 'cancelado' ? ' cancelado' : '') + '">' + (rotulosStatus[status] || 'Status do pedido') + '</span>';
                const progresso = status === 'cancelado' ? ''
                    : '<ol class="pedido-etapas">' + etapas.map(function (etapa, i) {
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
                    '<div class="pedido-cabecalho"><span class="pedido-data">' + data + seloStatus + '</span>' +
                    '<span class="pedido-total">' + formatarPreco(pedido.valor_total) + '</span></div>' +
                    '<ul class="pedido-itens">' + itens + '</ul>' +
                    '<p class="pedido-pagamento">Pagamento: ' + (pedido.forma_pagamento || 'Não informado') + '</p>' +
                    progresso +
                    '<button type="button" class="baixar-danfe" data-pedido="' + pedido._id + '">Baixar DANFE fictícia (PDF)</button>' +
                    '</article>';
            }).join('');
            lista.querySelectorAll('.baixar-danfe').forEach(function (botao) {
                botao.addEventListener('click', function () {
                    const pedido = pedidos.find(function (p) { return String(p._id) === botao.dataset.pedido; });
                    const perfil = window.__leafPerfil || {};
                    const cli = perfil.cliente || {};
                    const pessoais = cli.dados_pessoais || {};
                    LeafDanfe.baixar({
                        venda_id: pedido._id,
                        data: pedido.data,
                        forma_pagamento: pedido.forma_pagamento,
                        valor_total: pedido.valor_total,
                        itens: pedido.itens,
                        cliente: {
                            nome: cli.nome || pessoais.nome,
                            email: pessoais.email,
                            telefone: pessoais.telefone,
                            documento: perfil.documento,
                            inscricao_estadual: pessoais.inscricao_estadual,
                            rg: pessoais.rg,
                            endereco: cli.endereco,
                        },
                    });
                });
            });
        } catch (error) {
            document.getElementById('descricaoPerfil').textContent =
                'Não foi possível carregar seu perfil agora. Tente novamente em alguns segundos.';
            document.getElementById('avisoPedidos').textContent =
                'Não foi possível carregar seus pedidos agora.';
        }
    }

    async function salvarDocumento() {
        const tipo = document.getElementById('tipoDocumento').value;
        const numero = document.getElementById('numeroDocumento').value;
        if (!LeafDocumento.documentoValido(tipo, numero)) {
            alert('Informe um ' + tipo + ' válido.');
            return;
        }
        const response = await fetch(API_BASE_URL + '/meu-documento', {
            method: 'PATCH',
            headers: {
                'Content-Type': 'application/json',
                Authorization: 'Bearer ' + localStorage.getItem('tokenSessao'),
            },
            body: JSON.stringify({ tipo_documento: tipo, numero_documento: LeafDocumento.digitos(numero), ...dadosCompletarLeaf(tipo) }),
        });
        const resultado = await response.json().catch(function () { return {}; });
        if (!response.ok) {
            alert(resultado.message || 'Não foi possível salvar o documento.');
            return;
        }
        alert('Documento salvo no seu cadastro!');
        carregarPerfil();
    }

    function renderizarCarrinhoPerfil() {
        const caixa = document.getElementById('resumoCarrinhoPerfil');
        if (!caixa) return;
        let carrinho = [];
        try { carrinho = JSON.parse(localStorage.getItem('carrinho')) || []; } catch (e) {}
        if (!carrinho.length) {
            caixa.innerHTML = '<p class="texto-suave">Seu carrinho está vazio.</p>';
            return;
        }
        let total = 0, unidades = 0;
        const linhas = carrinho.map(function (item) {
            const qtd = item.quantidade || 1;
            total += Number(item.preco || 0) * qtd;
            unidades += qtd;
            const nome = document.createElement('span');
            nome.textContent = qtd + ' × ' + item.nome;
            return '<div class="linha-carrinho-perfil">' + nome.outerHTML +
                '<strong>' + formatarPreco(Number(item.preco || 0) * qtd) + '</strong></div>';
        }).join('');
        caixa.innerHTML = linhas +
            '<div class="rodape-carrinho-perfil"><span>' + unidades + ' unidade(s)</span>' +
            '<strong>' + formatarPreco(total) + '</strong></div>';
    }

    document.addEventListener('DOMContentLoaded', function () {
        renderizarCarrinhoPerfil();
        LeafDocumento.ligarCampos(
            document.getElementById('tipoDocumento'),
            document.getElementById('numeroDocumento'));
        document.getElementById('tipoDocumento').addEventListener('change', alternarIeRgLeaf);
        alternarIeRgLeaf();
        document.getElementById('salvar-documento').addEventListener('click', salvarDocumento);
        // Acompanhar entrega só abre a tela de entrega se houver pedido
        // em andamento (recebido/preparando/saiu para entrega).
        document.getElementById('acompanharEntrega').addEventListener('click', function (event) {
            const emAndamento = (window.__leafPedidos || []).find(function (pedido) {
                return ['recebido', 'preparando', 'saiu_para_entrega'].includes(pedido.status || 'recebido');
            });
            if (!emAndamento) {
                event.preventDefault();
                document.getElementById('avisoEntrega').textContent =
                    'Nenhuma entrega em andamento no momento. Quando um pedido estiver a caminho, o acompanhamento abre aqui.';
                return;
            }
            event.preventDefault();
            window.location.href = '../Delivery/delivery.html?pedido=' + encodeURIComponent(emAndamento._id);
        });
        carregarPerfil();
    });
})();
