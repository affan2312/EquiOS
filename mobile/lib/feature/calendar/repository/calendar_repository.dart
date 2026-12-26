import 'package:equios/core/base_response.dart';
import 'package:equios/core/failures.dart';
import 'package:equios/feature/calendar/datasource/calendar_dartsource.dart';
import 'package:either_dart/either.dart';

abstract class CalendarRepository {
  Future<Either<Failure, BaseResponse<dynamic>>> getCalendar();
}

class CalendarRepositoryImpl extends CalendarRepository {
  final CalendarRemoteDatasource calendarRemoteDatasource;

  CalendarRepositoryImpl({required this.calendarRemoteDatasource});

  @override
  Future<Either<Failure, BaseResponse<dynamic>>> getCalendar() async {
    try {
      final response = await calendarRemoteDatasource.getCalendar();
      if (response.success == true) {
        return Right(response);
      } else {
        return Left(CustomException(message: response.errorMessage ?? ''));
      }
    } catch (e) {
      return Left(CustomException(message: e.toString()));
    }
  }
}
