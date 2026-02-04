const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = 3000;

// Middleware
app.use(cors());
app.use(express.json());

// Arquivo para salvar os dados
const DATA_FILE = path.join(__dirname, 'tracking-data.json');

// Inicializar arquivo se não existir
if (!fs.existsSync(DATA_FILE)) {
    fs.writeFileSync(DATA_FILE, JSON.stringify([], null, 2));
}

// Função para ler dados
function readData() {
    try {
        const data = fs.readFileSync(DATA_FILE, 'utf8');
        return JSON.parse(data);
    } catch (error) {
        return [];
    }
}

// Função para salvar dados
function saveData(newData) {
    try {
        // Não salvar eventos vazios ou sem visitor_id
        if (!newData || Object.keys(newData).length === 0) {
            console.log('⚠️ Evento vazio ignorado');
            return false;
        }

        if (!newData.visitor_id) {
            console.log('⚠️ Evento sem visitor_id ignorado');
            return false;
        }

        const data = readData();
        data.push(newData);
        fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
        return true;
    } catch (error) {
        console.error('Erro ao salvar dados:', error);
        return false;
    }
}

// Rota principal do webhook
app.post('/webhook', (req, res) => {
    const data = req.body;

    console.log('\n📥 NOVO DADO RECEBIDO:');
    console.log('Timestamp:', new Date().toISOString());
    console.log('Visitor ID:', data.visitor_id || 'N/A');
    console.log('Event Type:', data.event_type || 'N/A');

    // Mostrar IP
    if (data.ip) {
        console.log('IP:', data.ip);
    }

    // Mostrar localização baseada no IP
    if (data.location) {
        console.log('📍 Localização (IP):', `${data.location.city}, ${data.location.region} - ${data.location.country}`);
        console.log('   Coordenadas:', `${data.location.latitude}, ${data.location.longitude}`);
    }

    // Mostrar GPS se disponível
    if (data.event_type === 'gps_location') {
        console.log('🛰️ GPS Preciso:');
        console.log('   Coordenadas:', `${data.latitude}, ${data.longitude}`);
        console.log('   Precisão:', data.accuracy ? `±${data.accuracy}m` : 'N/A');
    }

    // Mostrar status do GPS
    if (data.event_type === 'gps_status') {
        console.log('🛰️ GPS:', data.gps_enabled ? 'Ativo' : 'Inativo');
        if (!data.gps_enabled) {
            console.log('   Motivo:', data.reason);
        }
    }

    // Mostrar informações de conexão
    if (data.connection) {
        console.log('🌐 Conexão:', data.connection.isp);
    }

    console.log('-------------------\n');

    // Salvar no arquivo JSON
    const saved = saveData(data);

    if (saved) {
        res.status(200).json({
            success: true,
            message: 'Dados recebidos e salvos com sucesso'
        });
    } else {
        res.status(500).json({
            success: false,
            message: 'Erro ao salvar dados'
        });
    }
});

// Rota para visualizar todos os dados (dashboard simples)
app.get('/dashboard', (req, res) => {
    const data = readData();

    // Agrupar eventos por visitante para calcular tempo na página
    const visitors = {};
    data.forEach(item => {
        if (item.visitor_id) {
            if (!visitors[item.visitor_id]) {
                visitors[item.visitor_id] = {
                    firstEvent: item.timestamp,
                    lastEvent: item.timestamp,
                    eventCount: 0
                };
            }
            visitors[item.visitor_id].eventCount++;
            if (item.timestamp < visitors[item.visitor_id].firstEvent) {
                visitors[item.visitor_id].firstEvent = item.timestamp;
            }
            if (item.timestamp > visitors[item.visitor_id].lastEvent) {
                visitors[item.visitor_id].lastEvent = item.timestamp;
            }
        }
    });

    // Calcular tempo na página para cada visitante
    const visitorTimeOnPage = {};
    Object.keys(visitors).forEach(visitorId => {
        const first = new Date(visitors[visitorId].firstEvent).getTime();
        const last = new Date(visitors[visitorId].lastEvent).getTime();
        visitorTimeOnPage[visitorId] = Math.round((last - first) / 1000); // em segundos
    });

    // Estatísticas
    const stats = {
        totalEventos: data.length,
        visitantesUnicos: [...new Set(data.map(d => d.visitor_id))].length,
        tiposEventos: {},
        cliquesWhatsApp: 0,
        comLocalizacao: 0,
        tempoMedioNaPagina: 0
    };

    const tempos = [];
    data.forEach(item => {
        // Contar tipos de eventos
        stats.tiposEventos[item.event_type] = (stats.tiposEventos[item.event_type] || 0) + 1;

        // Contar cliques no WhatsApp
        if (item.event_type === 'whatsapp_click') {
            stats.cliquesWhatsApp++;
        }

        // Contar com localização
        if (item.latitude && item.longitude) {
            stats.comLocalizacao++;
        }
    });

    // Calcular tempo médio na página
    Object.values(visitorTimeOnPage).forEach(tempo => {
        tempos.push(tempo);
    });
    if (tempos.length > 0) {
        stats.tempoMedioNaPagina = Math.round(tempos.reduce((a, b) => a + b, 0) / tempos.length);
    }

    // HTML do dashboard
    const html = `
    <!DOCTYPE html>
    <html>
    <head>
        <title>Dashboard de Rastreamento</title>
        <style>
            * { margin: 0; padding: 0; box-sizing: border-box; }
            body {
                font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
                background: linear-gradient(135deg, #1a1a2e 0%, #16213e 100%);
                color: #fff;
                padding: 20px;
                min-height: 100vh;
            }
            .container {
                max-width: 1400px;
                margin: 0 auto;
            }
            h1 {
                text-align: center;
                margin-bottom: 30px;
                font-size: 2.5em;
            }
            .stats {
                display: grid;
                grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
                gap: 20px;
                margin-bottom: 30px;
            }
            .stat-card {
                background: rgba(255, 255, 255, 0.1);
                border-radius: 12px;
                padding: 20px;
                text-align: center;
                border: 1px solid rgba(255, 255, 255, 0.2);
            }
            .stat-value {
                font-size: 2.5em;
                font-weight: bold;
                color: #25D366;
                margin-bottom: 10px;
            }
            .stat-label {
                color: #a0a0b0;
                font-size: 0.9em;
            }
            .events-table {
                background: rgba(255, 255, 255, 0.05);
                border-radius: 12px;
                overflow: hidden;
                overflow-x: auto;
            }
            table {
                width: 100%;
                border-collapse: collapse;
                min-width: 900px;
            }
            th {
                background: rgba(37, 211, 102, 0.2);
                padding: 15px;
                text-align: left;
                font-weight: 600;
                white-space: nowrap;
            }
            td {
                padding: 12px 15px;
                border-bottom: 1px solid rgba(255, 255, 255, 0.1);
                vertical-align: top;
            }
            tr:hover {
                background: rgba(255, 255, 255, 0.05);
            }
            .badge {
                display: inline-block;
                padding: 4px 12px;
                border-radius: 20px;
                font-size: 0.8em;
                font-weight: 600;
                white-space: nowrap;
            }
            .badge-page_visit { background: #667eea; }
            .badge-gps_location { background: #10b981; }
            .badge-gps_status { background: #6b7280; }
            .badge-click { background: #f59e0b; }
            .badge-whatsapp_click { background: #10b981; }
            .badge-page_exit { background: #ef4444; }
            .badge-auto_redirect { background: #8b5cf6; }
            .location-info {
                font-size: 0.9em;
                line-height: 1.4;
            }
            .location-info div {
                margin: 2px 0;
            }
            .refresh {
                text-align: center;
                margin-bottom: 20px;
            }
            .refresh button {
                background: linear-gradient(135deg, #25D366, #128C7E);
                color: white;
                border: none;
                padding: 12px 30px;
                border-radius: 8px;
                cursor: pointer;
                font-size: 1em;
                font-weight: 600;
            }
            .refresh button:hover {
                transform: translateY(-2px);
                box-shadow: 0 4px 15px rgba(37, 211, 102, 0.4);
            }
            .copy-btn {
                background: #3b82f6;
                border: none;
                color: white;
                padding: 4px 8px;
                border-radius: 4px;
                cursor: pointer;
                font-size: 0.8em;
                margin-left: 5px;
            }
            .copy-btn:hover {
                background: #2563eb;
            }
            code {
                background: rgba(0,0,0,0.3);
                padding: 2px 6px;
                border-radius: 3px;
                font-size: 0.85em;
            }
        </style>
    </head>
    <body>
        <div class="container">
            <h1>📊 Dashboard de Rastreamento</h1>

            <div class="refresh">
                <button onclick="location.reload()">🔄 Atualizar Dados</button>
            </div>

            <div class="stats">
                <div class="stat-card">
                    <div class="stat-value">${stats.totalEventos}</div>
                    <div class="stat-label">Total de Eventos</div>
                </div>
                <div class="stat-card">
                    <div class="stat-value">${stats.visitantesUnicos}</div>
                    <div class="stat-label">Visitantes Únicos</div>
                </div>
                <div class="stat-card">
                    <div class="stat-value">${stats.cliquesWhatsApp}</div>
                    <div class="stat-label">Cliques WhatsApp</div>
                </div>
                <div class="stat-card">
                    <div class="stat-value">${stats.comLocalizacao}</div>
                    <div class="stat-label">Com IP/Localização</div>
                </div>
                <div class="stat-card">
                    <div class="stat-value">${stats.tempoMedioNaPagina}s</div>
                    <div class="stat-label">Tempo Médio na Página</div>
                </div>
            </div>

            <div class="events-table">
                <table>
                    <thead>
                        <tr>
                            <th>Timestamp</th>
                            <th>Visitor ID</th>
                            <th>Event Type</th>
                            <th>IP</th>
                            <th>Localização</th>
                            <th>Tempo na Página</th>
                            <th>Detalhes</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${data.reverse().map(item => {
                            // Formatar timestamp
                            const timestamp = item.timestamp ?
                                new Date(item.timestamp).toLocaleString('pt-BR') : '-';

                            // Formatar visitor ID
                            const visitorId = item.visitor_id ?
                                `<code title="${item.visitor_id}">${item.visitor_id.substring(0, 15)}...</code>` : '-';

                            // Calcular tempo na página para este visitante
                            let timeOnPageHtml = '-';
                            if (item.visitor_id && visitorTimeOnPage[item.visitor_id]) {
                                const segundos = visitorTimeOnPage[item.visitor_id];
                                if (segundos < 60) {
                                    timeOnPageHtml = `⏱️ ${segundos}s`;
                                } else {
                                    const minutos = Math.floor(segundos / 60);
                                    const segs = segundos % 60;
                                    timeOnPageHtml = `⏱️ ${minutos}m ${segs}s`;
                                }
                            }

                            // Formatar localização
                            let locationHtml = '-';
                            if (item.location && item.location.city) {
                                locationHtml = `
                                    <div class="location-info">
                                        <div>🏙️ ${item.location.city}</div>
                                        <div>📍 ${item.location.region} - ${item.location.country}</div>
                                        ${item.location.latitude ? `<div>🌐 ${item.location.latitude.toFixed(4)}, ${item.location.longitude.toFixed(4)}</div>` : ''}
                                    </div>
                                `;
                            } else if (item.event_type === 'gps_location' && item.latitude) {
                                locationHtml = `
                                    <div class="location-info">
                                        <div>🛰️ GPS Preciso</div>
                                        <div>📍 ${item.latitude.toFixed(6)}, ${item.longitude.toFixed(6)}</div>
                                        ${item.accuracy ? `<div> Precisão: ±${item.accuracy}m</div>` : ''}
                                    </div>
                                `;
                            } else if (item.event_type === 'gps_status') {
                                locationHtml = `
                                    <div class="location-info">
                                        <div>🛰️ GPS: ${item.gps_enabled ? '✅ Ativo' : '❌ Inativo'}</div>
                                        ${!item.gps_enabled ? `<div>⚠️ ${item.reason || 'Não permitido'}</div>` : ''}
                                    </div>
                                `;
                            }

                            // Formatar detalhes
                            let details = '';
                            if (item.event_type === 'whatsapp_click') {
                                details = `📱 ${item.phoneNumber}`;
                                if (item.message) {
                                    details += `<br>💬 "${item.message}"`;
                                }
                                if (item.timeOnPageFormatted) {
                                    details += `<br><strong style="color: #25D366;">⏱️ Tempo até clicar: ${item.timeOnPageFormatted}</strong>`;
                                }
                            } else if (item.event_type === 'page_visit') {
                                details = `🖥️ ${item.platform || 'N/A'}`;
                                if (item.connection && item.connection.isp) {
                                    details += `<br>🌐 ${item.connection.isp}`;
                                }
                            } else if (item.event_type === 'click') {
                                details = `🖱️ ${item.element || 'N/A'}`;
                            } else if (item.event_type === 'page_exit' && item.timeOnPage) {
                                details = `⏱️ Tempo total: ${item.timeOnPage}s`;
                            }

                            // IP
                            const ip = item.ip || '-';

                            return `
                                <tr>
                                    <td>${timestamp}</td>
                                    <td>${visitorId}</td>
                                    <td><span class="badge badge-${item.event_type}">${item.event_type}</span></td>
                                    <td>${ip}</td>
                                    <td>${locationHtml}</td>
                                    <td>${timeOnPageHtml}</td>
                                    <td>${details}</td>
                                </tr>
                            `;
                        }).join('')}
                    </tbody>
                </table>
            </div>
        </div>
    </body>
    </html>
    `;

    res.send(html);
});

// Rota para exportar dados como JSON
app.get('/api/data', (req, res) => {
    const data = readData();
    res.json(data);
});

// Rota para limpar dados
app.delete('/api/data', (req, res) => {
    fs.writeFileSync(DATA_FILE, JSON.stringify([], null, 2));
    res.json({ success: true, message: 'Dados limpos com sucesso' });
});

// Rota para estatísticas da API
app.get('/api/stats', (req, res) => {
    const data = readData();
    const visitantesUnicos = [...new Set(data.map(d => d.visitor_id))];

    const stats = {
        totalEventos: data.length,
        visitantesUnicos: visitantesUnicos.length,
        ultimos10Eventos: data.slice(-10).reverse(),
        eventosPorTipo: {},
        eventosPorIP: {},
        mediaTempoNaPagina: 0
    };

    // Calcular eventos por tipo
    data.forEach(item => {
        stats.eventosPorTipo[item.event_type] = (stats.eventosPorTipo[item.event_type] || 0) + 1;

        if (item.ip) {
            stats.eventosPorIP[item.ip] = (stats.eventosPorIP[item.ip] || 0) + 1;
        }

        if (item.event_type === 'page_exit' && item.timeOnPage) {
            stats.mediaTempoNaPagina += item.timeOnPage;
        }
    });

    if (stats.eventosPorTipo['page_exit'] > 0) {
        stats.mediaTempoNaPagina = Math.round(stats.mediaTempoNaPagina / stats.eventosPorTipo['page_exit']);
    }

    res.json(stats);
});

// Servir arquivos estáticos
app.use(express.static(__dirname));

// Iniciar servidor
app.listen(PORT, () => {
    console.log('\n✅ Servidor rodando!');
    console.log(`📡 Webhook URL: http://localhost:${PORT}/webhook`);
    console.log(`📊 Dashboard URL: http://localhost:${PORT}/dashboard`);
    console.log(`📁 Dados salvos em: ${DATA_FILE}`);
    console.log('\n⚠️  Configure no HTML:');
    console.log(`   const WEBHOOK_URL = 'http://localhost:${PORT}/webhook';\n`);
});

// Auto-reload quando houver mudanças
if (process.env.NODE_ENV !== 'production') {
    console.log('🔄 Modo desenvolvimento ativo');
}
