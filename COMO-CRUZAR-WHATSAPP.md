# 🎯 GUIA: COMO CRUZAR WHATSAPP COM RASTREAMENTO

## 📊 INFORMAÇÕES CAPTURADAS AGORA

Cada visitante gera um **fingerprint único** + visitor_id + informações detalhadas:

### 🆔 Identificadores Únicos:
```json
{
  "visitor_id": "visitor_1770183582356_pni47ce2f",
  "fingerprint": "fp_a3b2c1d4",
  "first_visit": "2026-02-04T05:39:42.357Z"
}
```

### 📱 Informações do Dispositivo:
```json
{
  "browser_info": {
    "browser": "Chrome",
    "browser_version": "144.0.0.0",
    "os": "Windows",
    "device_type": "Desktop",
    "screen_resolution": "1920x1080",
    "hardware": "8",
    "device_memory": 8,
    "connection": {
      "type": "4g",
      "downlink": 10,
      "rtt": 50
    }
  }
}
```

### 📍 Localização:
```json
{
  "ip": "45.160.88.131",
  "location": {
    "city": "São José",
    "region": "Santa Catarina",
    "country": "Brazil",
    "latitude": -27.6157,
    "longitude": -48.6235
  },
  "connection": {
    "isp": "Vero S.A"
  }
}
```

---

## 🔗 MÉTODOS PARA CRUZAR COM WHATSAPP

### MÉTODO 1: Incluir Referência na Mensagem ✅

**Alterar o link para incluir o visitor_id:**

No arquivo HTML, linha do botão do WhatsApp:
```javascript
href="https://web.whatsapp.com/send?phone=5521959404751&text=Oi%20Julia%2C%20tudo%20certo%3F%0A%0ACódigo:%20${visitor_id}"
```

**Resultado na mensagem:**
```
Oi Julia, tudo certo?

Código: visitor_1770183582356_pni47ce2f
```

Quando receber a mensagem, você pode:
1. Copiar o código
2. Procurar no arquivo `tracking-data.json`
3. Ver TODAS as informações daquela pessoa

---

### MÉTODO 2: Criar um Mini-Sistema de Busca 📋

**Crie um arquivo `buscar-visitante.html`:**

```html
<!DOCTYPE html>
<html lang="pt-BR">
<head>
    <meta charset="UTF-8">
    <title>Buscar Visitante</title>
    <style>
        body { font-family: Arial; padding: 20px; background: #1a1a2e; color: #fff; }
        input { padding: 10px; font-size: 16px; width: 300px; }
        button { padding: 10px 20px; font-size: 16px; background: #25D366; color: white; border: none; cursor: pointer; }
        .result { margin-top: 20px; padding: 20px; background: #16213e; border-radius: 10px; }
    </style>
</head>
<body>
    <h1>🔍 Buscar Visitante</h1>
    <input type="text" id="searchCode" placeholder="Cole o código da mensagem aqui...">
    <button onclick="buscar()">Buscar</button>

    <div id="result" class="result" style="display:none;"></div>

    <script>
        async function buscar() {
            const codigo = document.getElementById('searchCode').value;

            // Carregar dados
            const response = await fetch('http://localhost:3000/api/data');
            const data = await response.json();

            // Buscar pelo código
            const visitante = data.filter(item =>
                item.visitor_id === codigo ||
                item.fingerprint === codigo
            );

            if (visitante.length > 0) {
                const primeiro = visitante[0];
                document.getElementById('result').innerHTML = `
                    <h2>✅ Visitante Encontrado!</h2>
                    <p><strong>ID:</strong> ${primeiro.visitor_id}</p>
                    <p><strong>Fingerprint:</strong> ${primeiro.fingerprint || 'N/A'}</p>
                    <p><strong>IP:</strong> ${primeiro.ip || 'N/A'}</p>
                    <p><strong>Localização:</strong> ${primeiro.location?.city || 'N/A'}, ${primeiro.location?.region || 'N/A'}</p>
                    <p><strong>ISP:</strong> ${primeiro.connection?.isp || 'N/A'}</p>
                    <p><strong>Dispositivo:</strong> ${primeiro.browser_info?.browser} ${primeiro.browser_info?.os}</p>
                    <p><strong>Tela:</strong> ${primeiro.browser_info?.screen_resolution}</p>
                    <p><strong>Primeira visita:</strong> ${new Date(primeiro.first_visit).toLocaleString('pt-BR')}</p>
                `;
                document.getElementById('result').style.display = 'block';
            } else {
                document.getElementById('result').innerHTML = '<p>❌ Visitante não encontrado</p>';
                document.getElementById('result').style.display = 'block';
            }
        }
    </script>
</body>
</html>
```

---

### MÉTODO 3: WhatsApp Business API (Mais avançado) 🚀

**Usar a API Oficial do WhatsApp Business:**

1. **Criar uma Business Account no WhatsApp**
2. **Usar provedores como:**
   - Twilio
   - MessageBird
   - Z-API
   - Evolution API

**Exemplo com Twilio:**

```javascript
// Quando receber webhook do WhatsApp
app.post('/whatsapp-webhook', (req, res) => {
    const mensagem = req.body.Body;
    const telefone = req.body.From;

    // Extrair código da mensagem
    const codigo = mensagem.match(/Código:\s+(\S+)/)?.[1];

    if (codigo) {
        // Buscar dados do visitante
        const dadosVisitante = buscarVisitante(codigo);

        console.log('📱 Mensagem recebida de:', telefone);
        console.log('📍 Localização:', dadosVisitante.location);
        console.log('💻 Dispositivo:', dadosVisitante.browser_info);
        console.log('🌐 IP:', dadosVisitante.ip);
    }

    res.sendStatus(200);
});
```

---

### MÉTODO 4: Integração com Google Sheets (Mais simples) 📊

**No Pipedream, criar workflow que:**

1. Recebe dados do webhook
2. Adiciona linha no Google Sheets com:
   - Coluna A: Visitor ID
   - Coluna B: IP
   - Coluna C: Cidade
   - Coluna D: Estado
   - Coluna E: País
   - Coluna F: ISP
   - Coluna G: Navegador
   - Coluna H: OS
   - Coluna I: Dispositivo
   - Coluna J: Tela
   - Coluna K: Data/Hora
   - Coluna L: UTM Source
   - Coluna M: Mensagem WhatsApp

**Quando chegar mensagem no WhatsApp:**
1. Procure pelo Visitor ID na planilha
2. Veja todos os dados daquela pessoa

---

## 🎯 FLUXO COMPLETO DE RASTREAMENTO

```
1. Pessoa clica no link
   ↓
2. Página carrega
   ↓
3. Captura AUTOMATICAMENTE:
   - IP + Localização (cidade, estado, país)
   - Fingerprint do dispositivo
   - Informações do navegador
   - UTM parameters
   - Data/hora
   ↓
4. Envia para webhook (localhost:3000/webhook)
   ↓
5. Salva em tracking-data.json
   ↓
6. Redireciona para WhatsApp
   ↓
7. Pessoa envia mensagem
   ↓
8. VOCÊ recebe mensagem + código
   ↓
9. Busca código no sistema
   ↓
10. Sabe TUDO sobre a pessoa!
```

---

## 📋 EXEMPLO PRÁTICO

**Alguém clica no seu link:**

```
seu-site.com/redirect-whatsapp.html?utm_source=facebook&utm_campaign=promo_janeiro
```

**Dados capturados:**
```json
{
  "visitor_id": "visitor_1736944200_k4j9h2g",
  "fingerprint": "fp_a3b2c1d4",
  "ip": "191.52.123.45",
  "location": {
    "city": "São Paulo",
    "region": "São Paulo",
    "country": "Brazil"
  },
  "browser_info": {
    "browser": "Chrome",
    "os": "Windows",
    "device_type": "Desktop"
  },
  "utm": {
    "utm_source": "facebook",
    "utm_campaign": "promo_janeiro"
  }
}
```

**Mensagem que chega no WhatsApp:**
```
Oi Julia, tudo certo?

Código: visitor_1736944200_k4j9h2g
```

**Você busca por "visitor_1736944200_k4j9h2g" e vê:**
- ✅ IP: 191.52.123.45
- ✅ São Paulo, SP - Brazil
- ✅ Chrome no Windows
- ✅ Veio do Facebook
- ✅ Campanha: promo_janeiro
- ✅ Tudo em 0.5 segundos

---

## 🚀 PRÓXIMO PASSO

Quer que eu crie:
1. **Sistema de busca** (página HTML para buscar visitante pelo código)
2. **Dashboard melhorado** (com filtros e busca)
3. **Integração com Google Sheets** (planilha automática)
4. **Sistema de notificações** (receber email quando alguém clicar)

Qual você prefere primeiro? 🤔
