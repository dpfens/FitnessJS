// Type-checks and runs every inline `@example` in the source, so they can't drift
// from the code. Each example can use the package root's exports, plus whatever
// is exported by the file it appears in. The docs landing page is checked too.
import { describe, expect, test } from '@jest/globals';
import * as fs from 'node:fs';
import * as path from 'node:path';
import ts from 'typescript';

interface Example {
  name: string;
  file: string;
  code: string;
}

const sourceFiles = (dir: string): string[] =>
  fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) return sourceFiles(full);
    return full.endsWith('.ts') && !full.endsWith('.test.ts') ? [full] : [];
  });

function examplesIn(file: string): Example[] {
  const source = ts.createSourceFile(file, fs.readFileSync(file, 'utf8'), ts.ScriptTarget.Latest, true);
  const found: Example[] = [];
  const visit = (node: ts.Node): void => {
    for (const tag of ts.getJSDocTags(node)) {
      if (tag.tagName.text !== 'example') continue;
      const text = ts.getTextOfJSDocComment(tag.comment) ?? '';
      const fenced = /```\w*\n([\s\S]*?)```/.exec(text);
      const line = source.getLineAndCharacterOfPosition(tag.pos).line + 1;
      found.push({
        name: `${path.relative(__dirname, file)}:${line}`,
        file,
        code: fenced ? fenced[1]! : text,
      });
    }
    ts.forEachChild(node, visit);
  };
  visit(source);
  return found;
}

/** The TypeScript blocks of the docs landing page, minus their package import. */
function landingPageExamples(): Example[] {
  const file = path.join(__dirname, '..', 'site', 'home.md');
  const blocks = fs.readFileSync(file, 'utf8').matchAll(/```typescript\n([\s\S]*?)```/g);
  return [...blocks].map((block, i) => ({
    name: `../site/home.md block ${i + 1}`,
    file: path.join(__dirname, 'index.ts'),
    code: block[1]!.replace(/^import .* from 'fitnessjs';$/m, ''),
  }));
}

const specifier = (file: string): string => file.replace(/\.ts$/, '.js');

/** Wraps an example in the imports that readers are assumed to have. */
function toModule({ file, code }: Example): string {
  const root = path.join(__dirname, 'index.ts');
  const imports = [...new Set([root, file])].map((from) => {
    const names = Object.keys(require(from)).join(', ');
    return names ? `import { ${names} } from '${specifier(from)}';` : '';
  });
  // The block lets an example declare a name that is also imported.
  return [...imports, '{', code, '}'].join('\n');
}

const examples = [...sourceFiles(__dirname).flatMap(examplesIn), ...landingPageExamples()];
const modules = new Map(
  examples.map((example, i) => [path.join(__dirname, `__example_${i}__.ts`), toModule(example)]),
);

const options: ts.CompilerOptions = {
  target: ts.ScriptTarget.ES2022,
  module: ts.ModuleKind.Preserve,
  moduleResolution: ts.ModuleResolutionKind.Bundler,
  lib: ['lib.es2022.d.ts', 'lib.dom.d.ts'],
  types: [],
  strict: true,
  noEmit: true,
};

// Serve the generated modules from memory alongside the real source files.
const host = ts.createCompilerHost(options);
const { fileExists, readFile, getSourceFile } = host;
host.fileExists = (name) => modules.has(name) || fileExists(name);
host.readFile = (name) => modules.get(name) ?? readFile(name);
host.getSourceFile = (name, version, ...rest) => {
  const text = modules.get(name);
  return text === undefined
    ? getSourceFile(name, version, ...rest)
    : ts.createSourceFile(name, text, version);
};
const program = ts.createProgram([...modules.keys()], options, host);

describe('@example blocks', () => {
  test('are found', () => {
    expect(examples.length).toBeGreaterThan(0);
  });

  test.each([...modules.keys()].map((module, i) => [examples[i]!.name, module]))(
    '%s type-checks and runs',
    (_name, module) => {
      const source = program.getSourceFile(module)!;
      const errors = ts
        .getPreEmitDiagnostics(program, source)
        .map((d) => ts.flattenDiagnosticMessageText(d.messageText, '\n'));
      expect(errors).toEqual([]);

      const { outputText } = ts.transpileModule(modules.get(module)!, {
        compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.CommonJS },
      });
      const run = new Function('require', 'exports', 'console', outputText);
      // Jest only maps ".js" back to ".ts" for relative imports, so drop the extension.
      const load = (id: string) => require(id.replace(/\.js$/, ''));
      run(load, {}, { log: () => {} });
    },
  );
});
