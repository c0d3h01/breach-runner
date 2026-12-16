#!/usr/bin/env bash
# Builds the APK without Gradle: aapt -> javac -> d8 -> zipalign -> apksigner.
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
SDK="${ANDROID_HOME:-${ANDROID_SDK_ROOT:-$HOME/Library/Android/sdk}}"
[ -d "$SDK" ] || SDK=/usr/lib/android-sdk
BT="$(ls -d "$SDK"/build-tools/* | sort -V | tail -1)"
export PATH="$BT:$PATH"
AJAR="$(ls "$SDK"/platforms/android-*/android.jar | sort -V | tail -1)"
SRC="$ROOT/src/main"
OUT="$ROOT/build/android"
rm -rf "$OUT"
mkdir -p "$OUT/gen" "$OUT/classes"
aapt package -f -m -J "$OUT/gen" -M "$SRC/AndroidManifest.xml" -S "$SRC/res" -I "$AJAR"
javac -nowarn -Xlint:-options -source 8 -target 8 -bootclasspath "$AJAR" -d "$OUT/classes" \
  "$SRC"/java/com/c0d3h01/breachrunner/*.java "$OUT"/gen/com/c0d3h01/breachrunner/*.java
if [ -x "$BT/d8" ]; then
  (cd "$OUT/classes" && jar cf "$OUT/classes.jar" .)
  d8 --min-api 21 --lib "$AJAR" --output "$OUT" "$OUT/classes.jar"
else
  "$BT/dx" --dex --min-sdk-version=21 --output="$OUT/classes.dex" "$OUT/classes"
fi
aapt package -f -M "$SRC/AndroidManifest.xml" -S "$SRC/res" -A "$SRC/assets" -I "$AJAR" -F "$OUT/unsigned.apk"
(cd "$OUT" && aapt add unsigned.apk classes.dex >/dev/null)
zipalign -f -p 4 "$OUT/unsigned.apk" "$OUT/aligned.apk"
KS="$ROOT/android/debug.keystore"
mkdir -p "$(dirname "$KS")"
[ -f "$KS" ] || keytool -genkeypair -keystore "$KS" -storepass android -keypass android -alias androiddebugkey \
  -keyalg RSA -keysize 2048 -validity 10000 -dname "CN=Android Debug,O=Android,C=US" >/dev/null 2>&1
apksigner sign --ks "$KS" --ks-pass pass:android --key-pass pass:android --ks-key-alias androiddebugkey \
  --min-sdk-version 21 --out "$OUT/BreachRunner.apk" "$OUT/aligned.apk"
apksigner verify --verbose "$OUT/BreachRunner.apk"
ls -la "$OUT/BreachRunner.apk"
