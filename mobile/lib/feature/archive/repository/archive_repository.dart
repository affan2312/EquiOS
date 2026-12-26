import 'package:equios/core/base_response.dart';
import 'package:equios/core/failures.dart';
import 'package:equios/feature/archive/datasource/archive_datasource.dart';
import 'package:either_dart/either.dart';

abstract class ArchiveRepository {
  Future<Either<Failure, BaseResponse<dynamic>>> getArchive();
  Future<Either<Failure, BaseResponse<dynamic>>> getArchiveCategories(
    String id,
  );
  Future<Either<Failure, BaseResponse<dynamic>>> getArchiveResults(
    String id, {
    bool withAnalytics = true,
  });
}

class ArchiveRepositoryImpl extends ArchiveRepository {
  final ArchiveRemoteDatasource archiveRemoteDatasource;

  ArchiveRepositoryImpl({required this.archiveRemoteDatasource});

  @override
  Future<Either<Failure, BaseResponse<dynamic>>> getArchive() async {
    try {
      final response = await archiveRemoteDatasource.getArchive();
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
  Future<Either<Failure, BaseResponse<dynamic>>> getArchiveCategories(
    String id,
  ) async {
    try {
      final response = await archiveRemoteDatasource.getArchiveCategories(id);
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
  Future<Either<Failure, BaseResponse<dynamic>>> getArchiveResults(
    String id, {
    bool withAnalytics = true,
  }) async {
    try {
      final response = await archiveRemoteDatasource.getArchiveResults(
        id,
        withAnalytics: withAnalytics,
      );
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
