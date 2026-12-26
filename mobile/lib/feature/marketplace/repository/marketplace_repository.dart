import 'package:equios/core/base_response.dart';
import 'package:equios/core/failures.dart';
import 'package:equios/feature/marketplace/datasource/marketplace_datasource.dart';
import 'package:either_dart/either.dart';

abstract class MarketplaceRepository {
  Future<Either<Failure, BaseResponse<dynamic>>> getMarketplaceListing();
  Future<Either<Failure, BaseResponse<dynamic>>> createMarketplaceListing(
      Map<String, dynamic> data);
  Future<Either<Failure, BaseResponse<dynamic>>> deleteMarketplaceListing(
      String id);
}

class MarketplaceRepositoryImpl extends MarketplaceRepository {
  final MarketplaceRemoteDatasource marketplaceRemoteDatasource;

  MarketplaceRepositoryImpl({required this.marketplaceRemoteDatasource});

  @override
  Future<Either<Failure, BaseResponse<dynamic>>> getMarketplaceListing() async {
    try {
      final response =
          await marketplaceRemoteDatasource.getMarketplaceListing();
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
  Future<Either<Failure, BaseResponse<dynamic>>> createMarketplaceListing(
    Map<String, dynamic> data,
  ) async {
    try {
      final response =
          await marketplaceRemoteDatasource.createMarketplaceListing(data);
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
  Future<Either<Failure, BaseResponse<dynamic>>> deleteMarketplaceListing(
    String id,
  ) async {
    try {
      final response =
          await marketplaceRemoteDatasource.deleteMarketplaceListing(id);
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
