#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
SDK=${ANDROID_HOME:?Set ANDROID_HOME}
BT=${BUILD_TOOLS:-$SDK/build-tools/35.0.0}
JAR=${ANDROID_JAR:-$SDK/platforms/android-35/android.jar}
out=$(mktemp -d)
mkdir -p "$out"/{assets,classes}
cp Pereval.html "$out/assets/"
"$BT/aapt2" compile --dir android/res -o "$out/res.zip"
"$BT/aapt2" link -I "$JAR" --manifest android/AndroidManifest.xml -A "$out/assets" -o "$out/app.apk" "$out/res.zip"
javac --release 8 -encoding UTF-8 -classpath "$JAR" -d "$out/classes" android/Game.java
"$BT/d8" --min-api 26 --lib "$JAR" --output "$out" $(find "$out/classes" -name '*.class')
(cd "$out" && zip -q app.apk classes.dex)
"$BT/zipalign" -f 4 "$out/app.apk" "$out/aligned.apk"
umask 077
keys=${PEREVAL_TEST_KEYS:-$HOME/.android/pereval-test}
mkdir -p "$keys"
if [ ! -e "$keys/test.p12" ]; then
 openssl rand -hex 32 > "$keys/pass"
 keytool -genkeypair -alias test -storetype PKCS12 -keystore "$keys/test.p12" -storepass:file "$keys/pass" -keyalg RSA -keysize 3072 -validity 3650 -dname "CN=Pereval Test"
fi
apk="$out/Pereval-Seasons-v4.apk"
"$BT/apksigner" sign --ks "$keys/test.p12" --ks-pass "file:$keys/pass" --out "$apk" "$out/aligned.apk"
"$BT/apksigner" verify --verbose --print-certs "$apk"
"$BT/zipalign" -c 4 "$apk"
unzip -p "$apk" assets/Pereval.html | cmp - Pereval.html
"$BT/aapt" dump badging "$apk" | grep -E 'package:|launchable-activity:|sdkVersion|targetSdk'
cp "$apk" ../Pereval-Seasons-v4.apk
