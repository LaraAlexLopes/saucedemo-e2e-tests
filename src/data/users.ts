export const users = {
  standard: 'standard_user',
  lockedOut: 'locked_out_user',
  problem: 'problem_user',
  performanceGlitch: 'performance_glitch_user',
  error: 'error_user',
  visual: 'visual_user',
} as const;

export type User = (typeof users)[keyof typeof users];

export const password = (): string => process.env.SAUCE_PASSWORD ?? 'secret_sauce';
