#!/usr/bin/env bash
# Chạy trong packages/client sau "npx cap add android": khoá màn hình ngang, toàn màn hình, giữ màn hình sáng.
set -e
M=android/app/src/main/AndroidManifest.xml
sed -i 's|<activity|<activity android:screenOrientation="sensorLandscape"|' "$M"
S=android/app/src/main/res/values/styles.xml
sed -i 's|<item name="android:background">@null</item>|<item name="android:background">@null</item><item name="android:windowFullscreen">true</item><item name="android:windowLayoutInDisplayCutoutMode">shortEdges</item>|' "$S" || true
J=$(find android/app/src/main/java -name MainActivity.java | head -1)
if [ -n "$J" ]; then
cat > "$J" <<JAVA
package vn.giangsinh.sandovat;
import android.os.Bundle;
import android.view.WindowManager;
import android.view.View;
import com.getcapacitor.BridgeActivity;
public class MainActivity extends BridgeActivity {
  @Override public void onCreate(Bundle b) {
    super.onCreate(b);
    getBridge().getWebView().getSettings().setMediaPlaybackRequiresUserGesture(false);
    getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
    getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY | View.SYSTEM_UI_FLAG_FULLSCREEN | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_LAYOUT_STABLE | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION);
  }
}
JAVA
fi
