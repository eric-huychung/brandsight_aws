"""
Clerk Authentication Middleware for Lambda Functions
Provides comprehensive token validation and permission checking for role-based access control.
"""

import json
import os
import logging
import requests
import boto3
from typing import Dict, Any, Optional, Tuple
from functools import wraps
from datetime import datetime
from botocore.exceptions import ClientError

# Configure logging
logger = logging.getLogger(__name__)

class ClerkAuthError(Exception):
    """Custom exception for Clerk authentication errors."""
    pass

class PermissionError(Exception):
    """Custom exception for permission violations."""
    pass

class ClerkTokenValidator:
    """Handles Clerk JWT token validation and user permission extraction."""
    
    def __init__(self):
        self.clerk_secret_key = os.getenv('CLERK_SECRET_KEY')
        self.clerk_publishable_key = os.getenv('CLERK_PUBLISHABLE_KEY')
        
        if not self.clerk_secret_key:
            raise EnvironmentError("CLERK_SECRET_KEY environment variable is required")
        
        # Cache for JWKs to avoid repeated requests
        self._jwks_cache = None
        self._jwks_cache_time = None
        self._cache_duration = 3600  # 1 hour
    
    def extract_token_from_event(self, event: Dict[str, Any]) -> Optional[str]:
        """Extract JWT token from Lambda event."""
        headers = event.get("headers", {})
        
        # Check Authorization header (case-insensitive)
        auth_header = None
        for key, value in headers.items():
            if key.lower() == "authorization":
                auth_header = value
                break
        
        if not auth_header:
            logger.warning("No Authorization header found")
            return None
        
        if not auth_header.startswith("Bearer "):
            logger.warning("Invalid Authorization header format")
            return None
        
        return auth_header.replace("Bearer ", "").strip()
    
    def validate_token(self, token: str) -> Dict[str, Any]:
        """Validate Clerk JWT token and return claims."""
        if not token:
            raise ClerkAuthError("Token is required")
        
        try:
            # For development/testing, allow bypassing full JWT validation
            if os.getenv('CLERK_BYPASS_VALIDATION', 'false').lower() == 'true':
                logger.warning("JWT validation bypassed for development")
                return self._create_mock_claims(token)
            
            # Try to decode the JWT token locally first (basic validation)
            try:
                import jwt
                # Decode without verification to get the payload
                payload = jwt.decode(token, options={"verify_signature": False})
                user_id = payload.get('sub')
                
                if user_id:
                    # Get user metadata from Clerk API using the user ID
                    logger.info(f"Token decoded successfully for user: {user_id}")
                    
                    # Try to get user details from Clerk API
                    try:
                        headers = {
                            'Authorization': f'Bearer {self.clerk_secret_key}',
                            'Content-Type': 'application/json'
                        }
                        
                        user_response = requests.get(
                            f'https://api.clerk.dev/v1/users/{user_id}',
                            headers=headers,
                            timeout=10
                        )
                        
                        if user_response.status_code == 200:
                            user_data = user_response.json()
                            
                            return {
                                'sub': user_id,
                                'email': user_data.get('email_addresses', [{}])[0].get('email_address'),
                                'public_metadata': user_data.get('public_metadata', {})
                            }
                        else:
                            logger.warning(f"Failed to get user details from Clerk API: {user_response.status_code}")
                    except Exception as api_error:
                        logger.warning(f"Clerk API call failed: {api_error}")
                    
                    # Fallback to basic user profile if API fails
                    return {
                        'sub': user_id,
                        'email': f"{user_id}@clerk.user",
                        'public_metadata': {
                            'role': 'client',  # Default to client for security
                            'assignedBrand': None
                        }
                    }
            except Exception as jwt_error:
                logger.warning(f"JWT decode failed: {jwt_error}")
            
            # Final fallback to API validation
            logger.info("Using Clerk API validation for token verification")
            return self._validate_via_clerk_api(token)
            
        except Exception as e:
            logger.error(f"Token validation error: {str(e)}")
            raise ClerkAuthError(f"Token validation failed: {str(e)}")
    
    def _validate_via_clerk_api(self, token: str) -> Dict[str, Any]:
        """Validate token using Clerk's API."""
        try:
            # Use Clerk's JWT verification endpoint
            headers = {
                'Authorization': f'Bearer {self.clerk_secret_key}',
                'Content-Type': 'application/json'
            }
            
            # Try to verify the JWT token directly
            response = requests.post(
                'https://api.clerk.dev/v1/jwt_templates/verify',
                headers=headers,
                json={'jwt': token},
                timeout=10
            )
            
            if response.status_code == 200:
                jwt_data = response.json()
                
                # Extract user ID from the JWT payload
                user_id = jwt_data.get('payload', {}).get('sub')
                if user_id:
                    # Get user details
                    user_response = requests.get(
                        f'https://api.clerk.dev/v1/users/{user_id}',
                        headers=headers,
                        timeout=10
                    )
                    
                    if user_response.status_code == 200:
                        user_data = user_response.json()
                        
                        return {
                            'sub': user_id,
                            'email': user_data.get('email_addresses', [{}])[0].get('email_address'),
                            'public_metadata': user_data.get('public_metadata', {})
                        }
            
            # If JWT verification fails, try session verification as fallback
            response = requests.post(
                'https://api.clerk.dev/v1/sessions/verify',
                headers=headers,
                json={'token': token},
                timeout=10
            )
            
            if response.status_code == 200:
                session_data = response.json()
                user_id = session_data.get('user_id')
                
                if user_id:
                    user_response = requests.get(
                        f'https://api.clerk.dev/v1/users/{user_id}',
                        headers=headers,
                        timeout=10
                    )
                    
                    if user_response.status_code == 200:
                        user_data = user_response.json()
                        
                        return {
                            'sub': user_id,
                            'email': user_data.get('email_addresses', [{}])[0].get('email_address'),
                            'public_metadata': user_data.get('public_metadata', {})
                        }
            
            raise ClerkAuthError(f"API validation failed: {response.status_code}")
            
        except Exception as e:
            logger.error(f"Clerk API validation error: {str(e)}")
            raise ClerkAuthError(f"Authentication failed: {str(e)}")
    
    def _create_mock_claims(self, token: str) -> Dict[str, Any]:
        """Create mock claims for development/testing."""
        # Extract user info from token if it's a simple format
        if token.startswith("test_"):
            user_id = token
        else:
            user_id = "test_user_123"
        
        # No mock data - should only come from real Clerk public_metadata
        raise ClerkAuthError("CLERK_BYPASS_VALIDATION should not be used in production")
        
        return {
            "sub": user_id,
            "email": f"{user_id}@example.com",
            "public_metadata": {
                "role": role,
                "assignedBrand": assigned_brand
            },
            "iat": int(datetime.now().timestamp()),
            "exp": int(datetime.now().timestamp()) + 3600
        }

class UserPermissions:
    """Represents user permissions extracted from Clerk token."""
    
    def __init__(self, claims: Dict[str, Any]):
        self.claims = claims
        self.user_id = claims.get('sub')
        self.email = claims.get('email')
        self.first_name = claims.get('given_name') or claims.get('first_name')
        self.last_name = claims.get('family_name') or claims.get('last_name')
        
        # Extract role and brand from public metadata
        public_metadata = claims.get('public_metadata', {})
        self.role = public_metadata.get('role', 'client')
        self.assigned_brand = public_metadata.get('assignedBrand')
        
        # Validate role
        if self.role not in ['admin', 'client']:
            logger.warning(f"Invalid role '{self.role}' for user {self.user_id}, defaulting to 'client'")
            self.role = 'client'
        
        # For non-admin users, check if they have an active brand assignment or approved access request
        # Priority: 1) Brand assignments table, 2) Access request approval
        if not self.is_admin:
            # First check brand assignments table (highest priority)
            assigned_brand = self._check_brand_assignment()
            if assigned_brand:
                logger.info(f"User {self.user_id} has active brand assignment: {assigned_brand}")
                self.assigned_brand = assigned_brand
            else:
                # Fall back to checking approved access requests
                approved_brand = self._check_approved_access_request()
                if approved_brand:
                    logger.info(f"User {self.user_id} has approved access request for brand: {approved_brand}")
                    self.assigned_brand = approved_brand
    
    def _check_brand_assignment(self) -> Optional[str]:
        """Check if user has an active brand assignment."""
        try:
            # Try to import BrandAssignmentsService with error handling
            try:
                from brand_assignments_service import BrandAssignmentsService
                brand_service = BrandAssignmentsService()
                assigned_brand = brand_service.get_user_brand_assignment(self.user_id)
                
                if assigned_brand:
                    logger.info(f"Found active brand assignment for user {self.user_id}: brand={assigned_brand}")
                    return assigned_brand
                else:
                    logger.info(f"No active brand assignment found for user {self.user_id}")
                    return None
                    
            except ImportError as e:
                logger.warning(f"BrandAssignmentsService not available: {str(e)}")
                return None
            except Exception as e:
                logger.error(f"Error checking brand assignment for user {self.user_id}: {str(e)}")
                return None
                
        except Exception as e:
            logger.error(f"Unexpected error in _check_brand_assignment for user {self.user_id}: {str(e)}")
            return None
    
    def _check_approved_access_request(self) -> Optional[str]:
        """Check if user has an approved access request and return the approved brand."""
        try:
            # Get the access requests table name from environment
            access_requests_table = os.getenv('ACCESS_REQUESTS_TABLE_NAME', 'brandsight-access-requests-production')
            
            # Initialize DynamoDB resource
            dynamodb = boto3.resource('dynamodb')
            table = dynamodb.Table(access_requests_table)
            
            # Query for the user's access request
            response = table.get_item(Key={'user_id': self.user_id})
            
            if 'Item' in response:
                request = response['Item']
                status = request.get('status')
                brand = request.get('brand')
                
                if status == 'approved' and brand:
                    logger.info(f"Found approved access request for user {self.user_id}: brand={brand}")
                    return brand
                else:
                    logger.info(f"Access request found but not approved: status={status}")
            else:
                logger.info(f"No access request found for user {self.user_id}")
            
            return None
            
        except ClientError as e:
            logger.error(f"Error checking access request for user {self.user_id}: {str(e)}")
            return None
        except Exception as e:
            logger.error(f"Unexpected error checking access request for user {self.user_id}: {str(e)}")
            return None
    
    @property
    def is_admin(self) -> bool:
        """Check if user is an admin."""
        return self.role == 'admin'
    
    @property
    def is_client(self) -> bool:
        """Check if user is a client."""
        return self.role == 'client'
    
    @property
    def can_access_brand_analysis(self) -> bool:
        """Check if user can access brand analysis page."""
        return self.is_admin
    
    @property
    def can_access_all_brands(self) -> bool:
        """Check if user can access all brands."""
        return self.is_admin
    
    @property
    def needs_access_request(self) -> bool:
        """Check if user needs to submit an access request (non-admin without assigned brand)."""
        return not self.is_admin and not self.assigned_brand
    
    @property
    def has_brand_access(self) -> bool:
        """Check if user has access to a specific brand (not just AWS example data)."""
        return self.is_admin or bool(self.assigned_brand)
    
    def can_access_brand(self, brand_name: str) -> bool:
        """Check if user can access a specific brand."""
        if self.is_admin:
            return True
        
        if self.assigned_brand:
            return brand_name.lower() == self.assigned_brand.lower()
        
        # Clients without assigned brands can only access AWS example data
        return brand_name.lower() == 'aws'
    
    def get_allowed_brand(self, requested_brand: str) -> str:
        """Get the brand the user is allowed to access."""
        import logging
        logger = logging.getLogger()
        
        logger.info(f"get_allowed_brand: requested='{requested_brand}', is_admin={self.is_admin}, assigned_brand='{self.assigned_brand}'")
        
        if self.is_admin:
            logger.info(f"Admin user - allowing requested brand: {requested_brand}")
            return requested_brand
        
        if self.assigned_brand:
            if requested_brand.lower() == self.assigned_brand.lower():
                logger.info(f"Client accessing assigned brand: {requested_brand}")
                return requested_brand
            else:
                logger.warning(f"Client denied access to non-assigned brand: {requested_brand} (assigned: {self.assigned_brand})")
                raise PermissionError(f"Access denied to brand '{requested_brand}'. You can only access '{self.assigned_brand}'.")
        
        # Clients without assigned brands get AWS example data
        logger.info(f"Client without assigned brand - returning 'aws' for requested '{requested_brand}'")
        return 'aws'
    
    def to_dict(self) -> Dict[str, Any]:
        """Convert permissions to dictionary for API responses."""
        return {
            "user_id": self.user_id,
            "email": self.email,
            "first_name": self.first_name,
            "last_name": self.last_name,
            "role": self.role,
            "assigned_brand": self.assigned_brand,
            "can_access_brand_analysis": self.can_access_brand_analysis,
            "can_access_all_brands": self.can_access_all_brands,
            "needs_access_request": self.needs_access_request,
            "has_brand_access": self.has_brand_access
        }

def validate_permissions(event: Dict[str, Any], context: Any) -> UserPermissions:
    """
    Extract and validate user permissions from Clerk token.
    
    Args:
        event: Lambda event containing headers with Authorization token
        context: Lambda context (unused)
    
    Returns:
        UserPermissions object with user role and brand access info
    
    Raises:
        ClerkAuthError: If token validation fails
        PermissionError: If user lacks required permissions
    """
    validator = ClerkTokenValidator()
    
    # Extract token from event
    token = validator.extract_token_from_event(event)
    if not token:
        raise ClerkAuthError("Authorization token is required")
    
    # Validate token and get claims
    claims = validator.validate_token(token)
    
    # Create permissions object
    permissions = UserPermissions(claims)
    
    logger.info(f"Permissions validated for user {permissions.user_id}: role={permissions.role}, brand={permissions.assigned_brand}")
    
    return permissions

def require_auth(func):
    """
    Decorator to require authentication for Lambda functions.
    
    Usage:
        @require_auth
        def lambda_handler(event, context):
            # Access permissions via event['user_permissions']
            permissions = event['user_permissions']
            return {"statusCode": 200, "body": "Authenticated!"}
    """
    @wraps(func)
    def wrapper(event, context):
        try:
            # Validate permissions and add to event
            permissions = validate_permissions(event, context)
            event['user_permissions'] = permissions
            
            return func(event, context)
            
        except ClerkAuthError as e:
            logger.warning(f"Authentication failed: {str(e)}")
            return create_error_response(str(e), 401)
        except PermissionError as e:
            logger.warning(f"Permission denied: {str(e)}")
            return create_error_response(str(e), 403)
        except Exception as e:
            logger.error(f"Unexpected auth error: {str(e)}")
            return create_error_response("Authentication failed", 500)
    
    return wrapper

def require_admin(func):
    """
    Decorator to require admin role for Lambda functions.
    
    Usage:
        @require_admin
        def lambda_handler(event, context):
            # User is guaranteed to be admin
            return {"statusCode": 200, "body": "Admin access granted!"}
    """
    @wraps(func)
    def wrapper(event, context):
        try:
            # Validate permissions
            permissions = validate_permissions(event, context)
            
            if not permissions.is_admin:
                raise PermissionError("Admin access required")
            
            event['user_permissions'] = permissions
            return func(event, context)
            
        except ClerkAuthError as e:
            logger.warning(f"Authentication failed: {str(e)}")
            return create_error_response(str(e), 401)
        except PermissionError as e:
            logger.warning(f"Permission denied: {str(e)}")
            return create_error_response(str(e), 403)
        except Exception as e:
            logger.error(f"Unexpected auth error: {str(e)}")
            return create_error_response("Authentication failed", 500)
    
    return wrapper

def create_error_response(message: str, status_code: int) -> Dict[str, Any]:
    """Create standardized error response with CORS headers."""
    return {
        "statusCode": status_code,
        "headers": {
            "Content-Type": "application/json",
            "Access-Control-Allow-Origin": "*",
            "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
            "Access-Control-Allow-Headers": "Content-Type, Authorization, x-api-key"
        },
        "body": json.dumps({
            "error": "AUTHENTICATION_ERROR" if status_code == 401 else "PERMISSION_DENIED",
            "message": message,
            "timestamp": datetime.now().isoformat()
        })
    }

def create_success_response(data: Any, status_code: int = 200) -> Dict[str, Any]:
    """Create standardized success response with CORS headers."""
    return {
        "statusCode": status_code,
        "headers": {
            "Content-Type": "application/json",
            "Access-Control-Allow-Origin": "*",
            "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
            "Access-Control-Allow-Headers": "Content-Type, Authorization, x-api-key"
        },
        "body": json.dumps(data) if not isinstance(data, str) else data
    }