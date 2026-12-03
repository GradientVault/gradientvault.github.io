# Hueweft demo

Hueweft is an offline Android color puzzle. Match the target by adding a limited
number of drops. A match adds one tile to the chapter mosaic. The demo includes
20 chapters with six tiles each, undo, color hints, local progress, and a
gallery of completed mosaics. New puzzles use progressively larger mixes.

The supplied artwork provides the launcher icon, cover, chapter backgrounds,
and texture on completed tiles. The `assets/` directory holds the source art.

## Build and run

Requires Java 17 and Android SDK Platform 36. Runs on Android 10 and later.

```powershell
cd game
.\gradlew.bat :app:assembleDebug
adb install -r app\build\outputs\apk\debug\app-debug.apk
adb shell am start -n io.github.gradientvault.hueweft/.MainActivity
```

To play the first puzzle, tap Coral, Cream, and Check mix. For an incorrect
mix, use the hint, Undo, or Clear. The demo installs alongside both other
Gradient Vault apps.
