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
    const tipoDocumento = document.getElementById('tipoDocumento').value;
    const inscricaoEstadual = document.getElementById('inscricaoEstadual').value;
    const rg = document.getElementById('rg').value;
    const complemento = document.getElementById('complemento').value;
    const estado = document.getElementById('estado').value;
    const cep = document.getElementById('cep').value;
    const numeroDocumento = document.getElementById('numeroDocumento').value;

    // Validações das máscaras antes de enviar
    if (telefone && telefone.replace(/\D/g, '').length < 10) {
        alert('Informe um telefone válido com DDD ou deixe em branco.');
        return;
    }
    if (senha.length < 6) {
        alert('A senha precisa ter pelo menos 6 caracteres.');
        return;
    }
    if (numeroDocumento && !LeafDocumento.documentoValido(tipoDocumento, numeroDocumento)) {
        alert('Informe um ' + tipoDocumento + ' válido (pode ser fictício) ou deixe o documento em branco.');
        return;
    }
    if (cep && cep.replace(/\D/g, '').length !== 8) {
        alert('Informe um CEP válido ou deixe o endereço em branco.');
        return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim().toLowerCase())) {
        alert('Informe um e-mail válido.');
        return;
    }

    // Preparando o objeto de dados do cliente
    const clienteData = {
        nome,
        telefone,
        email,
        senha,
        rua,
        numero,
        bairro,
        cidade,
        tipo_documento: tipoDocumento,
        numero_documento: LeafDocumento.digitos(numeroDocumento),
        inscricao_estadual: tipoDocumento === 'CNPJ' ? (inscricaoEstadual.trim() || 'ISENTO') : undefined,
        rg: tipoDocumento === 'CPF' ? rg.trim() : undefined,
        complemento, estado, cep: LeafDocumento.digitos(cep)
    };

    const avisoEspera = document.getElementById('successMessage');
    avisoEspera.textContent = 'Criando sua conta… o servidor pode levar alguns segundos para acordar.';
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
            window.location.href = '../index.html?cadastro=ok'; // Substitua o caminho se necessário
        } else {
            throw new Error(result.message || 'Erro ao cadastrar cliente');
        }

    } catch (error) {
        avisoEspera.textContent = '';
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

// Máscaras para evitar preenchimento errado
const campoTelefone = document.getElementById('telefone');
campoTelefone.addEventListener('input', () => {
    let digitos = campoTelefone.value.replace(/\D/g, '').slice(0, 11);
    if (digitos.length === 11) {
        digitos = `(${digitos.slice(0, 2)}) ${digitos.slice(2, 7)}-${digitos.slice(7)}`;
    } else if (digitos.length > 6) {
        digitos = `(${digitos.slice(0, 2)}) ${digitos.slice(2, 6)}-${digitos.slice(6)}`;
    } else if (digitos.length > 2) {
        digitos = `(${digitos.slice(0, 2)}) ${digitos.slice(2)}`;
    } else if (digitos.length > 0) {
        digitos = `(${digitos}`;
    }
    campoTelefone.value = digitos;
});

const campoNumero = document.getElementById('number');
campoNumero.addEventListener('input', () => {
    campoNumero.value = campoNumero.value.replace(/\D/g, '').slice(0, 10);
});

// Nome, bairro e cidade: sem números; espaços duplicados removidos ao sair
['nome', 'bairro', 'cidade'].forEach(id => {
    const campo = document.getElementById(id);
    campo.addEventListener('input', () => {
        campo.value = campo.value.replace(/[0-9]/g, '');
    });
    campo.addEventListener('blur', () => {
        campo.value = campo.value.trim().replace(/\s+/g, ' ');
    });
});

// E-mail sempre em minúsculas e sem espaços
campoEmail.addEventListener('input', () => {
    campoEmail.value = campoEmail.value.trim().toLowerCase();
});

// Documento: somente CPF ou CNPJ, com máscara dinâmica
LeafDocumento.ligarCampos(
    document.getElementById('tipoDocumento'),
    document.getElementById('numeroDocumento'));

// IE aparece só para CNPJ; RG opcional só para CPF. Máscara de CEP.
const campoTipoDoc = document.getElementById('tipoDocumento');
function alternarIeRg() {
    document.getElementById('inscricaoEstadual').hidden = campoTipoDoc.value !== 'CNPJ';
    document.getElementById('rg').hidden = campoTipoDoc.value !== 'CPF';
}
campoTipoDoc.addEventListener('change', alternarIeRg);
alternarIeRg();
const campoCep = document.getElementById('cep');
campoCep.addEventListener('input', () => {
    const d = campoCep.value.replace(/\D/g, '').slice(0, 8);
    campoCep.value = d.length > 5 ? d.slice(0, 5) + '-' + d.slice(5) : d;
});
