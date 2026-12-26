import 'dart:async';
import 'dart:convert';

import 'package:dio/dio.dart';
import 'package:flutter/material.dart';
import 'package:equios/network/utils/auth_interceptor.dart';

import '../constants/constants.dart';
import '../core/failures.dart';

class ApiProvider {
  final Dio _dio = Dio();

  ApiProvider() {
    // 30s: emulator latency + Cloud Run cold start often exceed 10s.
    _dio.options.connectTimeout = const Duration(seconds: 30);
    _dio.options.receiveTimeout = const Duration(seconds: 30);
    _dio.interceptors.addAll([
      AuthInterceptor(),
      LogInterceptor(requestBody: true, responseBody: true),
    ]);
  }

  Future<dynamic> postRequest(
    String url,
    Object? jsonBody, {
    Map<String, dynamic>? headers,
  }) async {
    try {
      final response = await _dio.post(
        url,
        data: jsonBody,
        options: Options(
          headers: headers,
          followRedirects: false,
          validateStatus: (status) {
            if (status != null) return status < 800;
            return false;
          },
        ),
      );
      return _response(response);
    } catch (err) {
      debugPrint(err.toString());
      throw CustomException(message: Constants.msgSomethingWentWrong);
    }
  }

  Future<dynamic> getRequest(String url) async {
    try {
      final response = await _dio.get(
        url,
        options: Options(
          followRedirects: false,
          validateStatus: (status) {
            if (status != null) return status < 800;
            return false;
          },
        ),
      );
      return _response(response);
    } catch (err) {
      throw CustomException(
        message: '${Constants.msgSomethingWentWrong} ::: $err',
      );
    }
  }

  Future<dynamic> patchRequest(String url, Object jsonBody) async {
    try {
      final response = await _dio.patch(
        url,
        data: jsonBody,
        options: Options(
          followRedirects: false,
          validateStatus: (status) {
            if (status != null) return status < 800;
            return false;
          },
        ),
      );
      return _response(response);
    } catch (err) {
      throw CustomException(
        message: '${Constants.msgSomethingWentWrong} ::: $err',
      );
    }
  }

  Future<dynamic> putRequest(String url, String jsonBody) async {
    try {
      final response = await _dio.put(
        url,
        data: jsonBody,
        options: Options(
          followRedirects: false,
          validateStatus: (status) {
            if (status != null) return status < 800;
            return false;
          },
        ),
      );
      return _response(response);
    } catch (err) {
      throw CustomException(
        message: '${Constants.msgSomethingWentWrong} ::: $err',
      );
    }
  }

  Future<dynamic> deleteRequest(String url, String jsonBody) async {
    try {
      final response = await _dio.delete(
        url,
        data: jsonBody,
        options: Options(
          followRedirects: false,
          validateStatus: (status) {
            if (status != null) return status < 800;
            return false;
          },
        ),
      );
      return _response(response);
    } catch (err) {
      throw CustomException(
        message: '${Constants.msgSomethingWentWrong} ::: $err',
      );
    }
  }

  Future<dynamic> uploadFile(
      String url, String filePath, String fieldName) async {
    try {
      FormData formData = FormData.fromMap({
        fieldName: await MultipartFile.fromFile(filePath),
      });

      final response = await _dio.post(
        url,
        data: formData,
        options: Options(
          followRedirects: false,
          validateStatus: (status) {
            if (status != null) return status < 800;
            return false;
          },
        ),
      );
      return _response(response);
    } catch (err) {
      debugPrint(err.toString());
      throw CustomException(message: Constants.msgSomethingWentWrong);
    }
  }

  dynamic _response(Response response) {
    try {
      switch (response.statusCode) {
        case 200:
        case 201:
        case 400:
        case 404:
        case 409:
        case 500:
          // Safely parse response data
          if (response.data == null) {
            return {'success': false, 'message': 'Empty response'};
          }

          // If response.data is already a Map, return it
          if (response.data is Map) {
            return response.data;
          }

          // If response.data is a String, try to parse it as JSON
          if (response.data is String) {
            try {
              return json.decode(response.data as String);
            } catch (e) {
              debugPrint('JSON decode error: $e');
              // Return a safe fallback
              return {
                'success': false,
                'message': 'Invalid response format',
                'data': response.data,
              };
            }
          }

          // For other types, return as-is
          return response.data;

        default:
          throw CustomException(
            message: '${Constants.msgServerDown} ${response.statusCode}',
          );
      }
    } catch (e) {
      debugPrint('Error processing response: $e');
      throw CustomException(
        message: '${Constants.msgSomethingWentWrong}: ${e.toString()}',
      );
    }
  }
}
