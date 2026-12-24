/**
 * Declaração mínima do sql.js (SQLite compilado para WebAssembly), restrita à API usada pelo
 * SQL Playground do Engineering Playground e pelo SQL Studio do Professional Tools. Evita depender de @types/sql.js + @types/emscripten.
 */
declare module 'sql.js' {
  export type SqlValue = number | string | Uint8Array | null;

  export interface Statement {
    step(): boolean;
    get(): SqlValue[];
    getColumnNames(): string[];
    getSQL(): string;
    run(params?: SqlValue[]): void;
    free(): boolean;
  }

  export interface StatementIterator extends IterableIterator<Statement> {
    getRemainingSQL(): string;
  }

  export interface Database {
    exec(sql: string): { columns: string[]; values: SqlValue[][] }[];
    run(sql: string): Database;
    iterateStatements(sql: string): StatementIterator;
    prepare(sql: string): Statement;
    getRowsModified(): number;
    export(): Uint8Array;
    close(): void;
  }

  export interface SqlJsStatic {
    Database: new (data?: ArrayLike<number> | null) => Database;
  }

  export default function initSqlJs(config?: { locateFile?: (file: string) => string }): Promise<SqlJsStatic>;
}
