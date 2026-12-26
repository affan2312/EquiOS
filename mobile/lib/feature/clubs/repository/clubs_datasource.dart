import 'package:equios/core/base_response.dart';
import 'package:equios/core/failures.dart';
import 'package:equios/feature/clubs/datasource/clubs_datasource.dart';
import 'package:either_dart/either.dart';

abstract class ClubsRepository {
  Future<Either<Failure, BaseResponse<dynamic>>> getClubs();
  Future<Either<Failure, BaseResponse<dynamic>>> getClubEvents(String id);
  Future<Either<Failure, BaseResponse<dynamic>>> getEventCategories(String id);
  Future<Either<Failure, BaseResponse<dynamic>>> getEventResults(String id);
}

class ClubsRepositoryImpl extends ClubsRepository {
  final ClubsRemoteDatasource clubsRemoteDatasource;

  ClubsRepositoryImpl({required this.clubsRemoteDatasource});

  @override
  Future<Either<Failure, BaseResponse<dynamic>>> getClubs() async {
    try {
      final response = await clubsRemoteDatasource.getClubs();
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
  Future<Either<Failure, BaseResponse<dynamic>>> getClubEvents(
    String id,
  ) async {
    try {
      final response = await clubsRemoteDatasource.getClubEvents(id);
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
  Future<Either<Failure, BaseResponse<dynamic>>> getEventCategories(
    String id,
  ) async {
    try {
      final response = await clubsRemoteDatasource.getEventCategories(id);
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
  Future<Either<Failure, BaseResponse<dynamic>>> getEventResults(
    String id,
  ) async {
    try {
      final response = await clubsRemoteDatasource.getEventResults(id);
      if (response.success == true) {
        return Right(response);
      } else {
        return Left(CustomException(message: response.errorMessage ?? ''));
      }
    } catch (e) {
      return Left(CustomException(message: e.toString()));
    }
  }
}
