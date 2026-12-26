class FileUploadResponse {
  final String message;
  final List<String> file;

  FileUploadResponse({
    required this.message,
    required this.file,
  });

  factory FileUploadResponse.fromJson(Map<String, dynamic> json) {
    return FileUploadResponse(
      message: json['message'] ?? '',
      file: List<String>.from(json['file'] ?? []),
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'message': message,
      'file': file,
    };
  }
}
