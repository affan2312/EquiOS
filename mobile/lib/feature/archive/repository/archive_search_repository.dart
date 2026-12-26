import 'package:equios/feature/archive/datasource/archive_search_datasource.dart';
import 'package:equios/feature/archive/models/archive_search_result.dart';

abstract class ArchiveSearchRepository {
  Future<List<ArchiveSearchResult>> search(String query);
}

class ArchiveSearchRepositoryImpl extends ArchiveSearchRepository {
  final ArchiveSearchDatasource archiveSearchDatasource;

  ArchiveSearchRepositoryImpl({required this.archiveSearchDatasource});

  @override
  Future<List<ArchiveSearchResult>> search(String query) async {
    if (query.trim().isEmpty) {
      return [];
    }
    return archiveSearchDatasource.searchAll(query);
  }
}
