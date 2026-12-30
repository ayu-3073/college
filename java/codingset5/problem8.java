class BankAccount
  private int balance = 10000 ; 

  public synchronized void withdraw(int amount) {
    
    if (balance >= amount) {
        balance -= amount;
    }
  }
