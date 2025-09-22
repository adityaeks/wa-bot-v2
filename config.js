require('dotenv').config();

const config = {
    agentRouter: {
        apiUrl: process.env.AGENT_ROUTER_API_URL || 'https://api.agentrouter.com',
        token: process.env.AGENT_ROUTER_TOKEN,
        defaultModel: process.env.AGENT_ROUTER_MODEL || 'gpt-4o',
    },
    bot: {
        name: process.env.BOT_NAME || 'AI Assistant',
        description: process.env.BOT_DESCRIPTION || 'Bot AI WhatsApp dengan Agent Router',
    },
    whatsapp: {
        sessionName: process.env.SESSION_NAME || 'wa-session',
    }
};

module.exports = config;