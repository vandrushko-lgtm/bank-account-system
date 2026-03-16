/**
 * @fileoverview Bank Account System - Практична робота 5
 */

// Account Object

/**
 * Створює новий банківський рахунок.
 * @param {Object} data
 * @param {string} data.accountNumber
 * @param {string} data.holder
 * @param {number} data.balance
 * @param {string} data.type - 'checking' | 'savings'
 */
function createAccount({ accountNumber, holder, balance = 0, type = "checking" }) {
    // Приватний стан через closure
    let _balance = parseFloat(balance.toFixed(2));
    let _frozen = false;
    let _closed = false;
    const _transactions = [];

    // Запис транзакції (приватний метод)
    const _recordTransaction = (type, amount, description = "") => {
        const transaction = Object.freeze({
            id: `TXN-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
            type,
            amount: parseFloat(amount.toFixed(2)),
            balanceAfter: _balance,
            description,
            date: new Date().toISOString(),
        });
        _transactions.push(transaction);
    };

    // Валідація суми
    const _validateAmount = (amount) => {
        if (typeof amount !== "number" || isNaN(amount)) throw new Error("Сума повинна бути числом.");
        if (amount <= 0) throw new Error("Сума повинна бути більше нуля.");
    };

    // Перевірка статусу рахунку
    const _checkActive = () => {
        if (_closed) throw new Error(`Рахунок ${accountNumber} закрито.`);
        if (_frozen) throw new Error(`Рахунок ${accountNumber} заморожено.`);
    };

    return {
        accountNumber,
        holder,
        type,
        createdAt: new Date().toISOString(),

        // Форматований баланс у вигляді $0.00
        get formattedBalance() {
            return `$${_balance.toFixed(2)}`;
        },

        /** @returns {number} */
        getBalance() {
            return _balance;
        },

        /**
         * @param {number} amount
         * @param {string} description
         */
        deposit(amount, description = "Поповнення") {
            _checkActive();
            _validateAmount(amount);
            _balance = parseFloat((_balance + amount).toFixed(2));
            _recordTransaction("deposit", amount, description);
            console.log(`✅ Поповнення на ${amount.toFixed(2)}. Баланс: ${this.formattedBalance}`);
        },

        /**
         * @param {number} amount
         * @param {string} description
         */
        withdraw(amount, description = "Зняття коштів") {
            _checkActive();
            _validateAmount(amount);
            if (amount > _balance) throw new Error("Недостатньо коштів на рахунку.");
            _balance = parseFloat((_balance - amount).toFixed(2));
            _recordTransaction("withdrawal", amount, description);
            console.log(`✅ Знято ${amount.toFixed(2)}. Баланс: ${this.formattedBalance}`);
        },

        /**
         * @param {Object} targetAccount
         * @param {number} amount
         */
        transfer(targetAccount, amount) {
            _checkActive();
            _validateAmount(amount);
            if (amount > _balance) throw new Error("Недостатньо коштів для переказу.");
            this.withdraw(amount, `Переказ на рахунок ${targetAccount.accountNumber}`);
            targetAccount.deposit(amount, `Переказ з рахунку ${accountNumber}`);
            console.log(`✅ Переказ ${amount.toFixed(2)} на рахунок ${targetAccount.accountNumber} виконано.`);
        },

        // Повертає копію історії транзакцій (immutable)
        getTransactions() {
            return [..._transactions];
        },

        /** @param {string} type - 'deposit' | 'withdrawal' */
        getTransactionsByType(type) {
            return _transactions.filter(t => t.type === type);
        },

        /**
         * @param {Date} start
         * @param {Date} end
         */
        getTransactionsByDateRange(start, end) {
            return _transactions.filter(t => {
                const date = new Date(t.date);
                return date >= start && date <= end;
            });
        },

        get isFrozen() { return _frozen; },
        get isClosed() { return _closed; },
        _freeze() { _frozen = true; },
        _close() { _closed = true; },
    };
}

// Account Manager

const AccountManager = (() => {
    const _accounts = new Map();

    return {
        /** @param {Object} data */
        createAccount(data) {
            if (_accounts.has(data.accountNumber)) {
                throw new Error(`Рахунок ${data.accountNumber} вже існує.`);
            }
            const account = createAccount(data);
            _accounts.set(data.accountNumber, account);
            console.log(`🏦 Рахунок ${data.accountNumber} створено для ${data.holder}.`);
            return account;
        },

        /** @param {string} accountNumber */
        getAccount(accountNumber) {
            const account = _accounts.get(accountNumber);
            if (!account) throw new Error(`Рахунок ${accountNumber} не знайдено.`);
            return account;
        },

        /** @param {string} holder */
        getTotalBalance(holder) {
            let total = 0;
            for (const account of _accounts.values()) {
                if (account.holder === holder && !account.isClosed) {
                    total += account.getBalance();
                }
            }
            return parseFloat(total.toFixed(2));
        },

        /** @param {string} accountNumber */
        freezeAccount(accountNumber) {
            const account = this.getAccount(accountNumber);
            account._freeze();
            console.log(`🔒 Рахунок ${accountNumber} заморожено.`);
        },

        /** @param {string} accountNumber */
        closeAccount(accountNumber) {
            const account = this.getAccount(accountNumber);
            account._close();
            console.log(`❌ Рахунок ${accountNumber} закрито.`);
        },
    };
})();

module.exports = { createAccount, AccountManager };