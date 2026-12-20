import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { validateEnv } from './config/env.validation';
import { DatabaseModule } from './database/database.module';
import { TrucksModule } from './modules/trucks/trucks.module';
import { BookingsModule } from './modules/bookings/bookings.module';
import { IncidentsModule } from './modules/incidents/incidents.module';
import { RescueModule } from './modules/rescue/rescue.module';
import { AuditModule } from './modules/audit/audit.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true, validate: validateEnv }),
    DatabaseModule,
    TrucksModule,
    BookingsModule,
    IncidentsModule,
    RescueModule,
    AuditModule,
  ],
})
export class AppModule {}
