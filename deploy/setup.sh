#!/usr/bin/env bash
# EnglishHub — serverga o'rnatish / yangilash skripti (Ubuntu/Debian, root sifatida).
# Ishlatish:  bash deploy/setup.sh
# Mavjud saytlarga tegmaydi: faqat englishhub.adspot.asia uchun alohida nginx fayli qo'shadi.
set -euo pipefail

DOMAIN="${DOMAIN:-englishhub.adspot.asia}"
APP_DIR="${APP_DIR:-/var/www/englishhub}"
REPO="${REPO:-https://github.com/Anoraliyev-Miroxun/englishhub-platform.git}"
PORT="${PORT:-4000}"

echo "==> Node.js tekshirilmoqda"
if ! command -v node >/dev/null || [ "$(node -p 'process.versions.node.split(".")[0]')" -lt 20 ]; then
  curl -fsSL https://deb.nodesource.com/setup_20.x | bash -
  apt-get install -y nodejs
fi
command -v git >/dev/null || apt-get install -y git
command -v nginx >/dev/null || apt-get install -y nginx
command -v pm2 >/dev/null || npm i -g pm2

echo "==> Kod: $APP_DIR"
if [ -d "$APP_DIR/.git" ]; then
  git -C "$APP_DIR" pull --ff-only
else
  git clone "$REPO" "$APP_DIR"
fi
cd "$APP_DIR"

if [ ! -f server/.env ]; then
  echo "==> server/.env yaratilmoqda"
  cat > server/.env <<ENV
PORT=$PORT
JWT_SECRET=$(openssl rand -hex 32)
SUPERADMIN_USERNAME=superadmin
SUPERADMIN_PASSWORD=
DATA_DIR=$APP_DIR/server/data
SEED_DEMO=0
ENV
fi

echo "==> Paketlar va build"
npm --prefix server ci --omit=dev
npm --prefix client ci
npm --prefix client run build

echo "==> PM2"
pm2 startOrReload deploy/ecosystem.config.cjs --update-env
pm2 save
pm2 startup systemd -u root --hp /root >/dev/null || true

echo "==> Nginx"
sed "s/englishhub.adspot.asia/$DOMAIN/g; s/127.0.0.1:4000/127.0.0.1:$PORT/" deploy/nginx.conf > /etc/nginx/sites-available/$DOMAIN
ln -sf /etc/nginx/sites-available/$DOMAIN /etc/nginx/sites-enabled/$DOMAIN
nginx -t && systemctl reload nginx

echo "==> SSL (Let's Encrypt)"
if command -v certbot >/dev/null || apt-get install -y certbot python3-certbot-nginx; then
  certbot --nginx -d "$DOMAIN" --non-interactive --agree-tos --register-unsafely-without-email --redirect || \
    echo "!! SSL olinmadi — DNS A yozuvi ($DOMAIN -> server IP) tayyorligini tekshiring va qayta ishga tushiring"
fi

echo
echo "✅ Tayyor: https://$DOMAIN"
[ -f server/data/superadmin-credentials.txt ] && echo "Superadmin login ma'lumotlari: $APP_DIR/server/data/superadmin-credentials.txt"
