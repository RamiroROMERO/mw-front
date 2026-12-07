// `IntlMessages` (y `IntlMessagesFn`) de `@Helpers/Utils` son hooks: por dentro llaman `useIntl()`. Una llamada dentro de una condición (`cond && <th>{IntlMessages('x')}</th>`, un ternario,
// un `if`, un bucle), dentro de un callback (`.map`, `cell: () => ...`, un manejador de evento o de una petición) o después de un `return` anticipado cambia el orden de los hooks entre
// renders: React lanza "change in the order of Hooks" o "Rendered more hooks than during the previous render", y fuera del render ni siquiera hay dispatcher.
//
// Esta prueba recorre TODO `src/` con un análisis de sintaxis (no una regex) y falla si encuentra una llamada así. La solución es un `const intl = useIntl();` al inicio del componente o del hook
// (antes de cualquier `return`) y usar `intl.formatMessage({ id })` donde haga falta. Las llamadas directas en el cuerpo del componente, sin condición, son válidas y no se tocan.
import { describe, expect, test } from 'vitest';
import fs from 'fs';
import path from 'path';
import { parse } from '@babel/parser';
import traverse from '@babel/traverse';

const HOOKS = new Set(['IntlMessages', 'IntlMessagesFn']);
const root = path.resolve(__dirname, '..');

const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
  const full = path.join(dir, entry.name);
  if (entry.isDirectory()) return walk(full);
  return /\.(jsx|js)$/.test(entry.name) && !/\.test\./.test(entry.name) ? [full] : [];
});

const isHookOrComponentName = (name) => !!name && (/^[A-Z]/.test(name) || /^use[A-Z]/.test(name));

const functionName = (fnPath) => {
  const { node, parentPath } = fnPath;
  if (node.id && node.id.name) return node.id.name;
  if (parentPath && parentPath.isVariableDeclarator() && parentPath.node.id.type === 'Identifier') return parentPath.node.id.name;
  if (parentPath && parentPath.isCallExpression()) {
    let up = parentPath.parentPath;
    while (up && up.isCallExpression()) up = up.parentPath;
    if (up && up.isVariableDeclarator()) return up.node.id.name;
    if (up && up.isExportDefaultDeclaration()) return 'Default';
  }
  if (parentPath && parentPath.isExportDefaultDeclaration()) return 'Default';
  return null;
};

const containsReturn = (node) => {
  if (!node || typeof node.type !== 'string') return false;
  if (/Function/.test(node.type)) return false;
  if (node.type === 'ReturnStatement') return true;
  return Object.keys(node).some((key) => {
    if (key === 'loc' || /Comments/.test(key)) return false;
    const value = node[key];
    if (Array.isArray(value)) return value.some(containsReturn);
    return !!value && typeof value === 'object' && containsReturn(value);
  });
};

// Devuelve el motivo si la llamada rompe las reglas de los hooks, o '' si es válida.
const violation = (callPath) => {
  const fn = callPath.getFunctionParent();
  if (!fn) return 'fuera de una función';
  const name = functionName(fn);
  if (!isHookOrComponentName(name)) return `dentro de un callback o función que no es componente ni hook (${name || 'anónima'})`;
  let current = callPath;
  while (current && current !== fn) {
    const parent = current.parentPath;
    if (!parent || parent === fn) break;
    if (parent.isConditionalExpression() && parent.node.test !== current.node) return 'dentro de un ternario';
    if (parent.isLogicalExpression() && parent.node.right === current.node) return 'dentro de && o ||';
    if (parent.isIfStatement() && parent.node.test !== current.node) return 'dentro de un if';
    if (parent.isSwitchCase()) return 'dentro de un switch';
    if (parent.isLoop()) return 'dentro de un bucle';
    if (parent.isTryStatement()) return 'dentro de un try';
    current = parent;
  }
  if (fn.node.body && fn.node.body.type === 'BlockStatement') {
    for (const statement of fn.node.body.body) {
      if (statement.start >= callPath.node.start) break;
      if (statement.type === 'IfStatement' && (containsReturn(statement.consequent) || containsReturn(statement.alternate))) return 'después de un return anticipado';
    }
  }
  return '';
};

const findViolations = (source) => {
  const ast = parse(source, { sourceType: 'module', plugins: ['jsx'] });
  const found = [];
  // `traverse` se exporta distinto según el empaquetador (CJS o ESM): se acepta cualquiera de las dos formas.
  const run = typeof traverse === 'function' ? traverse : traverse.default;
  run(ast, {
    CallExpression(callPath) {
      const callee = callPath.node.callee;
      if (callee.type !== 'Identifier' || !HOOKS.has(callee.name)) return;
      const reason = violation(callPath);
      if (reason) found.push(`línea ${callPath.node.loc.start.line}: ${reason}`);
    }
  });
  return found;
};

describe('IntlMessages se llama solo como hook (sin condición, callback ni return anticipado)', () => {
  test('detecta cada forma incorrecta (la prueba no está vacía)', () => {
    const bad = (body) => `import { IntlMessages } from '@Helpers/Utils';\nexport const Pantalla = (props) => {\n${body}\n};`;
    expect(findViolations(bad('return <p>{props.a && IntlMessages("x")}</p>;'))).toHaveLength(1);
    expect(findViolations(bad('return <p>{props.a ? IntlMessages("x") : ""}</p>;'))).toHaveLength(1);
    expect(findViolations(bad('return <ul>{props.items.map((i) => <li>{IntlMessages(i)}</li>)}</ul>;'))).toHaveLength(1);
    expect(findViolations(bad('const onClick = () => alert(IntlMessages("x"));\nreturn <b onClick={onClick} />;'))).toHaveLength(1);
    expect(findViolations(bad('if (!props.a) return null;\nreturn <p>{IntlMessages("x")}</p>;'))).toHaveLength(1);
    expect(findViolations(bad('if (props.a) { return IntlMessages("x"); }\nreturn null;'))).toHaveLength(1);
  });

  test('acepta el uso correcto', () => {
    const ok = `import { IntlMessages } from '@Helpers/Utils';\nexport const Pantalla = (props) => {\n  const title = IntlMessages('t');\n  return <p>{title}</p>;\n};`;
    expect(findViolations(ok)).toEqual([]);
    const withIntl = `import { useIntl } from 'react-intl';\nexport const Pantalla = (props) => {\n  const intl = useIntl();\n  if (!props.a) return null;\n  return <p>{props.a && intl.formatMessage({ id: 'x' })}</p>;\n};`;
    expect(findViolations(withIntl)).toEqual([]);
  });

  const files = walk(root).filter((file) => /IntlMessages(Fn)?\(/.test(fs.readFileSync(file, 'utf8')));

  test('hay archivos que revisar', () => expect(files.length).toBeGreaterThan(300));

  test.each(files.map((file) => [path.relative(root, file).split(path.sep).join('/'), file]))('%s', (_name, file) => {
    expect(findViolations(fs.readFileSync(file, 'utf8'))).toEqual([]);
  });
});
