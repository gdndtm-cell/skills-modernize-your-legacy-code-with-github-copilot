'use strict';

const readline = require('node:readline');

const INITIAL_BALANCE_CENTS = 100000;
const MAX_BALANCE_CENTS = 99999999;

function formatBalance(cents) {
  const dollars = Math.floor(cents / 100);
  const remainingCents = cents % 100;
  return `${String(dollars).padStart(6, '0')}.${String(remainingCents).padStart(2, '0')}`;
}

function parseAmount(input) {
  const match = input.trim().match(/^(\d+)(?:\.(\d{1,2}))?$/);
  if (!match) {
    return null;
  }

  const dollars = Number(match[1]);
  const cents = Number((match[2] || '').padEnd(2, '0'));
  const amountCents = dollars * 100 + cents;

  if (!Number.isSafeInteger(amountCents) || amountCents > MAX_BALANCE_CENTS) {
    return null;
  }

  return amountCents;
}

function createAccount(initialBalance = INITIAL_BALANCE_CENTS) {
  if (!Number.isSafeInteger(initialBalance) || initialBalance < 0 || initialBalance > MAX_BALANCE_CENTS) {
    throw new RangeError('Initial balance is outside the supported account range.');
  }

  let balance = initialBalance;

  return {
    getBalance() {
      return balance;
    },
    credit(amount) {
      if (!Number.isSafeInteger(amount) || amount < 0 || balance + amount > MAX_BALANCE_CENTS) {
        return false;
      }

      balance += amount;
      return true;
    },
    debit(amount) {
      if (!Number.isSafeInteger(amount) || amount < 0 || amount > balance) {
        return false;
      }

      balance -= amount;
      return true;
    },
  };
}

async function runAccountingApp(input = process.stdin, output = process.stdout) {
  const terminal = readline.createInterface({ input, crlfDelay: Infinity });
  const lines = terminal[Symbol.asyncIterator]();
  const account = createAccount();
  let running = true;

  const prompt = async (message) => {
    output.write(message);
    const result = await lines.next();
    return result.done ? null : result.value;
  };

  const getAmount = async (kind) => {
    while (true) {
      const line = await prompt(`Enter ${kind} amount: `);
      if (line === null) {
        return null;
      }

      const amount = parseAmount(line);
      if (amount !== null) {
        return amount;
      }

      output.write('Invalid amount. Enter a non-negative amount with up to two decimal places.\n');
    }
  };

  try {
    while (running) {
      output.write('--------------------------------\n');
      output.write('Account Management System\n');
      output.write('1. View Balance\n');
      output.write('2. Credit Account\n');
      output.write('3. Debit Account\n');
      output.write('4. Exit\n');
      output.write('--------------------------------\n');

      const choice = await prompt('Enter your choice (1-4): ');
      if (choice === null) {
        break;
      }

      switch (choice.trim()) {
        case '1':
          output.write(`Current balance: ${formatBalance(account.getBalance())}\n`);
          break;
        case '2': {
          const amount = await getAmount('credit');
          if (amount === null) {
            running = false;
            break;
          }

          if (account.credit(amount)) {
            output.write(`Amount credited. New balance: ${formatBalance(account.getBalance())}\n`);
          } else {
            output.write('Credit would exceed the maximum balance.\n');
          }
          break;
        }
        case '3': {
          const amount = await getAmount('debit');
          if (amount === null) {
            running = false;
            break;
          }

          if (account.debit(amount)) {
            output.write(`Amount debited. New balance: ${formatBalance(account.getBalance())}\n`);
          } else {
            output.write('Insufficient funds for this debit.\n');
          }
          break;
        }
        case '4':
          running = false;
          break;
        default:
          output.write('Invalid choice, please select 1-4.\n');
      }
    }

    if (running === false) {
      output.write('Exiting the program. Goodbye!\n');
    }
  } finally {
    terminal.close();
  }
}

if (require.main === module) {
  runAccountingApp().catch((error) => {
    console.error('Unable to run the accounting application:', error);
    process.exitCode = 1;
  });
}

module.exports = {
  createAccount,
  formatBalance,
  parseAmount,
  runAccountingApp,
};
