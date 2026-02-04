# 🎯 Guia Completo de Rastreamento

## 📋 O QUE ESTÁ SENDO RASTREADO

### 1. **Identificação Única do Visitante**
- Cada pessoa recebe um `visitor_id` único
- Salvo no localStorage do navegador
- Permite vincular todos os eventos à mesma pessoa

### 2. **Dados Capturados**

#### Ao entrar na página (`event_type: page_visit`):
```json
{
  "visitor_id": "visitor_1234567890_abc123xyz",
  "first_visit": "2025-01-15T10:30:00.000Z",
  "timestamp": "2025-01-15T10:30:00.000Z",
  "event_type": "page_visit",
  "ip": "191.52.123.45",
  "userAgent": "Mozilla/5.0...",
  "language": "pt-BR",
  "platform": "Win32",
  "screen": {"width": 1920, "height": 1080},
  "referrer": "https://facebook.com",
  "utm": {
    "utm_source": "facebook",
    "utm_medium": "cpc",
    "utm_campaign": "promo_janeiro"
  }
}
```

#### Geolocalização (`event_type: location`):
```json
{
  "visitor_id": "visitor_1234567890_abc123xyz",
  "timestamp": "2025-01-15T10:30:01.000Z",
  "event_type": "location",
  "latitude": -23.5505,
  "longitude": -46.6333,
  "accuracy": 1500
}
```

#### Cliques (`event_type: click`):
```json
{
  "visitor_id": "visitor_1234567890_abc123xyz",
  "timestamp": "2025-01-15T10:30:02.000Z",
  "event_type": "click",
  "element": "BUTTON",
  "text": "Continuar no WhatsApp",
  "x": 250,
  "y": 400
}
```

#### WhatsApp Click (`event_type: whatsapp_click`):
```json
{
  "visitor_id": "visitor_1234567890_abc123xyz",
  "timestamp": "2025-01-15T10:30:05.000Z",
  "event_type": "whatsapp_click",
  "phoneNumber": "5521959404751"
}
```

#### Saída da página (`event_type: page_exit`):
```json
{
  "visitor_id": "visitor_1234567890_abc123xyz",
  "timestamp": "2025-01-15T10:35:00.000Z",
  "event_type": "page_exit",
  "timeOnPage": 300
}
```

---

## 🔧 COMO CONFIGURAR O PIPEDREAM

### Passo 1: Criar conta no Pipedream
1. Acesse: https://pipedream.com/
2. Clique em "Sign up" e crie uma conta gratuita

### Passo 2: Criar Webhook
1. Clique em "**New +**" → "**New Workflow**"
2. Selecione trigger: "**HTTP / Webhook**" → "**New Request**"
3. Clique em "**Create**"
4. **Copie a URL gerada** (ex: `https://xyz123.pipedream.net/`)

### Passo 3: Configurar no HTML
1. Abra o arquivo `redirect-whatsapp.html`
2. Vá até a **linha 260**
3. Substitua a URL:

```javascript
// ANTES:
const WEBHOOK_URL = 'https://seu-webhook-url-aqui.com/webhook';

// DEPOIS:
const WEBHOOK_URL = 'https://xyz123.pipedream.net/';
```

### Passo 4: Salvar dados no Google Sheets
1. No workflow do Pipedream, clique no "**+**" após o trigger
2. Escolha: "**Google Sheets**" → "**Add Single Row**"
3. Conecte sua conta do Google
4. Selecione a planilha e aba
5. Mapeie os campos:
   - Coluna A: `visitor_id`
   - Coluna B: `timestamp`
   - Coluna C: `event_type`
   - Coluna D: `ip`
   - Coluna E: `latitude`
   - Coluna F: `longitude`
   - Coluna G: `userAgent`
   - Coluna Etc...

### Passo 5: Ativar
1. Clique em "**Save**"
2. Clique no botão "**ON**" para ativar o workflow

---

## 🧪 COMO TESTAR

### 1. Teste Local
1. Abra o arquivo `redirect-whatsapp.html` no navegador
2. Abra o console (F12)
3. Veja os logs: "Dados enviados com sucesso"
4. Abra o Pipedream e veja os dados chegando

### 2. Teste com UTMs
Adicione parâmetros na URL:
```
redirect-whatsapp.html?utm_source=facebook&utm_medium=cpc&utm_campaign=promo
```

### 3. Verificar ID do Visitante
No console do navegador, digite:
```javascript
localStorage.getItem('visitor_id')
```

---

## 📊 ONDE OS DADOS FICAM ARMAZENADOS

### Pipedream (Gratuito)
- **Armazenamento**: Os dados ficam salvos no Pipedream por 30 dias
- **Visualização**: Acesse o workflow e veja cada requisição recebida
- **Exportação**: Pode exportar para CSV, JSON, ou enviar para outros serviços

### Google Sheets
- **Armazenamento**: Permanente (até você deletar)
- **Acesso**: Via Google Sheets ou Google Drive
- **Limite**: Grátis até certa quantidade de linhas

### Servidor Próprio
Se preferir criar seu próprio servidor, veja o arquivo `server-webhook.js`

---

## 🔗 VINCULANDO A PESSOA

### Como Funciona a Identificação

1. **Primeira Visita**:
   - Gera um `visitor_id` único
   - Salva no `localStorage` do navegador
   - Registra `first_visit`

2. **Visitas Seguintes**:
   - Usa o mesmo `visitor_id` salvo
   - Todos os eventos são vinculados a esse ID

3. **UTM Parameters**:
   - Captura de onde a pessoa veio
   - Ex: `?utm_source=facebook&utm_campaign=promo_janeiro`

### Exemplo de Uso

**Cenário**: Pessoa clica em um anúncio no Facebook

1. **URL do anúncio**:
   ```
   seu-site.com/redirect-whatsapp.html?utm_source=facebook&utm_medium=cpc&utm_campaign=promo_janeiro
   ```

2. **Dados capturados**:
   ```json
   {
     "visitor_id": "visitor_1736944200_k4j9h2g",
     "ip": "191.52.123.45",
     "utm": {
       "utm_source": "facebook",
       "utm_medium": "cpc",
       "utm_campaign": "promo_janeiro"
     },
     "event_type": "page_visit"
   }
   ```

3. **Acompanhamento**:
   - Todos os cliques dessa pessoa têm o mesmo `visitor_id`
   - Quando clica no WhatsApp, você sabe que é a mesma pessoa
   - Pode calcular ROI da campanha

---

## 🎯 FLUXO COMPLETO

```
1. Pessoa clica no anúncio (Facebook/Instagram/Email)
   ↓
2. Cai na página com UTMs
   ↓
3. Página gera ID único (ou recupera existente)
   ↓
4. Captura IP, User Agent, Tela, etc.
   ↓
5. Solicita permissão de localização
   ↓
6. Envia tudo para o Pipedream
   ↓
7. Pipedream salva no Google Sheets
   ↓
8. Pessoa clica no WhatsApp
   ↓
9. Envia evento de clique para Pipedream
   ↓
10. Redireciona para o WhatsApp
```

---

## 📱 EXEMPLO PRÁTICO

### Campanha no Facebook

1. **Criar a URL**:
   ```
   https://seusite.com/redirect-whatsapp.html?
   utm_source=facebook&
   utm_medium=cpc&
   utm_campaign=promo_janeiro&
   utm_content=anuncio_variacao_a
   ```

2. **No Facebook Ads**:
   - Cole essa URL no campo "URL do site"
   - Configure o resto do anúncio

3. **Resultados**:
   - No Google Sheets você verá:
     - Quantas pessoas clicaram
     - De onde vieram (facebook)
     - Qual campanha (promo_janeiro)
     - Qual variação do anúncio (anuncio_variacao_a)
     - Localização aproximada
     - Dispositivo usado

---

## 🔒 SEGURANÇA E PRIVACIDADE

### LGPD Compliance
- **Permissão de Localização**: O navegador pede permissão ao usuário
- **Transparência**: Você deve informar no seu site que coleta dados
- **Dados Coletados**:
  - IP address
  - Localização aproximada
  - Dados do dispositivo
  - Comportamento de navegação

### Boas Práticas
1. Adicione uma Política de Privacidade
2. Informe sobre a coleta de dados
3. Não colete dados sensíveis desnecessários
4. Permita que os usuários solicitem exclusão dos dados

---

## 🚀 PRÓXIMOS PASSOS

### Integrações Possíveis
- [ ] Enviar email quando alguém clicar no WhatsApp
- [ ] Integrar com CRM (HubSpot, Salesforce, etc.)
- [ ] Criar dashboard no Google Data Studio
- [ ] Configurar alertas no Telegram/Slack
- [ ] Integrar com Zapier
- [ ] Salvar em banco de dados (MySQL, PostgreSQL, MongoDB)

### Melhorias
- [ ] Adicionar pixel do Facebook
- [ ] Adicionar pixel do Google Analytics
- [ ] Criar funis de conversão
- [ ] A/B test de páginas
- [ ] Retargeting com base no comportamento

---

## ❓ DÚVIDAS FREQUENTES

### O localStorage funciona em navegadores diferentes?
**Não**: Cada navegador tem seu localStorage separado. Se a pessoa abrir no Chrome e depois no Firefox, serão IDs diferentes.

### O que acontece se a pessoa limpar o cache?
**Novo ID**: Será gerado um novo `visitor_id`, parecendo uma pessoa nova.

### Posso rastrear a mesma pessoa em diferentes dispositivos?
**Dificilmente**: Só se ela fizer login no seu sistema. Caso contrário, cada dispositivo terá um ID diferente.

### Os dados são enviados mesmo se o webhook falhar?
**Sim**: O código tenta enviar e loga erros no console. Você pode adicionar lógica de retry.

### Posso usar isso em produção?
**Sim**: Mas considere:
- Usar HTTPS obrigatório
- Adicionar autenticação no webhook
- Validar e sanitizar os dados
- Implementar rate limiting
- Seguir as leis de privacidade (LGPD)

---

## 📞 SUPORTE

Se precisar de ajuda:
1. Verifique o console do navegador (F12)
2. Veja os eventos chegando no Pipedream
3. Teste a URL do webhook com ferramentas como Postman
4. Verifique se o CORS está configurado corretamente

---

**URL do Pipedream para configurar**: https://pipedream.com/
**Arquivo HTML**: redirect-whatsapp.html
**Linha para alterar**: 260
