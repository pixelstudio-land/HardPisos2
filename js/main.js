// Função que é chamada ao carregar a página
document.addEventListener("DOMContentLoaded", () => {
    inicializarDadosEstruturais();
});

// 1. POPULA OS DADOS VISUAIS (Logo, Nomes, Selects, Bônus)
function inicializarDadosEstruturais() {
    // 1.1 Nome da Marca (Header e Footer)
    const brandElements = document.querySelectorAll('.dynamic-brand');
    brandElements.forEach(el => {
        el.innerHTML = `${CONFIG.empresa.nome1} <span style="color: var(--primary);">${CONFIG.empresa.nome2}</span>`;
    });
    
    // Altera nomes em títulos de feature
    const h2BrandElements = document.querySelectorAll('.dynamic-feature-brand');
    h2BrandElements.forEach(el => {
        el.innerHTML = `<span style="color:var(--primary)">${CONFIG.empresa.nome1} ${CONFIG.empresa.nome2}</span>`;
    });

    // 1.2 Whatsapp Header Link
    const headerZapBtn = document.getElementById('headerZapBtn');
    if(headerZapBtn) {
        headerZapBtn.href = `https://wa.me/${CONFIG.empresa.whatsapp}`;
    }

    // 1.3 Popular Options de Piso Atual
    const pisoAtualSelect = document.getElementById('pisoAtual');
    if(pisoAtualSelect) {
        pisoAtualSelect.innerHTML = '';
        CONFIG.opcoesPisoAtual.forEach(op => {
            const tempOption = document.createElement('option');
            tempOption.value = op.valor;
            tempOption.innerText = op.texto;
            pisoAtualSelect.appendChild(tempOption);
        });
    }

    // 1.4 Popular Select de Modelos de Piso com Categorias
    const modeloSelect = document.getElementById('modelo');
    if(modeloSelect) {
        modeloSelect.innerHTML = '';
        
        // Agrupar por categorias
        const categorias = [...new Set(CONFIG.pisos.map(item => item.categoria))];
        
        categorias.forEach(cat => {
            const optgroup = document.createElement('optgroup');
            optgroup.label = cat;
            
            // Pega pisos da categoria atual
            const pisosDaCategoria = CONFIG.pisos.filter(p => p.categoria === cat);
            pisosDaCategoria.forEach(piso => {
                const tempOption = document.createElement('option');
                tempOption.value = piso.preco;
                tempOption.dataset.categoria = cat;
                tempOption.dataset.nome = piso.nome;
                const precoFormatado = piso.preco.toFixed(2).replace('.', ',');
                const prefixo = piso.aPartirDe ? 'a partir de ' : '';
                const sufixo = piso.condicao ? ` (${piso.condicao})` : '';
                if (piso.condicao) {
                    tempOption.dataset.condicao = `${prefixo}R$ ${precoFormatado}/m² (${piso.condicao})`;
                }
                tempOption.innerText = `${piso.nome} - ${prefixo}R$ ${precoFormatado}/m²${sufixo}`;
                optgroup.appendChild(tempOption);
            });
            
            modeloSelect.appendChild(optgroup);
        });
    }

    // 1.5 Popular Lista de Bônus no Modal
    const bonusListContainer = document.getElementById('bonusListRenderer');
    if(bonusListContainer) {
        bonusListContainer.innerHTML = '';
        CONFIG.bonus.forEach(bonus => {
            const div = document.createElement('div');
            div.className = `bonus-item ${bonus.gratis ? 'free' : ''}`;
            
            let strikeHtml = bonus.strike ? `<span class="strike">${bonus.strike}</span> ` : '';
            div.innerHTML = `
                <span><i class="fas fa-check"></i> ${bonus.titulo}</span>
                <span>${strikeHtml}${bonus.subtitulo}</span>
            `;
            bonusListContainer.appendChild(div);
        });
    }
}

// 2. FUNÇÃO DE CALCULAR E ABRIR MODAL
function calcular() {
    const metragemInput = document.getElementById('metragem').value;
    const metragem = parseFloat(metragemInput.replace(',', '.'));
    
    const modeloEl = document.getElementById('modelo');
    const selectedOption = modeloEl.options[modeloEl.selectedIndex];
    const modeloPreco = parseFloat(modeloEl.value);
    const modeloNome = selectedOption.text;
    const modeloCategoria = selectedOption.dataset.categoria || '';
    const modeloTitulo = selectedOption.dataset.nome || modeloNome.split('-')[0].trim();
    const modeloCondicao = selectedOption.dataset.condicao || '';

    const pisoAtual = document.getElementById('pisoAtual');
    const pisoAtualNome = pisoAtual.options[pisoAtual.selectedIndex].text;
    
    const nivelamentoEl = document.getElementById('nivelamento');
    const nivelamentoNome = nivelamentoEl.options[nivelamentoEl.selectedIndex].text;

    if (isNaN(metragem) || metragem < 1) {
        alert("Por favor, digite uma metragem válida.");
        return;
    }

    // Lógica de Preço
    let total = metragem * modeloPreco;
    const valorFormatado = total.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
    
    // Seta visualmente no modal
    document.getElementById('valorFinal').innerText = valorFormatado;
    const avisoCondicaoEl = document.getElementById('avisoCondicao');
    if (avisoCondicaoEl) {
        if (modeloCondicao) {
            avisoCondicaoEl.innerText = `Base: ${modeloCondicao}`;
            avisoCondicaoEl.style.display = 'block';
        } else {
            avisoCondicaoEl.innerText = '';
            avisoCondicaoEl.style.display = 'none';
        }
    }

    // Gerar Link do WhatsApp
    const nomeComercialPiso = modeloCategoria ? `${modeloCategoria} (${modeloTitulo})` : modeloTitulo;
    const obsCondicaoZap = modeloCondicao ? ` — ${modeloCondicao}` : '';
    const textoZap = `Olá, ${CONFIG.empresa.nome1} ${CONFIG.empresa.nome2}! Fiz uma simulação no site:\n\n` +
        `📐 *Metragem:* ${metragem}m²\n` +
        `🪵 *Modelo:* ${nomeComercialPiso}\n` +
        `📏 *Rodapé e Acessórios:* Inclusos\n` +
        `💰 *Valor Estimado:* ${valorFormatado}${obsCondicaoZap}\n\n` +
        `ℹ️ *Local:*\n` +
        `- Atual: ${pisoAtualNome}\n` +
        `- Nivelamento: ${nivelamentoNome}\n\n` +
        `Quero agendar visita técnica.`;

    const link = `https://wa.me/${CONFIG.empresa.whatsapp}?text=${encodeURIComponent(textoZap)}`;
    document.getElementById('linkZap').href = link;
    
    // Abre modal
    document.getElementById('modalResult').style.display = 'flex';

    // Dispara Evento pro Pixel (função no pixel.js)
    if(typeof trackLead === 'function') {
        trackLead(total);
    }
}

// 3. FECHAR MODAL
function fecharModal() {
    document.getElementById('modalResult').style.display = 'none';
}

window.onclick = function (event) {
    const modal = document.getElementById('modalResult');
    if (event.target == modal) {
        modal.style.display = "none";
    }
}
