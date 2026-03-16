/**
 * @fileoverview Unit тести для Bank Account System
 */

const { createAccount, AccountManager } = require("./index");

let passed = 0;
let failed = 0;

/**
 * Простий тест-раннер.
 * @param {string} name - Назва тесту
 * @param {Function} fn - Функція тесту
 */
function test(name, fn) {
    try {
        fn();
        console.log(`  ✅ ${name}`);
        passed++;
    } catch (err) {
        console.log(`  ❌ ${name}`);
        console.log(`     → ${err.message}`);
        failed++;
    }
}

/**
 * Перевіряє рівність двох значень.
 */
function assertEqual(actual, expected, msg = "") {
    if (actual !== expected) {
        throw new Error(`${msg} Очікувалось: ${expected}, отримано: ${actual}`);
    }
}

/**
 * Очікує, що функція кине помилку.
 */
function assertThrows(fn, msg = "") {
    let threw = false;
    try { fn(); } catch { threw = true; }
    if (!threw) throw new Error(`${msg} Мало кинути помилку, але не кинуло.`);
}

console.log("\n Тести: Account Object");


test("Створення рахунку з правильними властивостями", () => {
    const acc = createAccount({ accountNumber: "001", holder: "Іван", balance: 1000, type: "savings" });
    assertEqual(acc.accountNumber, "001");
    assertEqual(acc.holder, "Іван");
    assertEqual(acc.getBalance(), 1000);
    assertEqual(acc.type, "savings");
});

test("Форматований баланс повертає рядок з $", () => {
    const acc = createAccount({ accountNumber: "002", holder: "Олена", balance: 500.5 });
    assertEqual(acc.formattedBalance, "$500.50");
});

test("deposit() збільшує баланс", () => {
    const acc = createAccount({ accountNumber: "003", holder: "Тест", balance: 100 });
    acc.deposit(50);
    assertEqual(acc.getBalance(), 150);
});

test("withdraw() зменшує баланс", () => {
    const acc = createAccount({ accountNumber: "004", holder: "Тест", balance: 200 });
    acc.withdraw(80);
    assertEqual(acc.getBalance(), 120);
});

test("withdraw() кидає помилку при недостатньому балансі", () => {
    const acc = createAccount({ accountNumber: "005", holder: "Тест", balance: 50 });
    assertThrows(() => acc.withdraw(100), "withdraw з недостатнім балансом:");
});

test("deposit() кидає помилку при від'ємній сумі", () => {
    const acc = createAccount({ accountNumber: "006", holder: "Тест", balance: 100 });
    assertThrows(() => acc.deposit(-50), "deposit від'ємна сума:");
});

test("deposit() кидає помилку при нульовій сумі", () => {
    const acc = createAccount({ accountNumber: "007", holder: "Тест", balance: 100 });
    assertThrows(() => acc.deposit(0), "deposit нульова сума:");
});

test("transfer() переказує кошти між рахунками", () => {
    const acc1 = createAccount({ accountNumber: "008", holder: "Іван", balance: 500 });
    const acc2 = createAccount({ accountNumber: "009", holder: "Олена", balance: 100 });
    acc1.transfer(acc2, 200);
    assertEqual(acc1.getBalance(), 300);
    assertEqual(acc2.getBalance(), 300);
});

test("Decimal precision: баланс коректний при дробових числах", () => {
    const acc = createAccount({ accountNumber: "010", holder: "Тест", balance: 0 });
    acc.deposit(0.1);
    acc.deposit(0.2);
    assertEqual(acc.getBalance(), 0.3);
});

console.log("\n Тести: Transaction History");


test("getTransactions() повертає масив транзакцій", () => {
    const acc = createAccount({ accountNumber: "011", holder: "Тест", balance: 100 });
    acc.deposit(50);
    acc.withdraw(20);
    const txns = acc.getTransactions();
    assertEqual(txns.length, 2);
});

test("getTransactions() повертає копію (immutable)", () => {
    const acc = createAccount({ accountNumber: "012", holder: "Тест", balance: 100 });
    acc.deposit(50);
    const txns = acc.getTransactions();
    txns.push({ fake: true });
    assertEqual(acc.getTransactions().length, 1);
});

test("getTransactionsByType() фільтрує за типом", () => {
    const acc = createAccount({ accountNumber: "013", holder: "Тест", balance: 200 });
    acc.deposit(100);
    acc.deposit(50);
    acc.withdraw(30);
    assertEqual(acc.getTransactionsByType("deposit").length, 2);
    assertEqual(acc.getTransactionsByType("withdrawal").length, 1);
});

test("getTransactionsByDateRange() повертає транзакції в діапазоні", () => {
    const acc = createAccount({ accountNumber: "014", holder: "Тест", balance: 200 });
    acc.deposit(100);
    const start = new Date(Date.now() - 1000);
    const end = new Date(Date.now() + 1000);
    const txns = acc.getTransactionsByDateRange(start, end);
    assertEqual(txns.length, 1);
});

test("Транзакції є immutable (Object.freeze)", () => {
    const acc = createAccount({ accountNumber: "015", holder: "Тест", balance: 100 });
    acc.deposit(50);
    const txn = acc.getTransactions()[0];
    txn.amount = 9999;
    assertEqual(txn.amount, 50);
});

console.log("\n Тести: Account Manager");


test("createAccount() створює і зберігає рахунок", () => {
    const acc = AccountManager.createAccount({ accountNumber: "AM001", holder: "Марія", balance: 300 });
    assertEqual(acc.accountNumber, "AM001");
});

test("getAccount() повертає рахунок за номером", () => {
    AccountManager.createAccount({ accountNumber: "AM002", holder: "Марія", balance: 200 });
    const acc = AccountManager.getAccount("AM002");
    assertEqual(acc.holder, "Марія");
});

test("getAccount() кидає помилку якщо рахунок не існує", () => {
    assertThrows(() => AccountManager.getAccount("NOTEXIST"), "getAccount неіснуючий:");
});

test("createAccount() кидає помилку при дублюючому номері", () => {
    AccountManager.createAccount({ accountNumber: "AM003", holder: "Тест", balance: 0 });
    assertThrows(() => AccountManager.createAccount({ accountNumber: "AM003", holder: "Тест2", balance: 0 }));
});

test("getTotalBalance() рахує суму всіх рахунків власника", () => {
    AccountManager.createAccount({ accountNumber: "AM004", holder: "Василь", balance: 400 });
    AccountManager.createAccount({ accountNumber: "AM005", holder: "Василь", balance: 600 });
    assertEqual(AccountManager.getTotalBalance("Василь"), 1000);
});

test("freezeAccount() блокує операції", () => {
    AccountManager.createAccount({ accountNumber: "AM006", holder: "Тест", balance: 100 });
    AccountManager.freezeAccount("AM006");
    const acc = AccountManager.getAccount("AM006");
    assertThrows(() => acc.deposit(50), "deposit на заморожений рахунок:");
});

test("closeAccount() блокує операції", () => {
    AccountManager.createAccount({ accountNumber: "AM007", holder: "Тест", balance: 100 });
    AccountManager.closeAccount("AM007");
    const acc = AccountManager.getAccount("AM007");
    assertThrows(() => acc.withdraw(50), "withdraw на закритий рахунок:");
});

test("getTotalBalance() не враховує закриті рахунки", () => {
    AccountManager.createAccount({ accountNumber: "AM008", holder: "Закритий", balance: 500 });
    AccountManager.createAccount({ accountNumber: "AM009", holder: "Закритий", balance: 300 });
    AccountManager.closeAccount("AM008");
    assertEqual(AccountManager.getTotalBalance("Закритий"), 300);
});

console.log(`Результат: ${passed} пройшло   |  ${failed} провалено `);
