import 'base_response.dart';

class EmptyResponse implements Serializable {
  EmptyResponse();

  EmptyResponse.fromJson(Map<String, dynamic> json);

  @override
  Map<String, dynamic> toJson() {
    final Map<String, dynamic> data = <String, dynamic>{};
    return data;
  }
}
