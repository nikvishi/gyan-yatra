import "dart:io";
import "dart:typed_data";

import "package:archive/archive.dart";
import "package:flutter/services.dart" show rootBundle;
import "package:path_provider/path_provider.dart";
import "package:shelf/shelf.dart";
import "package:shelf/shelf_io.dart" as shelf_io;
import "package:shelf_static/shelf_static.dart";

/// Serves the bundled Gyan Yatra web build (assets/www.zip, written by
/// scripts/build-*.sh from `GYAN_YATRA_NATIVE=1 npm run build`) over
/// 127.0.0.1, so the app works with zero network connectivity.
///
/// A real HTTP origin (not `file://`) is required: the built app references
/// assets by absolute path (`/assets/...`) and TanStack Router's client-side
/// routing needs `history.pushState`, which `file://` does not support
/// consistently across platforms.
class LocalServer {
  LocalServer._(this._server);

  final HttpServer _server;

  /// The local origin the WebView should load, e.g. `http://127.0.0.1:53214`.
  String get origin => "http://127.0.0.1:${_server.port}";

  Future<void> close() => _server.close(force: true);

  /// Extracts assets/www.zip (once — skipped on later launches unless the
  /// bundled zip changed) and starts serving it with an SPA fallback: any
  /// path that isn't a real file returns index.html, so deep links like
  /// `/avatar` or `/play/little-race` work on a fresh launch or reload, not
  /// just via in-app client-side navigation.
  static Future<LocalServer> start() async {
    final wwwDir = await _ensureExtracted();

    final staticHandler = createStaticHandler(
      wwwDir.path,
      defaultDocument: "index.html",
    );
    final indexHtml = File("${wwwDir.path}/index.html").readAsBytesSync();

    Future<Response> handler(Request request) async {
      final response = await staticHandler(request);
      if (response.statusCode != 404) return response;
      return Response.ok(
        indexHtml,
        headers: {"content-type": "text/html; charset=utf-8"},
      );
    }

    final server = await shelf_io.serve(handler, "127.0.0.1", 0);
    return LocalServer._(server);
  }

  static Future<Directory> _ensureExtracted() async {
    final support = await getApplicationSupportDirectory();
    final wwwDir = Directory("${support.path}/www");

    final zipBytes = (await rootBundle.load("assets/www.zip"))
        .buffer
        .asUint8List();
    final zipStamp = _quickHash(zipBytes);
    final stampFile = File("${support.path}/www.stamp");

    final upToDate =
        wwwDir.existsSync() &&
        stampFile.existsSync() &&
        stampFile.readAsStringSync() == zipStamp;
    if (upToDate) return wwwDir;

    if (wwwDir.existsSync()) wwwDir.deleteSync(recursive: true);
    wwwDir.createSync(recursive: true);

    final archive = ZipDecoder().decodeBytes(zipBytes);
    for (final file in archive) {
      final outPath = "${wwwDir.path}/${file.name}";
      if (file.isFile) {
        final outFile = File(outPath);
        outFile.parent.createSync(recursive: true);
        outFile.writeAsBytesSync(file.content as List<int>);
      } else {
        Directory(outPath).createSync(recursive: true);
      }
    }

    stampFile.writeAsStringSync(zipStamp);
    return wwwDir;
  }

  /// A cheap content fingerprint (not cryptographic) — only used to decide
  /// whether the previously-extracted www/ directory is stale.
  static String _quickHash(Uint8List bytes) {
    var h = 0;
    for (var i = 0; i < bytes.length; i += 997) {
      h = (h * 31 + bytes[i]) & 0x7fffffff;
    }
    return "${bytes.length}-$h";
  }
}
