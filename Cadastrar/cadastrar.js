// Função para cadastrar um cliente
async function cadastrarCliente(event) {
    event.preventDefault(); // Previne o comportamento padrão do formulário
    if (emailJaCadastrado) {
        alert('Este e-mail já possui cadastro. Faça login ou recupere sua senha.');
        return;
    }

    // Obtendo os dados do formulário
    const nome = document.getElementById('nome').value;
    const telefone = document.getElementById('telefone').value;
    const email = document.getElementById('email').value;
    const senha = document.getElementById('senha').value;
    const rua = document.getElementById('rua').value;
    const numero = document.getElementById('number').value;
    const bairro = document.getElementById('bairro').value;
    const cidade = document.getElementById('cidade').value;

    // Preparando o objeto de dados do cliente
    const clienteData = {
        nome,
        telefone,
        email,
        senha,
        rua,
        numero,
        bairro,
        cidade
    };

    try {
        // Enviando os dados para o backend via API
        const response = await fetch(`${API_BASE_URL}/clientes`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(clienteData),
        });

        const result = await response.json();

        // Verificando se a resposta foi de sucesso
        if (response.ok) {
            // Limpar os campos do formulário
            document.getElementById('cadastroForm').reset();

            // Exibir a mensagem de sucesso usando pop-up
            alert(result.message || 'Cadastro realizado com sucesso!');

            // Redirecionar para a página inicial (index)
            window.location.href = '../index.html'; // Substitua o caminho se necessário
        } else {
            throw new Error(result.message || 'Erro ao cadastrar cliente');
        }

    } catch (error) {
        // Exibindo mensagem de erro com pop-up
        alert(error.message);
    }
}

// Adicionando o ouvinte de evento para o formulário
document.getElementById('cadastroForm').addEventListener('submit', cadastrarCliente);

// Verificação: avisa na hora se o e-mail já possui cadastro
var emailJaCadastrado = false;
const campoEmail = document.getElementById('email');
const avisoEmail = document.createElement('div');
avisoEmail.id = 'aviso-email';
avisoEmail.style.cssText = 'margin:8px 0;font-size:14px;text-align:left;';
campoEmail.closest('.form-row').after(avisoEmail);

campoEmail.addEventListener('blur', async () => {
    const email = campoEmail.value.trim();
    emailJaCadastrado = false;
    avisoEmail.innerHTML = '';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return;
    try {
        const response = await fetch(`${API_BASE_URL}/clientes/verificar`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email }),
        });
        const resultado = await response.json();
        if (resultado.cadastrado) {
            emailJaCadastrado = true;
            avisoEmail.innerHTML = 'Este e-mail já possui cadastro. ' +
                '<a href="../index.html">Fazer login</a> ou ' +
                '<a href="../RecuperarSenha/esqueci-senha.html">recuperar a senha</a>.';
            avisoEmail.style.color = '#b3261e';
        } else {
            avisoEmail.textContent = 'E-mail disponível para cadastro.';
            avisoEmail.style.color = '#1a7f37';
        }
    } catch (error) {
        console.error('Erro ao verificar e-mail:', error);
    }
});
