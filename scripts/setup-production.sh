#!/bin/bash

# Production Environment Setup Script for Wedding SaaS
# Usage: ./setup-production.sh [environment]

set -e

ENVIRONMENT=${1:-production}
APP_NAME="wedding-saas"
DOCKER_IMAGE="$APP_NAME:latest"

echo "🚀 Setting up Wedding SaaS - $ENVIRONMENT environment"

# Check if required commands exist
command -v docker >/dev/null 2>&1 || { echo "❌ Docker is required but not installed. Aborting." >&2; exit 1; }
command -v docker-compose >/dev/null 2>&1 || { echo "❌ Docker Compose is required but not installed. Aborting." >&2; exit 1; }

# Create production directory structure
echo "📁 Creating directory structure..."
mkdir -p /opt/wedding-saas/{data,logs,backups,uploads}
mkdir -p /opt/wedding-saas/docker/{nginx,postgres}

# Set proper permissions
sudo chown -R $USER:$USER /opt/wedding-saas
chmod -R 755 /opt/wedding-saas

# Generate production environment file
echo "🔧 Generating production environment configuration..."
cat > /opt/wedding-saas/.env.production << EOF
# Production Environment Configuration
NODE_ENV=production
PORT=3000

# Database Configuration
DATABASE_URL=postgresql://wedding_user:CHANGE_ME_PASSWORD@postgres:5432/wedding_saas_prod
POSTGRES_DB=wedding_saas_prod
POSTGRES_USER=wedding_user
POSTGRES_PASSWORD=CHANGE_ME_PASSWORD

# NextAuth Configuration
NEXTAUTH_URL=https://yourdomain.com
NEXTAUTH_SECRET=CHANGE_ME_SUPER_SECRET_KEY_32_CHARS

# OAuth Providers (Configure with your credentials)
GOOGLE_CLIENT_ID=your-google-client-id
GOOGLE_CLIENT_SECRET=your-google-client-secret
FACEBOOK_CLIENT_ID=your-facebook-app-id
FACEBOOK_CLIENT_SECRET=your-facebook-app-secret

# Email Configuration (Resend)
RESEND_API_KEY=your-resend-api-key
FROM_EMAIL=noreply@yourdomain.com

# WhatsApp Configuration
WHATSAPP_TOKEN=your-whatsapp-token
WHATSAPP_PHONE_NUMBER_ID=your-phone-number-id

# File Upload Configuration
UPLOAD_MAX_SIZE=10485760
ALLOWED_FILE_TYPES=image/jpeg,image/png,image/webp,video/mp4

# Storage Configuration (Optional - for cloud storage)
AWS_ACCESS_KEY_ID=your-aws-access-key
AWS_SECRET_ACCESS_KEY=your-aws-secret-key
AWS_REGION=us-east-1
AWS_BUCKET_NAME=wedding-saas-uploads

# Payment Configuration (Stripe)
STRIPE_PUBLISHABLE_KEY=pk_live_your_stripe_publishable_key
STRIPE_SECRET_KEY=sk_live_your_stripe_secret_key
STRIPE_WEBHOOK_SECRET=whsec_your_webhook_secret

# Redis Configuration (for caching and sessions)
REDIS_URL=redis://redis:6379

# Monitoring Configuration
SENTRY_DSN=your-sentry-dsn
ANALYTICS_ID=your-analytics-id

# Security Configuration
ALLOWED_ORIGINS=https://yourdomain.com,https://www.yourdomain.com
RATE_LIMIT_MAX=100
RATE_LIMIT_WINDOW=900000

# Cleanup Configuration
CLEANUP_ENABLED=true
CLEANUP_SCHEDULE="0 2 * * *"
CLEANUP_RETENTION_DAYS=30
EOF

echo "⚠️  IMPORTANT: Please edit /opt/wedding-saas/.env.production with your actual credentials!"

# Create production Docker Compose file
echo "🐳 Creating production Docker Compose configuration..."
cat > /opt/wedding-saas/docker-compose.prod.yml << 'EOF'
version: '3.8'

services:
  app:
    image: wedding-saas:latest
    container_name: wedding-saas-app
    restart: unless-stopped
    depends_on:
      - postgres
      - redis
    environment:
      - NODE_ENV=production
    env_file:
      - .env.production
    volumes:
      - ./uploads:/app/public/uploads
      - ./logs:/app/logs
    networks:
      - wedding-network
    healthcheck:
      test: ["CMD", "curl", "-f", "http://localhost:3000/api/health"]
      interval: 30s
      timeout: 10s
      retries: 3
      start_period: 40s

  nginx:
    image: nginx:alpine
    container_name: wedding-saas-nginx
    restart: unless-stopped
    ports:
      - "80:80"
      - "443:443"
    volumes:
      - ./docker/nginx/nginx.conf:/etc/nginx/nginx.conf
      - ./docker/nginx/ssl:/etc/nginx/ssl
      - ./uploads:/var/www/uploads
    depends_on:
      - app
    networks:
      - wedding-network

  postgres:
    image: postgres:15-alpine
    container_name: wedding-saas-postgres
    restart: unless-stopped
    environment:
      POSTGRES_DB: ${POSTGRES_DB}
      POSTGRES_USER: ${POSTGRES_USER}
      POSTGRES_PASSWORD: ${POSTGRES_PASSWORD}
    volumes:
      - postgres_data:/var/lib/postgresql/data
      - ./backups:/backups
    networks:
      - wedding-network
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U ${POSTGRES_USER} -d ${POSTGRES_DB}"]
      interval: 10s
      timeout: 5s
      retries: 5

  redis:
    image: redis:7-alpine
    container_name: wedding-saas-redis
    restart: unless-stopped
    volumes:
      - redis_data:/data
    networks:
      - wedding-network
    command: redis-server --appendonly yes
    healthcheck:
      test: ["CMD", "redis-cli", "ping"]
      interval: 10s
      timeout: 3s
      retries: 3

  backup:
    image: postgres:15-alpine
    container_name: wedding-saas-backup
    restart: "no"
    depends_on:
      - postgres
    environment:
      POSTGRES_DB: ${POSTGRES_DB}
      POSTGRES_USER: ${POSTGRES_USER}
      POSTGRES_PASSWORD: ${POSTGRES_PASSWORD}
    volumes:
      - ./backups:/backups
      - ./scripts:/scripts
    networks:
      - wedding-network
    command: /bin/sh -c "while true; do sleep 86400; done"

volumes:
  postgres_data:
  redis_data:

networks:
  wedding-network:
    driver: bridge
EOF

# Create Nginx configuration
echo "🌐 Creating Nginx configuration..."
mkdir -p /opt/wedding-saas/docker/nginx
cat > /opt/wedding-saas/docker/nginx/nginx.conf << 'EOF'
events {
    worker_connections 1024;
}

http {
    include /etc/nginx/mime.types;
    default_type application/octet-stream;
    
    # Logging
    access_log /var/log/nginx/access.log;
    error_log /var/log/nginx/error.log;
    
    # Gzip compression
    gzip on;
    gzip_vary on;
    gzip_min_length 1000;
    gzip_types text/plain text/css application/json application/javascript text/xml application/xml application/xml+rss text/javascript;
    
    # Rate limiting
    limit_req_zone $binary_remote_addr zone=general:10m rate=10r/s;
    limit_req_zone $binary_remote_addr zone=api:10m rate=5r/s;
    
    # Security headers
    add_header X-Frame-Options "SAMEORIGIN" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header X-XSS-Protection "1; mode=block" always;
    add_header Referrer-Policy "strict-origin-when-cross-origin" always;
    
    upstream app {
        server app:3000;
    }
    
    server {
        listen 80;
        server_name _;
        
        # Redirect HTTP to HTTPS
        return 301 https://$server_name$request_uri;
    }
    
    server {
        listen 443 ssl http2;
        server_name yourdomain.com www.yourdomain.com;
        
        # SSL Configuration (update with your certificates)
        ssl_certificate /etc/nginx/ssl/fullchain.pem;
        ssl_certificate_key /etc/nginx/ssl/privkey.pem;
        ssl_protocols TLSv1.2 TLSv1.3;
        ssl_ciphers ECDHE-RSA-AES256-GCM-SHA512:DHE-RSA-AES256-GCM-SHA512:ECDHE-RSA-AES256-GCM-SHA384;
        ssl_prefer_server_ciphers off;
        
        # File upload size limit
        client_max_body_size 20M;
        
        # Static file serving for uploads
        location /uploads/ {
            alias /var/www/uploads/;
            expires 1y;
            add_header Cache-Control "public, immutable";
        }
        
        # API routes with rate limiting
        location /api/ {
            limit_req zone=api burst=10 nodelay;
            proxy_pass http://app;
            proxy_http_version 1.1;
            proxy_set_header Upgrade $http_upgrade;
            proxy_set_header Connection 'upgrade';
            proxy_set_header Host $host;
            proxy_set_header X-Real-IP $remote_addr;
            proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
            proxy_set_header X-Forwarded-Proto $scheme;
            proxy_cache_bypass $http_upgrade;
            proxy_connect_timeout 30s;
            proxy_send_timeout 30s;
            proxy_read_timeout 30s;
        }
        
        # Main application
        location / {
            limit_req zone=general burst=20 nodelay;
            proxy_pass http://app;
            proxy_http_version 1.1;
            proxy_set_header Upgrade $http_upgrade;
            proxy_set_header Connection 'upgrade';
            proxy_set_header Host $host;
            proxy_set_header X-Real-IP $remote_addr;
            proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
            proxy_set_header X-Forwarded-Proto $scheme;
            proxy_cache_bypass $http_upgrade;
        }
        
        # Health check endpoint (no rate limiting)
        location /api/health {
            proxy_pass http://app;
            access_log off;
        }
    }
}
EOF

# Create backup script
echo "💾 Creating backup script..."
cat > /opt/wedding-saas/scripts/backup.sh << 'EOF'
#!/bin/bash

# Wedding SaaS Backup Script
BACKUP_DIR="/backups"
DATE=$(date +%Y%m%d_%H%M%S)
DB_NAME="wedding_saas_prod"
DB_USER="wedding_user"

echo "Starting backup at $(date)"

# Create database backup
pg_dump -h postgres -U $DB_USER -d $DB_NAME > "$BACKUP_DIR/wedding_saas_$DATE.sql"

# Compress backup
gzip "$BACKUP_DIR/wedding_saas_$DATE.sql"

# Remove backups older than 30 days
find $BACKUP_DIR -name "wedding_saas_*.sql.gz" -mtime +30 -delete

echo "Backup completed: wedding_saas_$DATE.sql.gz"
EOF

chmod +x /opt/wedding-saas/scripts/backup.sh

# Create systemd service for the application
echo "🔧 Creating systemd service..."
sudo tee /etc/systemd/system/wedding-saas.service > /dev/null << EOF
[Unit]
Description=Wedding SaaS Application
After=docker.service
Requires=docker.service

[Service]
Type=oneshot
RemainAfterExit=true
WorkingDirectory=/opt/wedding-saas
ExecStart=/usr/bin/docker-compose -f docker-compose.prod.yml up -d
ExecStop=/usr/bin/docker-compose -f docker-compose.prod.yml down
User=$USER
Group=$USER

[Install]
WantedBy=multi-user.target
EOF

# Create log rotation configuration
echo "📋 Setting up log rotation..."
sudo tee /etc/logrotate.d/wedding-saas > /dev/null << EOF
/opt/wedding-saas/logs/*.log {
    daily
    rotate 30
    compress
    delaycompress
    missingok
    create 0644 $USER $USER
    postrotate
        docker exec wedding-saas-app kill -USR1 1 2>/dev/null || true
    endscript
}
EOF

# Set up cron jobs
echo "⏰ Setting up cron jobs..."
(crontab -l 2>/dev/null; echo "0 2 * * * /opt/wedding-saas/scripts/backup.sh >> /opt/wedding-saas/logs/backup.log 2>&1") | crontab -
(crontab -l 2>/dev/null; echo "0 3 * * * cd /opt/wedding-saas && node scripts/cleanup-cron.js >> /opt/wedding-saas/logs/cleanup.log 2>&1") | crontab -

echo "✅ Production environment setup complete!"
echo ""
echo "📋 Next steps:"
echo "1. Edit /opt/wedding-saas/.env.production with your actual credentials"
echo "2. Add your SSL certificates to /opt/wedding-saas/docker/nginx/ssl/"
echo "3. Update the domain name in nginx.conf"
echo "4. Build and start the application:"
echo "   cd /opt/wedding-saas"
echo "   docker-compose -f docker-compose.prod.yml up -d"
echo "5. Enable the systemd service:"
echo "   sudo systemctl enable wedding-saas.service"
echo "   sudo systemctl start wedding-saas.service"
echo ""
echo "🔧 Configuration files created:"
echo "   - /opt/wedding-saas/.env.production"
echo "   - /opt/wedding-saas/docker-compose.prod.yml"
echo "   - /opt/wedding-saas/docker/nginx/nginx.conf"
echo "   - /etc/systemd/system/wedding-saas.service"
echo ""
echo "⚠️  Remember to:"
echo "   - Configure your domain DNS to point to this server"
echo "   - Set up SSL certificates (Let's Encrypt recommended)"
echo "   - Configure monitoring and alerting"
echo "   - Test the backup and restore process"