// Função para obter os clientes cadastrados (simulação de chamada para o servidor ou API)
async function obterClientes() {
    try {
        const response = await fetch(`${API_BASE_URL}/clientes`);
        if (!response.ok) {
            throw new Error('Erro ao obter clientes');
        }
        return await response.json();
    } catch (error) {
        console.error('Erro na chamada da API:', error);
        throw error;
    }
}

// Função para verificar o login
document.getElementById('loginForm').addEventListener('submit', async function (event) {
    event.preventDefault(); // Impede o envio do formulário

    const inputEmail = document.getElementById('username').value.trim();
    const inputPassword = document.getElementById('password').value.trim();

    try {
        // Obtém os clientes cadastrados
        const clientes = await obterClientes();

        // Verifica se o email e a senha correspondem a um cliente cadastrado
        const clienteEncontrado = clientes.find(cliente =>
            cliente.dados_pessoais.email === inputEmail && cliente.dados_pessoais.senha === inputPassword
        );

        if (clienteEncontrado) {
            // Sucesso no login - salva o estado no localStorage
            localStorage.setItem('isLoggedIn', 'true');
            localStorage.setItem('idCliente', clienteEncontrado._id);
            localStorage.setItem('nomeCliente', clienteEncontrado.nome);
            localStorage.setItem('clienteEndereco', clienteEncontrado.endereco.rua);

            mostrarDashboard();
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

    if (isLoggedIn === 'true') {
        mostrarDashboard();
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

    if (isLoggedIn === 'true') {
        mostrarDashboard();
    }
});

// Lógica para o botão "Sair"
document.getElementById('logoutBtn').addEventListener('click', function () {
    // Remove o estado de login do localStorage
    localStorage.removeItem('isLoggedIn');
    localStorage.removeItem('idCliente');
    localStorage.removeItem('nomeCliente');
    localStorage.removeItem('clienteEndereco');

    // Oculta o dashboard e exibe o formulário de login
    document.querySelector('header').style.display = 'none';
    document.querySelector('.hero').style.display = 'none';
    document.querySelector('.dashboard').style.display = 'none';
    document.querySelector('.login-container').style.display = 'flex';
});

// Redirecionamento para o cadastro
document.querySelector('.login-options a[href="./Cadastrar/cadastrar.html"]').addEventListener('click', function (event) {
    event.preventDefault();
    window.location.href = '../Cadastrar/cadastrar.html'; // Redireciona para a página de cadastro
});

// Redirecionamento para a recuperação de senha
document.querySelector('.login-options a[href="./RecuperarSenha/esqueci-senha.html"]').addEventListener('click', function (event) {
    event.preventDefault();
    window.location.href = '../RecuperarSenha/esqueci-senha.html'; // Redireciona para a página de recuperação de senha
});
