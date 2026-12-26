#!/bin/bash

# Horse Pose Analysis - GCP Cloud Run Deployment Script
# This script deploys the application with optimized settings for video processing

set -e

# Configuration
PROJECT_ID=${PROJECT_ID:-"your-project-id"}
SERVICE_NAME="horse-pose-analysis"
REGION="asia-south1"
IMAGE_NAME="gcr.io/$PROJECT_ID/$SERVICE_NAME"

echo "🐎 Deploying Horse Pose Analysis to GCP Cloud Run..."
echo "Project ID: $PROJECT_ID"
echo "Service: $SERVICE_NAME"
echo "Region: $REGION"
echo "Image: $IMAGE_NAME"
echo ""

# Check if PROJECT_ID is set
if [ "$PROJECT_ID" = "your-project-id" ]; then
    echo "❌ Error: Please set PROJECT_ID environment variable"
    echo "   export PROJECT_ID=your-actual-project-id"
    exit 1
fi

# Set the project
echo "📋 Setting project..."
gcloud config set project $PROJECT_ID

# Build the Docker image
echo "🔨 Building Docker image..."
docker build -t $IMAGE_NAME .

# Push the image to Google Container Registry
echo "📤 Pushing image to GCR..."
docker push $IMAGE_NAME

# Deploy to Cloud Run with optimized settings
echo "🚀 Deploying to Cloud Run..."
gcloud run deploy $SERVICE_NAME \
    --image $IMAGE_NAME \
    --platform managed \
    --region $REGION \
    --timeout 3600 \
    --memory 8Gi \
    --cpu 4 \
    --max-instances 5 \
    --min-instances 0 \
    --concurrency 1 \
    --cpu-throttling \
    --allow-unauthenticated \
    --port 8080 \
    --set-env-vars "FLASK_ENV=production,PORT=8080,PYTHONUNBUFFERED=1"

echo ""
echo "✅ Deployment completed!"
echo "🌐 Service URL: https://$SERVICE_NAME-$(echo $PROJECT_ID | tr ':' '-').$REGION.run.app"
echo ""
echo "📋 Test endpoints:"
echo "  GET  https://$SERVICE_NAME-$(echo $PROJECT_ID | tr ':' '-').$REGION.run.app/health"
echo "  POST https://$SERVICE_NAME-$(echo $PROJECT_ID | tr ':' '-').$REGION.run.app/upload/rider"
echo "  GET  https://$SERVICE_NAME-$(echo $PROJECT_ID | tr ':' '-').$REGION.run.app/status/{file_id}"
echo ""
echo "🔧 Key optimizations applied:"
echo "  • 60-minute timeout (3600s)"
echo "  • 8GB memory, 4 CPU cores"
echo "  • Async video processing"
echo "  • Optimized Gunicorn settings"
echo "  • Health checks enabled"
echo "  • 500MB file size limit"
