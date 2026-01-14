import { Module } from '@nestjs/common';
import { DbResultService } from './db-result.service';
import { DatabaseErrorFactory } from './database-error.factory';
import { PostgresConflictMapper } from './mappers/postgres-conflict.mapper';
import { ConnectionMapper } from './mappers/connection.mapper';

@Module({
  providers: [
    DbResultService,
    DatabaseErrorFactory,
    PostgresConflictMapper,
    ConnectionMapper,
    // Register Strategies
    {
      provide: 'ERROR_MAPPERS',
      useFactory: (
        postgresMapper: PostgresConflictMapper,
        connectionMapper: ConnectionMapper,
      ) => [postgresMapper, connectionMapper],
      inject: [PostgresConflictMapper, ConnectionMapper],
    },
  ],
  exports: [DbResultService], // We only need to export the wrapper
})
export class DbErrorModule {}
