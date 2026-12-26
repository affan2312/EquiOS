import 'package:equios/constants/api_constants.dart';
import 'package:equios/core/base_response.dart';
import 'package:equios/network/api_service.dart';
import 'dart:convert';
import 'package:dio/dio.dart';

abstract class ProfileRemoteDatasource {
  Future<BaseResponse<dynamic>> getRiderResults(int riderId);
  Future<BaseResponse<dynamic>> deleteUser(int userId);
  Future<BaseResponse<dynamic>> getVersion();
  Future<BaseResponse<dynamic>> updateUser(Map<String, dynamic> payload);
  Future<Map<String, dynamic>> UploadImage(FormData formData);
}

class ProfileRemoteDatasourceImpl extends ProfileRemoteDatasource {
  final ApiProvider _apiProvider = ApiProvider();

  @override
  Future<BaseResponse<dynamic>> getRiderResults(int riderId) async {
    final response = await _apiProvider.getRequest(
      '${ApiConstants.getRiderResults}?rider_id=$riderId',
    );
    return BaseResponse.fromJson(response, (json) => json);
  }

  @override
  Future<BaseResponse<dynamic>> deleteUser(int userId) async {
    final payload = {
      'id': userId.toString(),
      'deleteCompleteUser': false,
    };
    final response = await _apiProvider.postRequest(
      ApiConstants.deleteUser,
      payload,
    );
    return BaseResponse.fromJson(response, (json) => json);
  }

  @override
  Future<BaseResponse<dynamic>> getVersion() async {
    final response = await _apiProvider.getRequest(
      ApiConstants.updateAppVersion,
    );
    return BaseResponse.fromJson(response, (json) => json);
  }

  @override
  Future<BaseResponse<dynamic>> updateUser(Map<String, dynamic> payload) async {
    final response = await _apiProvider.putRequest(
      ApiConstants.updateUser,
      jsonEncode(payload),
    );
    return BaseResponse.fromJson(response, (json) => json);
  }

  @override
  Future<Map<String, dynamic>> UploadImage(FormData formData) async {
    final response = await _apiProvider.postRequest(
      ApiConstants.uploadImage,
      formData,
    );

    return response as Map<String, dynamic>;
  }
}
