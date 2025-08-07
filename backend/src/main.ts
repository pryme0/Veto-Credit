import { NestFactory } from "@nestjs/core";
import { ValidationPipe } from "@nestjs/common";
import { SwaggerModule, DocumentBuilder } from "@nestjs/swagger";
import { AppModule } from "./app.module";
import * as compression from "compression";
import helmet from "helmet";
import * as express from "express";

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const port = process.env.PORT || 3001;

  app.use(express.json());

  // CORS configuration - MOVE THIS BEFORE HELMET
  const corsOrigins = process.env.CORS_ORIGIN?.split(",") || [
    "http://localhost:3000",
    "http://localhost:3001",
    "http://127.0.0.1:3000",
    "http://127.0.0.1:3001",
  ];

  app.enableCors({
    origin: (origin, callback) => {
      // Allow requests with no origin (like mobile apps or curl requests)
      if (!origin) return callback(null, true);

      if (corsOrigins.includes(origin)) {
        return callback(null, true);
      }

      // In development, be more permissive
      if (process.env.NODE_ENV !== "production") {
        return callback(null, true);
      }

      return callback(new Error("Not allowed by CORS"));
    },
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"],
    allowedHeaders: [
      "Content-Type",
      "Authorization",
      "X-Requested-With",
      "Accept",
      "Origin",
      "Access-Control-Request-Method",
      "Access-Control-Request-Headers",
      "X-Auth-Token",
      "Cache-Control",
      "Pragma",
    ],
    exposedHeaders: [
      "Content-Length",
      "X-Foo",
      "X-Bar",
      "Authorization",
      "Content-Type",
    ],
    maxAge: 86400, // 24 hours
    preflightContinue: false,
    optionsSuccessStatus: 204,
  });

  // Security middleware with updated Helmet configuration for CORS
  app.use(
    helmet({
      // Content Security Policy - relaxed for development
      contentSecurityPolicy:
        process.env.NODE_ENV === "production"
          ? {
              directives: {
                defaultSrc: ["'self'"],
                styleSrc: ["'self'", "'unsafe-inline'"],
                scriptSrc: ["'self'"],
                imgSrc: ["'self'", "data:", "https:"],
                connectSrc: ["'self'", ...corsOrigins],
                fontSrc: ["'self'"],
                objectSrc: ["'none'"],
                mediaSrc: ["'self'"],
                frameSrc: ["'none'"],
              },
            }
          : false, // Disable CSP in development

      // Cross Origin Embedder Policy
      crossOriginEmbedderPolicy: false,

      // Cross Origin Resource Policy - important for CORS
      crossOriginResourcePolicy: {
        policy: "cross-origin",
      },

      // DNS Prefetch Control
      dnsPrefetchControl: {
        allow: false,
      },

      // Frame guard
      frameguard: {
        action: "deny",
      },

      // Hide powered by header
      hidePoweredBy: true,

      // HTTP Strict Transport Security - disabled in development
      hsts:
        process.env.NODE_ENV === "production"
          ? {
              maxAge: 31536000,
              includeSubDomains: true,
              preload: true,
            }
          : false,

      // IE No Open
      ieNoOpen: true,

      // No Sniff
      noSniff: true,

      // Origin Agent Cluster
      originAgentCluster: true,

      // Permitted Cross Domain Policies
      permittedCrossDomainPolicies: false,

      // Referrer Policy
      referrerPolicy: {
        policy: ["no-referrer"],
      },

      // X-XSS-Protection
      xssFilter: true,
    })
  );

  app.use(compression());

  // Global validation pipe
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      disableErrorMessages: process.env.NODE_ENV === "production",
      transformOptions: {
        enableImplicitConversion: true,
      },
      // Custom error message format
      exceptionFactory: (errors) => {
        const result = errors.map((error) => ({
          property: error.property,
          value: error.value,
          constraints: error.constraints,
        }));
        return new Error(JSON.stringify(result));
      },
    })
  );

  // Global prefix
  app.setGlobalPrefix("api/v1");

  // Swagger documentation (only in development)
  if (process.env.NODE_ENV !== "production") {
    const config = new DocumentBuilder()
      .setTitle("Credit Veto API")
      .setDescription("Credit Dispute Management Platform API")
      .setVersion("1.0")
      .addServer("http://localhost:3001", "Development server")
      .addServer("https://api.creditveto.com", "Production server")
      .addBearerAuth({
        type: "http",
        scheme: "bearer",
        bearerFormat: "JWT",
        name: "JWT",
        description: "Enter JWT token",
        in: "header",
      })
      .addTag("auth", "Authentication endpoints")
      .addTag("users", "User management endpoints")
      .addTag("credit", "Credit profile endpoints")
      .addTag("disputes", "Dispute management endpoints")
      .addTag("ai", "AI integration endpoints")
      .build();

    const document = SwaggerModule.createDocument(app, config);
    SwaggerModule.setup("api/docs", app, document, {
      swaggerOptions: {
        persistAuthorization: true,
      },
      customSiteTitle: "Credit Veto API Documentation",
    });

    console.log(`📚 API Documentation: http://localhost:${port}/api/docs`);
  }

  // Graceful shutdown
  process.on("SIGTERM", () => {
    console.log("SIGTERM received, shutting down gracefully");
    app.close();
  });

  process.on("SIGINT", () => {
    console.log("SIGINT received, shutting down gracefully");
    app.close();
  });

  await app.listen(port);

  console.log(`🚀 Credit Veto API is running on: http://localhost:${port}`);
  console.log(`🛡️  Security: Helmet configured`);
  console.log(`🗜️  Compression: Enabled`);
  console.log(`🌐 CORS: Configured for origins: ${corsOrigins.join(", ")}`);
  console.log(`📡 Available at: http://localhost:${port}/api/v1`);
  console.log(
    `🏥 Health check: http://localhost:${port}/api/v1/health (if implemented)`
  );
}

bootstrap().catch((error) => {
  console.error("Failed to start application:", error);
  process.exit(1);
});
