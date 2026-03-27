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

class SpendingModel {
  final String title;
  final int id;
  final String category;
  final int amount;
  final String date;
  final String time;
  final String note;
  final String type;

  SpendingModel({
    required this.title,
    required this.id,
    required this.category,
    required this.amount,
    required this.date,
    required this.time,
    required this.note,
    required this.type,
  });

// danh xa json => class Model
  factory SpendingModel.fromJson(Map<String, dynamic> json) {
    return SpendingModel(
      title: json['title'],
      id: json['id'],
      category: json['category'],
      amount: json['amount'],
      date: json['date'],
      time: json['time'],
      note: json['note'],
      type: json['type'],
    );
  }
}