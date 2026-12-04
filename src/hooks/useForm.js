import { useCallback, useRef, useState } from 'react';

/*
 * Small form-state helper.
 *   rules: { field: (value, allValues) => errorMessage | '' }
 *   bind(name)          → props for TextField/Select (value, onChange, onBlur, error, ref)
 *   setValue(name, v)   → for custom controls (radios, files, multi-select)
 *   validateFields([…]) → validates those fields, focuses the first error, returns true when valid
 * Fields are validated on blur (only when not empty) and on submit (Component Specifications §5).
 */
export function useForm(initialValues, rules) {
  const [values, setValues] = useState(initialValues);
  const [errors, setErrors] = useState({});
  const refs = useRef({});
  const valuesRef = useRef(values);
  valuesRef.current = values;

  const check = (name, all) => rules[name]?.(all[name], all) || '';

  const setValue = useCallback((name, value) => {
    setValues((v) => ({ ...v, [name]: value }));
    setErrors((e) => (e[name] ? { ...e, [name]: '' } : e));
  }, []);

  const registerRef = (name) => (el) => {
    refs.current[name] = el;
  };

  const bind = (name) => ({
    name,
    value: values[name],
    error: errors[name],
    ref: registerRef(name),
    onChange: (e) => setValue(name, e.target.value),
    onBlur: () => {
      const all = valuesRef.current;
      if (all[name]) setErrors((e) => ({ ...e, [name]: check(name, all) }));
    },
  });

  const validateFields = (names) => {
    const all = valuesRef.current;
    const found = Object.fromEntries(names.map((n) => [n, check(n, all)]));
    setErrors((e) => ({ ...e, ...found }));
    const first = names.find((n) => found[n]);
    if (first) {
      const el = refs.current[first];
      el?.scrollIntoView?.({ block: 'center', behavior: 'smooth' });
      el?.focus?.({ preventScroll: true });
    }
    return !first;
  };

  return { values, errors, setValue, setErrors, bind, registerRef, validateFields };
}
