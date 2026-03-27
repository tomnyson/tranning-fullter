import 'spending_model.dart';
/**
 *  {
            "id": 1,
            "title": "Ăn sáng",
            "category": "Ăn uống",
            "amount": 35000,
            "date": "2026-03-20",
            "time": "07:30",
            "note": "Bánh mì và cà phê",
            "type": "expense"
        },
 */

class SpendingResponseModel {
  final bool success;
  final String message;
  final List<SpendingModel> data;

  SpendingResponseModel({
    required this.success,
    required this.message,
    required this.data,
  });

// danh xa json => class Model
  factory SpendingResponseModel.fromJson(Map<String, dynamic> json) {
    return SpendingResponseModel(
      success: json['success'],
      message: json['message'],
      data: (json['data'] as List)
          .map((item) => SpendingModel.fromJson(item as Map<String, dynamic>))
          .toList(),
    );
  }
}