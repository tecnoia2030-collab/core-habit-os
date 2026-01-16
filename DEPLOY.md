# 🚀 Despliegue de Core Habit OS

Este proyecto está listo para ser desplegado como un SaaS profesional. Sigue estos pasos para ponerlo en línea:

## Opción A: Vercel (Recomendado)

Vercel es la plataforma más sencilla para desplegar aplicaciones de React/Vite. Es gratuita y extremadamente rápida.

1. **Crea una cuenta** en [vercel.com](https://vercel.com).
2. **Conecta tu cuenta de GitHub**.
3. Haz clic en **"Add New"** > **"Project"**.
4. Selecciona tu repositorio de `habit-tracker`.
5. Vercel detectará automáticamente que es un proyecto de Vite. Haz clic en **"Deploy"**.
6. ¡Listo! Tendrás una URL pública (ej: `habit-tracker.vercel.app`) en segundos.

## Opción B: Subida Directa (Sin Git)

Si no quieres usar Git todavía:
1. Ejecuta el comando `npm run build` en tu terminal local.
2. Esto generará una carpeta llamada `dist`.
3. Ve a [vercel.com/deploy](https://vercel.com/deploy) y arrastra la carpeta `dist` directamente a la página.
4. Tu web estará en línea instantáneamente.

## Notas Técnicas
- **PWA**: El soporte de aplicación de escritorio funcionará automáticamente una vez que la web tenga HTTPS (Vercel lo da gratis).
- **Base de Datos**: Los datos se guardan en el navegador del usuario (IndexedDB), por lo que son privados y seguros.
- **Rutas**: El archivo `vercel.json` incluido asegura que las rutas internas funcionen correctamente.
