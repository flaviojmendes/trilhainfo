// @vitest-environment node
import { spawnSync } from 'child_process';
import { cpSync, mkdtempSync, readdirSync, rmSync } from 'fs';
import { tmpdir } from 'os';
import { join, resolve } from 'path';
import { roadmaps } from '../src/roadmaps/roadmaps';
import { projectFiles, projectNames } from './projectsPlugin';
import { zip } from './zip';

const root = resolve(__dirname, '..');

/** The command that decides whether each project is finished. */
const goals: Record<string, string[]> = {
  'pagina-publicada': [],
  'aplicativo-consertado': ['conferencia/relatos.js'],
  'controle-de-despesas': [],
  'funcionalidade-delegada': ['conferencia/orcamento.js'],
};

function run(folder: string, files: string[]) {
  const { status } = spawnSync(process.execPath, ['--test', ...files], {
    cwd: folder,
    // Node marks nested test runs through the environment, which would hide the failures.
    env: { PATH: process.env.PATH, HOME: process.env.HOME },
    timeout: 30000,
  });
  return status === 0;
}

describe('Projetos com código inicial', () => {
  it('todo projeto tem um objetivo conferido aqui', () => {
    expect(projectNames(root).sort()).toEqual(Object.keys(goals).sort());
  });

  it.each(Object.keys(goals))('%s começa incompleto e pode ser terminado', (name) => {
    const folder = mkdtempSync(join(tmpdir(), 'projeto-'));
    try {
      cpSync(join(root, 'projetos', name), folder, { recursive: true });
      expect(run(folder, goals[name])).toBe(false);
      for (const file of readdirSync(join(folder, 'solucao')))
        cpSync(join(folder, 'solucao', file), join(folder, file), { recursive: true });
      expect(run(folder, goals[name])).toBe(true);
      if (goals[name].length) expect(run(folder, [`test/${testFile(name)}`])).toBe(true);
    } finally {
      rmSync(folder, { recursive: true, force: true });
    }
  });

  it('o pacote não leva a solução e abre em qualquer sistema', () => {
    for (const name of projectNames(root)) {
      const files = projectFiles(root, name);
      const names = files.map((file) => file.name);
      expect(names).toContain(`${name}/README.md`);
      expect(names).toContain(`${name}/package.json`);
      expect(names.filter((file) => /solucao|\.db|node_modules/.test(file))).toEqual([]);
      const data = zip(files);
      expect(data.readUInt32LE(0)).toBe(0x04034b50);
      expect(data.readUInt32LE(data.length - 22)).toBe(0x06054b50);
      expect(data.readUInt16LE(data.length - 12)).toBe(files.length);
    }
  });

  it('todo link de código inicial aponta para um projeto que existe', () => {
    const linked = JSON.stringify(roadmaps).match(/trilha\.info\/projetos\/([a-z-]+)\.zip/g) || [];
    expect([...new Set(linked)].sort()).toEqual(
      projectNames(root)
        .map((name) => `trilha.info/projetos/${name}.zip`)
        .sort(),
    );
  });
});

const testFile = (name: string) => (name === 'aplicativo-consertado' ? 'contas.js' : 'api.js');
