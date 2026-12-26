import 'package:equios/constants/api_constants.dart';
import 'package:equios/core/base_response.dart';
import 'package:equios/network/api_service.dart';

abstract class ArchiveRemoteDatasource {
  Future<BaseResponse<dynamic>> getArchive();
  Future<BaseResponse<dynamic>> getArchiveCategories(String id);
  Future<BaseResponse<dynamic>> getArchiveResults(
    String id, {
    bool withAnalytics = true,
  });
}

class ArchiveRemoteDatasourceImpl extends ArchiveRemoteDatasource {
  final ApiProvider _apiProvider = ApiProvider();

  @override
  Future<BaseResponse<dynamic>> getArchive() async {
    final response = await _apiProvider.getRequest(ApiConstants.getAllEvents);

    return BaseResponse.fromJson(response, (json) => json);
  }

  @override
  Future<BaseResponse<dynamic>> getArchiveCategories(String id) async {
    final response = await _apiProvider.getRequest(
      '${ApiConstants.getEventCategories}?event_id=$id',
    );

    return BaseResponse.fromJson(response, (json) => json);
  }

  @override
  Future<BaseResponse<dynamic>> getArchiveResults(
    String id, {
    bool withAnalytics = true,
  }) async {
    final endpoint = withAnalytics
        ? '${ApiConstants.getEventResults}?category_id=$id'
        : '${ApiConstants.getEventCategoriesWithoutAnaltics}?category_id=$id';
    final response = await _apiProvider.getRequest(endpoint);

    return BaseResponse.fromJson(response, (json) => json);
  }
}
