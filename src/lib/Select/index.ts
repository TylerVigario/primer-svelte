import SelectImpl from './Select.svelte';
import SelectOptGroup from './SelectOptGroup.svelte';
import SelectOption from './SelectOption.svelte';

/**
 * Primer's Select, with its parts as `Select.Option` and `Select.OptGroup`, as Primer exports it.
 * It leaves out Primer's `__SLOT__` marker, by which Primer's FormControl finds the Select among its
 * children.
 */
export const Select: typeof SelectImpl & {
	Option: typeof SelectOption;
	OptGroup: typeof SelectOptGroup;
} = Object.assign(SelectImpl, {
	Option: SelectOption,
	OptGroup: SelectOptGroup
});
