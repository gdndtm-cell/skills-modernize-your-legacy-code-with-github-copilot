# Student Account Program

This directory documents the COBOL account-management example in `src/cobol`.
The program provides a menu to view and update an account balance. Although
described here as a student account, the code currently maintains one shared
balance and does not store student names, IDs, or separate student records.

## COBOL files

### `main.cob` — user menu

`MainProgram` displays the account-management menu and reads the user's choice.
It calls `Operations` to view the balance, credit the account, or debit it, and
exits when the user chooses option 4. Choices outside 1–4 produce an error
message and return to the menu.

### `operations.cob` — account operations

`Operations` handles the requested operation:

- `TOTAL` reads and displays the current balance.
- `CREDIT` reads an amount, adds it to the balance, stores the result, and
  displays the new balance.
- `DEBIT` reads an amount and subtracts it only if the current balance is at
  least that amount. Otherwise, it displays an insufficient-funds message and
  leaves the balance unchanged.

### `data.cob` — balance storage

`DataProgram` keeps the balance in working storage, initialized to `1000.00`.
It supports `READ` to return the stored balance and `WRITE` to replace it.
Because this is working storage rather than persistent storage, the balance
resets when the program is started again.

## Student-account business rules and limitations

- The account starts with a balance of `1000.00`.
- A debit is allowed only when the requested amount does not exceed the current
  balance; a debit cannot make the balance negative.
- Credits are added to the balance. The program does not enforce a credit
  limit.
- Amounts and balances use COBOL numeric fields with two implied decimal places
  and up to six integer digits.
- The program does not validate that entered amounts are positive or otherwise
  valid for a student account.
- There is no student identification, per-student balance, authentication, or
  persistence between runs. The current implementation therefore represents a
  single in-memory account, not a multi-student account system.

## Application sequence

```mermaid
sequenceDiagram
    participant U as User
    participant M as MainProgram
    participant O as Operations
    participant D as DataProgram

    U->>M: Select an account operation
    alt View balance
        M->>O: TOTAL
        O->>D: READ balance
        D-->>O: Return stored balance
        O-->>U: Display current balance
    else Credit account
        M->>O: CREDIT
        O-->>U: Request credit amount
        U->>O: Enter amount
        O->>D: READ balance
        D-->>O: Return stored balance
        Note over O: Add amount to balance
        O->>D: WRITE updated balance
        D-->>O: Confirm stored balance
        O-->>U: Display new balance
    else Debit account
        M->>O: DEBIT
        O-->>U: Request debit amount
        U->>O: Enter amount
        O->>D: READ balance
        D-->>O: Return stored balance
        alt Sufficient funds
            Note over O: Subtract amount from balance
            O->>D: WRITE updated balance
            D-->>O: Confirm stored balance
            O-->>U: Display new balance
        else Insufficient funds
            O-->>U: Display insufficient funds
        end
    else Exit or invalid choice
        M-->>U: Exit or show invalid choice message
    end
```
