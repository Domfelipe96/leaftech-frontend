// Sessão e perfil: gráficos/controles (Vendas) só para o gestor.
// Cliente comum não vê o item Vendas no cabeçalho e, se abrir o
// Dashboard direto pelo link, é mandado para a página de Produtos.
// A proteção de verdade fica no servidor (API de vendas só p/ gestor).
(function () {
    function perfil() {
        return localStorage.getItem('perfilCliente') || 'cliente';
    }
    function ehGestor() {
        return localStorage.getItem('isLoggedIn') === 'true' && perfil() === 'gestor';
    }
    window.LeafTechSessao = { perfil, ehGestor };

    document.addEventListener('DOMContentLoaded', function () {
        if (!ehGestor()) {
            document.querySelectorAll('a[href*="Dashboard/dashboard.html"]').forEach(function (link) {
                const item = link.closest('li') || link;
                item.style.display = 'none';
            });
        }
        const naPaginaDashboard = window.location.pathname.includes('/Dashboard/');
        if (naPaginaDashboard && !ehGestor()) {
            window.location.replace('../Produtos/produtos.html');
        }
    });
})();
