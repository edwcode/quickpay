# Binarios de la app

Este folder es para el `.apk` (y opcionalmente el `.ipa`) compilados, listos para
instalar, que pide la prueba. El `.gitignore` de la raíz tiene una excepción para que
estos dos archivos sí se suban aunque el resto de artefactos de build estén
ignorados.

Para generar el APK de Android:

```bash
cd android
./gradlew assembleRelease
cp app/build/outputs/apk/release/app-release.apk ../release/nova-store.apk
```

Para el `.ipa` (opcional, requiere una cuenta de Apple Developer para firmar):

```bash
cd ios
xcodebuild -workspace quickpay.xcworkspace -scheme quickpay -configuration Release \
  -archivePath build/quickpay.xcarchive archive
xcodebuild -exportArchive -archivePath build/quickpay.xcarchive \
  -exportPath ../release -exportOptionsPlist exportOptions.plist
```
