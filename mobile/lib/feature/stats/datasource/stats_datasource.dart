import 'package:equios/constants/api_constants.dart';
import 'package:equios/core/base_response.dart';
import 'package:equios/network/api_service.dart';

abstract class StatsRemoteDatasource {
  Future<BaseResponse<dynamic>> getRiders();
  Future<BaseResponse<dynamic>> getHorses();
  Future<BaseResponse<dynamic>> getRiderResults(int riderId);
  Future<BaseResponse<dynamic>> getHorseResults(String horseId);
}

class StatsRemoteDatasourceImpl extends StatsRemoteDatasource {
  final ApiProvider _apiProvider = ApiProvider();

  @override
  Future<BaseResponse<dynamic>> getRiders() async {
    final response = await _apiProvider.getRequest(ApiConstants.getRiders);
    return BaseResponse.fromJson(response, (json) => json);
  }

  @override
  Future<BaseResponse<dynamic>> getHorses() async {
    final response = await _apiProvider.getRequest(ApiConstants.getHorses);
    return BaseResponse.fromJson(response, (json) => json);
  }

  @override
  Future<BaseResponse<dynamic>> getRiderResults(int riderId) async {
    final response = await _apiProvider.getRequest(
      '${ApiConstants.getRiderResults}?rider_id=$riderId',
    );
    return BaseResponse.fromJson(response, (json) => json);
  }

  @override
  Future<BaseResponse<dynamic>> getHorseResults(String horseId) async {
    final response = await _apiProvider.getRequest(
      '${ApiConstants.getHorseResults}?horse_id=$horseId',
    );
    return BaseResponse.fromJson(response, (json) => json);
  }
}
