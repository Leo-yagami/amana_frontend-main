import React from 'react';
import { Check, Dot } from 'lucide-react';
import type { PasswordRequirements } from '@/utils/authValidation';

interface PasswordStrengthMeterProps {
  requirements: PasswordRequirements;
  visible?: boolean;
}

/**
 * Micro-Requirement Checklist for Passwords (Emil Kowalski Craft)
 * Displays instant, tactile feedback for each complexity criterion.
 */
export const PasswordStrengthMeter: React.FC<PasswordStrengthMeterProps> = ({
  requirements,
  visible = true,
}) => {
  if (!visible) return null;

  const rules = [
    { label: '8+ chars', met: requirements.hasMinLength },
    { label: 'Uppercase', met: requirements.hasUpper },
    { label: 'Lowercase', met: requirements.hasLower },
    { label: 'Number', met: requirements.hasNumber },
  ];

  return (
    <div className="pt-1.5 pb-0.5 space-y-1.5 animate-in fade-in duration-200">
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
        {rules.map((rule, idx) => (
          <div
            key={idx}
            className={`flex items-center justify-center gap-1 py-1 px-2 rounded-md text-[11px] border transition-all duration-200 ${
              rule.met
                ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-600 dark:text-emerald-400 font-medium shadow-xs'
                : 'bg-muted/40 border-border/50 text-muted-foreground'
            }`}
          >
            {rule.met ? (
              <Check className="w-3 h-3 stroke-[2.5] animate-in zoom-in-75 duration-200 shrink-0" />
            ) : (
              <div className="w-1.5 h-1.5 rounded-full bg-muted-foreground/40 shrink-0" />
            )}
            <span className="truncate">{rule.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
};
