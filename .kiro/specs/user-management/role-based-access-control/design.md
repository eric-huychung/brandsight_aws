# Role-Based Access Control Design

## Overview

The role-based access control system transforms BrandSight into a secure multi-tenant SaaS product using a simple two-tier permission model: **admin** (full access) and **client** (single brand access). The system leverages Clerk's metadata for permission storage and implements comprehensive security at both frontend and backend layers.

## Architecture

### Permission Model
```
User Roles:
├── admin
│   ├── Access: All brands, all features
│   ├── UI: Full dashboard + brand selector + brand analysis
│   └── Data: Unrestricted access to all brand data
└── client
    ├── Access: Single assigned brand OR AWS example data
    ├── UI: Branded report view (no brand selector, no brand analysis)
    └── Data: Restricted to assigned brand only
```

### Security Flow
```
User Request → Clerk Authentication → Permission Extraction → 
Frontend Access Control → API Request → Backend Validation → 
Data Filtering → Secure Response
```

## Implementation Status

✅ **Completed Components:**

### Frontend Access Control
- **usePermissions Hook**: Centralized permission management with Clerk integration
- **Conditional Navigation**: Brand Analysis link hidden for client users
- **Dashboard Customization**: Role-based titles, subtitles, and component visibility
- **Brand Selector Control**: Hidden for client users, visible for admins
- **Access Denied Handling**: Graceful handling of unauthorized access attempts

### Backend Security
- **Clerk Token Validation**: Comprehensive JWT validation middleware
- **Permission Middleware**: Consistent permission checking across all Lambda functions
- **Data Access Control**: Brand data filtering based on user role and assignments
- **API Security**: Proper HTTP status codes (401, 403) for permission violations
- **Error Handling**: Secure error responses without information leakage

### User Management
- **Automatic Role Assignment**: New users automatically assigned "client" role
- **Brand Assignment System**: Admin capability to assign brands to client users
- **Example Data Access**: Unassigned clients see AWS example data
- **Permission Updates**: Real-time permission changes without re-login required

## Data Architecture

### Clerk Metadata Schema
```json
{
  "publicMetadata": {
    "role": "client" | "admin",
    "assignedBrand": "string | null",
    "onboardingComplete": "boolean"
  }
}
```

### Permission Validation Flow
1. **Frontend Check**: usePermissions hook validates UI access
2. **API Request**: Clerk token included in all API calls
3. **Backend Validation**: Lambda middleware extracts and validates permissions
4. **Data Filtering**: DynamoDB queries filtered by user permissions
5. **Response Security**: Only authorized data returned to client

## Security Features

### Multi-Layer Security
- **Frontend Protection**: UI elements hidden based on permissions
- **API Security**: Backend validation prevents unauthorized access
- **Data Isolation**: User-specific data partitioning in DynamoDB
- **Token Validation**: Secure JWT validation with Clerk integration

### Permission Enforcement
- **Role-Based Access**: Admin vs client role differentiation
- **Brand Assignment**: Client users restricted to assigned brand data
- **Feature Access**: Brand Analysis restricted to admin users only
- **Data Filtering**: Automatic data filtering based on user permissions

## User Experience

### Client User Journey
1. **Sign Up**: Automatic client role assignment
2. **First Login**: AWS example dashboard immediately available
3. **Brand Assignment**: Admin assigns specific brand
4. **Branded Experience**: Dashboard shows "[BRAND] REPORT" with brand-specific data
5. **Restricted Access**: No access to Brand Analysis or other brands

### Admin User Journey
1. **Full Access**: Complete system access maintained
2. **Brand Management**: Can assign brands to client users
3. **Multi-brand View**: Access to all brand data and analytics
4. **Feature Access**: Full access to Brand Analysis and all features

## Performance Characteristics

- **Permission Check Speed**: Sub-millisecond permission validation
- **Token Validation**: Efficient Clerk JWT validation
- **Data Filtering**: Optimized DynamoDB queries with permission-based filtering
- **Real-time Updates**: Immediate permission changes without re-authentication
- **Scalability**: Supports unlimited client users with brand assignments

## Monitoring and Compliance

- **Access Logging**: Comprehensive logging of permission checks and violations
- **Security Monitoring**: Automated alerts for unauthorized access attempts
- **Audit Trail**: Complete audit trail of permission changes and assignments
- **Compliance**: GDPR-compliant data isolation and access controls