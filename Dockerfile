# ==================== STAGE 1: BUILD UNIFIED SPRING BOOT + FRONTEND JAR ====================
FROM eclipse-temurin:21-jdk-jammy AS builder
WORKDIR /workspace

COPY frontend ./frontend
COPY backend ./backend

WORKDIR /workspace/backend
RUN sed -i 's/\r$//' gradlew && chmod +x gradlew && ./gradlew bootJar --no-daemon -x test

# ==================== STAGE 2: MINIMAL PRODUCTION RUNTIME ====================
FROM eclipse-temurin:21-jre-jammy
WORKDIR /app

RUN useradd --system --create-home --uid 10001 appuser \
    && mkdir -p /tmp/smartstudent-uploads \
    && chown -R appuser:appuser /app /tmp/smartstudent-uploads

COPY --from=builder /workspace/backend/build/libs/*.jar /app/app.jar

RUN printf '%s\n' \
  '#!/bin/sh' \
  'set -e' \
  'if [ -z "$SPRING_DATASOURCE_URL" ] && [ -n "$DB_HOST" ]; then' \
  '  export SPRING_DATASOURCE_URL="jdbc:postgresql://${DB_HOST}:${DB_PORT:-5432}/${DB_NAME:-smartstudent}"' \
  'elif [ -z "$SPRING_DATASOURCE_URL" ] && [ -n "$PGHOST" ]; then' \
  '  export SPRING_DATASOURCE_URL="jdbc:postgresql://${PGHOST}:${PGPORT:-5432}/${PGDATABASE:-railway}"' \
  '  export SPRING_DATASOURCE_USERNAME="${SPRING_DATASOURCE_USERNAME:-$PGUSER}"' \
  '  export SPRING_DATASOURCE_PASSWORD="${SPRING_DATASOURCE_PASSWORD:-$PGPASSWORD}"' \
  'fi' \
  'if [ -z "$APP_CORS_ALLOWED_ORIGINS" ] && [ -n "$RENDER_EXTERNAL_URL" ]; then' \
  '  export APP_CORS_ALLOWED_ORIGINS="$RENDER_EXTERNAL_URL,https://localhost,http://localhost"' \
  'elif [ -z "$APP_CORS_ALLOWED_ORIGINS" ] && [ -n "$RAILWAY_PUBLIC_DOMAIN" ]; then' \
  '  export APP_CORS_ALLOWED_ORIGINS="https://$RAILWAY_PUBLIC_DOMAIN,https://localhost,http://localhost"' \
  'fi' \
  'exec java -XX:MaxRAMPercentage=70.0 -Djava.security.egd=file:/dev/./urandom -jar /app/app.jar' \
  > /app/entrypoint.sh && chmod +x /app/entrypoint.sh

USER appuser
EXPOSE 8080

ENTRYPOINT ["/app/entrypoint.sh"]
