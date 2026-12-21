// Login conferido no servidor (POST /login): o navegador nunca baixa a
// lista de clientes nem recebe senha de ninguém.
async function fazerLogin(email, senha) {
    const response = await fetch(`${API_BASE_URL}/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: email, password: senha }),
    });
    if (response.status === 401) return null;
    if (!response.ok) throw new Error('Erro ao verificar login');
    return await response.json();
}

// Função para verificar o login
document.getElementById('loginForm').addEventListener('submit', async function (event) {
    event.preventDefault(); // Impede o envio do formulário

    const inputEmail = document.getElementById('username').value.trim();
    const inputPassword = document.getElementById('password').value.trim();

    try {
        const clienteEncontrado = await fazerLogin(inputEmail, inputPassword);

        if (clienteEncontrado) {
            // Sucesso no login - salva o estado no localStorage
            localStorage.setItem('isLoggedIn', 'true');
            localStorage.setItem('idCliente', clienteEncontrado._id);
            localStorage.setItem('nomeCliente', clienteEncontrado.nome);
            localStorage.setItem('clienteEndereco', clienteEncontrado.endereco?.rua || '');
            localStorage.setItem('perfilCliente', clienteEncontrado.perfil || 'cliente');
            if (clienteEncontrado.token) localStorage.setItem('tokenSessao', clienteEncontrado.token);

            if (clienteEncontrado.perfil === 'gestor') {
                mostrarDashboard();
            } else {
                // Cliente comum: abre o Meu Perfil (dados + pedidos dele),
                // sem gráficos/controles de gestor.
                window.location.href = './Perfil/perfil.html';
            }
        } else {
            // Falha no login
            mostrarMensagem('Usuário ou senha incorretos!', 'red');
        }
    } catch (error) {
        // Exibe erro caso a requisição falhe
        mostrarMensagem('Erro ao verificar login. Tente novamente mais tarde.', 'red');
    }
});

// Função para exibir o dashboard
function mostrarDashboard() {
    document.querySelector('.login-container').style.display = 'none';
    document.querySelector('header').style.display = 'block';
    document.querySelector('.hero').style.display = 'block';
    document.querySelector('.dashboard').style.display = 'block';

    loadSalesData(); // Se necessário, insira a lógica para carregar dados do dashboard
}

// Função para exibir mensagens
function mostrarMensagem(texto, cor) {
    const messageElement = document.getElementById('message');
    messageElement.style.color = cor;
    messageElement.textContent = texto;
}

// Login automático por link de demonstração (?email=...&senha=...)
// Preenche o formulário e envia sozinho. Use apenas com a conta de teste:
// quem tiver o link entra nessa conta.
document.addEventListener('DOMContentLoaded', function () {
    const params = new URLSearchParams(window.location.search);
    const emailDemo = params.get('email');
    const senhaDemo = params.get('senha');
    if (emailDemo && senhaDemo && localStorage.getItem('isLoggedIn') !== 'true') {
        document.getElementById('username').value = emailDemo;
        document.getElementById('password').value = senhaDemo;
        document.getElementById('loginForm').requestSubmit();
    }
});

// Verifica se o usuário está logado ao carregar a página
document.addEventListener('DOMContentLoaded', function () {
    const isLoggedIn = localStorage.getItem('isLoggedIn');
    const perfil = localStorage.getItem('perfilCliente');
    const token = localStorage.getItem('tokenSessao');

    if (isLoggedIn === 'true' && (!perfil || !token)) {
        // Sessão antiga (de antes do acesso de gestor): pede novo login
        // com aviso claro, em vez de tratar o dono como cliente comum.
        ['isLoggedIn', 'idCliente', 'nomeCliente', 'clienteEndereco', 'perfilCliente', 'tokenSessao']
            .forEach(chave => localStorage.removeItem(chave));
        document.querySelector('header').style.display = 'none';
        document.querySelector('.hero').style.display = 'none';
        document.querySelector('.dashboard').style.display = 'none';
        const aviso = document.createElement('p');
        aviso.textContent = 'Atualizamos o acesso da loja. Faça login novamente para continuar.';
        aviso.style.cssText = 'color:#0077b6;font-weight:bold;text-align:center;margin:12px;';
        document.querySelector('.login-container').prepend(aviso);
    } else if (isLoggedIn === 'true' && perfil === 'gestor') {
        mostrarDashboard();
    } else if (isLoggedIn === 'true') {
        window.location.href = './Perfil/perfil.html';
    } else {
        // Se não estiver logado, oculta o dashboard
        document.querySelector('header').style.display = 'none';
        document.querySelector('.hero').style.display = 'none';
        document.querySelector('.dashboard').style.display = 'none';
    }
});

// Lógica para o botão "Início"
document.getElementById('inicioBtn').addEventListener('click', function () {
    const isLoggedIn = localStorage.getItem('isLoggedIn');

    if (isLoggedIn === 'true' && localStorage.getItem('perfilCliente') === 'gestor') {
        mostrarDashboard();
    } else if (isLoggedIn === 'true') {
        window.location.href = './Perfil/perfil.html';
    }
});

// Lógica para o botão "Sair"
document.getElementById('logoutBtn').addEventListener('click', function () {
    // Remove o estado de login do localStorage
    localStorage.removeItem('isLoggedIn');
    localStorage.removeItem('idCliente');
    localStorage.removeItem('nomeCliente');
    localStorage.removeItem('clienteEndereco');
    localStorage.removeItem('perfilCliente');
    localStorage.removeItem('tokenSessao');

    // Oculta o dashboard e exibe o formulário de login
    document.querySelector('header').style.display = 'none';
    document.querySelector('.hero').style.display = 'none';
    document.querySelector('.dashboard').style.display = 'none';
    document.querySelector('.login-container').style.display = 'flex';
});

// Redirecionamento para o cadastro
document.querySelector('.login-options a[href="./Cadastrar/cadastrar.html"]').addEventListener('click', function (event) {
    event.preventDefault();
    window.location.href = './Cadastrar/cadastrar.html'; // Redireciona para a página de cadastro
});

// Redirecionamento para a recuperação de senha
document.querySelector('.login-options a[href="./RecuperarSenha/esqueci-senha.html"]').addEventListener('click', function (event) {
    event.preventDefault();
    window.location.href = './RecuperarSenha/esqueci-senha.html'; // Redireciona para a página de recuperação de senha
});
