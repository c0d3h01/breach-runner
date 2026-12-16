package com.c0d3h01.breachrunner;

import android.app.Activity;
import android.content.SharedPreferences;
import android.os.Bundle;
import android.view.View;
import android.webkit.JavascriptInterface;
import android.webkit.ValueCallback;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;

/** Offline host. The save bridge is only available to the bundled game. */
public final class MainActivity extends Activity {

    private static final String GAME = "file:///android_asset/index.html";
    private WebView surface;

    public static final class Storage {

        private final SharedPreferences store;

        Storage(SharedPreferences store) {
            this.store = store;
        }

        @JavascriptInterface
        public String load() {
            return store.getString("game", null);
        }

        @JavascriptInterface
        public void save(String game) {
            store.edit().putString("game", game).apply();
        }
    }

    @Override
    protected void onCreate(Bundle state) {
        super.onCreate(state);
        surface = new WebView(this);
        surface.setKeepScreenOn(true);
        surface.setBackgroundColor(0xff051121);
        surface.setOverScrollMode(View.OVER_SCROLL_NEVER);
        WebSettings settings = surface.getSettings();
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(false);
        settings.setBlockNetworkLoads(true);
        settings.setDomStorageEnabled(true);
        settings.setJavaScriptEnabled(true);
        settings.setTextZoom(100);
        surface.setWebViewClient(
            new WebViewClient() {
                @Override
                public boolean shouldOverrideUrlLoading(WebView view, String url) {
                    return !GAME.equals(url);
                }
            }
        );
        surface.addJavascriptInterface(
            new Storage(getSharedPreferences("save", MODE_PRIVATE)),
            "AndroidSave"
        );
        setContentView(surface);
        surface.loadUrl(GAME);
    }

    @Override
    public void onWindowFocusChanged(boolean focused) {
        super.onWindowFocusChanged(focused);
        if (focused) surface.setSystemUiVisibility(
            View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY |
                View.SYSTEM_UI_FLAG_FULLSCREEN |
                View.SYSTEM_UI_FLAG_HIDE_NAVIGATION |
                View.SYSTEM_UI_FLAG_LAYOUT_STABLE |
                View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN |
                View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION
        );
    }

    @Override
    protected void onPause() {
        surface.evaluateJavascript("window.__onPause && window.__onPause()", null);
        surface.onPause();
        super.onPause();
    }

    @Override
    protected void onResume() {
        super.onResume();
        surface.onResume();
        surface.evaluateJavascript("window.__onResume && window.__onResume()", null);
    }

    @Override
    public void onBackPressed() {
        surface.evaluateJavascript(
            "!!(window.__onBack && window.__onBack())",
            new ValueCallback<String>() {
                @Override
                public void onReceiveValue(String handled) {
                    if (!"true".equals(handled)) finish();
                }
            }
        );
    }

    @Override
    protected void onDestroy() {
        ((android.view.ViewGroup) surface.getParent()).removeView(surface);
        surface.destroy();
        super.onDestroy();
    }
}
