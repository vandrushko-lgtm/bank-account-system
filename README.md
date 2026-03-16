# Bank Account System
**Практична робота 5 — Об'єкти | JavaScript**

## Запуск

```bash
node demo.js    # демонстрація роботи
node tests.js   # unit тести
```

## Структура даних

### Account Object
Створюється через `createAccount(data)`. Приватний стан (`_balance`, `_transactions`, `_frozen`, `_closed`) зберігається через **closure** — недоступний ззовні.

| Властивість | Тип | Опис |
|---|---|---|
| `accountNumber` | string | Унікальний номер рахунку |
| `holder` | string | Ім'я власника |
| `type` | string | Тип: `checking` або `savings` |
| `createdAt` | string | ISO дата створення |
| `formattedBalance` | getter | Баланс у форматі `$0.00` |

| Метод | Опис |
|---|---|
| `getBalance()` | Повертає числовий баланс |
| `deposit(amount, desc)` | Поповнення рахунку |
| `withdraw(amount, desc)` | Зняття коштів |
| `transfer(target, amount)` | Переказ на інший рахунок |
| `getTransactions()` | Повна історія транзакцій (копія) |
| `getTransactionsByType(type)` | Фільтр за типом (`deposit`/`withdrawal`) |
| `getTransactionsByDateRange(start, end)` | Фільтр за датою |

### Transaction Record (immutable)
Кожна транзакція заморожена через `Object.freeze()`:

| Поле | Тип | Опис |
|---|---|---|
| `id` | string | Унікальний ID транзакції |
| `type` | string | `deposit` або `withdrawal` |
| `amount` | number | Сума з точністю до копійок |
| `balanceAfter` | number | Баланс після операції |
| `description` | string | Опис |
| `date` | string | ISO timestamp |

### Account Manager
Singleton через IIFE. Зберігає всі рахунки в приватному `Map`.

| Метод | Опис |
|---|---|
| `createAccount(data)` | Створення нового рахунку |
| `getAccount(accountNumber)` | Отримання рахунку за номером |
| `getTotalBalance(holder)` | Сума балансів усіх активних рахунків власника |
| `freezeAccount(accountNumber)` | Заморожування рахунку |
| `closeAccount(accountNumber)` | Закриття рахунку |

## Технічні рішення

- **Closures** — приватний стан балансу, транзакцій та статусу рахунку
- **Object.freeze()** — immutable записи транзакцій
- **Decimal precision** — `parseFloat(...toFixed(2))` для точних грошових обчислень
- **ES6+** — деструктуризація, arrow functions, template literals, getter, IIFE, Map
- **JSDoc** — документація всіх методів і параметрів
