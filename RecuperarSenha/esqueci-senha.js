// Recuperação pedida ao servidor (POST /recuperar-senha), que responde de
// forma genérica sem revelar se o e-mail está cadastrado. O navegador não
// baixa mais a lista de clientes.
async function pedirRecuperacao(email) {
    const response = await fetch(`${API_BASE_URL}/recuperar-senha`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
    });
    const resultado = await response.json();
    if (!response.ok && response.status !== 404) {
        throw new Error(`Erro ao pedir recuperação: ${response.status}`);
    }
    return resultado;
}

// Função para verificar o formato do e-mail
function validarEmail(email) {
    const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return regex.test(email);
}

// Função para exibir mensagens
function exibirMensagem(mensagem, cor) {
    const messageElement = document.getElementById('recuperarMessage');
    messageElement.style.color = cor;
    messageElement.textContent = mensagem;
}

// Função principal para verificar o e-mail
async function verificarEmail(event) {
    event.preventDefault();

    const email = document.getElementById('email').value.trim();

    // Valida o formato do e-mail
    if (!validarEmail(email)) {
        exibirMensagem('Por favor, insira um e-mail válido.', 'red');
        return;
    }

    try {
        const resultado = await pedirRecuperacao(email);
        if (resultado.cadastrado === false) {
            const el = document.getElementById('recuperarMessage');
            el.style.color = 'red';
            el.innerHTML = 'Não encontramos cadastro com esse e-mail. ' +
                '<a href="../Cadastrar/cadastrar.html">Criar conta</a>';
        } else {
            exibirMensagem(resultado.message, 'green');
        }
    } catch (error) {
        exibirMensagem('Erro ao verificar e-mail. Tente novamente mais tarde.', 'red');
    }
}

// Adiciona o evento ao formulário
document
    .getElementById('recuperarSenhaForm')
    .addEventListener('submit', verificarEmail);

// Se a página foi aberta pelo link do e-mail (?token=...&email=...),
// mostra o formulário de nova senha.
const parametros = new URLSearchParams(window.location.search);
const tokenRecuperacao = parametros.get('token');
const emailRecuperacao = parametros.get('email');
if (tokenRecuperacao && emailRecuperacao) {
    document.getElementById('recuperarSenhaForm').style.display = 'none';
    document.getElementById('redefinirSenhaForm').style.display = 'block';
    exibirMensagem('Crie sua nova senha abaixo.', 'green');
}

document.getElementById('redefinirSenhaForm').addEventListener('submit', async (event) => {
    event.preventDefault();
    const novaSenha = document.getElementById('novaSenha').value;
    const confirmarSenha = document.getElementById('confirmarSenha').value;
    if (novaSenha !== confirmarSenha) {
        exibirMensagem('As senhas não conferem.', 'red');
        return;
    }
    try {
        const response = await fetch(`${API_BASE_URL}/redefinir-senha`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email: emailRecuperacao, token: tokenRecuperacao, novaSenha }),
        });
        const resultado = await response.json();
        if (response.ok) {
            const el = document.getElementById('recuperarMessage');
            el.style.color = 'green';
            el.innerHTML = resultado.message + ' <a href="../index.html">Ir para o login</a>';
            document.getElementById('redefinirSenhaForm').style.display = 'none';
        } else {
            exibirMensagem(resultado.message || 'Erro ao redefinir a senha.', 'red');
        }
    } catch (error) {
        exibirMensagem('Erro ao redefinir a senha. Tente novamente mais tarde.', 'red');
    }
});
