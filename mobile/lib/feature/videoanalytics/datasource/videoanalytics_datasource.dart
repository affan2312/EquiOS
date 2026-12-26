import 'dart:convert';
import 'dart:io';

import 'package:dio/dio.dart';
import 'package:equios/constants/api_constants.dart';
import 'package:equios/core/failures.dart';

abstract class VideoAnalyticsRemoteDatasource {
  Future<dynamic> uploadRiderVideo(String filePath, String userId);
  Future<dynamic> uploadHorseVideo(String filePath, String userId);
  Future<dynamic> getUserAnalytics(String userId);
  // Future<dynamic> saveAnalyticsToDatabase(
  //     String userId, dynamic aiResponse, String videoUrl);
}

class VideoAnalyticsRemoteDatasourceImpl
    extends VideoAnalyticsRemoteDatasource {
  @override
  Future<dynamic> uploadRiderVideo(String filePath, String userId) async {
    final response = await _uploadFileWithExtendedTimeout(
      ApiConstants.uploadRiderVideo,
      filePath,
      'video',
      userId,
    );

    return response;
  }

  @override
  Future<dynamic> uploadHorseVideo(String filePath, String userId) async {
    final response = await _uploadFileWithExtendedTimeout(
      ApiConstants.uploadHorseVideo,
      filePath,
      'video',
      userId,
    );

    return response;
  }

  @override
  Future<dynamic> getUserAnalytics(String userId) async {
    final Dio dio = Dio();
    dio.options.connectTimeout = const Duration(seconds: 30);
    dio.options.receiveTimeout = const Duration(seconds: 30);

    try {
      final response = await dio.get(
        ApiConstants.getUserAnalytics(userId),
        options: Options(
          followRedirects: false,
          validateStatus: (status) {
            if (status != null) return status < 800;
            return false;
          },
        ),
      );

      return response.data;
    } catch (err) {
      throw CustomException(message: err.toString());
    }
  }

  /// Upload file with extended timeout for video processing (single attempt)
  Future<dynamic> _uploadFileWithExtendedTimeout(
      String url, String filePath, String fieldName, String userId) async {
    // Create minimal Dio instance - exactly like curl
    final Dio dio = Dio();

    // Basic timeouts
    dio.options.connectTimeout = const Duration(seconds: 180);
    dio.options.receiveTimeout = const Duration(seconds: 180);
    dio.options.sendTimeout = const Duration(seconds: 180);

    try {
      // Check if file exists
      final file = File(filePath);
      if (!await file.exists()) {
        throw CustomException(message: 'Video file not found: $filePath');
      }

      // Create multipart file
      final multipartFile = await MultipartFile.fromFile(
        filePath,
        filename: filePath.split('/').last,
      );

      // Create form data
      final formData = FormData.fromMap({
        fieldName: multipartFile,
        'user_id': userId,
      });

      // Make the request - exactly like curl with specific headers
      final response = await dio.post(
        url,
        data: formData,
        options: Options(
          responseType: ResponseType.plain,
          validateStatus: (status) {
            return true;
          },
          headers: {
            'User-Agent': 'curl/7.68.0',
            'Accept': '*/*',
          },
          followRedirects: false,
          maxRedirects: 0,
        ),
      );

      // Check if this is a successful response
      if (response.statusCode == 200 || response.statusCode == 201) {
        // Try to parse as JSON
        if (response.data is String) {
          try {
            // Clean the JSON by replacing NaN with null
            final cleanedJson = _cleanJsonString(response.data as String);
            final jsonData = jsonDecode(cleanedJson);
            return jsonData;
          } catch (e) {
            throw CustomException(message: 'Invalid JSON response: $e');
          }
        }

        return response.data;
      } else {
        throw CustomException(
            message:
                'Upload failed with status ${response.statusCode}: ${response.data}');
      }
    } catch (e) {
      throw CustomException(message: e.toString());
    }
  }

  /// Clean JSON string by replacing invalid NaN values with null
  String _cleanJsonString(String jsonString) {
    // Replace NaN with null (valid JSON)
    String cleaned = jsonString.replaceAll(':NaN,', ':null,');
    cleaned = cleaned.replaceAll(':NaN}', ':null}');
    cleaned = cleaned.replaceAll(':NaN]', ':null]');
    cleaned = cleaned.replaceAll(':NaN"', ':null"');
    cleaned = cleaned.replaceAll(':NaN ', ':null ');

    return cleaned;
  }
}
