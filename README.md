# Wedding SaaS Platform

A comprehensive wedding invitation management platform built with Next.js 15, TypeScript, and modern web technologies.

## 🌟 Features

- **User Authentication**: Email magic links, Google OAuth, Facebook OAuth
- **Template System**: Beautiful, customizable wedding invitation templates
- **RSVP Management**: Advanced RSVP system with WhatsApp/email notifications
- **Media Management**: Photo galleries and file upload system
- **Event Management**: Countdown timers, Google Maps integration
- **Social Sharing**: Share invitations across social media platforms
- **Payment System**: Stripe integration with subscription management
- **Admin Dashboard**: Comprehensive system monitoring and management
- **Analytics**: Detailed invitation and user analytics
- **Auto-cleanup**: Automated data retention and cleanup system
- **Multi-tenant**: Support for different subscription plans

## 🚀 Tech Stack

- **Frontend**: Next.js 15, React 19, TypeScript
- **Styling**: Tailwind CSS, Radix UI components
- **Database**: PostgreSQL with Prisma ORM
- **Authentication**: NextAuth.js
- **File Storage**: Local/AWS S3 support
- **Email**: Resend API
- **Payments**: Stripe
- **Deployment**: Docker, Kubernetes
- **Monitoring**: Sentry
- **Testing**: Jest, React Testing Library, Playwright

## 📋 Prerequisites

- Node.js 18 or higher
- PostgreSQL 15 or higher
- Redis (optional, for caching)
- Docker (for containerized deployment)

## 🛠️ Development Setup

### 1. Clone and Install

```bash
git clone <repository-url>
cd weddingsaas
npm install
```

### 2. Environment Configuration

```bash
cp .env.example .env
```

Edit `.env` with your configuration:

```env
# Database
DATABASE_URL="postgresql://username:password@localhost:5432/wedding_saas"

# NextAuth
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="your-secret-key"

# OAuth Providers
GOOGLE_CLIENT_ID="your-google-client-id"
GOOGLE_CLIENT_SECRET="your-google-client-secret"
FACEBOOK_CLIENT_ID="your-facebook-app-id"
FACEBOOK_CLIENT_SECRET="your-facebook-app-secret"

# Email
RESEND_API_KEY="your-resend-api-key"
FROM_EMAIL="noreply@yourdomain.com"

# WhatsApp
WHATSAPP_TOKEN="your-whatsapp-token"
WHATSAPP_PHONE_NUMBER_ID="your-phone-number-id"

# Stripe
STRIPE_PUBLISHABLE_KEY="pk_test_..."
STRIPE_SECRET_KEY="sk_test_..."
STRIPE_WEBHOOK_SECRET="whsec_..."

# Storage (optional)
AWS_ACCESS_KEY_ID="your-aws-access-key"
AWS_SECRET_ACCESS_KEY="your-aws-secret-key"
AWS_REGION="us-east-1"
AWS_BUCKET_NAME="wedding-saas-uploads"

# Monitoring
SENTRY_DSN="your-sentry-dsn"
ANALYTICS_ID="your-analytics-id"
```

### 3. Database Setup

```bash
# Generate Prisma client
npm run db:generate

# Push database schema
npm run db:push

# Seed with default templates
npm run db:seed
```

### 4. Start Development Server

```bash
npm run dev
```

Visit `http://localhost:3000` to see the application.

## 🧪 Testing

### Unit Tests

```bash
# Run tests in watch mode
npm test

# Run tests with coverage
npm run test:ci
```

### E2E Tests

```bash
# Run Playwright tests
npm run test:e2e

# Run with UI
npm run test:e2e:ui
```

### Type Checking

```bash
npm run type-check
```

## 🐳 Docker Deployment

### Development

```bash
# Start all services
npm run docker:dev
```

### Production

```bash
# Build production image
npm run docker:build

# Run production environment
npm run docker:prod
```

## 🚀 Production Deployment

### Automated Setup Script

```bash
# Run the production setup script
npm run setup:prod
```

This script will:
- Create directory structure
- Generate configuration files
- Set up Docker Compose
- Configure Nginx
- Set up systemd services
- Configure cron jobs
- Set up log rotation

### Manual Steps After Setup

1. **Configure Environment Variables**
   ```bash
   sudo nano /opt/wedding-saas/.env.production
   ```

2. **Set Up SSL Certificates**
   ```bash
   # Using Let's Encrypt (recommended)
   sudo certbot --nginx -d yourdomain.com -d www.yourdomain.com
   
   # Copy certificates to Docker volume
   sudo cp /etc/letsencrypt/live/yourdomain.com/*.pem /opt/wedding-saas/docker/nginx/ssl/
   ```

3. **Update Domain Configuration**
   ```bash
   sudo nano /opt/wedding-saas/docker/nginx/nginx.conf
   # Replace "yourdomain.com" with your actual domain
   ```

4. **Start Services**
   ```bash
   cd /opt/wedding-saas
   docker-compose -f docker-compose.prod.yml up -d
   ```

5. **Enable System Service**
   ```bash
   sudo systemctl enable wedding-saas.service
   sudo systemctl start wedding-saas.service
   ```

## ☸️ Kubernetes Deployment

### Prerequisites

- Kubernetes cluster
- kubectl configured
- NGINX Ingress Controller
- cert-manager (for SSL certificates)

### Deploy to Kubernetes

1. **Update Configuration**
   ```bash
   # Edit k8s/deployment.yaml
   # Replace placeholders with your actual values:
   # - your-registry.com/wedding-saas:latest
   # - your-domain.com
   # - Database passwords and API keys
   ```

2. **Deploy**
   ```bash
   npm run deploy:k8s
   ```

3. **Verify Deployment**
   ```bash
   kubectl get pods -n wedding-saas
   kubectl get services -n wedding-saas
   kubectl get ingress -n wedding-saas
   ```

## 📊 Database Management

### Migrations

```bash
# Run migrations
./scripts/migrate-database.sh production migrate

# Seed database
./scripts/migrate-database.sh production seed

# Check status
./scripts/migrate-database.sh production status
```

### Backup and Restore

```bash
# Create backup
./scripts/migrate-database.sh production backup

# Restore from backup
./scripts/migrate-database.sh production restore backup_20231201_120000.sql
```

## 🔧 Maintenance

### Automated Cleanup

The system includes automated cleanup of expired invitations:

```bash
# Manual cleanup
npm run cleanup

# Check cleanup status
curl http://localhost:3000/api/cleanup?type=stats
```

### Log Management

Logs are automatically rotated. View logs:

```bash
# Application logs
docker logs wedding-saas-app

# Database logs
docker logs wedding-saas-postgres

# Nginx logs
docker logs wedding-saas-nginx
```

### Performance Monitoring

The application includes Sentry integration for error tracking and performance monitoring:

- Configure `SENTRY_DSN` in your environment
- Monitor at your Sentry dashboard
- Check health at `/api/health`

## 🔐 Security

### Environment Variables

- Never commit `.env` files
- Use strong, unique secrets
- Rotate API keys regularly

### SSL/TLS

- Always use HTTPS in production
- Keep certificates updated
- Use security headers (configured in Nginx)

### Database

- Use strong database passwords
- Enable connection encryption
- Regular security updates

## 📈 Scaling

### Horizontal Scaling

The application supports horizontal scaling:

- Load balancer (Nginx/Kubernetes Ingress)
- Multiple app instances
- Shared database and Redis
- Shared file storage (NFS/S3)

### Vertical Scaling

- Increase container resources
- Database performance tuning
- Redis memory optimization

## 🐛 Troubleshooting

### Common Issues

1. **Database Connection Issues**
   ```bash
   # Check database status
   docker exec wedding-saas-postgres pg_isready
   
   # View logs
   docker logs wedding-saas-postgres
   ```

2. **Authentication Issues**
   - Verify OAuth app configurations
   - Check NEXTAUTH_URL and NEXTAUTH_SECRET
   - Ensure callback URLs are correct

3. **File Upload Issues**
   - Check file permissions
   - Verify upload directory exists
   - Check AWS S3 configuration

4. **Email Issues**
   - Verify Resend API key
   - Check DNS records for email domain
   - Review email templates

### Health Checks

```bash
# Application health
curl http://localhost:3000/api/health

# Database health
./scripts/migrate-database.sh production status

# Monitoring health
curl http://localhost:3000/api/monitoring/health
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests
5. Run the test suite
6. Submit a pull request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🆘 Support

For support, please:

1. Check this README
2. Review the troubleshooting section
3. Check existing issues
4. Create a new issue with detailed information

## 🔄 Updates

To update the application:

1. Pull latest changes
2. Update dependencies: `npm update`
3. Run migrations: `npm run db:migrate`
4. Rebuild: `npm run build`
5. Restart services

---

**Built with ❤️ for making wedding planning easier and more beautiful.**
