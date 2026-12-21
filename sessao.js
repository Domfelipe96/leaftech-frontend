// Sessão e perfil: só o gestor vê Vendas/gráficos.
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
                const item = link.closest('li');
                if (item) item.style.display = 'none';
                else link.style.display = 'none';
            });
            if (window.location.pathname.includes('/Dashboard/')) {
                window.location.href = '../Produtos/produtos.html';
            }
        }
    });
})();
