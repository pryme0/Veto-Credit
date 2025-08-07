import { Module, Global } from "@nestjs/common";
import { ConfigModule, ConfigService } from "@nestjs/config";
import Redis from "ioredis";

export const REDIS_CLIENT = "REDIS_CLIENT";

@Global()
@Module({
  imports: [ConfigModule],
  providers: [
    {
      provide: REDIS_CLIENT,
      useFactory: (configService: ConfigService) => {
        const redisOptions = {
          // Use localhost when connecting from host machine to Docker container
          host: configService.get("REDIS_HOST", "localhost"), // Changed from "creditveto-redis-1"
          port: parseInt(configService.get("REDIS_PORT", "6379")),
          password: configService.get("REDIS_PASSWORD") || undefined,
          db: parseInt(configService.get("REDIS_DB", "0")),
          keyPrefix: configService.get("REDIS_KEY_PREFIX", "creditveto:"),

          // Connection options
          lazyConnect: true,
          enableReadyCheck: false,
          maxRetriesPerRequest: 3,
          retryDelayOnFailover: 100,
          connectTimeout: 10000,
          commandTimeout: 5000,
          family: 4, // Force IPv4
          keepAlive: 30000,

          // Retry strategy
          // retryStrategy: (times: number) => {
          //   const delay = Math.min(times * 50, 2000);
          //   console.log(`🔄 Redis retry attempt ${times}, delay: ${delay}ms`);
          //   return delay;
          // },

          // Reconnection on failure
          reconnectOnError: (err: Error) => {
            const targetError = "READONLY";
            return err.message.includes(targetError);
          },
        };

        console.log(
          `🔗 Attempting to connect to Redis at ${redisOptions.host}:${redisOptions.port}`
        );

        const redis = new Redis(redisOptions);

        // Enhanced event listeners
        redis.on("connect", () => {
          console.log(
            `✅ Redis connected successfully to ${redisOptions.host}:${redisOptions.port}`
          );
        });

        redis.on("error", (error) => {
          console.error("❌ Redis connection error:", error.message);
          console.error("🔍 Redis error details:", {
            host: redisOptions.host,
            port: redisOptions.port,
            code: error.name || "N/A",
          });
        });

        redis.on("ready", () => {
          console.log("✅ Redis is ready for commands");
        });

        redis.on("reconnecting", (delay: number) => {
          console.log(`🔄 Redis reconnecting in ${delay}ms`);
        });

        redis.on("end", () => {
          console.log("🔌 Redis connection ended");
        });

        // Test connection on startup (optional)
        redis
          .ping()
          .then(() => {
            console.log("🏓 Redis ping successful");
          })
          .catch((error) => {
            console.error("❌ Redis ping failed:", error.message);
          });

        return redis;
      },
      inject: [ConfigService],
    },
  ],
  exports: [REDIS_CLIENT],
})
export class RedisConfig {}
