
import "server-only";

import { Pool } from "pg";
import { createDatabaseConnector } from "@aws-amplifygen3/db-js";

let poolPromise: Promise<Pool> | undefined;

export async function getAdminDatabasePool(): Promise<Pool> {
  if (!poolPromise) {
    const connector = createDatabaseConnector();

    poolPromise = connector.pgConfig().then((config) => {
      const pool = new Pool({
        ...config,
        max: 2,
        idleTimeoutMillis: 10000,
        connectionTimeoutMillis: 10000,
      });

      return pool;
    });

    poolPromise.catch(() => {
      poolPromise = undefined;
    });
  }

  return poolPromise;
}
