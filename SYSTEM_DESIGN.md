# 🏗️ Credit Veto System Design

## Architecture Overview

Credit Veto follows a **modular monolith** architecture pattern, providing the benefits of microservices (modularity, clear boundaries) while maintaining the simplicity of a single deployment unit.

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Frontend      │    │    Backend      │    │   External      │
│   (Next.js)     │◄──►│   (NestJS)      │◄──►│   Services      │
│                 │    │                 │    │                 │
│ - React App     │    │ - Auth Module   │    │ - OpenAI API    │
│ - TypeScript    │    │ - Users Module  │    │ - Credit APIs   │
│ - Tailwind CSS  │    │ - Credit Module │    │ - PDF Services  │
│ - WebSockets    │    │ - Disputes      │    │                 │
│                 │    │ - AI Module     │    │                 │
└─────────────────┘    └─────────────────┘    └─────────────────┘
         │                       │                       │
         │                       │                       │
         ▼                       ▼                       ▼
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   PostgreSQL    │    │     Redis       │    │   File Storage  │
│   Database      │    │     Cache       │    │   (PDFs)        │
│                 │    │                 │    │                 │
│ - Users         │    │ - Sessions      │    │ - Dispute       │
│ - Credit Data   │    │ - Rate Limiting │    │   Letters       │
│ - Disputes      │    │ - Caching       │    │ - Reports       │
│ - Audit Logs    │    │ - WebSocket     │    │                 │
│                 │    │   Connections   │    │                 │
└─────────────────┘    └─────────────────┘    └─────────────────┘
```

## 🔐 Authentication & Token Flow

### JWT Token Structure
```typescript
// Access Token (15 min expiry)
{
  "sub": "user_id",
  "email": "user@example.com",
  "role": "user|admin",
  "iat": 1234567890,
  "exp": 1234567890 + 900 // 15 minutes
}

// Refresh Token (7 days expiry)
{
  "sub": "user_id",
  "tokenId": "unique_refresh_token_id",
  "iat": 1234567890,
  "exp": 1234567890 + 604800 // 7 days
}
```

### Authentication Flow
```
1. User Login
   ┌─────────────┐    ┌─────────────┐    ┌─────────────┐
   │   Frontend  │───►│   Backend   │───►│  Database   │
   │             │    │             │    │             │
   │ POST /login │    │ Validate    │    │ Check User  │
   │             │    │ Credentials │    │ Credentials │
   └─────────────┘    └─────────────┘    └─────────────┘
           │                   │                   │
           │                   ▼                   │
           │            ┌─────────────┐            │
           │            │   Generate  │            │
           │            │   Tokens    │            │
           │            └─────────────┘            │
           │                   │                   │
           │                   ▼                   │
           │            ┌─────────────┐            │
           │            │    Redis    │            │
           │            │ Store Token │            │
           │            └─────────────┘            │
           │                   │                   │
           ▼                   ▼                   ▼
   ┌─────────────┐    ┌─────────────┐    ┌─────────────┐
   │   Frontend  │    │   Backend   │    │  Database   │
   │             │    │             │    │             │
   │ Store Tokens│    │ Return JWT  │    │ Log Login   │
   │             │    │             │    │             │
   └─────────────┘    └─────────────┘    └─────────────┘

2. Token Refresh
   ┌─────────────┐    ┌─────────────┐    ┌─────────────┐
   │   Frontend  │───►│   Backend   │───►│    Redis    │
   │             │    │             │    │             │
   │ POST /refresh│   │ Validate    │    │ Check Token │
   │             │    │ Refresh     │    │ Exists      │
   └─────────────┘    └─────────────┘    └─────────────┘
           │                   │                   │
           │                   ▼                   │
           │            ┌─────────────┐            │
           │            │   Generate  │            │
           │            │ New Tokens  │            │
           │            └─────────────┘            │
           │                   │                   │
           │                   ▼                   │
           │            ┌─────────────┐            │
           │            │    Redis    │            │
           │            │ Invalidate  │            │
           │            │ Old Token   │            │
           │            └─────────────┘            │
           │                   │                   │
           ▼                   ▼                   ▼
   ┌─────────────┐    ┌─────────────┐    ┌─────────────┐
   │   Frontend  │    │   Backend   │    │    Redis    │
   │             │    │             │    │             │
   │ Update      │    │ Return New  │    │ Store New   │
   │ Tokens      │    │ Tokens      │    │ Token       │
   └─────────────┘    └─────────────┘    └─────────────┘
```

### Manual Token Regeneration
The `/auth/regenerate-token` endpoint allows users to manually regenerate their refresh token, useful for security purposes or when tokens are compromised.

## 📊 Credit Data Mock Strategy

### Credit Provider Adapter Pattern
```typescript
interface CreditProvider {
  getCreditProfile(userId: string): Promise<CreditProfile>;
  getCreditAccounts(userId: string): Promise<CreditAccount[]>;
  getCreditScore(userId: string): Promise<number>;
}

class MockCreditProvider implements CreditProvider {
  // Mock implementation with realistic data
}

class ArrayCreditProvider implements CreditProvider {
  // Real Array API integration
}
```

### Mock Data Structure
```typescript
interface CreditProfile {
  userId: string;
  creditScore: number;
  reportDate: Date;
  totalAccounts: number;
  openAccounts: number;
  totalBalance: number;
  paymentHistory: PaymentHistory[];
}

interface CreditAccount {
  id: string;
  accountType: 'credit_card' | 'loan' | 'mortgage';
  accountName: string;
  balance: number;
  limit: number;
  status: 'open' | 'closed' | 'delinquent';
  paymentHistory: PaymentHistory[];
}
```

### Realistic Mock Data Generation
- Credit scores: 580-850 (normal distribution)
- Account types: Credit cards (60%), Loans (30%), Mortgages (10%)
- Balance ranges: $0-$50,000 for credit cards, $1,000-$500,000 for loans
- Payment history: 24 months of payment data with realistic patterns

## 🔄 Dispute Status Handling

### Dispute Lifecycle
```
┌─────────────┐    ┌─────────────┐    ┌─────────────┐    ┌─────────────┐
│   PENDING   │───►│  SUBMITTED  │───►│UNDER_REVIEW │───►│  RESOLVED   │
│             │    │             │    │             │    │             │
│ User creates│    │ User submits│    │ Admin reviews│   │ Admin makes │
│ dispute     │    │ dispute     │    │ dispute      │   │ decision    │
└─────────────┘    └─────────────┘    └─────────────┘    └─────────────┘
       │                   │                   │                   │
       ▼                   ▼                   ▼                   ▼
┌─────────────┐    ┌─────────────┐    ┌─────────────┐    ┌─────────────┐
│   REJECTED  │    │   REJECTED  │    │   REJECTED  │    │   REJECTED  │
│             │    │             │    │             │    │             │
│ Admin rejects│   │ Admin rejects│   │ Admin rejects│   │ Admin rejects│
│ immediately │   │ after review │   │ during review│   │ after review │
└─────────────┘    └─────────────┘    └─────────────┘    └─────────────┘
```

### Status Transitions
```typescript
const DISPUTE_STATUS_TRANSITIONS = {
  PENDING: ['SUBMITTED', 'REJECTED'],
  SUBMITTED: ['UNDER_REVIEW', 'REJECTED'],
  UNDER_REVIEW: ['RESOLVED', 'REJECTED'],
  RESOLVED: [], // Terminal state
  REJECTED: []  // Terminal state
};
```

### Real-time Updates
WebSocket connections provide real-time dispute status updates:
```typescript
// WebSocket events
interface DisputeUpdateEvent {
  type: 'DISPUTE_STATUS_CHANGED';
  disputeId: string;
  newStatus: DisputeStatus;
  updatedAt: Date;
  updatedBy: string;
}
```

## 🤖 AI Integration Strategy

### OpenAI Integration with Fallback
```typescript
class AIService {
  async generateDisputeLetter(prompt: string, disputeData: DisputeData): Promise<string> {
    try {
      // Try OpenAI API first
      return await this.openAIGenerate(prompt, disputeData);
    } catch (error) {
      // Fallback to mock response
      return await this.mockGenerate(prompt, disputeData);
    }
  }
}
```

### Prompt Engineering
```typescript
const DISPUTE_LETTER_PROMPT = `
You are a professional credit dispute specialist. Generate a formal dispute letter based on the following information:

Dispute Type: ${disputeType}
Account Information: ${accountInfo}
Reason for Dispute: ${reason}
Supporting Evidence: ${evidence}

Generate a professional, legally-sound dispute letter that:
1. Clearly identifies the disputed item
2. Explains the reason for the dispute
3. Requests investigation and correction
4. Maintains a professional tone
5. Includes all necessary contact information

Format the letter as a formal business letter.
`;
```

### Mock AI Response Strategy
When OpenAI is unavailable, the system generates realistic dispute letters using templates and contextual data:
```typescript
class MockAIService {
  generateLetter(prompt: string, disputeData: DisputeData): string {
    const template = this.selectTemplate(disputeData.type);
    return this.fillTemplate(template, disputeData);
  }
}
```

## 🐳 Docker Architecture

### Container Structure
```yaml
services:
  frontend:
    build: ./frontend
    ports: ["3000:3000"]
    depends_on: [backend]
    
  backend:
    build: ./backend
    ports: ["3001:3001"]
    depends_on: [postgres, redis]
    
  postgres:
    image: postgres:15
    environment:
      POSTGRES_DB: creditveto
      POSTGRES_USER: postgres
      POSTGRES_PASSWORD: password
    volumes:
      - postgres_data:/var/lib/postgresql/data
      
  redis:
    image: redis:7-alpine
    ports: ["6379:6379"]
    volumes:
      - redis_data:/data
```

### Environment Configuration
```bash
# Database
DATABASE_URL=postgresql://postgres:password@postgres:5432/creditveto
REDIS_URL=redis://redis:6379

# JWT
JWT_SECRET=your-super-secret-jwt-key
JWT_REFRESH_SECRET=your-super-secret-refresh-key

# OpenAI
OPENAI_API_KEY=your-openai-api-key

# App
NODE_ENV=production
PORT=3001
FRONTEND_URL=http://localhost:3000
```

## 🔒 Security Considerations

### Authentication Security
- JWT tokens with short expiry (15 min access, 7 days refresh)
- Refresh token rotation on each use
- Secure token storage in Redis with TTL
- Password hashing with bcrypt (cost factor 12)

### API Security
- CORS configuration for frontend domain
- Rate limiting (100 requests per minute per IP)
- Input validation and sanitization
- Role-based access control middleware

### Data Security
- Database connection encryption
- Sensitive data encryption at rest
- Audit logging for all critical operations
- Secure environment variable management

## 📈 Performance Optimizations

### Caching Strategy
```typescript
// Redis caching layers
const CACHE_KEYS = {
  USER_PROFILE: 'user:profile:${userId}',
  CREDIT_DATA: 'credit:profile:${userId}',
  DISPUTE_HISTORY: 'disputes:history:${userId}',
  AI_RESPONSES: 'ai:response:${hash}'
};

const CACHE_TTL = {
  USER_PROFILE: 3600,    // 1 hour
  CREDIT_DATA: 1800,     // 30 minutes
  DISPUTE_HISTORY: 900,  // 15 minutes
  AI_RESPONSES: 86400    // 24 hours
};
```

### Database Optimization
- Connection pooling (max 20 connections)
- Indexed queries on frequently accessed fields
- Pagination for large result sets
- Efficient joins and query optimization

### Frontend Optimization
- Code splitting by route
- Image optimization and lazy loading
- Service worker for caching
- Bundle analysis and optimization

## 🔄 Scalability Considerations

### Horizontal Scaling
- Stateless backend design
- Redis for session sharing
- Load balancer ready architecture
- Database read replicas support

### Vertical Scaling
- Resource monitoring and alerting
- Auto-scaling based on CPU/memory usage
- Graceful degradation under load
- Circuit breaker pattern for external APIs

This architecture provides a solid foundation for the Credit Veto platform, ensuring security, performance, and scalability while maintaining clean code organization and modularity. 