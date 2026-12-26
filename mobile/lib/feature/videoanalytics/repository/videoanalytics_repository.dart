import 'package:equios/core/failures.dart';
import 'package:equios/feature/videoanalytics/datasource/videoanalytics_datasource.dart';
import 'package:either_dart/either.dart';

abstract class VideoAnalyticsRepository {
  Future<Either<Failure, dynamic>> uploadRiderVideo(
      String filePath, String userId);
  Future<Either<Failure, dynamic>> uploadHorseVideo(
      String filePath, String userId);
  Future<Either<Failure, dynamic>> getUserAnalytics(String userId);
  Future<Either<Failure, dynamic>> uploadAndAnalyzeRiderVideo(
      String filePath, String userId);
  Future<Either<Failure, dynamic>> uploadAndAnalyzeHorseVideo(
      String filePath, String userId);
}

class VideoAnalyticsRepositoryImpl extends VideoAnalyticsRepository {
  final VideoAnalyticsRemoteDatasource videoAnalyticsRemoteDatasource;

  VideoAnalyticsRepositoryImpl({required this.videoAnalyticsRemoteDatasource});

  @override
  Future<Either<Failure, dynamic>> uploadRiderVideo(
      String filePath, String userId) async {
    try {
      final response = await videoAnalyticsRemoteDatasource.uploadRiderVideo(
          filePath, userId);

      if (response['status'] == 'success') {
        return Right(response);
      } else {
        final errorMsg = response['error'] ?? 'Failed to upload video';
        return Left(CustomException(message: errorMsg));
      }
    } catch (e) {
      return Left(CustomException(message: e.toString()));
    }
  }

  @override
  Future<Either<Failure, dynamic>> uploadHorseVideo(
      String filePath, String userId) async {
    try {
      final response = await videoAnalyticsRemoteDatasource.uploadHorseVideo(
          filePath, userId);

      if (response['status'] == 'success') {
        return Right(response);
      } else {
        final errorMsg = response['error'] ?? 'Failed to upload video';
        return Left(CustomException(message: errorMsg));
      }
    } catch (e) {
      return Left(CustomException(message: e.toString()));
    }
  }

  @override
  Future<Either<Failure, dynamic>> getUserAnalytics(String userId) async {
    try {
      final response =
          await videoAnalyticsRemoteDatasource.getUserAnalytics(userId);

      if (response['success'] == true) {
        return Right(response['data']);
      } else {
        final errorMsg = response['error'] ?? 'Failed to fetch analytics';
        return Left(CustomException(message: errorMsg));
      }
    } catch (e) {
      return Left(CustomException(message: e.toString()));
    }
  }

  @override
  Future<Either<Failure, dynamic>> uploadAndAnalyzeRiderVideo(
      String filePath, String userId) async {
    try {
      // Step 1: Upload video to AI service
      final uploadResult = await videoAnalyticsRemoteDatasource
          .uploadRiderVideo(filePath, userId);

      if (uploadResult['status'] != 'success') {
        final errorMsg = uploadResult['error'] ?? 'Failed to upload video';
        return Left(CustomException(message: errorMsg));
      }

      // Extract video URL from upload result
      final videoUrl = uploadResult['video_url'];

      // Step 2: Save analytics to database

      // Return the complete result including both upload and save data
      final completeResult = {
        'upload_response': uploadResult,
        'video_url': videoUrl,
        'processing_time': uploadResult['processing_time'],
        'status': 'success',
      };

      return Right(completeResult);
    } catch (e) {
      return Left(CustomException(message: e.toString()));
    }
  }

  @override
  Future<Either<Failure, dynamic>> uploadAndAnalyzeHorseVideo(
      String filePath, String userId) async {
    try {
      // Step 1: Upload video to AI service
      final uploadResult = await videoAnalyticsRemoteDatasource
          .uploadHorseVideo(filePath, userId);

      if (uploadResult['status'] != 'success') {
        final errorMsg = uploadResult['error'] ?? 'Failed to upload video';
        return Left(CustomException(message: errorMsg));
      }

      // Extract video URL from upload result
      final videoUrl = uploadResult['video_url'];

      // Step 2: Save analytics to database

      // Return the complete result including both upload and save data
      final completeResult = {
        'upload_response': uploadResult,
        'video_url': videoUrl,
        'processing_time': uploadResult['processing_time'],
        'status': 'success',
      };

      return Right(completeResult);
    } catch (e) {
      return Left(CustomException(message: e.toString()));
    }
  }
}
