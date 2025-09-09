/** Feature flags with environment-driven defaults.
 * Values can be overridden at runtime by apps (e.g., options page in extension).
 */

export type FeatureFlags = {
  AI_ENABLED: boolean;
  PUSH_ENABLED: boolean;
  E2EE_REQUIRED_FOR_SHARED: boolean;
  ALLOW_ALL_URLS: boolean;
  CLOUDLESS_MODE: boolean;
};

const readBool = (value: unknown, fallback: boolean): boolean => {
  if (typeof value === 'string') return ['1', 'true', 'yes', 'on'].includes(value.toLowerCase());
  if (typeof value === 'boolean') return value;
  return fallback;
};

const getEnvVar = (key: string): string | undefined => {
  // Supports both Vite/Next style and Node process env
  const anyGlobal = globalThis as unknown as { process?: { env?: Record<string, string> } };
  const fromProcess = anyGlobal.process?.env?.[key];
  // @ts-ignore - some bundlers inject import.meta.env
  const fromImportMeta = typeof import.meta !== 'undefined' && import.meta.env ? import.meta.env[key] : undefined;
  return (fromImportMeta as string | undefined) ?? fromProcess;
};

export const flags: FeatureFlags = {
  AI_ENABLED: readBool(getEnvVar('AI_ENABLED'), false),
  PUSH_ENABLED: readBool(getEnvVar('PUSH_ENABLED'), false),
  E2EE_REQUIRED_FOR_SHARED: readBool(getEnvVar('E2EE_REQUIRED_FOR_SHARED'), true),
  ALLOW_ALL_URLS: readBool(getEnvVar('ALLOW_ALL_URLS'), true),
  CLOUDLESS_MODE: readBool(getEnvVar('CLOUDLESS_MODE'), false)
};

export const setFlags = (overrides: Partial<FeatureFlags>): void => {
  Object.assign(flags, overrides);
};


