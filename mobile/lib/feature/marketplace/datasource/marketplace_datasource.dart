import 'package:equios/constants/api_constants.dart';
import 'package:equios/core/base_response.dart';
import 'package:equios/network/api_service.dart';

abstract class MarketplaceRemoteDatasource {
  Future<BaseResponse<dynamic>> getMarketplaceListing();
  Future<BaseResponse<dynamic>> createMarketplaceListing(
      Map<String, dynamic> data);
  Future<BaseResponse<dynamic>> deleteMarketplaceListing(String id);
}

class MarketplaceRemoteDatasourceImpl extends MarketplaceRemoteDatasource {
  final ApiProvider _apiProvider = ApiProvider();

  @override
  Future<BaseResponse<dynamic>> getMarketplaceListing() async {
    final response =
        await _apiProvider.getRequest(ApiConstants.getMarketplaceListing);
    return BaseResponse.fromJson(response, (json) => json);
  }

  @override
  Future<BaseResponse<dynamic>> createMarketplaceListing(
      Map<String, dynamic> data) async {
    final response = await _apiProvider.postRequest(
      ApiConstants.createMarketplaceListing,
      data,
    );
    return BaseResponse.fromJson(response, (json) => json);
  }

  @override
  Future<BaseResponse<dynamic>> deleteMarketplaceListing(String id) async {
    final response = await _apiProvider.deleteRequest(
      '${ApiConstants.deleteMarketplaceListing}?id=$id',
      '{}',
    );
    return BaseResponse.fromJson(response, (json) => json);
  }
}
