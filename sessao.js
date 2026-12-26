// Sessão e menu principal consistente.
// Site público é só loja de cliente: cliente logado tem Início no
// Meu Perfil; deslogado, Início é a tela de login. Não há área de
// gestão neste site, para nenhuma conta.
(function () {
    var CHAVES_SESSAO = ['isLoggedIn', 'idCliente', 'nomeCliente', 'clienteEndereco', 'perfilCliente', 'tokenSessao'];
    var PASTAS = ['Produtos', 'Carrinhos', 'Perfil', 'Delivery', 'Detalhes', 'Cadastrar', 'RecuperarSenha'];

    function logado() {
        return localStorage.getItem('isLoggedIn') === 'true' && !!localStorage.getItem('tokenSessao');
    }
    function prefixo() {
        var caminho = window.location.pathname;
        for (var i = 0; i < PASTAS.length; i++) {
            if (caminho.indexOf('/' + PASTAS[i] + '/') !== -1) return '../';
        }
        return './';
    }
    function sair() {
        CHAVES_SESSAO.forEach(function (chave) { localStorage.removeItem(chave); });
        window.location.href = prefixo() + 'index.html';
    }
    window.LeafTechSessao = { logado: logado, sair: sair };

    // Apaga resíduos locais da antiga área de gestão e rebaixa
    // qualquer sessão antiga para cliente neste site.
    ['todasVendas', 'totalRevenue'].forEach(function (chave) { localStorage.removeItem(chave); });
    if (logado()) localStorage.setItem('perfilCliente', 'cliente');

    function rotuloCarrinho() {
        try {
            var carrinho = JSON.parse(localStorage.getItem('carrinho')) || [];
            var unidades = carrinho.reduce(function (soma, item) { return soma + (item.quantidade || 1); }, 0);
            return unidades > 0 ? 'Carrinho (' + unidades + ')' : 'Carrinho';
        } catch (e) { return 'Carrinho'; }
    }
    function itensMenu() {
        var base = prefixo();
        var itens = [
            { rotulo: 'Início', href: base + (logado() ? 'Perfil/perfil.html' : 'index.html') },
            { rotulo: 'Produtos', href: base + 'Produtos/produtos.html' },
            { rotulo: rotuloCarrinho(), href: base + 'Carrinhos/carrinho.html' },
        ];
        if (logado()) itens.push({ rotulo: 'Sair', href: '#', sair: true });
        return itens;
    }

    function montarMenu() {
        var listas = document.querySelectorAll('header nav ul, header > ul');
        listas.forEach(function (lista) {
            lista.innerHTML = '';
            itensMenu().forEach(function (item) {
                var li = document.createElement('li');
                var a = document.createElement('a');
                a.textContent = item.rotulo;
                a.href = item.href;
                if (item.sair) {
                    a.id = 'sairBtn';
                    a.addEventListener('click', function (event) {
                        event.preventDefault();
                        sair();
                    });
                } else if (new URL(a.href).pathname === window.location.pathname) {
                    a.setAttribute('aria-current', 'page');
                }
                li.appendChild(a);
                lista.appendChild(li);
            });
        });

        // Delivery usa botões soltos em vez de lista de menu.
        var homeBtn = document.getElementById('home-btn');
        if (homeBtn) {
            homeBtn.href = prefixo() + (logado() ? 'Perfil/perfil.html' : 'index.html');
        }
        var logoutBtn = document.getElementById('logout-btn');
        if (logoutBtn) {
            logoutBtn.addEventListener('click', function () {
                CHAVES_SESSAO.forEach(function (chave) { localStorage.removeItem(chave); });
            });
        }
    }

    document.addEventListener('DOMContentLoaded', montarMenu);
})();
