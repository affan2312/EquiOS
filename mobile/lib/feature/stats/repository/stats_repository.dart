import 'package:equios/core/base_response.dart';
import 'package:equios/core/failures.dart';
import 'package:equios/feature/stats/datasource/stats_datasource.dart';
import 'package:either_dart/either.dart';

abstract class StatsRepository {
  Future<Either<Failure, BaseResponse<dynamic>>> getRiders();
  Future<Either<Failure, BaseResponse<dynamic>>> getHorses();
  Future<Either<Failure, BaseResponse<dynamic>>> getRiderResults(int riderId);
  Future<Either<Failure, BaseResponse<dynamic>>> getHorseResults(String horseId);
}

class StatsRepositoryImpl extends StatsRepository {
  final StatsRemoteDatasource statsRemoteDatasource;

  StatsRepositoryImpl({required this.statsRemoteDatasource});

  @override
  Future<Either<Failure, BaseResponse<dynamic>>> getRiders() async {
    try {
      final response = await statsRemoteDatasource.getRiders();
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
  Future<Either<Failure, BaseResponse<dynamic>>> getHorses() async {
    try {
      final response = await statsRemoteDatasource.getHorses();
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
  Future<Either<Failure, BaseResponse<dynamic>>> getRiderResults(
    int riderId,
  ) async {
    try {
      final response = await statsRemoteDatasource.getRiderResults(riderId);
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
  Future<Either<Failure, BaseResponse<dynamic>>> getHorseResults(
    String horseId,
  ) async {
    try {
      final response = await statsRemoteDatasource.getHorseResults(horseId);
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
