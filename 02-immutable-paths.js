// Day 2: Immutable paths
//
// Six tasks, one function each. Write each function in place
// of its throw line, then press Check. Later tasks may call
// earlier ones (setIn can use toPath, for example). state below
// is sample data you can try your code on in the terminal.
//
// The golden rule for today: never change the object you are
// given. The check freezes its input, so a change throws.

// A small app state, like the one a Redux store or a React
// component keeps.
export const state = {
  user: { name: 'Asha Kulkarni', city: 'Pune' },
  cart: {
    items: [
      { sku: 'TEA-250', qty: 1, price: 180 },
      { sku: 'MUG-01', qty: 2, price: 250 },
    ],
    coupon: null,
  },
  settings: { theme: 'dark' },
};

// Task 1: turn a path into keys
//
// A path is text like 'cart.items[1].qty'. Return its keys as
// an array. Dots separate keys. A number in square brackets
// becomes a ('orders.10' gives ['orders', '10']).
//
//   Export:   toPath(path)
//   Returns:  an array of strings and numbers
//   Example:  toPath real number. Anything else stays text, even digits
// after a dot('cart.items[1].qty') gives
//             ['cart', 'items', 1, 'qty']
//             toPath('matrix[2][0]') gives ['matrix', 2, 0]
//   Edge:     '' gives []; '[0].name' gives [0, 'name']; an
//             array path gives a NEW array with the same keys
//
// Stuck? Press "What do I do next?" under this task. Write
// your code in place of the throw line.
export function toPath(path) {
if (Array.isArray(path)) {
    return [...path];
  }

    if (path === '') return [];
  const parts = path.match(/[^.[\]]+|\[(\d+)\]/g) || [];


  return parts.map(part => {
    if (part.startsWith('[')) {
      return Number(part.slice(1, -1));
    }

    return part;
  });
}

// Task 2 (interview question): read a deep value safely
//
// Follow the path through obj and return what is there. path
// can be text or an array of keys. If something on the way is
// null or undefined, do not crash: return fallback. If the
// value at the end is undefined, return fallback too.
//
//   Export:   getIn(obj, path, fallback)
//   Returns:  the value, or fallback
//   Example:  getIn(state, 'cart.items[0].sku') gives 'TEA-250'
//             getIn(state, 'cart.coupon.code', 'none') gives
//             'none'
//   Edge:     values that are there but falsy (null, false, 0,
//             '') are returned, not replaced; the empty path
//             gives obj itself; fallback is undefined when not
//             passed
//
// The interviewer will ask: write lodash.get. Why is ?? not
// enough to tell "missing" from "null"?
//
// Stuck? Press "What do I do next?" under this task. Write
// your code in place of the throw line.
export function getIn(obj, path, fallback) {
    const keys = toPath(path);

  let current = obj;


  for (const key of keys) {
    if (current === null || current === undefined) {
      return fallback;
    }

        current = current[key]; }//current update hojayega

          return current === undefined ? fallback : current;//undefined hai toh fallback do ,wwarna current reutrn kroo
          

}

// Task 3: freeze every level
//
// Object.freeze only freezes one level. Freeze value and every
// object and array inside it, at any depth, then return the
// SAME value. Data can have cycles (a points to b, b points to
// a): that must not loop forever. A parent that is already
// frozen may still have unfrozen children, so look inside it.
//
//   Export:   deepFreeze(value)
//   Returns:  the same value, frozen all the way down
//   Example:  deepFreeze(state) === state, and after it
//             Object.isFrozen(state.cart.items[0]) is true
//   Edge:     a number, text or null comes back as it is
//
// Stuck? Press "What do I do next?" under this task. Write
// your code in place of the throw line.
export function deepFreeze(value) {

  const visited = new Set();

  function freeze(current) {
    if (current === null || typeof current !== 'object') {
      return current;
    }

    if (visited.has(current)) {
      return current;
    }

    visited.add(current);

    for (const key of Reflect.ownKeys(current)) {
      freeze(current[key]);
    }

    Object.freeze(current);

    return current;
  }

  return freeze(value);
}





// Task 4: set a deep value without changing anything
//
// Return a NEW root with the value at path set. Copy only the
// objects and arrays on the path; every other branch must be
// the very same object as before (structural sharing). Arrays
// stay arrays when copied.
//
//   Export:   setIn(obj, path, value)
//   Returns:  a new root (or obj itself, see below)
//   Example:  const next = setIn(state, 'cart.items[1].qty', 3)
//             next.cart.items[1] is
//               { sku: 'MUG-01', qty: 3, price: 250 }
//             next.user === state.user is true
//             next.cart === state.cart is false
//   Edge:     - if the value is already there (Object.is),
//               return obj itself, the same reference
//             - a missing container on the way is made: an
//               array when the next key is a number, else an
//               object: setIn({}, 'a.list[0].name', 'x') gives
//               { a: { list: [{ name: 'x' }] } }
//             - something on the way that is not an object or
//               array (5, null) is replaced by a new container
//             - the empty path returns value itself
//
// Stuck? Press "What do I do next?" under this task. Write
// your code in place of the throw line.
export function setIn(obj, path, value) {
  const keys = toPath(path);
  if (keys.length === 0) return value;

   function update(current, index) {
    if (index === keys.length) {
      return value;
    }

        const key = keys[index];
   const container =
      current !== null && typeof current === 'object'
        ? current
        : typeof key === 'number' ? [] : {};

        //container kaun banega ?
        //agar current null nahi hai aur sath mei current object bhi hai , toh container current  ko banado.
        //warna dekho agar key ek number datatype ahi , agar haa , to array banao , warna usse bhi object banado

            const oldChild = container[key];
            const newChild = update(oldChild, index + 1);

            if (Object.is(oldChild, newChild) && container === current) {
      return current;
    }
const copy = Array.isArray(container)
      ? container.slice()
      : { ...container };

    copy[key] = newChild;

    return copy;
  }

  return update(obj, 0);



}

// Task 5: update a deep value with a function
//
// Like setIn, but the new value is fn(current value). fn gets
// undefined when nothing is there yet. All the setIn rules
// hold: only the path is copied, other branches are shared,
// missing containers are made, and if fn returns the same
// value (Object.is) you return obj itself.
//
//   Export:   updateIn(obj, path, fn)
//   Returns:  a new root, or obj itself
//   Example:  updateIn(state, 'cart.items[0].qty',
//               (q) => q + 1)
//             gives a new state where that item's qty is 2
//   Edge:     updateIn(state, 'stats.visits',
//               (v) => (v ?? 0) + 1) makes { visits: 1 }
//
// Tip: once updateIn works, setIn is one line on top of it.
//
// Stuck? Press "What do I do next?" under this task. Write
// your code in place of the throw line.
export function updateIn(obj, path, fn) {
  const keys = toPath(path);

  if (keys.length === 0) {
    return fn(obj);
  }

  function update(current, index) {
    if (index === keys.length) {
      return fn(current);
    }

    const key = keys[index];

    const container =
      current !== null && typeof current === 'object'
        ? current
        : typeof key === 'number' ? [] : {};

    const oldChild = container[key];
    const newChild = update(oldChild, index + 1);

    if (Object.is(oldChild, newChild) && container === current) {
      return current;
    }

    const copy = Array.isArray(container)
      ? container.slice()
      : { ...container };

    copy[key] = newChild;

    return copy;
  }

  return update(obj, 0);

}

// Task 6: remove a deep key
//
// Return a new root without the key at the end of path. In an
// object, the key is gone (not set to undefined). In an array,
// the item is taken out and later items move down, with no
// hole left. Copy only the path; share everything else.
//
//   Export:   removeIn(obj, path)
//   Returns:  a new root, or obj itself
//   Example:  removeIn(state, 'cart.items[0]').cart.items is
//             [{ sku: 'MUG-01', qty: 2, price: 250 }]
//             removeIn(state, 'cart.coupon').cart has only the
//             key items
//   Edge:     if the path is not there (any step missing, or
//             the last key not present), return obj itself;
//             the empty path gives undefined
//
// Careful: the old object keeps its key. delete on a copy is
// fine, delete on the input is not (and it is frozen).
//
// Stuck? Press "What do I do next?" under this task. Write
// your code in place of the throw line.
export function removeIn(obj, path) {
 const keys = toPath(path);

  if (keys.length === 0) {
    return undefined;
  }

  function remove(current, index) {
    const key = keys[index];

    // 1. Check whether the path exists
    if (
      current === null ||
      current === undefined ||
      typeof current !== 'object' ||
      !Object.hasOwn(current, key)
    ) {
      return obj;
    }

    // 2. If we reached the last key, remove it
    if (index === keys.length - 1) {
      const copy = Array.isArray(current)
        ? current.slice()
        : { ...current };

      if (Array.isArray(copy)) {
        copy.splice(key, 1);
      } else {
        delete copy[key];
      }

      return copy;
    }

    // 3. Otherwise, go deeper
    const oldChild = current[key];
    const newChild = remove(oldChild, index + 1);

    // If nothing changed, preserve the original
    if (newChild === obj) {
      return obj;
    }

    // Copy current container and replace the updated child
    const copy = Array.isArray(current)
      ? current.slice()
      : { ...current };

    copy[key] = newChild;

    return copy;
  }

  return remove(obj, 0);
}
