// Login conferido no servidor (POST /login): o navegador nunca baixa a
// lista de clientes nem recebe senha de ninguém.
// Site público é só loja de cliente: toda conta logada, sem exceção,
// cai no Meu Perfil. A gestão da loja não existe neste site.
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

document.getElementById('loginForm').addEventListener('submit', async function (event) {
    event.preventDefault();

    const inputEmail = document.getElementById('username').value.trim();
    const inputPassword = document.getElementById('password').value.trim();

    mostrarMensagem('Entrando… o servidor pode levar alguns segundos para acordar.', '#0077b6');
    try {
        const clienteEncontrado = await fazerLogin(inputEmail, inputPassword);

        if (clienteEncontrado) {
            localStorage.setItem('isLoggedIn', 'true');
            localStorage.setItem('idCliente', clienteEncontrado._id);
            localStorage.setItem('nomeCliente', clienteEncontrado.nome);
            localStorage.setItem('clienteEndereco', clienteEncontrado.endereco?.rua || '');
            // Neste site toda sessão é de cliente, venha o que vier da API.
            localStorage.setItem('perfilCliente', 'cliente');
            if (clienteEncontrado.token) localStorage.setItem('tokenSessao', clienteEncontrado.token);
            window.location.href = './Perfil/perfil.html';
        } else {
            mostrarMensagem('E-mail ou senha incorretos!', 'red');
        }
    } catch (error) {
        mostrarMensagem('Erro ao verificar login. Tente novamente mais tarde.', 'red');
    }
});

function mostrarMensagem(texto, cor) {
    const messageElement = document.getElementById('message');
    messageElement.style.color = cor;
    messageElement.textContent = texto;
}

// Já logado: vai direto ao Meu Perfil. Sessão antiga sem token pede
// novo login com aviso claro. Resíduos locais da antiga área de
// gestão (cópia de vendas/receita) são apagados.
document.addEventListener('DOMContentLoaded', function () {
    ['todasVendas', 'totalRevenue'].forEach(chave => localStorage.removeItem(chave));
    const isLoggedIn = localStorage.getItem('isLoggedIn');
    const token = localStorage.getItem('tokenSessao');

    if (isLoggedIn === 'true' && !token) {
        ['isLoggedIn', 'idCliente', 'nomeCliente', 'clienteEndereco', 'perfilCliente', 'tokenSessao']
            .forEach(chave => localStorage.removeItem(chave));
        const aviso = document.createElement('p');
        aviso.textContent = 'Atualizamos o acesso da loja. Faça login novamente para continuar.';
        aviso.style.cssText = 'color:#0077b6;font-weight:bold;text-align:center;margin:12px;';
        document.querySelector('.login-container').prepend(aviso);
    } else if (isLoggedIn === 'true') {
        localStorage.setItem('perfilCliente', 'cliente');
        window.location.href = './Perfil/perfil.html';
    }
});

if (new URLSearchParams(location.search).get('cadastro') === 'ok') {
    mostrarMensagem('Cadastro realizado com sucesso! ✅ Agora entre com seu e-mail e senha.', '#0a7d2c');
}
