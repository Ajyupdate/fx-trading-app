# FX Trading App API

A production-grade FX trading application built with NestJS, featuring wallet management, currency conversion, and comprehensive transaction history.

## 🚀 Features

- **User Authentication**: Registration with email verification, JWT-based authentication
- **Wallet Management**: Multi-currency wallet with atomic operations
- **FX Trading**: Real-time currency conversion with NGN-based trading
- **Transaction History**: Comprehensive transaction tracking with pagination
- **Rate Caching**: Redis-based FX rate caching with 10-minute TTL
- **API Documentation**: Complete Swagger/OpenAPI documentation
- **Security**: Pessimistic locking, input validation, error handling

## 🛠 Tech Stack

- **Framework**: NestJS (TypeScript)
- **Database**: MySQL with TypeORM
- **Cache**: Redis for FX rates
- **Mail**: Nodemailer with SMTP
- **Auth**: JWT (access tokens)
- **FX API**: ExchangeRate-API.com
- **Docs**: Swagger (OpenAPI 3.0)

## 📋 Prerequisites

- Node.js (v18+)
- MySQL (v8.0+)
- Redis (v6.0+)
- npm or yarn

## 🚀 Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd fx-trading-app
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Environment configuration**
   ```bash
   cp .env.example .env
   # Edit .env with your configuration
   ```

4. **Database setup**
   ```bash
   # Create MySQL database
   mysql -u root -p
   CREATE DATABASE fx_trading_app;
   ```

5. **Run migrations**
   ```bash
   npm run migration:run
   ```

6. **Start the application**
   ```bash
   # Development
   npm run start:dev
   
   # Production
   npm run build
   npm run start:prod
   ```

## 📡 API Endpoints

### Authentication (`/auth`)

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/auth/register` | Register new user (sends OTP) |
| POST | `/auth/verify` | Verify email with OTP |
| POST | `/auth/login` | Login and get JWT token |

### Wallet (`/wallet`) - 🔒 Protected

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/wallet` | Get all wallet balances |
| POST | `/wallet/fund` | Fund wallet with currency |
| POST | `/wallet/convert` | Convert between currencies |
| POST | `/wallet/trade` | Trade currencies (NGN required) |

### FX Rates (`/fx`)

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/fx/rates` | Get current FX rates |

### Transactions (`/transactions`) - 🔒 Protected

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/transactions` | Get transaction history (paginated) |
| GET | `/transactions/:reference` | Get transaction by reference |

## 🔒 Authentication

All protected endpoints require a JWT token in the Authorization header:

```
Authorization: Bearer <your-jwt-token>
```

## 📊 API Documentation

Once the application is running, visit:
- **Swagger UI**: `http://localhost:3000/api/docs`
- **API JSON**: `http://localhost:3000/api/docs-json`

## 🏗 Architecture Decisions

### Why MySQL?
- **ACID Compliance**: Critical for financial transactions
- **Proven Reliability**: Battle-tested for financial applications
- **Strong Consistency**: Essential for wallet operations

### Why Redis for FX Rates?
- **Performance**: Sub-millisecond response times
- **TTL Control**: Automatic expiration of stale rates
- **Reduced API Calls**: Cost optimization for external FX API

### Why Pessimistic Locking?
- **Race Condition Prevention**: Eliminates double-spending
- **Financial Safety**: Ensures data integrity
- **Database-Level Guarantees**: Reliable across concurrent operations

### Why DECIMAL over FLOAT?
- **Precision**: Exact decimal arithmetic for money
- **No Rounding Errors**: Prevents financial discrepancies
- **Industry Standard**: Compliance with financial regulations

## 🎯 Key Features

### Atomic Wallet Operations
All wallet operations use database transactions with pessimistic locking:
```typescript
// Example: Currency conversion
await queryRunner.startTransaction();
try {
  // Lock source balance
  const sourceBalance = await queryRunner.manager.findOne(WalletBalance, {
    where: { userId, currency: fromCurrency },
    lock: { mode: 'pessimistic_write' },
  });
  
  // Validate and deduct
  // Credit target balance
  // Record transaction
  
  await queryRunner.commitTransaction();
} catch (error) {
  await queryRunner.rollbackTransaction();
  throw error;
}
```

### FX Rate Caching
- **Cache Key**: `fx_rate:{base_currency}`
- **TTL**: 10 minutes
- **Fallback**: Last known cached rate on API failure
- **Retry Logic**: Single retry attempt before fallback

### Transaction Idempotency
- **Unique Reference**: UUID generated for each transaction
- **Prevention**: Duplicate transaction protection
- **Audit Trail**: Complete transaction history

## 🧪 Testing

```bash
# Unit tests
npm run test

# Test coverage
npm run test:cov

# E2E tests
npm run test:e2e
```

## 📝 Environment Variables

```env
# Database
DATABASE_HOST=localhost
DATABASE_PORT=3306
DATABASE_USER=root
DATABASE_PASSWORD=your_password
DATABASE_NAME=fx_trading_app

# Redis
REDIS_HOST=localhost
REDIS_PORT=6379

# JWT
JWT_SECRET=your-super-secret-jwt-key
JWT_EXPIRES_IN=1h

# Mail
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-password

# FX API
FX_API_KEY=your-exchangerate-api-key
FX_API_BASE_URL=https://v6.exchangerate-api.com/v6

# CORS (optional)
ALLOWED_ORIGINS=http://localhost:3000,http://localhost:3001
```

## 🚀 Deployment

### Docker Deployment
```bash
# Build image
docker build -t fx-trading-app .

# Run container
docker run -p 3000:3000 --env-file .env fx-trading-app
```

### Production Considerations
- Use environment variables for all configuration
- Enable SSL/TLS for production
- Configure reverse proxy (nginx/Apache)
- Set up database backups
- Monitor Redis memory usage
- Implement rate limiting

## 📈 Monitoring & Logging

- **Structured Logging**: JSON format with timestamps
- **Error Tracking**: Comprehensive error responses
- **Performance Metrics**: Request/response timing
- **Health Checks**: Database and Redis connectivity

## 🤝 Contributing

1. Fork the repository
2. Create feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🆘 Support

For support and questions:
- Create an issue in the repository
- Check the API documentation at `/api/docs`
- Review the environment configuration

## 🎯 Assumptions & Limitations

### FX Rates
- **Supported Currencies**: NGN, USD, EUR, GBP, CAD, JPY
- **Update Frequency**: Cached for 10 minutes
- **Fallback**: Uses last known rate on API failure

### Trading Rules
- **NGN Requirement**: At least one side of trade must be NGN
- **Minimum Amount**: 0.01 units
- **Precision**: 6 decimal places for all amounts

### Wallet Operations
- **Atomic**: All operations are transactional
- **Locking**: Pessimistic locking prevents race conditions
- **Validation**: Comprehensive input validation

---

**Built with ❤️ using NestJS**
