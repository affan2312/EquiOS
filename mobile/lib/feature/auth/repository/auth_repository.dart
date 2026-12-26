import 'package:equios/core/base_response.dart';
import 'package:equios/core/failures.dart';
import 'package:equios/feature/auth/datasource/auth_datasource.dart';
import 'package:either_dart/either.dart';

abstract class AuthRepository {
  Future<Either<Failure, BaseResponse<dynamic>>> login(dynamic request);
  Future<Either<Failure, BaseResponse<dynamic>>> register(dynamic request);
  Future<Either<Failure, BaseResponse<dynamic>>> forgotPassword(
    dynamic request,
  );
  Future<Either<Failure, BaseResponse<dynamic>>> resetPassword(
    dynamic request,
  );
  Future<Either<Failure, BaseResponse<dynamic>>> findUnlinkedUserByName(
    String search,
  );
}

class AuthRepositoryImpl extends AuthRepository {
  final AuthRemoteDatasource authRemoteDatasource;

  AuthRepositoryImpl({required this.authRemoteDatasource});

  @override
  Future<Either<Failure, BaseResponse<dynamic>>> login(dynamic request) async {
    try {
      final response = await authRemoteDatasource.login(request);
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
  Future<Either<Failure, BaseResponse<dynamic>>> register(
    dynamic request,
  ) async {
    try {
      final response = await authRemoteDatasource.register(request);
      if (response.success == true) {
        return Right(response);
      } else {
        if (response.errorMessage?.contains('Validation') ?? false) {
          return Left(CustomException(message: 'Rider already exists'));
        }
        return Left(CustomException(message: response.errorMessage ?? ''));
      }
    } catch (e) {
      return Left(CustomException(message: e.toString()));
    }
  }

  @override
  Future<Either<Failure, BaseResponse<dynamic>>> forgotPassword(
    dynamic request,
  ) async {
    try {
      final response = await authRemoteDatasource.forgotPassword(request);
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
  Future<Either<Failure, BaseResponse<dynamic>>> resetPassword(
    dynamic request,
  ) async {
    try {
      final response = await authRemoteDatasource.resetPassword(request);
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
  Future<Either<Failure, BaseResponse<dynamic>>> findUnlinkedUserByName(
    String search,
  ) async {
    try {
      final response =
          await authRemoteDatasource.findUnlinkedUserByName(search);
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
