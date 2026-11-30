# App Android (Play Store)

O app é o mesmo jogo da pasta `www`, dentro de um WebView (Capacitor).
O nome do pacote é `io.github.costardiv1.neonbreaker` e não pode mudar depois do primeiro envio.

## Uma vez só

1. Criar a chave de envio (você escolhe a senha):

   ```
   powershell -ExecutionPolicy Bypass -File tools\android\criar-chave.ps1
   ```

   A chave fica em `%USERPROFILE%\.neon-breaker\upload.jks`. Faça backup dela e guarde a senha.
   `android/keystore.properties` aponta para ela e nunca vai para o GitHub.

## A cada versão

1. Em `android/app/build.gradle`, subir `versionCode` (1.14.0 → 11400, 1.14.1 → 11401…) e `versionName`.
2. Copiar o jogo para o app e gerar o pacote:

   ```
   npx cap sync android
   cd android; .\gradlew.bat bundleRelease
   ```

3. Enviar `android/app/build/outputs/bundle/release/app-release.aab` no Play Console.

## AdMob

Os anúncios com prêmio (MOEDAS ×2 e +3 CORAÇÕES) usam o AdMob no app; no site continuam os anúncios de mentira.
Por enquanto estão os ids de TESTE do Google. Antes de publicar, trocar pelos ids reais da conta AdMob:

- `www/js/ads.js`: `REWARD_ID` (bloco de anúncio "Premiado") e `TESTING = false`;
- `android/app/src/main/AndroidManifest.xml`: `APPLICATION_ID` (id do app no AdMob, com `~`).

## app-ads.txt (AdMob)

O AdMob confere se o app é seu lendo um arquivo `app-ads.txt` na **raiz** do site do desenvolvedor
(o site informado no Play Console). Como o jogo fica em `costardiv1.github.io/neon-breaker/`, a raiz é outro repositório:

1. No GitHub, criar o repositório público **costardiv1.github.io**.
2. Colocar nele um arquivo `app-ads.txt` com esta linha, trocando o número pelo seu ID de editor do AdMob
   (AdMob › Configurações › Informações da conta, começa com `pub-`):

   ```
   google.com, pub-0000000000000000, DIRECT, f08c47fec0942fa0
   ```

3. Esperar o GitHub Pages publicar (abre em https://costardiv1.github.io/app-ads.txt).
4. No Play Console, em Presença na loja › Detalhes da loja, o site do desenvolvedor deve ser `https://costardiv1.github.io`.

## Política de privacidade

https://costardiv1.github.io/neon-breaker/www/privacidade.html — é o link que vai no Play Console (Conteúdo do app › Política de privacidade).
