import 'package:dio/dio.dart';

import '../../config/preference_utils.dart';

class AuthInterceptor extends Interceptor {
  // final String _accessTokenKey; // Replace with your access token storage key
  // final String _refreshTokenKey; // Replace with your refresh token storage key
  // final Future<String> Function(String refreshToken) _refreshTokenLogic; // Replace with your refresh logic function

  // AuthInterceptor(
  // this._accessTokenKey,
  // this._refreshTokenKey,
  // this._refreshTokenLogic);

  @override
  void onRequest(
    RequestOptions options,
    RequestInterceptorHandler handler,
  ) {
    // Do not use `async void` here: the body would run on a microtask and the
    // request can be sent before the Authorization header is applied.
    final accessToken = PreferenceUtils.getAccessToken();
    if (accessToken != null && accessToken.isNotEmpty) {
      options.headers['Authorization'] = 'Bearer $accessToken';
    }
    handler.next(options);
  }

  @override
  void onError(DioException err, ErrorInterceptorHandler handler) async {
    if (err.response?.statusCode == 401 && shouldRefresh(err)) {
      final newAccessToken = await _tryRefreshToken();
      if (newAccessToken != null) {
        err.requestOptions.headers['Authorization'] = 'Bearer $newAccessToken';
        // Retry the request with the new token
        // handler.retry(err.requestOptions);
      } else {
        // Handle unsuccessful refresh or user not authorized (e.g., logout)
      }
    }
    super.onError(err, handler);
  }

  bool shouldRefresh(DioException err) {
    // Implement logic to determine if refresh is needed based on the error (e.g., specific error message)
    return true; // Replace with your logic
  }

  Future<String?> _tryRefreshToken() async {
    // final refreshToken = PreferenceUtils.getRefreshToken(); // Implement refresh token retrieval (from storage or elsewhere)
    try {
      // final newAccessToken = await _refreshTokenLogic(refreshToken);
      // await PreferenceUtils.saveAccessToken(newAccessToken); // Implement access token storage (secure storage)
      // return newAccessToken;
    } catch (e) {
      return null;
    }
    return null;
  }
}
