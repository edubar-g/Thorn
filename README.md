# Thorn

Aplicación personal de finanzas con una API Spring Boot, un cliente web React y una aplicación Android con Capacitor.

- `personalbank/`: backend, Java 25, Maven Wrapper y PostgreSQL 17.
- `personalbank-app/`: cliente web y Android, Node.js 24 y npm.

## Desarrollo

El backend lee la configuración no sensible desde `/etc/thorn/config/` y las credenciales de ejecución desde `/run/secrets/thorn/`. La plantilla `personalbank/secretsthorn.properties.example` documenta las propiedades sensibles sin incluir valores reales. Usa una base PostgreSQL aislada para los tests y configura `TEST_DATABASE_URL`, `TEST_DATABASE_USERNAME` y `TEST_DATABASE_PASSWORD` antes de ejecutar `./mvnw test`. El perfil de pruebas utiliza `create-drop`.

Para construir la web, entra en `personalbank-app/` y ejecuta `npm ci` y `npm run build`. La build web espera el backend bajo `/api/` en el mismo origen, salvo que se configure una URL base distinta.

Para Android, configura `VITE_API_BASE_URL` en un `.env.android` local, ejecuta `npm run android:sync` y abre `personalbank-app/android/` en Android Studio con JDK 21 y Android SDK Platform 37. Para instalar una actualización sobre una APK ya instalada, Android requiere el mismo certificado de firma.
