#!/usr/bin/env bash
set -euo pipefail
if [ -f "/etc/infisical/paperclip.env" ]; then
    set -a
    source "/etc/infisical/paperclip.env"
    set +a
fi
echo "🔐 Generating ephemeral .env for Paperclip..."
infisical export --projectId="9337b798-283f-4102-bb0d-85384287aeab" --env="prod" --format="dotenv" > .env
echo "🚀 Starting Paperclip containers..."
cd docker && docker compose up -d
echo "🧹 Cleaning up..."
rm ../.env
