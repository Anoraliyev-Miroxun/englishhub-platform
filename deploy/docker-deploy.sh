#!/usr/bin/env bash
# EnglishHub — Docker orqali o'rnatish/yangilash (serverdagi Caddy proksi bilan).
# Ishlatish (serverda, root): bash /opt/englishhub/deploy/docker-deploy.sh
set -euo pipefail
APP_DIR="${APP_DIR:-/opt/englishhub}"
HOST_PORT="${HOST_PORT:-8098}"
cd "$APP_DIR"
git pull --ff-only || true
if [ ! -f .env.production ]; then
  umask 077
  printf 'JWT_SECRET=%s\nSUPERADMIN_USERNAME=superadmin\nSEED_DEMO=0\n' "$(openssl rand -hex 32)" > .env.production
fi
docker build -t englishhub:latest .
docker rm -f englishhub 2>/dev/null || true
docker run -d --name englishhub --restart unless-stopped \
  --env-file .env.production -v englishhub-data:/data \
  -p "0.0.0.0:${HOST_PORT}:4000" englishhub:latest
sleep 3
curl -fsS "http://127.0.0.1:${HOST_PORT}/api/health" && echo " ✅ englishhub ishlayapti (port ${HOST_PORT})"
