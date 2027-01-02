package io.github.bituniur.pereval.seasons;

import android.app.Activity;
import android.os.Bundle;
import android.view.View;
import android.webkit.*;
import android.widget.Toast;
import java.io.*;

public final class Game extends Activity {
    private static final String HOME = "https://appassets.androidplatform.net/Pereval.html";
    private WebView game;

    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        game = new WebView(this);
        setContentView(game);
        WebSettings settings = game.getSettings();
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(false);
        settings.setBlockNetworkLoads(true);
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        game.setWebViewClient(new WebViewClient() {
            @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
                return !HOME.equals(r.getUrl().toString());
            }
        });
        // A fixed HTTPS origin gives localStorage a stable identity across launches.
        try (InputStream stream=getAssets().open("Pereval.html");
             ByteArrayOutputStream data=new ByteArrayOutputStream()) {
            byte[] buf=new byte[16384];
            int n;
            while ((n=stream.read(buf))!=-1) data.write(buf,0,n);
            game.loadDataWithBaseURL(HOME,data.toString("UTF-8"),"text/html","UTF-8",HOME);
        } catch (IOException error) {
            Toast.makeText(this,"Ошибка загрузки игры",Toast.LENGTH_LONG).show();
            finish();
        }
    }

    @Override public void onWindowFocusChanged(boolean focus) {
        super.onWindowFocusChanged(focus);
        if (focus) getWindow().getDecorView().setSystemUiVisibility(
            View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION |
            View.SYSTEM_UI_FLAG_FULLSCREEN);
    }

    @Override protected void onPause() {
        game.evaluateJavascript("window.dispatchEvent(new Event('blur'))",null);
        game.onPause();
        super.onPause();
    }
    @Override protected void onResume() {
        super.onResume();
        game.onResume();
    }
    @Override protected void onDestroy() {
        game.destroy();
        super.onDestroy();
    }
}
