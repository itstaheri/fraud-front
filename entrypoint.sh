#!/bin/sh

echo "🛠️ Generating runtime environment config..."

INDEX_FILE="/usr/share/nginx/html/index.html"
PLACEHOLDER="'http://localhost:5024'"


sed -i "s|apiBaseUrl : ${PLACEHOLDER}|apiBaseUrl : '$BASE_URL'|g" ${INDEX_FILE}

echo "✅ Replaced apiBaseUrl in ${INDEX_FILE} with value: $BASE_URL"
echo "🚀 Starting NGINX..."

exec "$@" 