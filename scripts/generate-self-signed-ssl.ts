import { generateSelfSigned } from '../src/ssl/ssl.utils';

function main() {
  console.log('--- Manual SSL Certificate Generation ---');
  try {
    generateSelfSigned();
    console.log('--- Done ---');
  } catch (err) {
    console.error('Critical Error:', err.message);
    process.exit(1);
  }
}

main();
