#!/bin/bash
set -e
echo '=== Starting deployment ==='
# Pull latest code
cd /home/ec2-user/app
git pull origin main
# Install dependencies
npm install --production
# Build and run Docker container
docker build -t prod-app .
docker stop prod-container 2>/dev/null || true
docker rm prod-container 2>/dev/null || true
docker run -d \--name prod-container \--env-file .env \-p 3000:3000 \--restart unless-stopped \
prod-app
# Verify health
sleep 5
curl -sf http://localhost:3000/health && echo 'Deployment successful' || echo
'Health check failed
