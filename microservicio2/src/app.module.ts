import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Consulta } from './entities/consulta.entity';
import { Tratamiento } from './entities/tratamiento.entity';
import { ConsultaService } from './consulta.service';
import { ConsultaController } from './consulta.controller';
import { TratamientoService } from './tratamiento.service';
import { TratamientoController } from './tratamiento.controller';
import { HealthController } from './health.controller';

function requiredEnv(name: string): string {
  const value = process.env[name];

  if (!value) {
    throw new Error(`Missing environment variable: ${name}`);
  }

  return value;
}

@Module({
  imports: [
    TypeOrmModule.forRoot({
      type: 'mysql',
      host: requiredEnv('DB_HOST'),
      port: Number(requiredEnv('DB_PORT')),
      username: requiredEnv('DB_USERNAME'),
      password: requiredEnv('DB_PASSWORD'),
      database: requiredEnv('DB_NAME'),
      entities: [Consulta, Tratamiento],
      synchronize: true,
      retryAttempts: 10,
      retryDelay: 3000,
    }),

    TypeOrmModule.forFeature([Consulta, Tratamiento]),
  ],

  controllers: [ConsultaController, TratamientoController, HealthController],
  providers: [ConsultaService, TratamientoService],
})
export class AppModule {}