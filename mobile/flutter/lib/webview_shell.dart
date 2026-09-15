import "dart:io" show Platform;

import "package:flutter/material.dart";
import "package:webview_flutter/webview_flutter.dart";
import "package:webview_windows/webview_windows.dart" as win;

/// Cross-platform WebView. `webview_flutter` has no Windows implementation
/// at all (Android/iOS/macOS/Linux only), so Windows goes through
/// `webview_windows` (Microsoft Edge WebView2) instead, behind the same
/// three callbacks main.dart already relies on.
abstract class PlatformWebview {
  factory PlatformWebview() {
    return Platform.isWindows ? _WindowsWebview() : _StandardWebview();
  }

  void load(String url);
  Future<bool> canGoBack();
  Future<void> goBack();
  Widget widget();

  /// Wires up loading/finished/error callbacks. Called once, before [load].
  void attach({
    required VoidCallback onPageStarted,
    required VoidCallback onPageFinished,
    required void Function(String message) onError,
  });
}

class _StandardWebview implements PlatformWebview {
  _StandardWebview() {
    _controller.setJavaScriptMode(JavaScriptMode.unrestricted);
    // webview_flutter_wkwebview has no macOS implementation of setOpaque,
    // which setBackgroundColor calls internally — it throws
    // UnimplementedError there, so this is Android/iOS only.
    if (!Platform.isMacOS) {
      _controller.setBackgroundColor(const Color(0xFFF3E6D0));
    }
  }

  final WebViewController _controller = WebViewController();

  @override
  void attach({
    required VoidCallback onPageStarted,
    required VoidCallback onPageFinished,
    required void Function(String message) onError,
  }) {
    _controller.setNavigationDelegate(
      NavigationDelegate(
        onPageStarted: (_) => onPageStarted(),
        onPageFinished: (_) => onPageFinished(),
        onWebResourceError: (error) => onError(error.description),
      ),
    );
  }

  @override
  void load(String url) => _controller.loadRequest(Uri.parse(url));

  @override
  Future<bool> canGoBack() => _controller.canGoBack();

  @override
  Future<void> goBack() => _controller.goBack();

  @override
  Widget widget() => WebViewWidget(controller: _controller);
}

class _WindowsWebview implements PlatformWebview {
  final win.WebviewController _controller = win.WebviewController();
  bool _ready = false;
  String? _pendingUrl;

  @override
  void attach({
    required VoidCallback onPageStarted,
    required VoidCallback onPageFinished,
    required void Function(String message) onError,
  }) {
    _controller
        .initialize()
        .then((_) async {
          _ready = true;
          _controller.loadingState.listen((state) {
            if (state == win.LoadingState.loading) onPageStarted();
            if (state == win.LoadingState.navigationCompleted) {
              onPageFinished();
            }
          });
          if (_pendingUrl != null) await _controller.loadUrl(_pendingUrl!);
        })
        .catchError((Object e) => onError(e.toString()));
  }

  @override
  void load(String url) {
    if (_ready) {
      _controller.loadUrl(url);
    } else {
      _pendingUrl = url;
    }
  }

  @override
  Future<bool> canGoBack() async => false;

  @override
  Future<void> goBack() async {}

  @override
  Widget widget() => win.Webview(_controller);
}
