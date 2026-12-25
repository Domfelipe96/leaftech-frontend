// DANFE fictícia em PDF, gerada no navegador sem biblioteca externa.
// Layout fiel ao documento auxiliar da NF-e (cabeçalho, emitente,
// destinatário, itens, totais, chave de acesso), com selo bem visível
// de documento fictício, sem valor fiscal.
(function () {
    const EMITENTE = {
        nome: 'LEAF TECH ERP LTDA',
        cnpj: '61.691.155/8235-66',
        endereco: 'Loja virtual de hortifruti - venda pela internet',
    };

    function moeda(v) {
        return Number(v || 0).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    }

    // Chave de acesso fictícia de 44 dígitos derivada da venda.
    function chaveFicticia(vendaId, data) {
        const d = new Date(data || Date.now());
        const aamm = String(d.getFullYear()).slice(2) + String(d.getMonth() + 1).padStart(2, '0');
        let base = '35' + aamm + EMITENTE.cnpj.replace(/\D/g, '') + '55' + '001';
        let numero = '';
        const id = String(vendaId || '');
        for (let i = 0; i < id.length && numero.length < 9; i++) {
            const c = id.charCodeAt(i);
            numero += String(c % 10);
        }
        base += numero.padStart(9, '0') + '1' + '00000001';
        base = base.slice(0, 43);
        let soma = 0, peso = 2;
        for (let i = base.length - 1; i >= 0; i--) {
            soma += Number(base[i]) * peso;
            peso = peso === 9 ? 2 : peso + 1;
        }
        const dv = 11 - (soma % 11);
        return base + (dv >= 10 ? '0' : String(dv));
    }

    function formatarChave(chave) {
        return chave.replace(/(\d{4})(?=\d)/g, '$1 ');
    }

    function escaparPdf(texto) {
        // WinAnsi: acentos do português viram escapes octais do latin-1.
        return String(texto == null ? '' : texto).split('').map(function (ch) {
            const code = ch.charCodeAt(0);
            if (ch === '(' || ch === ')' || ch === '\\') return '\\' + ch;
            if (code >= 32 && code < 127) return ch;
            if (code >= 160 && code <= 255) return '\\' + code.toString(8).padStart(3, '0');
            return '-';
        }).join('');
    }

    function gerarPdf(dados) {
        const venda = dados || {};
        const cliente = venda.cliente || {};
        const documento = cliente.documento || {};
        const endereco = cliente.endereco || {};
        const itens = venda.itens || [];
        const data = venda.data ? new Date(venda.data) : new Date();
        const chave = chaveFicticia(venda.venda_id, data);
        const numeroNota = chave.slice(25, 34).replace(/^0+/, '') || '1';
        const pagamento = { pix: 'PIX', dinheiro: 'Dinheiro', debito: 'Cartão de débito', credito: 'Cartão de crédito' }[venda.forma_pagamento] || venda.forma_pagamento || 'Não informado';

        const ops = [];
        function texto(x, y, tamanho, conteudo, negrito) {
            ops.push('BT /' + (negrito ? 'F2' : 'F1') + ' ' + tamanho + ' Tf ' + x + ' ' + y + ' Td (' + escaparPdf(conteudo) + ') Tj ET');
        }
        function caixa(x, y, w, h) {
            ops.push(x + ' ' + y + ' ' + w + ' ' + h + ' re S');
        }
        function linha(x1, y1, x2, y2) {
            ops.push(x1 + ' ' + y1 + ' m ' + x2 + ' ' + y2 + ' l S');
        }
        ops.push('0.6 w');

        // Selo de fictícia no topo e marca d'água diagonal.
        ops.push('1 0.85 0.85 rg 28 788 539 26 re f 0 0 0 rg');
        texto(90, 797, 13, 'DANFE FICTÍCIA — SEM VALOR FISCAL', true);
        ops.push('q 0.92 0.92 0.92 rg BT /F2 54 Tf 0.707 0.707 -0.707 0.707 90 210 Tm (FICTÍCIA) Tj ET Q 0 0 0 rg');

        // Cabeçalho DANFE
        caixa(28, 700, 539, 82);
        linha(238, 700, 238, 782); linha(378, 700, 378, 782);
        texto(38, 762, 10, EMITENTE.nome, true);
        texto(38, 748, 8, EMITENTE.endereco);
        texto(38, 734, 8, 'CNPJ: ' + EMITENTE.cnpj);
        texto(38, 720, 8, 'IE: ISENTO (fictícia)');
        texto(262, 762, 16, 'DANFE', true);
        texto(248, 748, 7.5, 'Documento Auxiliar da Nota');
        texto(252, 738, 7.5, 'Fiscal Eletrônica');
        texto(258, 724, 8, '0 - ENTRADA');
        texto(258, 712, 8, '1 - SAÍDA', true);
        texto(388, 766, 8, 'CHAVE DE ACESSO', true);
        texto(388, 752, 8.5, formatarChave(chave).slice(0, 29));
        texto(388, 740, 8.5, formatarChave(chave).slice(30));
        // Código de barras decorativo derivado da chave
        let bx = 390;
        for (let i = 0; i < 44 && bx < 555; i++) {
            const largura = 1 + (Number(chave[i]) % 3);
            if (i % 2 === 0) ops.push(bx + ' 706 ' + largura + ' 24 re f');
            bx += largura + 1.6;
        }

        texto(28, 686, 9, 'Nº ' + numeroNota.padStart(9, '0') + '   SÉRIE 1   FOLHA 1/1', true);
        texto(330, 686, 9, 'EMISSÃO: ' + data.toLocaleString('pt-BR'), true);
        texto(28, 672, 8, 'NATUREZA DA OPERAÇÃO: VENDA DE MERCADORIA (FICTÍCIA)');
        texto(330, 672, 8, 'FORMA DE PAGAMENTO: ' + pagamento.toUpperCase());

        // Destinatário
        caixa(28, 596, 539, 64);
        texto(34, 646, 8, 'DESTINATÁRIO / REMETENTE', true);
        texto(34, 632, 9, cliente.nome || 'Cliente Leaf Tech', true);
        texto(34, 618, 8, (documento.tipo || 'CPF/CNPJ') + ': ' + (documento.numero || 'não informado') +
            (documento.tipo === 'CNPJ' ? '   IE: ' + (cliente.inscricao_estadual || 'ISENTO')
                                      : (cliente.rg ? '   RG: ' + cliente.rg : '')));
        const enderecoTexto = [[endereco.rua, endereco.numero, endereco.complemento].filter(Boolean).join(', '),
            endereco.bairro, [endereco.cidade, endereco.estado].filter(Boolean).join(' - '),
            endereco.cep ? 'CEP ' + String(endereco.cep).replace(/^(\d{5})(\d{3})$/, '$1-$2') : ''].filter(Boolean).join(' - ');
        texto(34, 604, 8, 'ENDEREÇO: ' + (enderecoTexto || 'não informado'));
        texto(360, 632, 8, 'E-MAIL: ' + (cliente.email || '-'));
        texto(360, 618, 8, 'TELEFONE: ' + (cliente.telefone || '-'));

        // Itens
        let y = 580;
        texto(28, y, 8, 'DADOS DOS PRODUTOS / SERVIÇOS', true);
        y -= 8; caixa(28, y - 14, 539, 18);
        texto(34, y - 9, 7.5, 'CÓD.', true); texto(80, y - 9, 7.5, 'DESCRIÇÃO', true);
        texto(330, y - 9, 7.5, 'QTD.', true); texto(380, y - 9, 7.5, 'VALOR UNIT.', true);
        texto(480, y - 9, 7.5, 'VALOR TOTAL', true);
        y -= 30;
        itens.forEach(function (item, i) {
            texto(34, y, 8.5, String(i + 1).padStart(3, '0'));
            texto(80, y, 8.5, item.nome);
            texto(335, y, 8.5, String(item.quantidade || 1));
            texto(395, y, 8.5, moeda(item.preco));
            texto(495, y, 8.5, moeda(item.preco * (item.quantidade || 1)));
            y -= 16;
        });
        linha(28, y + 6, 567, y + 6);

        // Totais
        y -= 14;
        caixa(28, y - 58, 539, 66);
        texto(34, y - 2, 8, 'CÁLCULO DO IMPOSTO (FICTÍCIO — SEM VALOR FISCAL)', true);
        texto(34, y - 20, 8, 'BASE DE CÁLCULO ICMS: 0,00    VALOR ICMS: 0,00    FRETE: 0,00    DESCONTO: 0,00');
        texto(34, y - 38, 8, 'VALOR TOTAL DOS PRODUTOS: ' + moeda(venda.valor_total));
        texto(360, y - 38, 11, 'VALOR TOTAL DA NOTA: R$ ' + moeda(venda.valor_total), true);

        y -= 92;
        texto(28, y, 8, 'INFORMAÇÕES COMPLEMENTARES', true);
        texto(28, y - 14, 8, 'Documento fictício emitido pela Leaf Tech apenas para conferência do pedido.');
        texto(28, y - 28, 8, 'Não é nota fiscal, não possui autorização da SEFAZ e não tem valor fiscal ou jurídico.');
        texto(28, y - 42, 8, 'Pedido: ' + (venda.venda_id || '-') + '  ·  Emitente fictício: ' + EMITENTE.nome + '  CNPJ ' + EMITENTE.cnpj);

        const conteudo = ops.join('\n');
        const objetos = [
            '<< /Type /Catalog /Pages 2 0 R >>',
            '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
            '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 4 0 R /F2 5 0 R >> >> /Contents 6 0 R >>',
            '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>',
            '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>',
            '<< /Length ' + conteudo.length + ' >>\nstream\n' + conteudo + '\nendstream',
        ];
        let pdf = '%PDF-1.4\n';
        const offsets = [];
        objetos.forEach(function (obj, i) {
            offsets.push(pdf.length);
            pdf += (i + 1) + ' 0 obj\n' + obj + '\nendobj\n';
        });
        const xref = pdf.length;
        pdf += 'xref\n0 ' + (objetos.length + 1) + '\n0000000000 65535 f \n';
        offsets.forEach(function (off) { pdf += String(off).padStart(10, '0') + ' 00000 n \n'; });
        pdf += 'trailer\n<< /Size ' + (objetos.length + 1) + ' /Root 1 0 R >>\nstartxref\n' + xref + '\n%%EOF';
        return new Blob([pdf], { type: 'application/pdf' });
    }

    function baixar(dados) {
        const blob = gerarPdf(dados);
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'danfe-ficticia-leaf-tech-' + String((dados && dados.venda_id) || 'pedido').slice(-8) + '.pdf';
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(function () { URL.revokeObjectURL(url); }, 4000);
    }

    window.LeafDanfe = { baixar, gerarPdf, chaveFicticia };
})();
