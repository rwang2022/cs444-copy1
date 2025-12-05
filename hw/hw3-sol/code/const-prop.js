//Method 1: define getter but no setter for property
class ClassWithConstProp1 {
  get prop() { return 42; }
}

//Method 2:
//Use Object.defineProperty()  writable defaulting to false
class ClassWithConstProp2 {
  constructor() {
    Object.defineProperty(this, 'prop', { value: 42 });
  }
}
