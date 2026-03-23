import 'dart:convert';
import 'package:flutter/foundation.dart';
import 'package:http/http.dart' as http;
import 'post_model.dart';

class ApiService {
  static Future<List<PostModel>> fetchData() async {
    try {
      final url = Uri.parse('https://my-json-server.typicode.com/typicode/demo/posts');
      debugPrint('URL: $url');

      final response = await http.get(url);

      debugPrint('statusCode: ${response.statusCode}');
      debugPrint('response body: ${response.body}');

      if (response.statusCode == 200) {
        final List<dynamic> data = jsonDecode(response.body);
        debugPrint('so luong item: ${data.length}');

        final result = data
            .map((item) => PostModel.fromJson(item as Map<String, dynamic>))
            .toList();

        debugPrint('parse success: ${result.length} items');
        return result;
      } else {
        throw Exception(
          'Không tải được dữ liệu. statusCode = ${response.statusCode}',
        );
      }
    } catch (e, stackTrace) {
      debugPrint('fetchData error: $e');
      debugPrint('stackTrace: $stackTrace');
      rethrow;
    }
  }
}