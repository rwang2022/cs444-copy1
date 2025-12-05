// max # of messages to be displayed on chat page
const MAX_MSGS = 5;

// TODO: insert client-side code

/** Return a DOM element <tag ...attrs>...kids</tag> */
function makeElement(tag, attrs={}, ...kids) {
  const element = document.createElement(tag);
  Object.entries(attrs).forEach(([k, v]) => element.setAttribute(k, v));
  element.append(...kids);
  return element;
}
  
/** clear out #errors */
function clearErrors() {
  const errors = document.querySelector('#errors');
  errors.innerHTML = '';
}
