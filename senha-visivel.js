// Ícone de olho nos campos de senha: alterna entre mostrar e ocultar os caracteres.
(function () {
    var OLHO = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>';
    var OLHO_FECHADO = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/></svg>';

    function preparar(campo) {
        if (campo.dataset.olhoSenha) return;
        campo.dataset.olhoSenha = '1';

        var envolucro = document.createElement('span');
        envolucro.className = 'campo-senha';
        campo.parentNode.insertBefore(envolucro, campo);
        envolucro.appendChild(campo);

        var botao = document.createElement('button');
        botao.type = 'button';
        botao.className = 'botao-olho-senha';
        botao.innerHTML = OLHO;
        botao.setAttribute('aria-label', 'Mostrar senha');
        botao.title = 'Mostrar senha';
        envolucro.appendChild(botao);

        botao.addEventListener('click', function () {
            var mostrar = campo.type === 'password';
            campo.type = mostrar ? 'text' : 'password';
            botao.innerHTML = mostrar ? OLHO_FECHADO : OLHO;
            botao.setAttribute('aria-label', mostrar ? 'Ocultar senha' : 'Mostrar senha');
            botao.title = mostrar ? 'Ocultar senha' : 'Mostrar senha';
            campo.focus();
        });
    }

    function iniciar() {
        document.querySelectorAll('input[type="password"]').forEach(preparar);
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', iniciar);
    } else {
        iniciar();
    }
})();
