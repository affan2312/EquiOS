import 'package:equios/constants/api_constants.dart';
import 'package:equios/core/base_response.dart';
import 'package:equios/network/api_service.dart';

abstract class ClubsRemoteDatasource {
  Future<BaseResponse<dynamic>> getClubs();
  Future<BaseResponse<dynamic>> getClubEvents(String id);
  Future<BaseResponse<dynamic>> getEventCategories(String id);
  Future<BaseResponse<dynamic>> getEventResults(String id);
}

class ClubsRemoteDatasourceImpl extends ClubsRemoteDatasource {
  final ApiProvider _apiProvider = ApiProvider();

  @override
  Future<BaseResponse<dynamic>> getClubs() async {
    final response = await _apiProvider.getRequest(ApiConstants.getAllClubs);
    return BaseResponse.fromJson(response, (json) => json);
  }

  @override
  Future<BaseResponse<dynamic>> getClubEvents(String id) async {
    final response = await _apiProvider.getRequest(
      '${ApiConstants.getClubEvents}?club_id=$id',
    );
    return BaseResponse.fromJson(response, (json) => json);
  }

  @override
  Future<BaseResponse<dynamic>> getEventCategories(String id) async {
    final response = await _apiProvider.getRequest(
      '${ApiConstants.getEventCategories}?eventId=$id',
    );
    return BaseResponse.fromJson(response, (json) => json);
  }

  @override
  Future<BaseResponse<dynamic>> getEventResults(String id) async {
    final response = await _apiProvider.getRequest(
      '${ApiConstants.getEventResults}?category_id=$id',
    );
    return BaseResponse.fromJson(response, (json) => json);
  }
}
