# WhatsApp Bot AI dengan Agent Router

Bot WhatsApp yang menggunakan AI dari Agent Router untuk memberikan respons otomatis.

## Fitur

- 🤖 Integrasi dengan Agent Router API
- 📱 Support WhatsApp Web
- 🔐 Authentication menggunakan QR Code
- 💬 Respons AI untuk pesan yang di-mention atau command
- ⚡ Typing indicator untuk pengalaman yang lebih baik
- 🛡️ Error handling yang robust

## Instalasi

1. **Clone atau download proyek ini**

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Setup environment variables:**
   Buat file `.env` di root directory dengan konfigurasi berikut:
   ```env
   # Agent Router Configuration
   AGENT_ROUTER_API_URL=https://api.agentrouter.com
   AGENT_ROUTER_TOKEN=your_agent_router_token_here
   AGENT_ROUTER_MODEL=gpt-4o

   # Bot Configuration
   BOT_NAME=AI Assistant
   BOT_DESCRIPTION=Bot AI WhatsApp dengan Agent Router

   # WhatsApp Configuration (optional)
   SESSION_NAME=wa-session
   ```

4. **Dapatkan token Agent Router:**
   - Daftar di [Agent Router](https://agentrouter.com)
   - Dapatkan API token dari dashboard
   - Masukkan token ke file `.env`

## Penggunaan

1. **Jalankan bot:**
   ```bash
   npm start
   ```

2. **Scan QR Code:**
   - QR code akan muncul di terminal
   - Scan dengan WhatsApp di HP Anda
   - Tunggu hingga status "Bot WhatsApp siap!"

3. **Cara menggunakan bot:**
   - **Mention bot:** `@AI Assistant halo, bagaimana kabar?`
   - **Command:** `/halo, bagaimana kabar?`
   - **Lihat model:** `/models`
   - **Ganti model:** `/model gpt-4o-mini`
   - **Bantuan:** `/help`
   - Bot akan merespons dengan AI dari Agent Router

## Struktur Proyek

```
wa-bot-v2/
├── index.js                 # File utama bot
├── agentRouterService.js    # Service untuk Agent Router API
├── config.js               # Konfigurasi aplikasi
├── package.json            # Dependencies
└── README.md              # Dokumentasi
```

## Konfigurasi

### Environment Variables

| Variable | Deskripsi | Default |
|----------|-----------|---------|
| `AGENT_ROUTER_API_URL` | URL API Agent Router | `https://api.agentrouter.com` |
| `AGENT_ROUTER_TOKEN` | Token API Agent Router | Required |
| `AGENT_ROUTER_MODEL` | Model AI default | `gpt-4o` |
| `BOT_NAME` | Nama bot | `AI Assistant` |
| `BOT_DESCRIPTION` | Deskripsi bot | `Bot AI WhatsApp dengan Agent Router` |
| `SESSION_NAME` | Nama session WhatsApp | `wa-session` |

### Model AI yang Tersedia

**OpenAI:**
- `gpt-4o` - GPT-4o (default)
- `gpt-4o-mini` - GPT-4o Mini
- `gpt-5` - GPT-5

**Anthropic:**
- `claude-3-5-haiku-20241022` - Claude 3.5 Haiku
- `claude-opus-4-1-20250805` - Claude Opus 4.1
- `claude-opus-4-20250514` - Claude Opus 4
- `claude-sonnet-4-20250514` - Claude Sonnet 4

### Customization

Anda dapat mengkustomisasi bot dengan mengedit file `config.js` atau mengubah environment variables.

## Troubleshooting

### Bot tidak merespons
- Pastikan token Agent Router valid
- Cek koneksi internet
- Pastikan pesan di-mention atau menggunakan command `/`

### QR Code tidak muncul
- Pastikan dependencies terinstall dengan benar
- Coba hapus folder session dan restart bot

### Error authentication
- Hapus folder `.wwebjs_auth` dan scan ulang QR code
- Pastikan WhatsApp Web tidak digunakan di browser lain

## Development

Untuk development mode dengan auto-restart:
```bash
npm run dev
```

## Lisensi

MIT License
