import { readFileSync, existsSync, mkdirSync } from 'node:fs';
import * as path from 'node:path';
import { execSync } from 'node:child_process';

const CERT_PATH = path.join(process.cwd(), 'cert');
const KEY_FILE = path.join(CERT_PATH, 'key.pem');
const CERT_FILE = path.join(CERT_PATH, 'cert.pem');

interface SSLConfig {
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

function validateSSL(): SSLConfig {
  const env = process.env;
  const SSL_ENABLED = env.SSL_ENABLED === 'true';

  return {
    SSL_ENABLED,
    SSL_PORT: Number(env.SSL_PORT) || 3001,
    SSL_DAYS: Number(env.SSL_DAYS) || 365,
    SSL_C: env.SSL_C || 'UA',
    SSL_ST: env.SSL_ST || 'Kyiv',
    SSL_L: env.SSL_L || 'Kyiv',
    SSL_O: env.SSL_O || 'Metarhia',
    SSL_OU: env.SSL_OU || 'Dev',
    SSL_CN: env.SSL_CN || 'localhost',
  };
}

export function getHttpsOptions() {
  const config = validateSSL();
  if (!config.SSL_ENABLED) return null;
  try {
    return {
      key: readFileSync(KEY_FILE),
      cert: readFileSync(CERT_FILE),
    };
  } catch (err) {
    console.error(`Failed to read SSL certificates: ${err.message}`);
    return null;
  }
}

export function generateSelfSigned() {
  const config = validateSSL();
  if (!existsSync(CERT_PATH)) {
    mkdirSync(CERT_PATH, { recursive: true });
  }

  try {
    const subj = [
      `C=${config.SSL_C}`,
      `ST=${config.SSL_ST}`,
      `L=${config.SSL_L}`,
      `O=${config.SSL_O}`,
      `OU=${config.SSL_OU}`,
      `CN=${config.SSL_CN}`,
    ].join('/');

    const cmd = `openssl req -x509 -newkey rsa:4096 -keyout "${KEY_FILE}" -out "${CERT_FILE}" -days ${config.SSL_DAYS} -nodes -subj "/${subj}"`;
    execSync(cmd, { stdio: 'inherit' });
    console.log('Self-signed certificates generated successfully.');
  } catch (err) {
    console.error(
      `Failed to generate self-signed certificates: ${err.message}`,
    );
    throw new Error('SSL Generation Failed');
  }
}
