# BrandSight Architecture

```mermaid
graph LR
    User --> Frontend
    Frontend --> API
    API --> Lambda
    Lambda --> AI[Bedrock AI]
    Lambda --> DB[(DynamoDB)]
    Lambda --> S3

    Frontend[Next.js<br/>Vercel]
    API[API Gateway]
    Lambda[8 Functions]
```
