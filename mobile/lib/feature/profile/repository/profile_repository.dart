import 'package:equios/core/base_response.dart';
import 'package:equios/core/failures.dart';
import 'package:equios/feature/profile/datasource/profile_datasouce.dart';
import 'package:either_dart/either.dart';
import 'package:dio/dio.dart';

abstract class ProfileRepository {
  Future<Either<Failure, BaseResponse<dynamic>>> getRiderResults(int riderId);
  Future<Either<Failure, BaseResponse<dynamic>>> deleteUser(int userId);
  Future<Either<Failure, BaseResponse<dynamic>>> getVersion();
  Future<Either<Failure, BaseResponse<dynamic>>> updateUser(
      Map<String, dynamic> payload);
  Future<Either<Failure, Map<String, dynamic>>> UploadImage(FormData formData);
}

class ProfileRepositoryImpl extends ProfileRepository {
  final ProfileRemoteDatasource profileRemoteDatasource;

  ProfileRepositoryImpl({required this.profileRemoteDatasource});

  @override
  Future<Either<Failure, BaseResponse<dynamic>>> getRiderResults(
      int riderId) async {
    try {
      final response = await profileRemoteDatasource.getRiderResults(riderId);
      if (response.success == true) {
        return Right(response);
      } else {
        return Left(CustomException(message: response.errorMessage ?? ''));
      }
    } catch (e) {
      return Left(CustomException(message: e.toString()));
    }
  }

  @override
  Future<Either<Failure, BaseResponse<dynamic>>> deleteUser(int userId) async {
    try {
      final response = await profileRemoteDatasource.deleteUser(userId);
      if (response.success == true) {
        return Right(response);
      } else {
        return Left(CustomException(message: response.errorMessage ?? ''));
      }
    } catch (e) {
      return Left(CustomException(message: e.toString()));
    }
  }

  @override
  Future<Either<Failure, BaseResponse<dynamic>>> getVersion() async {
    try {
      final response = await profileRemoteDatasource.getVersion();
      if (response.success == true) {
        return Right(response);
      } else {
        return Left(CustomException(message: response.errorMessage ?? ''));
      }
    } catch (e) {
      return Left(CustomException(message: e.toString()));
    }
  }

  @override
  Future<Either<Failure, BaseResponse<dynamic>>> updateUser(
      Map<String, dynamic> payload) async {
    try {
      final response = await profileRemoteDatasource.updateUser(payload);
      if (response.success == true) {
        return Right(response);
      } else {
        return Left(CustomException(message: response.errorMessage ?? ''));
      }
    } catch (e) {
      return Left(CustomException(message: e.toString()));
    }
  }

  @override
  Future<Either<Failure, Map<String, dynamic>>> UploadImage(
      FormData formData) async {
    try {
      final response = await profileRemoteDatasource.UploadImage(formData);
      if (response['file'] != null) {
        return Right(response);
      } else {
        return Left(CustomException(message: response['errorMessage'] ?? ''));
      }
    } catch (e) {
      return Left(CustomException(message: e.toString()));
    }
  }
}
