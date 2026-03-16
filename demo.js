/**
 * @fileoverview Demo - інтерактивна демонстрація Bank Account System
 */

const readline = require("readline");
const { createAccount, AccountManager } = require("./index");

const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
const ask = (q) => new Promise(resolve => rl.question(q, resolve));

function printMenu() {
    console.log(`
========================================
         BANK ACCOUNT SYSTEM
========================================
 1. Створити новий рахунок
 2. Показати баланс рахунку
 3. Поповнити рахунок
 4. Зняти кошти
 5. Переказ між рахунками
 6. Показати історію транзакцій
 7. Фільтрувати транзакції за типом
 8. Загальний баланс власника
 9. Заморозити рахунок
10. Закрити рахунок
 0. Вийти
========================================`);
}

async function main() {
    console.log("\n🏦 Ласкаво просимо до Bank Account System!");
    console.log("Рахунків ще немає. Почніть зі створення рахунку (опція 1).");

    while (true) {
        printMenu();
        const choice = (await ask("Виберіть дію: ")).trim();

        try {
            if (choice === "1") {
                // Створення рахунку
                const accountNumber = (await ask("Введіть номер рахунку: ")).trim();
                const holder = (await ask("Введіть ім'я власника: ")).trim();
                const balance = parseFloat(await ask("Початковий баланс: "));
                const type = (await ask("Тип рахунку (checking/savings): ")).trim() || "checking";

                const acc = AccountManager.createAccount({ accountNumber, holder, balance, type });

                console.log(`
✅ Рахунок успішно створено!
   Номер:    ${acc.accountNumber}
   Власник:  ${acc.holder}
   Тип:      ${acc.type}
   Баланс:   ${acc.formattedBalance}
   Створено: ${new Date(acc.createdAt).toLocaleString()}`);

            } else if (choice === "2") {
                // Баланс
                const num = (await ask("Номер рахунку: ")).trim();
                const acc = AccountManager.getAccount(num);

                console.log(`
💰 Інформація про рахунок
   Номер:   ${acc.accountNumber}
   Власник: ${acc.holder}
   Тип:     ${acc.type}
   Баланс:  ${acc.formattedBalance}
   Статус:  ${acc.isFrozen ? " Заморожено" : acc.isClosed ? " Закрито" : " Активний"}`);

            } else if (choice === "3") {
                // Поповнення
                const num = (await ask("Номер рахунку: ")).trim();
                const amount = parseFloat(await ask("Сума поповнення: "));
                const desc = (await ask("Опис (Enter = пропустити): ")).trim() || "Поповнення";

                const acc = AccountManager.getAccount(num);
                const before = acc.getBalance();
                acc.deposit(amount, desc);

                console.log(`
✅ Поповнення виконано!
   Рахунок:  ${num}
   Було:     $${before.toFixed(2)}
   Додано:   +$${amount.toFixed(2)}
   Стало:    ${acc.formattedBalance}`);

            } else if (choice === "4") {
                // Зняття
                const num = (await ask("Номер рахунку: ")).trim();
                const amount = parseFloat(await ask("Сума зняття: "));
                const desc = (await ask("Опис (Enter = пропустити): ")).trim() || "Зняття коштів";

                const acc = AccountManager.getAccount(num);
                const before = acc.getBalance();
                acc.withdraw(amount, desc);

                console.log(`
✅ Зняття виконано!
   Рахунок:  ${num}
   Було:     $${before.toFixed(2)}
   Знято:    -$${amount.toFixed(2)}
   Стало:    ${acc.formattedBalance}`);

            } else if (choice === "5") {
                // Переказ
                const from = (await ask("З рахунку: ")).trim();
                const to = (await ask("На рахунок: ")).trim();
                const amount = parseFloat(await ask("Сума переказу: "));

                const fromAcc = AccountManager.getAccount(from);
                const toAcc = AccountManager.getAccount(to);
                const fromBefore = fromAcc.getBalance();
                const toBefore = toAcc.getBalance();

                fromAcc.transfer(toAcc, amount);

                console.log(`
✅ Переказ виконано!
   Відправник ${from} (${fromAcc.holder}): $${fromBefore.toFixed(2)} → ${fromAcc.formattedBalance}
   Отримувач  ${to} (${toAcc.holder}):  $${toBefore.toFixed(2)} → ${toAcc.formattedBalance}`);

            } else if (choice === "6") {
                // Історія транзакцій
                const num = (await ask("Номер рахунку: ")).trim();
                const txns = AccountManager.getAccount(num).getTransactions();

                if (txns.length === 0) {
                    console.log("\n📋 Транзакцій ще немає.");
                } else {
                    console.log(`\n📋 Історія транзакцій [${num}]:`);
                    txns.forEach(({ type, amount, description, date, balanceAfter }) => {
                        const sign = type === "deposit" ? "+" : "-";
                        console.log(`   [${type.toUpperCase()}] ${sign}$${amount.toFixed(2)} | Баланс: $${balanceAfter.toFixed(2)} | ${description} | ${new Date(date).toLocaleTimeString()}`);
                    });
                }

            } else if (choice === "7") {
                // Фільтр за типом
                const num = (await ask("Номер рахунку: ")).trim();
                const type = (await ask("Тип (deposit/withdrawal): ")).trim();
                const txns = AccountManager.getAccount(num).getTransactionsByType(type);

                if (txns.length === 0) {
                    console.log(`\n📋 Немає транзакцій типу "${type}".`);
                } else {
                    console.log(`\n📋 Транзакції типу "${type}":`);
                    txns.forEach(({ amount, description, date }) => {
                        console.log(`   $${amount.toFixed(2)} | ${description} | ${new Date(date).toLocaleTimeString()}`);
                    });
                }

            } else if (choice === "8") {
                // Загальний баланс власника
                const holder = (await ask("Ім'я власника: ")).trim();
                const total = AccountManager.getTotalBalance(holder);

                console.log(`\n💰 Загальний баланс усіх активних рахунків власника "${holder}": $${total.toFixed(2)}`);

            } else if (choice === "9") {
                // Заморожування
                const num = (await ask("Номер рахунку: ")).trim();
                AccountManager.freezeAccount(num);
                console.log(`\n🔒 Рахунок ${num} заморожено. Всі операції заблоковано.`);

            } else if (choice === "10") {
                // Закриття
                const num = (await ask("Номер рахунку: ")).trim();
                AccountManager.closeAccount(num);
                console.log(`\n❌ Рахунок ${num} закрито.`);

            } else if (choice === "0") {
                console.log("\nДо побачення! 👋\n");
                rl.close();
                break;

            } else {
                console.log("\n⚠️  Невідома команда. Введіть число від 0 до 10.");
            }

        } catch (err) {
            console.log(`\n⚠️  Помилка: ${err.message}`);
        }
    }
}

main();