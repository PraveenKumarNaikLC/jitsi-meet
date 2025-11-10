# VideoMeet Pro - Production-Ready Video Conferencing

A professional video conferencing application built with React, TypeScript, and Jitsi Meet. Features enterprise-grade functionality including whiteboard collaboration, polls, breakout rooms, and real-time document editing.

## 🚀 Features

### Core Video Conferencing
- **HD Video & Audio** - High-quality video calls with noise cancellation
- **Screen Sharing** - Share your screen with participants
- **Recording** - Record meetings for later review
- **Chat** - Real-time messaging with emoji support
- **Hand Raising** - Non-verbal communication
- **Participant Management** - Mute, remove, and manage participants

### Advanced Collaboration
- **Interactive Whiteboard** - Real-time drawing and collaboration
- **Live Polls** - Create and vote on polls during meetings
- **Shared Documents** - Google Docs-style real-time document editing
- **Breakout Rooms** - Split participants into smaller groups
- **File Sharing** - Share files with all participants
- **Meeting Notes** - Collaborative note-taking

### Professional Features
- **Custom Backgrounds** - Virtual backgrounds and blur effects
- **Advanced Settings** - Camera, microphone, and quality settings
- **Grid Layout** - Professional video grid supporting 12+ participants
- **Fullscreen Mode** - Immersive meeting experience
- **Mobile Responsive** - Works on all devices

## 🛠️ Self-Hosted Jitsi Setup

### Prerequisites

1. **Ubuntu 20.04+ Server** with at least 4GB RAM
2. **Domain name** pointing to your server
3. **SSL certificate** (Let's Encrypt recommended)

### Quick Installation

```bash
# Update system
sudo apt update && sudo apt upgrade -y

# Install Jitsi Meet
curl https://download.jitsi.org/jitsi-key.gpg.key | sudo sh -c 'gpg --dearmor > /usr/share/keyrings/jitsi-keyring.gpg'
echo 'deb [signed-by=/usr/share/keyrings/jitsi-keyring.gpg] https://download.jitsi.org stable/' | sudo tee /etc/apt/sources.list.d/jitsi-stable.list > /dev/null

sudo apt update
sudo apt install jitsi-meet -y
```

### Configuration

1. **Configure your domain** during installation
2. **Generate SSL certificate** when prompted
3. **Configure firewall**:

```bash
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp
sudo ufw allow 10000/udp
sudo ufw allow 22/tcp
sudo ufw enable
```

### Advanced Configuration

Edit `/etc/jitsi/meet/your-domain-config.js`:

```javascript
var config = {
    hosts: {
        domain: 'your-domain.com',
        muc: 'conference.your-domain.com'
    },
    bosh: '//your-domain.com/http-bind',
    websocket: 'wss://your-domain.com/xmpp-websocket',
    
    // Enable advanced features
    enableLayerSuspension: true,
    channelLastN: 25,
    startBitrate: "800",
    disableSimulcast: false,
    enableRemb: true,
    enableTcc: true,
    
    // P2P Configuration
    p2p: {
        enabled: true,
        stunServers: [
            { urls: 'stun:your-domain.com:3478' },
            { urls: 'stun:stun.l.google.com:19302' }
        ]
    },
    
    // Recording (requires Jibri)
    fileRecordingsEnabled: true,
    liveStreamingEnabled: false,
    
    // Security
    enableInsecureRoomNameWarning: false,
    enableWelcomePage: false
};
```

## 🔧 Application Setup

### Environment Configuration

1. **Copy environment file**:
```bash
cp .env.example .env
```

2. **Configure your Jitsi server**:
```env
# Your Jitsi Meet domain
VITE_JITSI_DOMAIN=your-jitsi-domain.com

# Jitsi MUC (Multi-User Chat) domain
VITE_JITSI_MUC=conference.your-jitsi-domain.com

# Jitsi Focus component domain
VITE_JITSI_FOCUS=focus.your-jitsi-domain.com

# BOSH endpoint URL
VITE_JITSI_BOSH_URL=https://your-jitsi-domain.com/http-bind

# WebSocket endpoint URL (optional, for better performance)
VITE_JITSI_WEBSOCKET_URL=wss://your-jitsi-domain.com/xmpp-websocket

# STUN/TURN server configuration
VITE_JITSI_STUN_SERVERS=stun:your-jitsi-domain.com:3478,stun:stun.l.google.com:19302
```

### Installation

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

## 🚀 Production Deployment

### Using Docker

```dockerfile
FROM node:18-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
RUN npm run build

FROM nginx:alpine
COPY --from=builder /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/nginx.conf
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
```

### Using PM2

```bash
# Install PM2
npm install -g pm2

# Build application
npm run build

# Serve with PM2
pm2 serve dist 3000 --name "videomeet-pro"
pm2 startup
pm2 save
```

### Nginx Configuration

```nginx
server {
    listen 80;
    server_name your-app-domain.com;
    return 301 https://$server_name$request_uri;
}

server {
    listen 443 ssl http2;
    server_name your-app-domain.com;
    
    ssl_certificate /path/to/certificate.crt;
    ssl_certificate_key /path/to/private.key;
    
    root /var/www/videomeet-pro/dist;
    index index.html;
    
    location / {
        try_files $uri $uri/ /index.html;
    }
    
    location /api {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
    
    # Security headers
    add_header X-Frame-Options "SAMEORIGIN" always;
    add_header X-XSS-Protection "1; mode=block" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header Referrer-Policy "no-referrer-when-downgrade" always;
    add_header Content-Security-Policy "default-src 'self' http: https: data: blob: 'unsafe-inline'" always;
}
```

## 🔒 Security Considerations

### JWT Authentication (Optional)

For secure meetings, configure JWT authentication:

1. **Install JWT plugin**:
```bash
sudo apt install jitsi-meet-tokens -y
```

2. **Configure JWT** in `/etc/prosody/conf.avail/your-domain.cfg.lua`:
```lua
authentication = "token"
app_id = "your-app-id"
app_secret = "your-app-secret"
```

3. **Update application** to include JWT tokens in meeting URLs.

### Firewall Configuration

```bash
# Allow only necessary ports
sudo ufw default deny incoming
sudo ufw default allow outgoing
sudo ufw allow ssh
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp
sudo ufw allow 10000/udp
sudo ufw enable
```

## 📊 Monitoring & Analytics

### Health Checks

```bash
# Check Jitsi services
sudo systemctl status jicofo
sudo systemctl status jitsi-videobridge2
sudo systemctl status prosody

# Check logs
sudo journalctl -u jicofo -f
sudo journalctl -u jitsi-videobridge2 -f
```

### Performance Monitoring

Monitor key metrics:
- **CPU usage** - Should stay below 80%
- **Memory usage** - Monitor for memory leaks
- **Network bandwidth** - Ensure sufficient bandwidth
- **Concurrent users** - Track active participants

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🆘 Support

For support and questions:
- **Documentation**: Check this README and inline code comments
- **Issues**: Create an issue on GitHub
- **Community**: Join our Discord server

## 🔄 Updates

Keep your installation updated:

```bash
# Update Jitsi Meet
sudo apt update && sudo apt upgrade jitsi-meet

# Update application
git pull origin main
npm install
npm run build
```

---

**VideoMeet Pro** - Professional video conferencing for modern teams.