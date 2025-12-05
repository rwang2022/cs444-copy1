function Account(balance) {
  return {
    deposit: amount => balance += amount,
    withdraw: amount => balance -= amount,
    inquire: () => balance,
  };
}

a1 = new Account(100);
a2 = new Account(100);
a1.deposit(20);
a2.withdraw(20);
console.log(`a1: ${a1.inquire()}`);
console.log(`a2: ${a2.inquire()}`);
