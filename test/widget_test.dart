import 'package:flutter_test/flutter_test.dart';
import 'package:qlthuchi/main.dart';

void main() {
  testWidgets('ledger dashboard renders key sections', (tester) async {
    await tester.pumpWidget(const LedgerApp());
    await tester.pumpAndSettle();

    expect(find.text('Indigo Ledger'), findsOneWidget);
    expect(find.text('\$142,450.00'), findsOneWidget);
    expect(find.text('New York Trip'), findsOneWidget);
    expect(find.text('Recent\nTransactions'), findsOneWidget);
    expect(find.text('Salary Deposit'), findsOneWidget);
  });
}
