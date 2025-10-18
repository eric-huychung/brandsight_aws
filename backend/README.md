# Backend - Serverless Python API

Serverless backend with 8 AWS Lambda functions, DynamoDB, API Gateway, and Bedrock AI integration.

## 🏗️ Architecture

```
Frontend → API Gateway → Lambda Functions → DynamoDB/S3
                      ↓
              Amazon Bedrock (Claude AI)
```

### Core Services (8 Lambda Functions)

1. **Brand Analyzer** - AI-powered competitive analysis
2. **Mentions Tracker** - Brand monitoring and sentiment analysis
3. **Website Analyzer** - Crawlability and SEO analysis
4. **PDF Report Generator** - Automated report creation
5. **Admin Analytics** - System-wide analytics dashboard
6. **Client Analytics** - Brand-specific analytics
7. **User Management** - User and permission management
8. **Access Request Handler** - User access workflow

## 📚 API Endpoints

### Core Analysis

- `POST /brand-analyzer` - Generate competitive analysis reports
- `POST /website-analyzer` - Analyze website crawlability
- `POST /mentions-tracker` - Track and analyze brand mentions
- `POST /pdf-reports` - Generate PDF reports

### Analytics & Management

- `POST /admin-analytics` - System-wide analytics (admin only)
- `POST /client-analytics` - Brand-specific analytics
- `GET/POST /user-management` - User and brand management
- `POST /access-requests` - Handle user access requests

## 🚀 Deployment

**Note**: This backend requires AWS deployment and cannot be run locally due to dependencies on AWS services (Bedrock, DynamoDB, etc.).

### Prerequisites

- AWS CLI configured with appropriate permissions
- Python 3.11+

### Deploy Infrastructure

```bash
cd backend

# Deploy DynamoDB tables
python scripts/deploy_tables.py --environment dev

# Build and deploy Lambda functions
python scripts/build_lambda.py --all
python scripts/deploy_lambda.py --all

# Deploy API Gateway
python scripts/deploy_api.py --environment dev
```

## 📁 Project Structure

```
backend/
├── lambda/
│   ├── functions/           # 8 Lambda function implementations
│   └── shared/              # Shared utilities and services
├── api/                     # API Gateway CloudFormation templates
├── storage/                 # DynamoDB table definitions
├── scripts/                 # Deployment automation scripts
└── tests/                   # Test suite
```

## 🔐 Security

- **JWT Authentication** - Clerk token validation
- **Role-Based Access** - Admin/client permissions
- **Input Validation** - Pydantic models
- **IAM Roles** - Least privilege principle

## 🧪 Testing

```bash
# Run test suite
python tests/run_tests.py

# Run with coverage
pytest tests/ --cov=lambda --cov-report=term-missing
```

## 🔍 Monitoring

Access logs via AWS Console → CloudWatch → Log Groups or:

```bash
# View function logs
aws logs tail /aws/lambda/[function-name] --follow

# Check function status
aws lambda get-function --function-name [function-name]
```