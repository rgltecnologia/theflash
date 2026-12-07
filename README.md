# ChamaFonte — Delivery de Gás e Água (Android APK + Web)

Aplicativo mobile-first para pedidos de botijão de gás GLP (P13 e P45), galão de água mineral 20L, fardos e acessórios, empacotado com **Capacitor 7** para geração automática de **APK Android via GitHub Actions**.

## Estrutura do Projeto Android

- `capacitor.config.json`: Configuração do app Android (`br.com.chamafonte.delivery`).
- `android/`: Projeto nativo Android Gradle gerado pelo Capacitor (`compileSdk 35`, `minSdk 23`, `targetSdk 35`).
- `.github/workflows/android-apk.yml`: Pipeline automática do GitHub Actions que compila o frontend Vite, sincroniza com o projeto Android e gera os arquivos `.apk`.

## Como Compilar o APK no GitHub

1. Envie este repositório para o GitHub (branch `main` ou `master`).
2. O workflow **Build Android APK** será iniciado automaticamente a cada `push` (ou manualmente na aba **Actions → Build Android APK → Run workflow**).
3. Ao finalizar a execução, baixe o APK na seção **Artifacts**:
   - `chamafonte-delivery-debug-apk` (`app-debug.apk`) — pronto para instalar direto no celular Android para testes.
   - `chamafonte-delivery-release-apk` (`app-release-unsigned.apk`) — versão release para assinatura com sua keystore antes de publicar na Play Store.

## Comandos Locais

```bash
npm install
npm run build
npx cap sync android
cd android && ./gradlew assembleDebug
```
