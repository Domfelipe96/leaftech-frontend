// Sessão, perfil e menu principal consistente.
// Cliente logado: Início é o Meu Perfil (sem passar pelo index/login,
// que redirecionava e gerava vai-e-volta com Produtos).
// Gestor: Início é o Dashboard (index) e Vendas aparece no menu.
// Deslogado: Início é a tela de login.
(function () {
    var CHAVES_SESSAO = ['isLoggedIn', 'idCliente', 'nomeCliente', 'clienteEndereco', 'perfilCliente', 'tokenSessao'];
    var PASTAS = ['Produtos', 'Carrinhos', 'Perfil', 'Dashboard', 'Delivery', 'Detalhes', 'Cadastrar', 'RecuperarSenha'];

    function perfil() {
        return localStorage.getItem('perfilCliente') || 'cliente';
    }
    function logado() {
        return localStorage.getItem('isLoggedIn') === 'true' && !!localStorage.getItem('tokenSessao');
    }
    function ehGestor() {
        return logado() && perfil() === 'gestor';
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
    window.LeafTechSessao = { perfil: perfil, ehGestor: ehGestor, logado: logado, sair: sair };

    function itensMenu() {
        var base = prefixo();
        var itens;
        if (ehGestor()) {
            itens = [
                { rotulo: 'Início', href: base + 'index.html' },
                { rotulo: 'Produtos', href: base + 'Produtos/produtos.html' },
                { rotulo: 'Carrinho', href: base + 'Carrinhos/carrinho.html' },
                { rotulo: 'Vendas', href: base + 'Dashboard/dashboard.html' },
            ];
        } else if (logado()) {
            itens = [
                { rotulo: 'Início', href: base + 'Perfil/perfil.html' },
                { rotulo: 'Produtos', href: base + 'Produtos/produtos.html' },
                { rotulo: 'Carrinho', href: base + 'Carrinhos/carrinho.html' },
            ];
        } else {
            itens = [
                { rotulo: 'Início', href: base + 'index.html' },
                { rotulo: 'Produtos', href: base + 'Produtos/produtos.html' },
                { rotulo: 'Carrinho', href: base + 'Carrinhos/carrinho.html' },
            ];
        }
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
            homeBtn.href = prefixo() + (logado() && !ehGestor() ? 'Perfil/perfil.html' : 'index.html');
        }
        var logoutBtn = document.getElementById('logout-btn');
        if (logoutBtn) {
            logoutBtn.addEventListener('click', function () {
                CHAVES_SESSAO.forEach(function (chave) { localStorage.removeItem(chave); });
            });
        }
    }

    document.addEventListener('DOMContentLoaded', function () {
        montarMenu();
        if (!ehGestor() && window.location.pathname.includes('/Dashboard/')) {
            window.location.href = '../Produtos/produtos.html';
        }
    });
})();
