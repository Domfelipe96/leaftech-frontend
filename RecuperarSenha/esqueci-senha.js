// Recuperação pedida ao servidor (POST /recuperar-senha), que responde de
// forma genérica sem revelar se o e-mail está cadastrado. O navegador não
// baixa mais a lista de clientes.
async function pedirRecuperacao(email) {
    const response = await fetch(`${API_BASE_URL}/recuperar-senha`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
    });
    if (!response.ok) throw new Error(`Erro ao pedir recuperação: ${response.status}`);
    return await response.json();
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
        exibirMensagem(resultado.message, 'green');
    } catch (error) {
        exibirMensagem('Erro ao verificar e-mail. Tente novamente mais tarde.', 'red');
    }
}

// Adiciona o evento ao formulário
document
    .getElementById('recuperarSenhaForm')
    .addEventListener('submit', verificarEmail);
