class PostModel {
  final String title;
  final int id;

  PostModel({required this.title, required this.id});

// danh xa json => class Model
  factory PostModel.fromJson(Map<String, dynamic> json) {
    return PostModel(
      title: json['title'],
      id: json['id'],
    );
  }
}