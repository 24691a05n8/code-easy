import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { ThemeProvider } from '../context/ThemeContext';
import { AuthProvider } from '../context/AuthContext';
import { HomePage } from '../pages/HomePage';
import { LanguagesPage } from '../pages/LanguagesPage';
import { LoginPage } from '../pages/LoginPage';
import { RegisterPage } from '../pages/RegisterPage';
import { CodeEditorPanel } from '../components/CodeEditorPanel';
import { LANGUAGES } from '../lib/languages';
import { apiRequest } from '../lib/api';

beforeEach(() => {
  vi.stubGlobal(
    'fetch',
    vi.fn().mockResolvedValue({
      ok: false,
      status: 401,
      headers: new Headers({ 'content-type': 'application/json' }),
      json: async () => ({ error: 'Unauthorized', code: 'UNAUTHORIZED' }),
    })
  );
});

async function renderWithProviders(ui: React.ReactElement) {
  const view = render(
    <ThemeProvider>
      <AuthProvider>
        <MemoryRouter>{ui}</MemoryRouter>
      </AuthProvider>
    </ThemeProvider>
  );
  await waitFor(() => expect(fetch).toHaveBeenCalled());
  return view;
}

describe('CodeEasy Frontend', () => {
  it('renders homepage hero heading, textarea, and generate button', async () => {
    await renderWithProviders(<HomePage />);
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(
      /Your Idea\. Any Language\.\s*Instant Code\./i
    );
    expect(
      screen.getByPlaceholderText(/Describe any program or coding problem/i)
    ).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Generate My Code/i })).toBeInTheDocument();
  });

  it('fills textarea when an example prompt chip is clicked', async () => {
    await renderWithProviders(<HomePage />);
    const chip = screen.getByRole('button', {
      name: /Check whether a string is a palindrome/i,
    });
    fireEvent.click(chip);
    const textarea = screen.getByPlaceholderText(
      /Describe any program or coding problem/i
    ) as HTMLTextAreaElement;
    expect(textarea.value).toBe('Check whether a string is a palindrome');
  });

  it('renders all 14 supported languages on LanguagesPage', async () => {
    await renderWithProviders(<LanguagesPage />);
    for (const lang of LANGUAGES) {
      expect(screen.getByRole('heading', { name: lang.name })).toBeInTheDocument();
    }
  });

  it('validates login form submission when fields are empty', async () => {
    await renderWithProviders(<LoginPage />);
    fireEvent.click(screen.getByRole('button', { name: /Sign In/i }));
    expect(screen.getByRole('alert')).toHaveTextContent(/enter your email address and password/i);
  });

  it('validates mismatched passwords on RegisterPage', async () => {
    await renderWithProviders(<RegisterPage />);
    fireEvent.change(screen.getByLabelText(/Full name/i), { target: { value: 'Alex Doe' } });
    fireEvent.change(screen.getByLabelText(/Email address/i), {
      target: { value: 'alex@example.com' },
    });
    fireEvent.change(screen.getByLabelText(/^Password$/i), {
      target: { value: 'StrongPass!1' },
    });
    fireEvent.change(screen.getByLabelText(/Confirm password/i), {
      target: { value: 'Mismatch!1' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Create Account/i }));
    expect(screen.getByRole('alert')).toHaveTextContent(/Passwords do not match/i);
  });

  it('renders clarification prompt cleanly in CodeEditorPanel', async () => {
    await renderWithProviders(
      <CodeEditorPanel
        generation={null}
        clarification={{
          language: 'Python',
          question: 'Should the list contain integers or floating point numbers?',
        }}
        loading={false}
        onRegenerate={() => {}}
        onLanguageSwitch={() => {}}
      />
    );
    expect(screen.getByText(/Quick Clarification Needed/i)).toBeInTheDocument();
    expect(screen.getByText(/integers or floating point numbers/i)).toBeInTheDocument();
  });

  it('renders generated code panel with title, explanation, copy, and download buttons', async () => {
    await renderWithProviders(
      <CodeEditorPanel
        generation={{
          id: '1',
          prompt: 'Find factorial',
          title: 'Factorial Program',
          language: 'Python',
          fileExtension: '.py',
          filename: 'factorial_program.py',
          category: 'Math',
          code: 'n = 5\nprint(n)',
          explanation: 'Prints the example number.',
          sampleInput: '5',
          sampleOutput: '5',
          savedToHistory: true,
          createdAt: new Date().toISOString(),
        }}
        clarification={null}
        loading={false}
        onRegenerate={() => {}}
        onLanguageSwitch={() => {}}
      />
    );
    expect(screen.getByText('Factorial Program')).toBeInTheDocument();
    expect(screen.getByText(/Prints the example number/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Copy/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Download/i })).toBeInTheDocument();
    expect(screen.getByText(/Saved to history/i)).toBeInTheDocument();
  });

  it('shows a clear error message when backend proxy returns non-JSON 500', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: false,
        status: 500,
        headers: new Headers({ 'content-type': 'text/plain' }),
        json: async () => {
          throw new Error('not json');
        },
      })
    );
    await expect(apiRequest('/auth/register', { method: 'POST' })).rejects.toThrow(
      /Cannot reach the CodeEasy backend server/i
    );
  });
});
