import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { TypeOrmModule } from "@nestjs/typeorm";
import { ThrottlerModule } from "@nestjs/throttler";
import { AuthModule } from "./auth/auth.module";
import { UsersModule } from "./users/users.module";
import { CreditModule } from "./credit/credit.module";
import { DisputesModule } from "./disputes/disputes.module";
import { AiModule } from "./ai/ai.module";
import { WebsocketModule } from "./websocket/websocket.module";
import { RedisConfig } from "./common/config/redis.config";
import { AppDataSource } from "./common/config/database.config"; // path to your data source

@Module({
  imports: [
    // Configuration
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: [".env", ".env.local"],
    }),

    // Rate limiting
    // Rate limiting
    ThrottlerModule.forRoot([
      {
        ttl: 60000, // 1 minute
        limit: 100, // 100 requests per minute
      },
    ]),

    // TypeORM connection using AppDataSource options
    TypeOrmModule.forRoot({
      ...AppDataSource.options,
    }),

    // Redis
    RedisConfig,

    // Feature modules
    AuthModule,
    UsersModule,
    CreditModule,
    DisputesModule,
    AiModule,
    WebsocketModule,
  ],
})
export class AppModule {}
