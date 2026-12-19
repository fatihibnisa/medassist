package uz.medassist.app;

import android.Manifest;
import android.app.Activity;
import android.app.AlertDialog;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.net.Uri;
import android.os.Bundle;
import android.webkit.GeolocationPermissions;
import android.webkit.PermissionRequest;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceError;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;

import java.io.IOException;
import java.util.HashMap;
import java.util.Map;

/** Full-screen shell around the MedAssist web app. */
public class MainActivity extends Activity {
    private static final String SERVER = "https://medassist.medassist.workers.dev";
    private static final int FILE_REQUEST = 1;
    // Same policy the server sends with the page (src/http.js).
    private static final String CSP = "default-src 'self'; script-src 'self' 'wasm-unsafe-eval'; style-src 'self' 'unsafe-inline'; font-src 'self'; img-src 'self' data: blob:; connect-src 'self'; worker-src 'self' blob:; manifest-src 'self'; frame-ancestors 'none'; base-uri 'self'; form-action 'self'; object-src 'none'";
    private static final Map<String, String> TYPES = new HashMap<>();
    static {
        TYPES.put("html", "text/html");
        TYPES.put("js", "text/javascript");
        TYPES.put("css", "text/css");
        TYPES.put("json", "application/json");
        TYPES.put("webmanifest", "application/manifest+json");
        TYPES.put("svg", "image/svg+xml");
        TYPES.put("png", "image/png");
        TYPES.put("jpg", "image/jpeg");
        TYPES.put("webp", "image/webp");
        TYPES.put("woff2", "font/woff2");
        TYPES.put("wasm", "application/wasm");
        TYPES.put("glb", "model/gltf-binary");
        TYPES.put("bin", "application/octet-stream");
        TYPES.put("txt", "text/plain");
    }
    private WebView web;
    private ValueCallback<Uri[]> fileCallback;
    private boolean asking;

    @Override
    protected void onCreate(Bundle state) {
        super.onCreate(state);
        web = new WebView(this);
        web.setFitsSystemWindows(true);
        setContentView(web);

        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setAllowFileAccess(false);
        s.setUserAgentString(s.getUserAgentString() + " MedAssistApp");

        web.setWebViewClient(new WebViewClient() {
            @Override
            public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
                return fromApk(request);
            }

            @Override
            public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                Uri url = request.getUrl();
                if (isServer(url)) return false;
                try { startActivity(new Intent(Intent.ACTION_VIEW, url)); } catch (ActivityNotFoundException ignored) { }
                return true;
            }

            @Override
            public void onReceivedError(WebView view, WebResourceRequest request, WebResourceError error) {
                if (request.isForMainFrame()) offerRetry(request.getUrl().toString());
            }
        });

        web.setWebChromeClient(new WebChromeClient() {
            @Override
            public boolean onShowFileChooser(WebView view, ValueCallback<Uri[]> callback, FileChooserParams params) {
                if (fileCallback != null) fileCallback.onReceiveValue(null);
                fileCallback = callback;
                try { startActivityForResult(params.createIntent(), FILE_REQUEST); }
                catch (ActivityNotFoundException e) { fileCallback = null; return false; }
                return true;
            }

            @Override
            public void onPermissionRequest(PermissionRequest request) {
                boolean camera = checkSelfPermission(Manifest.permission.CAMERA) == PackageManager.PERMISSION_GRANTED;
                if (isServer(request.getOrigin()) && camera) {
                    request.grant(new String[] { PermissionRequest.RESOURCE_VIDEO_CAPTURE });
                } else {
                    if (!camera) requestPermissions(new String[] { Manifest.permission.CAMERA }, 2);
                    request.deny();
                }
            }

            @Override
            public void onGeolocationPermissionsShowPrompt(String origin, GeolocationPermissions.Callback callback) {
                boolean granted = checkSelfPermission(Manifest.permission.ACCESS_FINE_LOCATION) == PackageManager.PERMISSION_GRANTED;
                if (!granted) requestPermissions(new String[] { Manifest.permission.ACCESS_FINE_LOCATION, Manifest.permission.ACCESS_COARSE_LOCATION }, 3);
                callback.invoke(origin, granted && isServer(Uri.parse(origin)), false);
            }
        });

        web.loadUrl(SERVER);
    }

    /**
     * Screens, buttons and icons are read from the APK; only /api goes to the server.
     * The address stays the server's own, so cookies and saved data work as before.
     * Returns null (load from the network) for anything that is not packaged.
     */
    private WebResourceResponse fromApk(WebResourceRequest request) {
        Uri url = request.getUrl();
        if (!"GET".equals(request.getMethod()) || !isServer(url)) return null;
        String path = url.getPath();
        if (path == null || path.equals("/")) path = "/index.html";
        if (path.startsWith("/api/") || path.contains("..")) return null;
        String type = TYPES.get(path.substring(path.lastIndexOf('.') + 1));
        if (type == null) return null;
        try {
            Map<String, String> headers = new HashMap<>();
            headers.put("Cache-Control", "no-store");
            headers.put("X-Content-Type-Options", "nosniff");
            if (type.equals("text/html")) headers.put("Content-Security-Policy", CSP);
            return new WebResourceResponse(type, "UTF-8", 200, "OK", headers, getAssets().open("web" + path));
        } catch (IOException e) {
            return null;
        }
    }

    private boolean isServer(Uri url) {
        return "https".equals(url.getScheme()) && Uri.parse(SERVER).getHost().equals(url.getHost());
    }

    private void offerRetry(String url) {
        if (asking || isFinishing()) return;
        asking = true;
        new AlertDialog.Builder(this)
            .setTitle("Internet aloqasi yo‘q")
            .setMessage("Internetni yoqib, qayta urinib ko‘ring.")
            .setCancelable(false)
            .setPositiveButton("Qayta urinish", (dialog, which) -> {
                asking = false;
                web.loadUrl(url);
            })
            .show();
    }

    @Override
    protected void onActivityResult(int request, int result, Intent data) {
        if (request == FILE_REQUEST && fileCallback != null) {
            fileCallback.onReceiveValue(WebChromeClient.FileChooserParams.parseResult(result, data));
            fileCallback = null;
        }
    }

    @Override
    public void onBackPressed() {
        if (web.canGoBack()) web.goBack(); else super.onBackPressed();
    }
}
