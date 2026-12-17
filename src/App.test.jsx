import '@testing-library/jest-dom/vitest';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { rules, validateAll } from './utils';
import { FormInput, Modal, Tabs, ToastProvider } from './components/UI';
import { AuthProvider } from './context';
import Register from './pages/Register';

describe('validators.rules', () => {
  it('rejects a name shorter than 2 characters', () => {
    expect(rules.name('A')).not.toBe('');
    expect(rules.name('Al')).toBe('');
  });

  it('validates email format', () => {
    expect(rules.email('not-an-email')).not.toBe('');
    expect(rules.email('user@example.com')).toBe('');
  });

  it('requires at least 6 characters for a password', () => {
    expect(rules.password('abc')).not.toBe('');
    expect(rules.password('abcdef')).toBe('');
  });

  it('confirms the password matches', () => {
    expect(rules.confirm('abcdef', { password: 'abcdef' })).toBe('');
    expect(rules.confirm('xyz', { password: 'abcdef' })).not.toBe('');
  });
});

describe('validators.validateAll', () => {
  it('returns an error map keyed by field name', () => {
    const result = validateAll(['name', 'email'], { name: '', email: 'bad' });
    expect(result.name).not.toBe('');
    expect(result.email).not.toBe('');
  });

  it('returns empty strings for valid values', () => {
    const result = validateAll(['name', 'email'], { name: 'Ada Lovelace', email: 'ada@example.com' });
    expect(result.name).toBe('');
    expect(result.email).toBe('');
  });
});

describe('FormInput', () => {
  it('renders a label and forwards the value', () => {
    render(<FormInput label="Email" name="email" value="a@b.com" onChange={() => {}} />);
    expect(screen.getByText('Email')).toBeInTheDocument();
    expect(screen.getByDisplayValue('a@b.com')).toBeInTheDocument();
  });

  it('shows an inline error message and marks the input invalid', () => {
    render(<FormInput label="Email" name="email" value="" error="Enter a valid email address." onChange={() => {}} />);
    expect(screen.getByText('Enter a valid email address.')).toBeInTheDocument();
    expect(screen.getByRole('textbox')).toHaveAttribute('aria-invalid', 'true');
  });

  it('calls onChange when the user types', async () => {
    const onChange = vi.fn();
    render(<FormInput label="Name" name="name" value="" onChange={onChange} />);
    await userEvent.type(screen.getByRole('textbox'), 'A');
    expect(onChange).toHaveBeenCalled();
  });
});

describe('Modal', () => {
  it('renders nothing when closed', () => {
    render(<Modal open={false} onClose={() => {}} title="Details">content</Modal>);
    expect(screen.queryByText('content')).not.toBeInTheDocument();
  });

  it('renders its content and title when open', () => {
    render(<Modal open onClose={() => {}} title="Details">content</Modal>);
    expect(screen.getByText('Details')).toBeInTheDocument();
    expect(screen.getByText('content')).toBeInTheDocument();
    expect(screen.getByRole('dialog')).toBeInTheDocument();
  });

  it('calls onClose when the close button is clicked', async () => {
    const onClose = vi.fn();
    render(<Modal open onClose={onClose} title="Details">content</Modal>);
    await userEvent.click(screen.getByRole('button', { name: /close dialog/i }));
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('calls onClose on Escape key', async () => {
    const onClose = vi.fn();
    render(<Modal open onClose={onClose} title="Details">content</Modal>);
    await userEvent.keyboard('{Escape}');
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});

describe('Tabs', () => {
  const tabs = [
    { id: 'a', label: 'Tab A', content: <p>Content A</p> },
    { id: 'b', label: 'Tab B', content: <p>Content B</p> },
  ];

  it('shows the first tab content by default', () => {
    render(<Tabs tabs={tabs} />);
    expect(screen.getByText('Content A')).toBeInTheDocument();
    expect(screen.queryByText('Content B')).not.toBeInTheDocument();
  });

  it('switches content when another tab is clicked', async () => {
    render(<Tabs tabs={tabs} />);
    await userEvent.click(screen.getByRole('tab', { name: 'Tab B' }));
    expect(screen.getByText('Content B')).toBeInTheDocument();
    expect(screen.queryByText('Content A')).not.toBeInTheDocument();
  });
});

describe('Register page (integration)', () => {
  const renderRegister = () => render(
    <MemoryRouter initialEntries={['/register']}>
      <AuthProvider>
        <ToastProvider>
          <Register />
        </ToastProvider>
      </AuthProvider>
    </MemoryRouter>,
  );

  beforeEach(() => localStorage.clear());
  afterEach(() => localStorage.clear());

  it('shows validation errors when submitted empty', async () => {
    renderRegister();
    await userEvent.click(screen.getByRole('button', { name: /create account/i }));
    expect(await screen.findByText(/enter your full name/i)).toBeInTheDocument();
    expect(screen.getByText(/enter a valid email address/i)).toBeInTheDocument();
  });

  it('registers a new account and persists it to localStorage', async () => {
    renderRegister();
    await userEvent.type(screen.getByLabelText(/full name/i), 'Ada Lovelace');
    await userEvent.type(screen.getByLabelText(/^email$/i), 'ada@example.com');
    await userEvent.type(screen.getByLabelText(/^password$/i), 'secret1');
    await userEvent.type(screen.getByLabelText(/confirm password/i), 'secret1');
    await userEvent.click(screen.getByRole('button', { name: /create account/i }));

    await waitFor(() => {
      const users = JSON.parse(localStorage.getItem('qm_users') || '[]');
      expect(users.some((u) => u.email === 'ada@example.com')).toBe(true);
    });
  });

  it('rejects mismatched passwords', async () => {
    renderRegister();
    await userEvent.type(screen.getByLabelText(/full name/i), 'Ada Lovelace');
    await userEvent.type(screen.getByLabelText(/^email$/i), 'ada2@example.com');
    await userEvent.type(screen.getByLabelText(/^password$/i), 'secret1');
    await userEvent.type(screen.getByLabelText(/confirm password/i), 'different');
    await userEvent.click(screen.getByRole('button', { name: /create account/i }));
    expect(await screen.findByText(/passwords do not match/i)).toBeInTheDocument();
  });
});
