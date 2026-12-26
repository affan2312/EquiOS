class BaseResponse<T> {
  final bool success;
  final String? errorMessage;
  final T? data;

  BaseResponse({required this.success, required this.errorMessage, this.data});

  factory BaseResponse.fromJson(
    Map<String, dynamic> json,
    T Function(dynamic) createData,
  ) {
    return BaseResponse<T>(
      success: json["success"] as bool,
      errorMessage: json["message"] as String?,
      data: json['data'] != null ? createData(json['data']) : null,
    );
  }

  Map<String, dynamic> toJson() {
    return {"success": success, "message": errorMessage, "data": data};
  }

  @override
  String toString() {
    return 'BaseResponse{success: $success, message: $errorMessage, data: $data}';
  }

  @override
  bool operator ==(Object other) =>
      identical(this, other) ||
      other is BaseResponse &&
          runtimeType == other.runtimeType &&
          success == other.success &&
          errorMessage == other.errorMessage &&
          data == other.data;

  @override
  int get hashCode => success.hashCode ^ errorMessage.hashCode ^ data.hashCode;
}

abstract class Serializable {
  Map<String, dynamic> toJson();
}
