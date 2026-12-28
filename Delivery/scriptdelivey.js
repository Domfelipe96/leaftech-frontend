// Lista de status
const statuses = [
    "Aguarde a confirmação do pedido",  // 0-20 segundos
    "Pedido confirmado",                // 20-40 segundos
    "Pedido saiu para Entrega",         // 40-60 segundos
    "Entrega Realizada com sucesso"     // Após o final
];

// Tempo total para a entrega (1 minuto em segundos)
const totalTime = 60;

// Inicializa os elementos
const statusDisplay = document.getElementById("status-display");
const confirmButton = document.getElementById("confirm-delivery");
const logoutButton = document.getElementById("logout-btn"); // Captura o botão de logout


// Mapa interativo animado: entregador percorre a rota durante a contagem.
// Se a biblioteca do mapa não carregar, volta para a imagem fixa.
let marcadorEntregador = null;
let rotaEntrega = null;

function iniciarMapaEntrega() {
    const destino = [-23.5505, -46.6333]; // São Paulo (demonstração)
    const origem = [-23.5614, -46.6559];
    rotaEntrega = [origem, [-23.5580, -46.6480], [-23.5540, -46.6410], destino];
    if (typeof L === "undefined") {
        document.getElementById("mapa-entrega").style.display = "none";
        document.getElementById("map-image").style.display = "block";
        return;
    }
    const mapa = L.map("mapa-entrega", { scrollWheelZoom: false });
    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: "&copy; OpenStreetMap"
    }).addTo(mapa);
    L.polyline(rotaEntrega, { color: "#00aeff", weight: 5, className: "rota-animada" }).addTo(mapa);
    L.marker(origem).addTo(mapa).bindPopup("Leaf Tech");
    L.marker(destino).addTo(mapa).bindPopup("Seu endereço");
    marcadorEntregador = L.marker(origem, {
        icon: L.divIcon({ className: "entregador-icone", html: "🛵", iconSize: [32, 32], iconAnchor: [16, 16] })
    }).addTo(mapa);
    mapa.fitBounds(L.latLngBounds(rotaEntrega), { padding: [30, 30] });
}

function moverEntregador(progresso) {
    if (!marcadorEntregador || !rotaEntrega) return;
    const trechos = rotaEntrega.length - 1;
    const posicao = Math.min(progresso, 1) * trechos;
    const trecho = Math.min(Math.floor(posicao), trechos - 1);
    const fracao = posicao - trecho;
    const [lat1, lng1] = rotaEntrega[trecho];
    const [lat2, lng2] = rotaEntrega[trecho + 1];
    marcadorEntregador.setLatLng([lat1 + (lat2 - lat1) * fracao, lng1 + (lng2 - lng1) * fracao]);
}

// Acompanhamento real: consulta o status do pedido na API a cada 10s.
// Sem entrega em andamento, volta ao início. Quando o status virar
// "entregue", notifica (notificação do navegador + aviso na tela) e
// direciona para a tela de início (Meu Perfil).
const ROTULOS_ENTREGA = {
    recebido: 'Pedido recebido — aguardando preparo',
    preparando: 'Preparando seu pedido',
    saiu_para_entrega: 'Pedido saiu para entrega 🛵',
    entregue: 'Entrega realizada com sucesso ✅',
    cancelado: 'Pedido cancelado',
};
const PROGRESSO_ENTREGA = { recebido: 0.15, preparando: 0.45, saiu_para_entrega: 0.8, entregue: 1 };
let entregaNotificada = false;

function notificarEntregaFeita() {
    if (entregaNotificada) return;
    entregaNotificada = true;
    const titulo = 'Leaf Tech: entrega concluída ✅';
    const corpo = 'Seu pedido foi entregue. Obrigado e volte sempre!';
    if ('Notification' in window && Notification.permission === 'granted') {
        try { new Notification(titulo, { body: corpo }); } catch (e) {}
    }
    statusDisplay.textContent = ROTULOS_ENTREGA.entregue;
    confirmButton.textContent = 'Entrega concluída — voltando ao início…';
    confirmButton.disabled = true;
    confirmButton.style.display = 'block';
    alert(titulo + '\n' + corpo);
    setTimeout(() => { window.location.href = '../Perfil/perfil.html'; }, 1500);
}

async function consultarEntrega() {
    const token = localStorage.getItem('tokenSessao');
    if (!token) { window.location.href = '../index.html'; return; }
    try {
        const response = await fetch(API_BASE_URL + '/meu-perfil', {
            headers: { Authorization: 'Bearer ' + token },
        });
        if (!response.ok) throw new Error('perfil');
        const dados = await response.json();
        const pedidos = dados.pedidos || [];
        const pedidoId = new URLSearchParams(window.location.search).get('pedido');
        const pedido = pedidos.find((p) => String(p._id) === pedidoId)
            || pedidos.find((p) => ['recebido', 'preparando', 'saiu_para_entrega'].includes(p.status || 'recebido'));
        if (!pedido) {
            statusDisplay.textContent = 'Nenhuma entrega em andamento. Voltando ao início…';
            setTimeout(() => { window.location.href = '../Perfil/perfil.html'; }, 1500);
            return;
        }
        const status = pedido.status || 'recebido';
        statusDisplay.textContent = ROTULOS_ENTREGA[status] || status;
        moverEntregador(PROGRESSO_ENTREGA[status] || 0.1);
        if (status === 'entregue') { notificarEntregaFeita(); return; }
        if (status === 'cancelado') {
            setTimeout(() => { window.location.href = '../Perfil/perfil.html'; }, 2500);
            return;
        }
        setTimeout(consultarEntrega, 10000);
    } catch (e) {
        statusDisplay.textContent = 'Não foi possível atualizar o status agora. Tentando de novo…';
        setTimeout(consultarEntrega, 10000);
    }
}

function startDeliveryTracking() {
    confirmButton.style.display = 'none';
    if ('Notification' in window && Notification.permission === 'default') {
        Notification.requestPermission().catch(() => {});
    }
    consultarEntrega();
}

// Lógica para o botão de logout
function handleLogout() {
    window.location.href = "../index.html"; // Redireciona para a página de login
}

// Inicia o rastreamento quando a página é carregada
document.addEventListener("DOMContentLoaded", () => {
    iniciarMapaEntrega();
    startDeliveryTracking();
    logoutButton.addEventListener("click", handleLogout); // Adiciona o evento de clique para logout
});
