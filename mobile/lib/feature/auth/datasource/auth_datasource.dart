import 'package:equios/constants/api_constants.dart';
import 'package:equios/core/base_response.dart';
import 'package:equios/network/api_service.dart';

abstract class AuthRemoteDatasource {
  Future<BaseResponse<dynamic>> login(dynamic request);
  Future<BaseResponse<dynamic>> register(dynamic request);
  Future<BaseResponse<dynamic>> forgotPassword(dynamic request);
  Future<BaseResponse<dynamic>> resetPassword(dynamic request);
  Future<BaseResponse<dynamic>> findUnlinkedUserByName(String search);
}

class AuthRemoteDatasourceImpl extends AuthRemoteDatasource {
  final ApiProvider _apiProvider = ApiProvider();

  @override
  Future<BaseResponse<dynamic>> login(dynamic request) async {
    final response = await _apiProvider.postRequest(
      ApiConstants.login,
      request.toJson(),
    );

    return BaseResponse.fromJson(response, (json) => json);
  }

  @override
  Future<BaseResponse<dynamic>> register(dynamic request) async {
    final response =
        await _apiProvider.postRequest(ApiConstants.register, request);

    return BaseResponse.fromJson(response, (json) => json);
  }

  @override
  Future<BaseResponse<dynamic>> forgotPassword(dynamic request) async {
    final response = await _apiProvider.postRequest(
      ApiConstants.forgotPassword,
      request,
    );

    return BaseResponse.fromJson(response, (json) => json);
  }

  @override
  Future<BaseResponse<dynamic>> resetPassword(dynamic request) async {
    final response = await _apiProvider.patchRequest(
      ApiConstants.updatePassword,
      request,
    );

    return BaseResponse.fromJson(response, (json) => json);
  }

  @override
  Future<BaseResponse<dynamic>> findUnlinkedUserByName(String search) async {
    final response = await _apiProvider.getRequest(
      ApiConstants.findUnlinkedUserByName(search),
    );
    return BaseResponse.fromJson(response, (json) => json);
  }
}
