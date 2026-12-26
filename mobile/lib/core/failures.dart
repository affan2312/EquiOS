import 'package:equatable/equatable.dart';

abstract class Failure extends Equatable {
  @override
  List<Object> get props => [];
}

class CustomException extends Failure implements Exception {
  @override
  final String message;

  CustomException({required this.message});

  @override
  String toString() {
    return message;
  }
}

class Exception extends Failure {
  final String message;

  Exception({required this.message});

  @override
  String toString() {
    return message;
  }
}
