import 'package:equios/constants/api_constants.dart';
import 'package:equios/core/base_response.dart';
import 'package:equios/network/api_service.dart';

abstract class CalendarRemoteDatasource {
  Future<BaseResponse<dynamic>> getCalendar();
}

class CalendarRemoteDatasourceImpl extends CalendarRemoteDatasource {
  final ApiProvider _apiProvider = ApiProvider();

  @override
  Future<BaseResponse<dynamic>> getCalendar() async {
    final response = await _apiProvider.getRequest(ApiConstants.getCalendar);
    return BaseResponse.fromJson(response, (json) => json);
  }
}
