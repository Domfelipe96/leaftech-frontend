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
const timeRemainingDisplay = document.getElementById("time-remaining");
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

// Atualiza o status e o tempo restante
function startDeliveryTracking() {
    let timeRemaining = totalTime;

    // Configura o botão "Confirmar Entrega" desde o início
    confirmButton.textContent = "Aguarde..."; // Mensagem inicial do botão
    confirmButton.disabled = true; // Desativa o botão
    confirmButton.style.display = "block"; // Garante que o botão esteja visível

    const timer = setInterval(() => {
        // Atualiza o tempo restante
        timeRemaining--;
        moverEntregador(1 - timeRemaining / totalTime);
        const minutes = Math.floor(timeRemaining / 60);
        const seconds = timeRemaining % 60;
        timeRemainingDisplay.textContent = `${minutes}:${seconds.toString().padStart(2, "0")}`;

        // Atualiza o status nos intervalos corretos
        if (timeRemaining === 40) {
            statusDisplay.textContent = statuses[0]; // "Aguarde a confirmação do pedido"
        } else if (timeRemaining === 20) {
            statusDisplay.textContent = statuses[1]; // "Pedido confirmado"
        } else if (timeRemaining === 10) {
            statusDisplay.textContent = statuses[2]; // "Pedido saiu para Entrega"
        }

        // Exibe a mensagem final e habilita o botão após o tempo
        if (timeRemaining <= 0) {
            clearInterval(timer); // Para o temporizador
            statusDisplay.textContent = statuses[3]; // "Entrega Realizada com sucesso"
            confirmButton.textContent = "Confirmar Entrega"; // Atualiza a mensagem do botão
            confirmButton.disabled = false; // Habilita o botão
        }
    }, 1000); // A cada segundo
}

// Ação para o botão "Confirmar Entrega"
function confirmDelivery() {
    if (!confirmButton.disabled) { // Apenas executa se o botão estiver habilitado
        statusDisplay.textContent = "Entrega Confirmada! Obrigado e volte sempre!"; // Mensagem de confirmação
        confirmButton.style.display = "none"; // Esconde o botão após a confirmação
        alert("Entrega Confirmada! Obrigado e volte sempre!"); // Exibe o alert com a mensagem de agradecimento
    }
}

// Lógica para o botão de logout
function handleLogout() {
    window.location.href = "../index.html"; // Redireciona para a página de login
}

// Inicia o rastreamento quando a página é carregada
document.addEventListener("DOMContentLoaded", () => {
    iniciarMapaEntrega();
    startDeliveryTracking();
    confirmButton.addEventListener("click", confirmDelivery);
    logoutButton.addEventListener("click", handleLogout); // Adiciona o evento de clique para logout
});
