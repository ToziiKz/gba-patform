const fs = require('fs');
const path = require('path');

// CONFIGURATION
const rootDir = __dirname;
const outputFile = '_PROJECT_SNAPSHOT.txt';
// Extensions autorisées
const allowedExtensions = ['.ts', '.tsx', '.css', '.md', '.sql', '.json'];
// Dossiers à IGNORER (Important pour ne pas surcharger l'IA)
const ignoredDirs = ['node_modules', '.next', '.git', '.vscode', 'public', 'dist', 'build'];
// Fichiers à IGNORER
const ignoredFiles = [
    'package-lock.json', 'yarn.lock', '_PROJECT_SNAPSHOT.txt', 'generate_context.js', 
    'next-env.d.ts', 'postcss.config.js', 'tailwind.config.ts', 'tsconfig.json',
    '.eslintrc.json', '.gitignore', 'README.md'
];

function getAllFiles(dirPath, arrayOfFiles) {
  const files = fs.readdirSync(dirPath);
  arrayOfFiles = arrayOfFiles || [];

  files.forEach(function(file) {
    const fullPath = path.join(dirPath, file);
    const stat = fs.statSync(fullPath);

    if (stat.isDirectory()) {
      if (!ignoredDirs.includes(file)) {
        arrayOfFiles = getAllFiles(fullPath, arrayOfFiles);
      }
    } else {
      if (!ignoredFiles.includes(file) && allowedExtensions.includes(path.extname(file))) {
        arrayOfFiles.push(fullPath);
      }
    }
  });
  return arrayOfFiles;
}

try {
  const allFiles = getAllFiles(rootDir);
  let content = `=== GBA PROJECT CONTEXT ===\nDate: ${new Date().toISOString()}\n\n`;

  // D'abord, on met la Bible en premier
  if (fs.existsSync('.cursorrules')) {
      content += `--- FICHIER CRITIQUE : .cursorrules ---\n${fs.readFileSync('.cursorrules', 'utf8')}\n\n`;
  }

  allFiles.forEach(filePath => {
    if (path.basename(filePath) === '.cursorrules') return; // Déjà ajouté
    const relativePath = path.relative(rootDir, filePath);
    const fileContent = fs.readFileSync(filePath, 'utf8');
    content += `--- FICHIER : ${relativePath} ---\n${fileContent}\n\n`;
  });

  fs.writeFileSync(outputFile, content);
  console.log(`✅ SNAPSHOT GÉNÉRÉ : ${outputFile}`);
} catch (err) { console.error(err); }