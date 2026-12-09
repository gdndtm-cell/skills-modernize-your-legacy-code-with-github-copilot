# COBOL Account Management Test Plan

This plan describes the behavior implemented by `main.cob`, `operations.cob`,
and `data.cob`. It is intended for stakeholder review and as a starting point
for unit and integration tests in the Node.js version.

The program manages one in-memory balance, initialized to `1000.00` each time
it starts. It does not identify students or save balances between runs. Run
each case in a fresh process unless the preconditions say to continue in the
same process. Actual Result and Status are left blank for the tester.

| Test Case ID | Test Case Description | Pre-conditions | Test Steps | Expected Result | Actual Result | Status (Pass/Fail) | Comments |
|---|---|---|---|---|---|---|---|
| TC-001 | Initialize a new account balance | Application is not running. | Start the application; select **View Balance**. | The displayed balance is `1000.00`. |  |  | Confirms `DataProgram` working-storage initial value. |
| TC-002 | Display the account menu | Application has started. | Observe the initial screen and menu. | The menu displays View Balance, Credit Account, Debit Account, and Exit, with choices 1 through 4. |  |  |  |
| TC-003 | View balance without changing it | Fresh run; starting balance is `1000.00`. | Select **1**; then select **1** again. | Both balance displays show `1000.00`; viewing does not change the stored balance. |  |  | Covers the `TOTAL` operation and data `READ`. |
| TC-004 | Credit a positive amount | Fresh run; starting balance is `1000.00`. | Select **2**; enter `25.00`; select **1**. | Credit is accepted; new and subsequently displayed balance is `1025.00`. |  |  | Covers amount input, addition, data `WRITE`, and subsequent `READ`. |
| TC-005 | Credit a zero amount | Fresh run; starting balance is `1000.00`. | Select **2**; enter `0.00`; select **1**. | The program reports the credit and balance remains `1000.00`. |  |  | There is no rule rejecting zero amounts in the current code. Confirm whether stakeholders want this behavior. |
| TC-006 | Preserve two decimal places in a credit | Fresh run; starting balance is `1000.00`. | Select **2**; enter `0.01`; select **1**. | New balance is `1000.01`, showing cent-level arithmetic. |  |  |  |
| TC-007 | Debit less than the current balance | Fresh run; starting balance is `1000.00`. | Select **3**; enter `125.50`; select **1**. | Debit is accepted; new and subsequently displayed balance is `874.50`. |  |  | Covers debit comparison, subtraction, data `WRITE`, and subsequent `READ`. |
| TC-008 | Debit the exact current balance | Fresh run; starting balance is `1000.00`. | Select **3**; enter `1000.00`; select **1**. | Debit is accepted because the balance is at least the debit amount; new balance is `0.00`. |  |  | Confirms the equality boundary. |
| TC-009 | Reject a debit greater than the balance | Fresh run; starting balance is `1000.00`. | Select **3**; enter `1000.01`; select **1**. | The program displays the insufficient-funds message; the balance remains `1000.00`. |  |  | Covers the insufficient-funds business rule and verifies no write occurs on rejection. |
| TC-010 | Perform multiple operations in one run | Fresh run; starting balance is `1000.00`. | Credit `5.00`; debit `2.50`; view the balance. | Operations use the updated in-memory balance; final balance is `1002.50`. |  |  | Confirms balance state is shared between calls during one process. |
| TC-011 | Handle an invalid numeric menu choice | Application is running. | Enter `0`, `5`, or `9` at the menu; then select **1**. | For each out-of-range choice, the program displays “Invalid choice, please select 1-4.” and presents the menu again; balance is unchanged. |  |  | `USER-CHOICE` is a single numeric digit. Non-numeric input is not covered by this expectation. |
| TC-012 | Exit the application | Application is running. | Select **4**. | The program displays its goodbye message and terminates without requesting another menu choice. |  |  |  |
| TC-013 | Reset the balance on a new run | In one run, change the balance; exit. Start the application again. | Select **1** in the new run. | The new process displays `1000.00`, not the balance from the previous run. |  |  | Confirms there is no persistence between runs. |
| TC-014 | Check the representable balance boundary | Fresh run; starting balance is `1000.00`. | Credit `998999.99`; view the balance. | At this boundary, the six-integer-digit balance field can represent `999999.99`; confirm that the displayed balance is exactly `999999.99`. |  |  | COBOL balance and amount fields are `PIC 9(6)V99`. |
| TC-015 | Explore an amount that exceeds the balance field | Fresh run; starting balance is `1000.00`. | Credit an amount that would make the balance exceed `999999.99`; record output and final balance. | The current code has no explicit overflow check or error message. Record the observed runtime behavior and agree the required business rule; do not treat a particular overflow result as specified. |  |  | Open issue for stakeholder decision and Node.js migration. |
| TC-016 | Explore negative or malformed amounts | Fresh run. | At a credit prompt and a debit prompt, try a negative value and a non-numeric value separately; record the program response and balance. | The current code has no explicit amount validation. Behavior may depend on COBOL runtime input handling; record observations and agree validation rules with stakeholders. |  |  | Also decide whether zero, negative, or malformed amounts should be accepted in the Node.js app. |
| TC-017 | Confirm single-account scope | Fresh run. | Use the menu and inspect available operations and prompts for any student identifier or account selection. | The app operates on one shared balance and provides no student ID, account selection, or separate student balances. |  |  | Confirm whether multi-student records are intentionally out of scope for the replacement. |
