export interface BaseConfig {
  PORT: number;
  HOST: string;
  STATIC_PATH: string;
  LOG_LEVEL: 'debug' | 'info' | 'warn' | 'error';
  LOG_PATH: string;
  LOG_KEEP_DAYS: number;
  LOG_WORKER_ID: number;
  LOG_WRITE_INTERVAL: number;
  LOG_WRITE_BUFFER: number;
  LOG_JSON: boolean;
  LOG_TO_FILE: string[];
  LOG_TO_STDOUT: string[];
  METACOM_PORT: number;
  SESSION_SECRET: string;
}

export interface SSLConfig {
  SSL_ENABLED: boolean;
  SSL_PORT: number;
  SSL_DAYS: number;
  SSL_C: string;
  SSL_ST: string;
  SSL_L: string;
  SSL_O: string;
  SSL_OU: string;
  SSL_CN: string;
}

export type Config = BaseConfig & Partial<SSLConfig>;

export function validate(config: Record<string, unknown>): Config {
  const errors: string[] = [];

  const getNum = (key: string, def: number, required = false): number => {
    const val = config[key];
    if (val === undefined || val === '') return def;
    const num = Number(val);
    if (isNaN(num)) {
      if (required) errors.push(`${key} must be a number`);
      return def;
    }
    return num;
  };

  const getStr = (key: string, def: string): string => {
    const val = config[key];
    if (val === undefined || val === '') return def;
    return String(val);
  };

  const getBool = (key: string, def: boolean): boolean => {
    const val = config[key];
    if (val === undefined || val === '') return def;
    return val === 'true' || val === true;
  };

  const getList = (key: string, def: string): string[] => {
    const val = getStr(key, def);
    return val
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
  };

  // --- BaseConfig Validation ---
  const logLevel = getStr('LOG_LEVEL', 'info') as Config['LOG_LEVEL'];
  if (!['debug', 'info', 'warn', 'error'].includes(logLevel)) {
    errors.push(`LOG_LEVEL must be one of: debug, info, warn, error`);
  }

  const sessionSecret = getStr('SESSION_SECRET', '');
  if (sessionSecret.length < 16) {
    errors.push(
      `SESSION_SECRET must be at least 16 characters long (from BaseConfig)`,
    );
  }

  const baseConfig: BaseConfig = {
    PORT: getNum('PORT', 3000, true),
    HOST: getStr('HOST', 'localhost'),
    STATIC_PATH: getStr('STATIC_PATH', 'public'),
    LOG_LEVEL: logLevel,
    LOG_PATH: getStr('LOG_PATH', './log'),
    LOG_KEEP_DAYS: getNum('LOG_KEEP_DAYS', 5, true),
    LOG_WORKER_ID: getNum('LOG_WORKER_ID', 0, true),
    LOG_WRITE_INTERVAL: getNum('LOG_WRITE_INTERVAL', 3000, true),
    LOG_WRITE_BUFFER: getNum('LOG_WRITE_BUFFER', 65536, true),
    LOG_JSON: getBool('LOG_JSON', false),
    LOG_TO_FILE: getList('LOG_TO_FILE', 'log,info,warn,error'),
    LOG_TO_STDOUT: getList('LOG_TO_STDOUT', 'log,info,warn,error'),
    METACOM_PORT: getNum('METACOM_PORT', 8000, true),
    SESSION_SECRET: sessionSecret,
  };

  if (errors.length > 0) {
    console.error('❌ Invalid environment variables (BaseConfig):');
    errors.forEach((err) => console.error(` - ${err}`));
    throw new Error('Config validation failed');
  }

  // --- SSLConfig Processing (Optional, no errors) ---
  const sslConfig: Partial<SSLConfig> = {
    SSL_ENABLED: getBool('SSL_ENABLED', false),
    SSL_PORT: getNum('SSL_PORT', 3001),
    SSL_DAYS: getNum('SSL_DAYS', 365),
    SSL_C: getStr('SSL_C', 'UA'),
    SSL_ST: getStr('SSL_ST', 'Kyiv'),
    SSL_L: getStr('SSL_L', 'Kyiv'),
    SSL_O: getStr('SSL_O', 'Metarhia'),
    SSL_OU: getStr('SSL_OU', 'Dev'),
    SSL_CN: getStr('SSL_CN', 'localhost'),
  };

  return { ...baseConfig, ...sslConfig };
}
