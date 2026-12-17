export const rules = {
  name: (v) => (v.trim().length < 2 ? 'Enter your full name.' : ''),
  email: (v) => (/^\S+@\S+\.\S+$/.test(v.trim()) ? '' : 'Enter a valid email address.'),
  password: (v) => (v.length < 6 ? 'Use at least 6 characters.' : ''),
  confirm: (v, all) => (v !== all.password ? 'Passwords do not match.' : ''),
};

export const labels = { name: 'Full name', email: 'Email', password: 'Password', confirm: 'Confirm password' };

export const validateAll = (fields, values) =>
  Object.fromEntries(fields.map((f) => [f, rules[f](values[f], values)]));
