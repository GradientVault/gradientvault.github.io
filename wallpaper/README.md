# Gradient Vault Wallpapers

A standalone Android app for solid-color and gradient wallpapers. It works offline.

- Browse 64 solid colors or enter a custom hex code.
- Pick one of the shared Gradient Vault presets, adjust its colors and change the angle of linear gradients.
- Apply static wallpaper to the home screen, lock screen or both. System restrictions can vary by device.
- Save the image as a PNG under Pictures/Gradient Vault.

## Build and install

Requires Java 17, Android SDK Platform 36, and Node.js. The app supports Android 10 and later.

```powershell
cd wallpaper
.\gradlew.bat :app:assembleDebug
adb install -r app\build\outputs\apk\debug\app-debug.apk
```

The package is `io.github.gradientvault.wallpapers`, so it can be installed alongside Gradient Vault. Gradle packages the shared gradient catalog from `../src/lib/catalog.js` at build time.

See [STORE.md](STORE.md) for Google Play metadata, graphics, declarations, and release signing instructions.
