// What Primer's useOnEscapePress and useOnOutsideClick each do for themselves: one listener on the
// document for every component that waits for an event, which asks the last of them first.

/** Handles an event. Returns true to keep it from the components created earlier. */
type Handler<E extends Event> = (event: E) => boolean | void;

/**
 * Listens on the document only while something waits for the event. An event whose default is
 * prevented, before it arrives or by a handler, goes no further.
 */
export function createDocumentHandlers<Type extends 'keydown' | 'mousedown'>(
	type: Type,
	options?: { capture: boolean }
) {
	type Handle = Handler<DocumentEventMap[Type]>;
	const handlers = new Map<number, Handle>();
	let places = 0;

	function handle(event: DocumentEventMap[Type]) {
		if (event.defaultPrevented) return;
		for (const [, handler] of [...handlers].sort(([a], [b]) => b - a)) {
			if (handler(event) || event.defaultPrevented) break;
		}
	}

	/**
	 * Gives a component its place, which it takes as it is created, so that one inside another comes
	 * first. Returns what adds its handler there, which returns what removes it.
	 */
	return function takePlace() {
		const place = places++;
		return (handler: Handle) => {
			if (handlers.size === 0) document.addEventListener(type, handle, options);
			handlers.set(place, handler);
			return () => {
				handlers.delete(place);
				if (handlers.size === 0) document.removeEventListener(type, handle, options);
			};
		};
	};
}
