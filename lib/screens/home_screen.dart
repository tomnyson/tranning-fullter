import 'package:flutter/material.dart';
import '../api_service.dart';
import '../post_model.dart';
import '../spending_model.dart';


class HomeScreen extends StatefulWidget {
  const HomeScreen({super.key});
  @override
  State<HomeScreen> createState() => _HomeScreenState();
}

class _HomeScreenState extends State<HomeScreen> {
  late Future<List<SpendingModel>> _postsFuture;
  int currentIndex = 0;
  @override
  void initState() {
    super.initState();
    _postsFuture = ApiService.getAllSpending();
  }
  
  static const List<Widget> _screens = <Widget>[
   Center(child: Text('Home Screen')),
    Center(child: Text('Login Screen')),
    Center(child: Text('Register Screen')),
  ];


  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Home Screen')),
      bottomNavigationBar: BottomNavigationBar(
        currentIndex: currentIndex,
        onTap: (index) {
          debugPrint('Tapped index: $index');
          if(index == currentIndex) return;
          switch (index) {
            case 0:
              Navigator.pushNamed(context, '/');
              break;
            case 1:
              Navigator.pushNamed(context, '/login');
              break;
            case 2:
              Navigator.pushNamed(context, '/register');
              break;
          }
           setState(() {
            currentIndex = index;
          });
        },
        items: const [
          BottomNavigationBarItem(
            icon: Icon(Icons.home),
            label: 'Home',
          ),
          BottomNavigationBarItem(
            icon: Icon(Icons.login),
            label: 'Login',
          ),
          BottomNavigationBarItem(
            icon: Icon(Icons.app_registration),
            label: 'Register',
          ),
        ],
      ),
      body: Row(
        mainAxisAlignment: MainAxisAlignment.spaceBetween,
        mainAxisSize: MainAxisSize.min,
        children: [
          ElevatedButton(
            onPressed: () {
              Navigator.pushNamed(context, '/login');
            },
            child: const Text('Go to Login'),
          ),
          const SizedBox(height: 20),
          ElevatedButton(
            onPressed: () {
              Navigator.pushNamed(context, '/register');
            },
            child: const Text('Go to Register'),
          ),
        ],
      )
    );
  }


  // @override
  // Widget build(BuildContext context) {
  //   return Scaffold(
  //     appBar: AppBar(title: const Text('Post Screen')),
  //     body: FutureBuilder<List<SpendingModel>>(
  //       future: _postsFuture,
  //       builder: (context, snapshot) {
  //         if (snapshot.connectionState == ConnectionState.waiting) {
  //           return const Center(child: CircularProgressIndicator());
  //         } else if (snapshot.hasError) {
  //           return Center(child: Text('Error: ${snapshot.error}'));
  //         } else if (!snapshot.hasData || snapshot.data!.isEmpty) {
  //           return const Center(child: Text('No posts found'));
  //         } else {
  //           final posts = snapshot.data!;
  //           // vong long lap item trong list => widget hien thi
  //           return ListView.builder(
  //             itemCount: posts.length,
  //             itemBuilder: (context, index) {
  //               final spending = posts[index];
  //               return Card(
  //                 margin: const EdgeInsets.symmetric(
  //                   horizontal: 12,
  //                   vertical: 6,
  //                 ),
  //                 elevation: 3,
  //                 shape: RoundedRectangleBorder(
  //                   borderRadius: BorderRadius.circular(12),
  //                 ),
  //                 child: Padding(
  //                   padding: const EdgeInsets.all(12),
  //                   child: Row(
  //                     children: [
  //                       CircleAvatar(
  //                         radius: 24,
  //                         child: Icon(
  //                           spending.type == 'income'
  //                               ? Icons.arrow_downward
  //                               : Icons.arrow_upward,
  //                         ),
  //                       ),
  //                       const SizedBox(width: 12),

  //                       Expanded(
  //                         child: Column(
  //                           crossAxisAlignment: CrossAxisAlignment.start,
  //                           children: [
  //                             Text(
  //                               spending.title,
  //                               style: const TextStyle(
  //                                 fontSize: 16,
  //                                 fontWeight: FontWeight.bold,
  //                               ),
  //                             ),
  //                             const SizedBox(height: 4),
  //                             Text(spending.category),
  //                             const SizedBox(height: 4),
  //                             Text(
  //                               '${spending.date} • ${spending.time}',
  //                               style: const TextStyle(color: Colors.grey),
  //                             ),
  //                             if (spending.note.isNotEmpty) ...[
  //                               const SizedBox(height: 4),
  //                               Text(
  //                                 spending.note,
  //                                 style: const TextStyle(fontSize: 13),
  //                               ),
  //                             ],
  //                           ],
  //                         ),
  //                       ),

  //                       const SizedBox(width: 12),

  //                       Column(
  //                         crossAxisAlignment: CrossAxisAlignment.end,
  //                         children: [
  //                           Text(
  //                             '${spending.type == 'income' ? '+' : '-'}${spending.amount} đ',
  //                             style: TextStyle(
  //                               fontSize: 16,
  //                               fontWeight: FontWeight.bold,
  //                               color: spending.type == 'income'
  //                                   ? Colors.green
  //                                   : Colors.red,
  //                             ),
  //                           ),
  //                           const SizedBox(height: 4),
  //                           Text(
  //                             spending.type,
  //                             style: const TextStyle(
  //                               fontSize: 12,
  //                               color: Colors.grey,
  //                             ),
  //                           ),
  //                         ],
  //                       ),
  //                     ],
  //                   ),
  //                 ),
  //               );
  //             },
  //           );
  //         }
  //       },
  //     ),
  //   );
  // }
}
