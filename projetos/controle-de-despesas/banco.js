import { DatabaseSync } from 'node:sqlite';

/** `:memory:` cria um banco novo a cada teste. O servidor usa um arquivo. */
export function abrirBanco(arquivo = ':memory:') {
  const banco = new DatabaseSync(arquivo);
  banco.exec(`
    PRAGMA foreign_keys = ON;
    CREATE TABLE IF NOT EXISTS pessoas (
      id INTEGER PRIMARY KEY,
      email TEXT NOT NULL UNIQUE,
      hash TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS despesas (
      id INTEGER PRIMARY KEY,
      pessoa_id INTEGER NOT NULL REFERENCES pessoas(id),
      descricao TEXT NOT NULL,
      centavos INTEGER NOT NULL CHECK (centavos > 0),
      data TEXT NOT NULL
    );
  `);
  return banco;
}
