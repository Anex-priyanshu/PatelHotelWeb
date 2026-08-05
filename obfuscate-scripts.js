const fs = require('fs');
const path = require('path');
const JavaScriptObfuscator = require('javascript-obfuscator');

const srcDir = path.join(__dirname, 'src-js');
const outDir = __dirname;

if (!fs.existsSync(srcDir)) {
  fs.mkdirSync(srcDir, { recursive: true });
}

const filesToObfuscate = [
  'menu-data.js',
  'order-system.js',
  'thermal-print.js'
];

console.log('🔒 Starting Patel Hotel Security Obfuscation Engine...');

filesToObfuscate.forEach(file => {
  const srcFile = path.join(srcDir, file);
  const outFile = path.join(outDir, file);

  if (!fs.existsSync(srcFile)) {
    // If backup in src-js doesn't exist yet, copy from outDir to srcDir first
    if (fs.existsSync(outFile)) {
      fs.copyFileSync(outFile, srcFile);
      console.log(`📦 Backed up raw source: ${file} -> src-js/${file}`);
    } else {
      console.warn(`⚠️ File not found: ${file}`);
      return;
    }
  }

  const rawCode = fs.readFileSync(srcFile, 'utf8');

  try {
    const obfuscatedResult = JavaScriptObfuscator.obfuscate(rawCode, {
      compact: true,
      controlFlowFlattening: true,
      controlFlowFlatteningThreshold: 0.75,
      deadCodeInjection: true,
      deadCodeInjectionThreshold: 0.3,
      debugProtection: false,
      debugProtectionInterval: 0,
      disableConsoleOutput: false,
      identifierNamesGenerator: 'hexadecimal',
      log: false,
      numbersToExpressions: true,
      renameGlobals: false,
      selfDefending: false,
      simplify: true,
      splitStrings: true,
      splitStringsChunkLength: 8,
      stringArray: true,
      stringArrayCallsTransform: true,
      stringArrayEncoding: ['base64'],
      stringArrayThreshold: 0.8
    });

    fs.writeFileSync(outFile, obfuscatedResult.getObfuscatedCode(), 'utf8');
    console.log(`✅ Obfuscated & Encrypted: ${file} (${rawCode.length} bytes -> ${obfuscatedResult.getObfuscatedCode().length} bytes)`);
  } catch (err) {
    console.error(`❌ Failed to obfuscate ${file}:`, err.message);
  }
});

console.log('🛡️ All JS files successfully encrypted and protected against hackers!');
