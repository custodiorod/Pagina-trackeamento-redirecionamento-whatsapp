# 🚀 Servidor Local de Webhook

Guia rápido para configurar e rodar seu próprio servidor de rastreamento.

## 📦 Instalação

### 1. Instalar Node.js
Se não tiver Node.js instalado:
- Baixe em: https://nodejs.org/
- Instale a versão LTS

### 2. Instalar dependências
No terminal, na pasta do projeto:

```bash
npm install
```

## 🎮 Como Usar

### Opção 1: Modo Normal
```bash
npm start
```

### Opção 2: Modo Desenvolvimento (auto-reload)
```bash
npm run dev
```

## 🌐 URLs Disponíveis

Após iniciar o servidor, acesse:

- **Dashboard**: http://localhost:3000/dashboard
- **Webhook**: http://localhost:3000/webhook
- **API Dados**: http://localhost:3000/api/data
- **API Estatísticas**: http://localhost:3000/api/stats

## ⚙️ Configurar no HTML

No arquivo `redirect-whatsapp.html`, linha 260, altere:

```javascript
// ANTES:
const WEBHOOK_URL = 'https://seu-webhook-url-aqui.com/webhook';

// DEPOIS:
const WEBHOOK_URL = 'http://localhost:3000/webhook';
```

## 📊 Dashboard

O dashboard mostra em tempo real:

- ✅ Total de eventos capturados
- 👥 Visitantes únicos
- 📱 Cliques no WhatsApp
- 📍 Pessoas com localização
- 📋 Tabela com todos os eventos

Atualize a página para ver novos dados!

## 💾 Onde os Dados Ficam Salvos

Os dados são salvos no arquivo `tracking-data.json` na mesma pasta do projeto.

Cada novo evento é adicionado ao final do array.

## 🔧 Endpoints da API

### POST /webhook
Recebe dados de rastreamento da página.

**Body:**
```json
{
  "visitor_id": "visitor_123...",
  "timestamp": "2025-01-15T...",
  "event_type": "page_visit",
  ...
}
```

**Response:**
```json
{
  "success": true,
  "message": "Dados recebidos e salvos com sucesso"
}
```

### GET /dashboard
Página visual com estatísticas e tabela de eventos.

### GET /api/data
Retorna todos os dados em JSON.

### GET /api/stats
Retorna estatísticas:
```json
{
  "totalEventos": 150,
  "visitantesUnicos": 45,
  "eventosPorTipo": {
    "page_visit": 45,
    "location": 43,
    "click": 38,
    "whatsapp_click": 15,
    "page_exit": 9
  },
  "mediaTempoNaPagina": 45
}
```

### DELETE /api/data
Limpa todos os dados salvos.

## 🌍 Como Usar em Produção

### Opção 1: Hospedagem Gratuita

**Render.com:**
1. Crie conta em https://render.com/
2. Crie "New Web Service"
3. Conecte seu repositório Git
4. Configure:
   - Build Command: `npm install`
   - Start Command: `node server-webhook.js`
5. Copie a URL gerada

**Railway.app:**
1. Crie conta em https://railway.app/
2. Crie novo projeto
3. Deploy from GitHub
4. Copie a URL gerada

### Opção 2: Servidor Próprio

Se tiver um VPS (DigitalOcean, AWS, etc.):

```bash
# Instalar PM2 para manter o servidor rodando
npm install -g pm2

# Iniciar com PM2
pm2 start server-webhook.js --name webhook-tracker

# Configurar para iniciar no boot
pm2 startup
pm2 save
```

## 📱 Exemplo de Uso

1. **Iniciar o servidor:**
   ```bash
   npm start
   ```

2. **Abrir o HTML no navegador**
   - Os dados começam a ser enviados

3. **Acompanhar em tempo real:**
   - Abra http://localhost:3000/dashboard
   - Veja os eventos chegando

4. **Exportar dados:**
   - Acesse http://localhost:3000/api/data
   - Copie o JSON
   - Importe no Excel, Google Sheets, etc.

## 🔐 Segurança em Produção

Quando colocar em produção:

1. **Adicione autenticação:**
   ```javascript
   const authHeader = req.headers.authorization;
   if (authHeader !== 'Bearer SEU_TOKEN_SECRETO') {
       return res.status(401).json({ error: 'Não autorizado' });
   }
   ```

2. **Use HTTPS obrigatório**

3. **Valide os dados:**
   ```javascript
   if (!data.visitor_id || !data.event_type) {
       return res.status(400).json({ error: 'Dados inválidos' });
   }
   ```

4. **Rate limiting:**
   ```javascript
   npm install express-rate-limit
   ```

5. **CORS configurado corretamente:**
   ```javascript
   app.use(cors({
       origin: 'https://seusite.com' // Only allow your domain
   }));
   ```

## 🐛 Troubleshooting

### Porta 3000 já está em uso
```javascript
// Altere a PORT no arquivo server-webhook.js
const PORT = 3001; // ou outra porta livre
```

### Erro de CORS
O servidor já tem CORS habilitado. Se ainda assim der erro:
```javascript
app.use(cors({
    origin: '*' // Em produção, especifique seu domínio
}));
```

### Dados não estão sendo salvos
Verifique as permissões de escrita na pasta.
O arquivo `tracking-data.json` deve ter permissão de escrita.

## 📞 Suporte

Se tiver problemas:
1. Verifique o console do servidor
2. Verifique o console do navegador (F12)
3. Teste a URL do webhook com Postman ou curl:
   ```bash
   curl -X POST http://localhost:3000/webhook \
        -H "Content-Type: application/json" \
        -d '{"visitor_id":"test","event_type":"test"}'
   ```

---

**URL Local**: http://localhost:3000
**Dashboard**: http://localhost:3000/dashboard
**Webhook**: http://localhost:3000/webhook
