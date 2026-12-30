import { Check, X } from 'lucide-react';

interface Rule {
  label: string;
  met: boolean;
}

export function PasswordStrengthMeter({ password }: { password: string }) {
  const rules: Rule[] = [
    { label: 'At least 8 characters', met: password.length >= 8 },
    { label: 'One uppercase letter', met: /[A-Z]/.test(password) },
    { label: 'One lowercase letter', met: /[a-z]/.test(password) },
    { label: 'One number', met: /[0-9]/.test(password) },
    { label: 'One special character', met: /[^A-Za-z0-9]/.test(password) },
  ];

  const score = rules.filter((r) => r.met).length;
  const barColors = ['bg-red-500', 'bg-red-500', 'bg-orange-400', 'bg-yellow-400', 'bg-blue-500', 'bg-emerald-500'];
  const labels = ['Too weak', 'Weak', 'Fair', 'Good', 'Strong', 'Excellent'];

  if (!password) return null;

  return (
    <div className="mt-2.5 space-y-2" aria-live="polite">
      <div className="flex items-center gap-2">
        <div className="flex-1 flex gap-1">
          {[1, 2, 3, 4, 5].map((i) => (
            <div
              key={i}
              className={`h-1.5 flex-1 rounded-full transition-colors duration-300 ${
                score >= i ? barColors[score] : 'bg-slate-500/20'
              }`}
            />
          ))}
        </div>
        <span className="text-xs font-medium text-[var(--text-muted)] w-16 text-right">
          {labels[score]}
        </span>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-1">
        {rules.map((rule) => (
          <div
            key={rule.label}
            className={`flex items-center gap-1.5 text-xs ${
              rule.met ? 'text-emerald-500' : 'text-[var(--text-muted)]'
            }`}
          >
            {rule.met ? <Check className="w-3.5 h-3.5 shrink-0" /> : <X className="w-3.5 h-3.5 shrink-0" />}
            <span>{rule.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
