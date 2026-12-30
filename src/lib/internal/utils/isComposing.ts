/**
 * Whether a key is for what an input method is composing, such as Japanese text. Safari says so only with the
 * key code 229 for the key that ends it.
 */
export const isComposing = (event: KeyboardEvent) => event.isComposing || event.keyCode === 229;
