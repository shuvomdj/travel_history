package app.travelmap;

import android.app.Activity;
import android.content.SharedPreferences;
import android.graphics.Insets;
import android.os.Build;
import android.os.Bundle;
import android.view.WindowInsets;
import android.webkit.JavascriptInterface;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import java.io.IOException;

/** Shows the bundled map page. Nothing is loaded from the internet. */
public class MainActivity extends Activity {
    private WebView web;
    private static final String ORIGIN = "https://travelmap.invalid/";

    /** The page's storage: the visited country codes, kept as one JSON string. */
    public static class Store {
        private final SharedPreferences prefs;
        Store(SharedPreferences prefs) { this.prefs = prefs; }
        @JavascriptInterface public String load() { return prefs.getString("visited", "[]"); }
        @JavascriptInterface public void save(String json) { prefs.edit().putString("visited", json).apply(); }
    }

    @Override protected void onCreate(Bundle state) {
        super.onCreate(state);
        web = new WebView(this);
        web.setBackgroundColor(getColor(R.color.sea));
        web.getSettings().setJavaScriptEnabled(true);
        web.addJavascriptInterface(new Store(getSharedPreferences("map", MODE_PRIVATE)), "Store");
        web.setWebViewClient(new WebViewClient() {
            @Override public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) {
                String url = r.getUrl().toString();
                String name = url.startsWith(ORIGIN) ? url.substring(ORIGIN.length()) : "";
                try {
                    return new WebResourceResponse(type(name), "utf-8", getAssets().open(name));
                } catch (IOException e) {
                    return new WebResourceResponse("text/plain", "utf-8", 404, "Not found", null, null);
                }
            }
            @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) { return true; }
        });

        FrameLayout root = new FrameLayout(this);
        root.setBackgroundColor(getColor(R.color.sea));
        root.addView(web);
        // Keep the page clear of the status bar, camera cut-out, navigation bar and keyboard
        if (Build.VERSION.SDK_INT >= 30) {
            getWindow().setDecorFitsSystemWindows(false);
            root.setOnApplyWindowInsetsListener((v, all) -> {
                Insets i = all.getInsets(WindowInsets.Type.systemBars() | WindowInsets.Type.displayCutout() | WindowInsets.Type.ime());
                v.setPadding(i.left, i.top, i.right, i.bottom);
                return WindowInsets.CONSUMED;
            });
        }
        setContentView(root);
        web.loadUrl(ORIGIN + "index.html");
    }

    /** Back returns to the Home page first, then closes the app. */
    @SuppressWarnings("deprecation")
    @Override public void onBackPressed() {
        web.evaluateJavascript("window.goBack ? goBack() : false", handled -> {
            if (!"true".equals(handled)) finish();
        });
    }

    private static String type(String name) {
        if (name.endsWith(".html")) return "text/html";
        if (name.endsWith(".js")) return "text/javascript";
        if (name.endsWith(".json")) return "application/json";
        return "font/woff2";
    }
}
