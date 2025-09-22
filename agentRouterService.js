const axios = require('axios');
const config = require('./config');

class AgentRouterService {
    constructor() {
        this.apiUrl = config.agentRouter.apiUrl;
        this.token = config.agentRouter.token;
        this.defaultModel = config.agentRouter.defaultModel || 'gpt-4o';

        if (!this.token) {
            throw new Error('AGENT_ROUTER_TOKEN tidak ditemukan di environment variables');
        }
    }

    async sendMessage(message, userId = null, model = null) {
        try {
            const selectedModel = model || this.defaultModel;
            const response = await axios.post(
                `${this.apiUrl}/v1/chat/completions`, {
                    model: selectedModel, // Model dari Agent Router
                    messages: [{
                        role: 'user',
                        content: message
                    }],
                    max_tokens: 1000,
                    temperature: 0.7,
                    user: userId || 'whatsapp-user'
                }, {
                    headers: {
                        'Authorization': `Bearer ${this.token}`,
                        'Content-Type': 'application/json'
                    },
                    timeout: 30000 // 30 detik timeout
                }
            );

            return response.data.choices[0].message.content;
        } catch (error) {
            console.error('Error mengirim pesan ke Agent Router:', error.message);

            if (error.response) {
                console.error('Response error:', error.response.data);
            }

            throw new Error('Gagal mendapatkan response dari AI');
        }
    }

    async getAvailableModels() {
        try {
            const response = await axios.get(
                `${this.apiUrl}/v1/models`, {
                    headers: {
                        'Authorization': `Bearer ${this.token}`
                    }
                }
            );

            return response.data.data;
        } catch (error) {
            console.error('Error mendapatkan model:', error.message);
            return [];
        }
    }

    // Daftar model yang tersedia di Agent Router
    getSupportedModels() {
        return [
            // OpenAI Models
            { id: 'gpt-4o', name: 'GPT-4o', provider: 'OpenAI' },
            { id: 'gpt-4o-mini', name: 'GPT-4o Mini', provider: 'OpenAI' },
            { id: 'gpt-5', name: 'GPT-5', provider: 'OpenAI' },

            // Anthropic Models
            { id: 'claude-3-5-haiku-20241022', name: 'Claude 3.5 Haiku', provider: 'Anthropic' },
            { id: 'claude-opus-4-1-20250805', name: 'Claude Opus 4.1', provider: 'Anthropic' },
            { id: 'claude-opus-4-20250514', name: 'Claude Opus 4', provider: 'Anthropic' },
            { id: 'claude-sonnet-4-20250514', name: 'Claude Sonnet 4', provider: 'Anthropic' }
        ];
    }

    isValidModel(modelId) {
        const supportedModels = this.getSupportedModels();
        return supportedModels.some(model => model.id === modelId);
    }
}

module.exports = AgentRouterService;