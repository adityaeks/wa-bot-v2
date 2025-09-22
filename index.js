const { Client, LocalAuth, MessageMedia } = require('whatsapp-web.js');
const qrcode = require('qrcode-terminal');
const AgentRouterService = require('./agentRouterService');
const config = require('./config');

class WhatsAppBot {
    constructor() {
        this.client = new Client({
            authStrategy: new LocalAuth({
                clientId: config.whatsapp.sessionName
            }),
            puppeteer: {
                headless: true,
                args: [
                    '--no-sandbox',
                    '--disable-setuid-sandbox',
                    '--disable-dev-shm-usage',
                    '--disable-accelerated-2d-canvas',
                    '--no-first-run',
                    '--no-zygote',
                    '--single-process',
                    '--disable-gpu'
                ]
            }
        });

        this.agentRouter = new AgentRouterService();
        this.setupEventHandlers();
    }

    setupEventHandlers() {
        // Event ketika QR code muncul
        this.client.on('qr', (qr) => {
            console.log('📱 Scan QR Code ini dengan WhatsApp:');
            qrcode.generate(qr, { small: true });
        });

        // Event ketika bot siap
        this.client.on('ready', () => {
            console.log('✅ Bot WhatsApp siap!');
            console.log(`🤖 Nama Bot: ${config.bot.name}`);
            console.log(`📝 Deskripsi: ${config.bot.description}`);
        });

        // Event ketika ada pesan masuk
        this.client.on('message', async(message) => {
            try {
                await this.handleMessage(message);
            } catch (error) {
                console.error('Error handling message:', error);
                await this.sendErrorMessage(message);
            }
        });

        // Event ketika ada error
        this.client.on('auth_failure', (msg) => {
            console.error('❌ Authentication failed:', msg);
        });

        this.client.on('disconnected', (reason) => {
            console.log('❌ Bot disconnected:', reason);
        });
    }

    async handleMessage(message) {
        // Skip pesan dari bot sendiri
        if (message.fromMe) return;

        // Skip pesan status
        if (message.type === 'system') return;

        const chat = await message.getChat();
        const contact = await message.getContact();
        const userName = contact.pushname || contact.number;

        console.log(`📨 Pesan dari ${userName}: ${message.body}`);

        // Cek apakah pesan dimulai dengan command atau mention
        const isCommand = message.body.startsWith('/');
        const isMentioned = message.type === 'chat' && message.body.includes('@' + config.bot.name);

        // Hanya respon jika ada command atau mention
        if (!isCommand && !isMentioned) {
            return;
        }

        // Tampilkan typing indicator
        await chat.sendStateTyping();

        // Bersihkan pesan dari command prefix
        let cleanMessage = message.body;
        if (isCommand) {
            cleanMessage = cleanMessage.replace(/^\//, '');
        }
        if (isMentioned) {
            cleanMessage = cleanMessage.replace(new RegExp(`@${config.bot.name}`, 'gi'), '').trim();
        }

        // Handle special commands
        if (isCommand) {
            const response = await this.handleCommand(cleanMessage, contact.number);
            await message.reply(response);
            return;
        }

        // Kirim pesan ke Agent Router
        const aiResponse = await this.agentRouter.sendMessage(cleanMessage, contact.number);

        // Kirim response ke WhatsApp
        await message.reply(aiResponse);

        console.log(`🤖 Response ke ${userName}: ${aiResponse}`);
    }

    async handleCommand(command, userId) {
        const [cmd, ...args] = command.split(' ');

        switch (cmd.toLowerCase()) {
            case 'models':
            case 'list':
                return this.listAvailableModels();

            case 'model':
                if (args.length === 0) {
                    return `Model saat ini: ${this.agentRouter.defaultModel}\n\nGunakan /model <nama_model> untuk mengganti model.\nContoh: /model gpt-4o-mini`;
                }
                return this.changeModel(args[0]);

            case 'help':
                return this.showHelp();

            default:
                // Jika bukan command khusus, kirim ke AI
                return await this.agentRouter.sendMessage(command, userId);
        }
    }

    listAvailableModels() {
        const models = this.agentRouter.getSupportedModels();
        let response = '🤖 **Model AI yang tersedia:**\n\n';

        const openaiModels = models.filter(m => m.provider === 'OpenAI');
        const anthropicModels = models.filter(m => m.provider === 'Anthropic');

        response += '**OpenAI:**\n';
        openaiModels.forEach(model => {
            const current = model.id === this.agentRouter.defaultModel ? ' ✅' : '';
            response += `• ${model.name} (${model.id})${current}\n`;
        });

        response += '\n**Anthropic:**\n';
        anthropicModels.forEach(model => {
            const current = model.id === this.agentRouter.defaultModel ? ' ✅' : '';
            response += `• ${model.name} (${model.id})${current}\n`;
        });

        response += '\nGunakan `/model <nama_model>` untuk mengganti model.';
        return response;
    }

    changeModel(modelId) {
        if (!this.agentRouter.isValidModel(modelId)) {
            return `❌ Model "${modelId}" tidak valid.\n\nGunakan /models untuk melihat daftar model yang tersedia.`;
        }

        this.agentRouter.defaultModel = modelId;
        return `✅ Model berhasil diubah ke: ${modelId}`;
    }

    showHelp() {
        return `🤖 **Bot AI WhatsApp - Bantuan**\n\n` +
            `**Cara menggunakan:**\n` +
            `• Mention bot: @${config.bot.name} <pesan>\n` +
            `• Command: /<pesan>\n\n` +
            `**Command yang tersedia:**\n` +
            `• /models - Lihat daftar model AI\n` +
            `• /model <nama> - Ganti model AI\n` +
            `• /help - Tampilkan bantuan ini\n\n` +
            `**Contoh:**\n` +
            `• @${config.bot.name} halo, bagaimana kabar?\n` +
            `• /halo, bagaimana kabar?\n` +
            `• /model gpt-4o-mini`;
    }

    async sendErrorMessage(message) {
        try {
            await message.reply('❌ Maaf, terjadi error saat memproses pesan Anda. Silakan coba lagi.');
        } catch (error) {
            console.error('Error sending error message:', error);
        }
    }

    async start() {
        try {
            console.log('🚀 Memulai WhatsApp Bot...');
            await this.client.initialize();
        } catch (error) {
            console.error('Error starting bot:', error);
        }
    }

    async stop() {
        try {
            await this.client.destroy();
            console.log('🛑 Bot dihentikan');
        } catch (error) {
            console.error('Error stopping bot:', error);
        }
    }
}

// Handle graceful shutdown
process.on('SIGINT', async() => {
    console.log('\n🛑 Menerima signal SIGINT, menghentikan bot...');
    if (bot) {
        await bot.stop();
    }
    process.exit(0);
});

process.on('SIGTERM', async() => {
    console.log('\n🛑 Menerima signal SIGTERM, menghentikan bot...');
    if (bot) {
        await bot.stop();
    }
    process.exit(0);
});

// Start bot
const bot = new WhatsAppBot();
bot.start().catch(console.error);

module.exports = WhatsAppBot;