import "dart:async";

import "package:flutter/material.dart";

import "local_server.dart";
import "reminder.dart";
import "webview_shell.dart";

/// Optional override: point the shell at a live deployment instead of the
/// bundled offline build (e.g. for a "thin" build that always fetches the
/// latest content). Leave unset for the normal offline-standalone build —
/// that is the default this app ships with.
const String _kRemoteUrlOverride = String.fromEnvironment("GYAN_YATRA_URL");

void main() {
  WidgetsFlutterBinding.ensureInitialized();
  runApp(const GyanYatraApp());
}

class GyanYatraApp extends StatelessWidget {
  const GyanYatraApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: "Gyan Yatra",
      debugShowCheckedModeBanner: false,
      theme: ThemeData(
        colorScheme: ColorScheme.fromSeed(
          seedColor: const Color(0xFFC85A12),
          surface: const Color(0xFFF3E6D0),
        ),
        useMaterial3: true,
      ),
      home: const YatraShell(),
    );
  }
}

class YatraShell extends StatefulWidget {
  const YatraShell({super.key});

  @override
  State<YatraShell> createState() => _YatraShellState();
}

class _YatraShellState extends State<YatraShell> {
  PlatformWebview? _webview;
  LocalServer? _localServer;
  var _loading = true;
  var _hasError = false;
  String _errorMessage = "";

  @override
  void initState() {
    super.initState();
    _init();
  }

  @override
  void dispose() {
    _localServer?.close();
    super.dispose();
  }

  Future<void> _init() async {
    try {
      String url;
      if (_kRemoteUrlOverride.isNotEmpty) {
        url = _kRemoteUrlOverride;
      } else {
        final server = await LocalServer.start();
        _localServer = server;
        url = server.origin;
      }

      final webview = PlatformWebview();
      webview.attach(
        onPageStarted: () {
          if (!mounted) return;
          setState(() {
            _loading = true;
            _hasError = false;
          });
        },
        onPageFinished: () {
          if (!mounted) return;
          setState(() => _loading = false);
        },
        onError: (message) {
          if (!mounted) return;
          setState(() {
            _loading = false;
            _hasError = true;
            _errorMessage = message;
          });
        },
      );
      webview.load(url);

      if (!mounted) return;
      setState(() => _webview = webview);

      // Fire-and-forget: ask once and schedule a single daily 6 PM nudge to
      // come back and play. Never blocks app startup; silently no-ops on
      // desktop (Windows/macOS) and if the user declines the OS prompt.
      if (Reminder.supported) {
        unawaited(_scheduleDailyReminder());
      }
    } catch (e) {
      if (!mounted) return;
      setState(() {
        _loading = false;
        _hasError = true;
        _errorMessage = e.toString();
      });
    }
  }

  Future<void> _scheduleDailyReminder() async {
    final granted = await Reminder.requestPermission();
    if (!granted) return;
    await Reminder.scheduleDaily(
      hour: 18,
      minute: 0,
      title: "Gyan Yatra",
      body: "आज की यात्रा जारी रखो! Continue today's yatra — a few minutes keeps your streak alive.",
    );
  }

  void _retry() {
    setState(() {
      _hasError = false;
      _loading = true;
    });
    _init();
  }

  @override
  Widget build(BuildContext context) {
    return PopScope(
      canPop: false,
      onPopInvokedWithResult: (didPop, _) async {
        if (didPop) return;
        if (_webview != null && await _webview!.canGoBack()) {
          await _webview!.goBack();
        }
      },
      child: Scaffold(
        backgroundColor: const Color(0xFFF3E6D0),
        body: SafeArea(
          child: Stack(
            children: [
              if (_webview != null && !_hasError) _webview!.widget(),
              if (_hasError)
                Center(
                  child: Padding(
                    padding: const EdgeInsets.all(24.0),
                    child: Column(
                      mainAxisAlignment: MainAxisAlignment.center,
                      children: [
                        const Icon(
                          Icons.error_outline_rounded,
                          size: 64,
                          color: Color(0xFFC85A12),
                        ),
                        const SizedBox(height: 16),
                        const Text(
                          "Could not start Gyan Yatra",
                          style: TextStyle(
                            fontSize: 22,
                            fontWeight: FontWeight.bold,
                            color: Color(0xFF2C1810),
                          ),
                        ),
                        const SizedBox(height: 8),
                        Text(
                          _errorMessage.isNotEmpty
                              ? _errorMessage
                              : "Something went wrong loading the app.",
                          textAlign: TextAlign.center,
                          style: const TextStyle(color: Colors.black87),
                        ),
                        const SizedBox(height: 24),
                        FilledButton.icon(
                          onPressed: _retry,
                          icon: const Icon(Icons.refresh),
                          label: const Text("Retry"),
                          style: FilledButton.styleFrom(
                            backgroundColor: const Color(0xFFC85A12),
                          ),
                        ),
                      ],
                    ),
                  ),
                ),
              if (_loading)
                const Align(
                  alignment: Alignment.topCenter,
                  child: LinearProgressIndicator(
                    color: Color(0xFFC85A12),
                    backgroundColor: Color(0xFFF3E6D0),
                  ),
                ),
            ],
          ),
        ),
      ),
    );
  }
}
