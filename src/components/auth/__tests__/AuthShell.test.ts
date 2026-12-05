import { describe, it, expect } from 'vitest';
import { AuthShell, STAGE_CONFIGS } from '@/components/auth/AuthShell';

describe('AuthShell Component', () => {
  it('exports AuthShell cleanly as a React functional component', () => {
    expect(AuthShell).toBeDefined();
    expect(typeof AuthShell).toBe('function');
  });

  it('provides dedicated light mode and dark mode background gradients for every stage', () => {
    expect(STAGE_CONFIGS).toBeDefined();
    const stages = ['login', 'signup', 'forgot', 'otp'] as const;

    for (const stage of stages) {
      const config = STAGE_CONFIGS[stage];
      expect(config, `Stage ${stage} should have config`).toBeDefined();
      expect(config.bgGradientLight, `Stage ${stage} must define bgGradientLight`).toMatch(/radial-gradient/);
      expect(config.bgGradientDark, `Stage ${stage} must define bgGradientDark`).toMatch(/radial-gradient/);
      expect(config.glowColorLight, `Stage ${stage} must define glowColorLight`).toMatch(/radial-gradient/);
      expect(config.glowColorDark, `Stage ${stage} must define glowColorDark`).toMatch(/radial-gradient/);
    }
  });

  it('preserves backward-compatible bgGradient and glowColor fields', () => {
    const config = STAGE_CONFIGS.login;
    expect(config.bgGradient).toBeDefined();
    expect(config.glowColor).toBeDefined();
  });
});
