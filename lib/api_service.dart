import 'dart:convert';
import 'package:flutter/foundation.dart';
import 'package:http/http.dart' as http;
import 'package:qlthuchi/spending_response_model.dart';
import 'post_model.dart';
import 'spending_model.dart';

class ApiService {
  static const String BASE_URL = 'https://climbing-grouper-mildly.ngrok-free.app';
  static Future<List<PostModel>> fetchData() async {
    try {
      final url = Uri.parse(
        'https://my-json-server.typicode.com/typicode/demo/posts',
      );
      debugPrint('URL: $url');

      final response = await http.get(url,);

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

  static Future<List<SpendingModel>> getAllSpending() async {
    try {
      final url = Uri.parse('$BASE_URL/api/spendings');
      debugPrint('URL: $url');

      final response = await http.get(url);

      debugPrint('statusCode: ${response.statusCode}');
      debugPrint('response body: ${response.body}');

      if (response.statusCode == 200) {
        final Map<String, dynamic> jsonData = jsonDecode(response.body);
        final List<dynamic> dataList = jsonData['data'];
        final SpendingResponseModel responseModel =
            SpendingResponseModel.fromJson(jsonData);
        debugPrint('so luong item: ${dataList.length}');

        if (!responseModel.success) {
          throw Exception('API error: ${responseModel.message}');
        }
        return responseModel.data;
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
