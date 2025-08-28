#!/bin/bash

# Database Migration Script for Wedding SaaS
# Usage: ./migrate-database.sh [environment] [action]

set -e

ENVIRONMENT=${1:-production}
ACTION=${2:-migrate}
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_DIR="$(dirname "$SCRIPT_DIR")"

echo "🗃️  Wedding SaaS Database Migration - $ENVIRONMENT environment"

# Load environment variables
if [ -f "$PROJECT_DIR/.env.$ENVIRONMENT" ]; then
    source "$PROJECT_DIR/.env.$ENVIRONMENT"
elif [ -f "$PROJECT_DIR/.env" ]; then
    source "$PROJECT_DIR/.env"
else
    echo "❌ Environment file not found!"
    exit 1
fi

# Check if DATABASE_URL is set
if [ -z "$DATABASE_URL" ]; then
    echo "❌ DATABASE_URL is not set in environment file"
    exit 1
fi

echo "📊 Database: $DATABASE_URL"

case $ACTION in
    "migrate"|"deploy")
        echo "🚀 Running database migrations..."
        cd "$PROJECT_DIR"
        npx prisma db push --accept-data-loss
        npx prisma generate
        echo "✅ Database migrations completed"
        ;;
        
    "seed")
        echo "🌱 Seeding database with initial data..."
        cd "$PROJECT_DIR"
        
        # Create default templates if they don't exist
        node -e "
        const { PrismaClient } = require('@prisma/client');
        const prisma = new PrismaClient();
        
        async function seedTemplates() {
            console.log('Creating default templates...');
            
            const templates = [
                {
                    name: 'Classic Elegance',
                    description: 'Timeless and elegant design perfect for traditional weddings',
                    preview: '/templates/classic-elegance-preview.jpg',
                    category: 'CLASSIC',
                    isPremium: false,
                    config: {
                        primaryColor: '#8B4513',
                        secondaryColor: '#F5F5DC',
                        fontFamily: 'serif',
                        layout: 'centered'
                    }
                },
                {
                    name: 'Modern Romance',
                    description: 'Contemporary design with romantic touches',
                    preview: '/templates/modern-romance-preview.jpg',
                    category: 'MODERN',
                    isPremium: false,
                    config: {
                        primaryColor: '#FF69B4',
                        secondaryColor: '#FFFFFF',
                        fontFamily: 'sans-serif',
                        layout: 'split'
                    }
                },
                {
                    name: 'Garden Party',
                    description: 'Fresh and natural design inspired by outdoor celebrations',
                    preview: '/templates/garden-party-preview.jpg',
                    category: 'OUTDOOR',
                    isPremium: true,
                    config: {
                        primaryColor: '#228B22',
                        secondaryColor: '#F0FFF0',
                        fontFamily: 'script',
                        layout: 'flowery'
                    }
                },
                {
                    name: 'Luxury Gold',
                    description: 'Opulent design with gold accents for luxury weddings',
                    preview: '/templates/luxury-gold-preview.jpg',
                    category: 'LUXURY',
                    isPremium: true,
                    config: {
                        primaryColor: '#FFD700',
                        secondaryColor: '#000000',
                        fontFamily: 'elegant',
                        layout: 'ornate'
                    }
                }
            ];
            
            for (const template of templates) {
                try {
                    const existing = await prisma.template.findFirst({
                        where: { name: template.name }
                    });
                    
                    if (!existing) {
                        await prisma.template.create({ data: template });
                        console.log(\`✅ Created template: \${template.name}\`);
                    } else {
                        console.log(\`⏭️  Template already exists: \${template.name}\`);
                    }
                } catch (error) {
                    console.error(\`❌ Error creating template \${template.name}:\`, error);
                }
            }
            
            await prisma.\$disconnect();
            console.log('🌱 Template seeding completed');
        }
        
        seedTemplates().catch(console.error);
        "
        echo "✅ Database seeding completed"
        ;;
        
    "backup")
        echo "💾 Creating database backup..."
        BACKUP_FILE="backup_$(date +%Y%m%d_%H%M%S).sql"
        
        # Extract database connection details from DATABASE_URL
        DB_HOST=$(echo $DATABASE_URL | sed -n 's/.*@\([^:]*\):.*/\1/p')
        DB_PORT=$(echo $DATABASE_URL | sed -n 's/.*:\([0-9]*\)\/.*/\1/p')
        DB_NAME=$(echo $DATABASE_URL | sed -n 's/.*\/\([^?]*\).*/\1/p')
        DB_USER=$(echo $DATABASE_URL | sed -n 's/.*\/\/\([^:]*\):.*/\1/p')
        
        if command -v pg_dump >/dev/null 2>&1; then
            PGPASSWORD=$(echo $DATABASE_URL | sed -n 's/.*:\/\/[^:]*:\([^@]*\)@.*/\1/p') \
            pg_dump -h $DB_HOST -p $DB_PORT -U $DB_USER -d $DB_NAME > "$PROJECT_DIR/backups/$BACKUP_FILE"
            echo "✅ Backup created: $BACKUP_FILE"
        else
            echo "❌ pg_dump not found. Please install PostgreSQL client tools."
            exit 1
        fi
        ;;
        
    "restore")
        BACKUP_FILE=$3
        if [ -z "$BACKUP_FILE" ]; then
            echo "❌ Please specify backup file: ./migrate-database.sh $ENVIRONMENT restore <backup_file>"
            exit 1
        fi
        
        if [ ! -f "$PROJECT_DIR/backups/$BACKUP_FILE" ]; then
            echo "❌ Backup file not found: $BACKUP_FILE"
            exit 1
        fi
        
        echo "🔄 Restoring database from backup: $BACKUP_FILE"
        echo "⚠️  This will overwrite the current database. Continue? (y/N)"
        read -r confirm
        
        if [ "$confirm" = "y" ] || [ "$confirm" = "Y" ]; then
            # Extract database connection details
            DB_HOST=$(echo $DATABASE_URL | sed -n 's/.*@\([^:]*\):.*/\1/p')
            DB_PORT=$(echo $DATABASE_URL | sed -n 's/.*:\([0-9]*\)\/.*/\1/p')
            DB_NAME=$(echo $DATABASE_URL | sed -n 's/.*\/\([^?]*\).*/\1/p')
            DB_USER=$(echo $DATABASE_URL | sed -n 's/.*\/\/\([^:]*\):.*/\1/p')
            
            if command -v psql >/dev/null 2>&1; then
                PGPASSWORD=$(echo $DATABASE_URL | sed -n 's/.*:\/\/[^:]*:\([^@]*\)@.*/\1/p') \
                psql -h $DB_HOST -p $DB_PORT -U $DB_USER -d $DB_NAME < "$PROJECT_DIR/backups/$BACKUP_FILE"
                echo "✅ Database restored from: $BACKUP_FILE"
            else
                echo "❌ psql not found. Please install PostgreSQL client tools."
                exit 1
            fi
        else
            echo "❌ Restore cancelled"
        fi
        ;;
        
    "reset")
        echo "🗑️  Resetting database (THIS WILL DELETE ALL DATA)"
        echo "⚠️  Are you sure? Type 'DELETE ALL DATA' to confirm:"
        read -r confirm
        
        if [ "$confirm" = "DELETE ALL DATA" ]; then
            echo "🔄 Resetting database..."
            cd "$PROJECT_DIR"
            npx prisma db push --force-reset --accept-data-loss
            npx prisma generate
            echo "✅ Database reset completed"
        else
            echo "❌ Reset cancelled"
        fi
        ;;
        
    "status")
        echo "📊 Database status:"
        cd "$PROJECT_DIR"
        npx prisma db pull --print 2>/dev/null || echo "Unable to pull schema"
        
        # Check connection
        node -e "
        const { PrismaClient } = require('@prisma/client');
        const prisma = new PrismaClient();
        
        async function checkConnection() {
            try {
                await prisma.\$queryRaw\`SELECT 1\`;
                console.log('✅ Database connection: OK');
                
                const userCount = await prisma.user.count();
                const invitationCount = await prisma.invitation.count();
                const rsvpCount = await prisma.rSVP.count();
                const templateCount = await prisma.template.count();
                
                console.log(\`📊 Statistics:\`);
                console.log(\`   Users: \${userCount}\`);
                console.log(\`   Invitations: \${invitationCount}\`);
                console.log(\`   RSVPs: \${rsvpCount}\`);
                console.log(\`   Templates: \${templateCount}\`);
                
            } catch (error) {
                console.error('❌ Database connection failed:', error.message);
            } finally {
                await prisma.\$disconnect();
            }
        }
        
        checkConnection();
        "
        ;;
        
    *)
        echo "❌ Unknown action: $ACTION"
        echo ""
        echo "Usage: $0 [environment] [action]"
        echo ""
        echo "Environments: development, staging, production"
        echo "Actions:"
        echo "  migrate  - Run database migrations (default)"
        echo "  seed     - Seed database with initial data"
        echo "  backup   - Create database backup"
        echo "  restore  - Restore from backup file"
        echo "  reset    - Reset database (DELETE ALL DATA)"
        echo "  status   - Show database status and statistics"
        echo ""
        echo "Examples:"
        echo "  $0 production migrate"
        echo "  $0 production seed"
        echo "  $0 production backup"
        echo "  $0 production restore backup_20231201_120000.sql"
        exit 1
        ;;
esac

echo "✅ Migration script completed successfully"