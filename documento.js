// Documento do cliente: somente CPF ou CNPJ, com máscara e validação
// de dígitos verificadores (mesma regra do servidor, app/documento.js).
(function () {
    function digitos(valor) { return String(valor || '').replace(/\D/g, ''); }

    function cpfValido(d) {
        if (!/^\d{11}$/.test(d) || /^(\d)\1{10}$/.test(d)) return false;
        for (const tamanho of [9, 10]) {
            let soma = 0;
            for (let i = 0; i < tamanho; i++) soma += Number(d[i]) * (tamanho + 1 - i);
            const resto = (soma * 10) % 11;
            if ((resto === 10 ? 0 : resto) !== Number(d[tamanho])) return false;
        }
        return true;
    }

    function cnpjValido(d) {
        if (!/^\d{14}$/.test(d) || /^(\d)\1{13}$/.test(d)) return false;
        for (const tamanho of [12, 13]) {
            let soma = 0, peso = tamanho - 7;
            for (let i = 0; i < tamanho; i++) {
                soma += Number(d[i]) * peso;
                peso = peso === 2 ? 9 : peso - 1;
            }
            const resto = soma % 11;
            if ((resto < 2 ? 0 : 11 - resto) !== Number(d[tamanho])) return false;
        }
        return true;
    }

    function documentoValido(tipo, numero) {
        const d = digitos(numero);
        return tipo === 'CPF' ? cpfValido(d) : tipo === 'CNPJ' ? cnpjValido(d) : false;
    }

    function mascarar(tipo, valor) {
        const d = digitos(valor).slice(0, tipo === 'CNPJ' ? 14 : 11);
        if (tipo === 'CNPJ') {
            return d.replace(/^(\d{2})(\d)/, '$1.$2')
                    .replace(/^(\d{2})\.(\d{3})(\d)/, '$1.$2.$3')
                    .replace(/\.(\d{3})(\d)/, '.$1/$2')
                    .replace(/(\d{4})(\d)/, '$1-$2');
        }
        return d.replace(/^(\d{3})(\d)/, '$1.$2')
                .replace(/^(\d{3})\.(\d{3})(\d)/, '$1.$2.$3')
                .replace(/\.(\d{3})(\d)/, '.$1-$2');
    }

    // Liga um <select> CPF/CNPJ a um <input> com máscara dinâmica.
    function ligarCampos(select, input) {
        function aplicar() {
            input.placeholder = select.value === 'CNPJ' ? 'CNPJ: 00.000.000/0000-00' : 'CPF: 000.000.000-00';
            input.maxLength = select.value === 'CNPJ' ? 18 : 14;
            input.value = mascarar(select.value, input.value);
        }
        select.addEventListener('change', aplicar);
        input.addEventListener('input', aplicar);
        aplicar();
    }

    window.LeafDocumento = { documentoValido, mascarar, ligarCampos, digitos };
})();
