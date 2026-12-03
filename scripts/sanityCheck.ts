/**
 * Project-wide sanity check that does NOT require node_modules.
 *
 * For every .ts/.tsx file under App.tsx and src/: parses it with the real
 * TypeScript parser (catching genuine syntax errors) and resolves every
 * relative import to an actual file on disk (catching typos/renames that
 * would otherwise only surface at bundle time). This is not a substitute
 * for `tsc`/`expo-doctor`/a real build - see README "Verification" - but
 * it is something that can actually run here, with zero dependencies
 * beyond the TypeScript package already available in this environment.
 */
import * as ts from "typescript";
import * as fs from "fs";
import * as path from "path";

const projectRoot = path.resolve(__dirname, "..");
const roots = ["App.tsx", "src", "__tests__", "scripts"];

function collectFiles(dir: string): string[] {
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  const files: string[] = [];
  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...collectFiles(fullPath));
    } else if (/\.(ts|tsx)$/.test(entry.name)) {
      files.push(fullPath);
    }
  }
  return files;
}

const files: string[] = [];
for (const root of roots) {
  const fullRoot = path.join(projectRoot, root);
  const stat = fs.statSync(fullRoot);
  if (stat.isDirectory()) files.push(...collectFiles(fullRoot));
  else files.push(fullRoot);
}

let syntaxErrors = 0;
let unresolvedImports = 0;
let filesChecked = 0;

function resolveRelativeImport(fromFile: string, specifier: string): boolean {
  const base = path.resolve(path.dirname(fromFile), specifier);
  const candidates = [
    base,
    `${base}.ts`,
    `${base}.tsx`,
    path.join(base, "index.ts"),
    path.join(base, "index.tsx"),
  ];
  return candidates.some((candidate) => fs.existsSync(candidate));
}

for (const file of files) {
  filesChecked += 1;
  const sourceText = fs.readFileSync(file, "utf8");
  const sourceFile = ts.createSourceFile(
    file,
    sourceText,
    ts.ScriptTarget.ES2020,
    true,
    file.endsWith(".tsx") ? ts.ScriptKind.TSX : ts.ScriptKind.TS
  );

  // Surface genuine parse errors (TypeScript attaches them to the file).
  const anySourceFile = sourceFile as unknown as { parseDiagnostics?: ts.Diagnostic[] };
  const diagnostics = anySourceFile.parseDiagnostics ?? [];
  for (const diag of diagnostics) {
    syntaxErrors += 1;
    const message = ts.flattenDiagnosticMessageText(diag.messageText, "\n");
    console.log(`  ✗ SYNTAX ${path.relative(projectRoot, file)}: ${message}`);
  }

  ts.forEachChild(sourceFile, function visit(node) {
    if (
      (ts.isImportDeclaration(node) || ts.isExportDeclaration(node)) &&
      node.moduleSpecifier &&
      ts.isStringLiteral(node.moduleSpecifier)
    ) {
      const specifier = node.moduleSpecifier.text;
      if (specifier.startsWith(".")) {
        if (!resolveRelativeImport(file, specifier)) {
          unresolvedImports += 1;
          console.log(
            `  ✗ IMPORT ${path.relative(projectRoot, file)}: cannot resolve "${specifier}"`
          );
        }
      }
    }
    ts.forEachChild(node, visit);
  });
}

console.log(
  `\nChecked ${filesChecked} files: ${syntaxErrors} syntax error(s), ${unresolvedImports} unresolved relative import(s).`
);
if (syntaxErrors > 0 || unresolvedImports > 0) process.exitCode = 1;
