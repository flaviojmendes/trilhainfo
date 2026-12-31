import { existsSync, readdirSync, readFileSync } from 'fs';
import { join, resolve } from 'path';
import { Plugin } from 'vite';
import { zip, ZipEntry } from './zip';

/** Kept in the repository to prove the project can be finished; never sent to the learner. */
const hidden = ['solucao', 'node_modules'];

export const projectNames = (root: string) =>
  readdirSync(join(root, 'projetos'), { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name);

export function projectFiles(root: string, project: string, folder = ''): ZipEntry[] {
  return readdirSync(join(root, 'projetos', project, folder), { withFileTypes: true })
    .filter((entry) => !hidden.includes(entry.name) && !/\.db(-|$)/.test(entry.name))
    .sort((a, b) => (a.name < b.name ? -1 : 1))
    .flatMap((entry) => {
      const path = folder ? `${folder}/${entry.name}` : entry.name;
      if (entry.isDirectory()) return projectFiles(root, project, path);
      return [
        {
          name: `${project}/${path}`,
          data: readFileSync(join(root, 'projetos', project, path)),
        },
      ];
    });
}

/** Serves each folder of `projetos/` as `/projetos/<name>.zip`. */
export function projectsPlugin(): Plugin {
  let root = process.cwd();
  return {
    name: 'trilha-projects',
    configResolved(config) {
      root = resolve(config.root);
    },
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const name = /^\/projetos\/([a-z-]+)\.zip$/.exec((req.url || '').split('?')[0])?.[1];
        if (!name || !existsSync(join(root, 'projetos', name))) return next();
        res.setHeader('Content-Type', 'application/zip');
        res.end(zip(projectFiles(root, name)));
      });
    },
    generateBundle() {
      projectNames(root).forEach((name) =>
        this.emitFile({
          type: 'asset',
          fileName: `projetos/${name}.zip`,
          source: zip(projectFiles(root, name)),
        }),
      );
    },
  };
}
