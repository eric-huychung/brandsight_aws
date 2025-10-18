"""
Admin User Management Lambda Function
Provides admin-only endpoints for managing users, roles, and brand assignments.
"""

import json
import os
import logging
from datetime import datetime, timezone, timedelta
from typing import Dict, Any, List, Optional
from clerk_auth_middleware import require_admin, create_success_response, create_error_response
import requests
import boto3

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Clerk API configuration
CLERK_SECRET_KEY = os.getenv('CLERK_SECRET_KEY')
CLERK_API_BASE = "https://api.clerk.dev/v1"

class ClerkAPIClient:
    """Client for interacting with Clerk API."""
    
    def __init__(self):
        if not CLERK_SECRET_KEY:
            raise EnvironmentError("CLERK_SECRET_KEY environment variable is required")
        
        self.headers = {
            "Authorization": f"Bearer {CLERK_SECRET_KEY}",
            "Content-Type": "application/json",
            # Remove API version to use default/latest
        }
    
    def get_users(self, limit: int = 100, offset: int = 0) -> Dict[str, Any]:
        """Get all users from Clerk."""
        try:
            response = requests.get(
                f"{CLERK_API_BASE}/users",
                headers=self.headers,
                params={"limit": limit, "offset": offset},
                timeout=10
            )
            response.raise_for_status()
            return response.json()
        except Exception as e:
            logger.error(f"Error fetching users from Clerk: {str(e)}")
            raise
    
    def search_users(self, query: str, limit: int = 10) -> Dict[str, Any]:
        """Search users by email or name using Clerk API. Falls back to local filter if search unsupported."""
        try:
            # Preferred: Clerk users search endpoint (supports partial matches)
            try:
                response = requests.post(
                    f"{CLERK_API_BASE}/users/search",
                    headers=self.headers,
                    json={
                        # Simple contains match on email; Clerk supports structured queries. Adjust as needed.
                        "query": f"email_address ~ '{query}'",
                        "limit": limit,
                    },
                    timeout=10,
                )
                if response.status_code == 200:
                    return response.json()
                logger.warning(f"Clerk search returned {response.status_code}, falling back to list+filter")
            except Exception as se:
                logger.warning(f"Clerk search call failed: {se}")

            # Fallback: fetch a page and filter client-side by substring (sufficient for hundreds of users)
            base = self.get_users(limit=max(limit * 5, 50), offset=0)
            
            # Handle both dict and list responses from get_users
            if isinstance(base, dict):
                data = base.get("data", [])
            elif isinstance(base, list):
                data = base
            else:
                data = []
                
            q = query.lower().strip()
            filtered = [u for u in data if q in (u.get('email_addresses', [{}])[0].get('email_address','').lower())
                        or q in (u.get('first_name','') + ' ' + u.get('last_name','')).lower()]
            return {"data": filtered[:limit], "total_count": len(filtered)}
        except Exception as e:
            logger.error(f"Error searching users: {str(e)}")
            raise
    
    def get_user(self, user_id: str) -> Dict[str, Any]:
        """Get a specific user from Clerk."""
        try:
            response = requests.get(
                f"{CLERK_API_BASE}/users/{user_id}",
                headers=self.headers,
                timeout=10
            )
            response.raise_for_status()
            return response.json()
        except Exception as e:
            logger.error(f"Error fetching user {user_id} from Clerk: {str(e)}")
            raise
    
    def update_user_metadata(self, user_id: str, public_metadata: Dict[str, Any]) -> Dict[str, Any]:
        """Update user's public metadata in Clerk."""
        try:
            response = requests.patch(
                f"{CLERK_API_BASE}/users/{user_id}/metadata",
                headers=self.headers,
                json={"public_metadata": public_metadata},
                timeout=10
            )
            response.raise_for_status()
            return response.json()
        except Exception as e:
            logger.error(f"Error updating user {user_id} metadata: {str(e)}")
            raise
    
    def create_user(self, email: str, first_name: str = "", last_name: str = "", 
                   public_metadata: Optional[Dict[str, Any]] = None) -> Dict[str, Any]:
        """Create a new user in Clerk."""
        try:
            user_data = {
                "email_address": [email],
                "first_name": first_name,
                "last_name": last_name
            }
            
            if public_metadata:
                user_data["public_metadata"] = public_metadata
            
            response = requests.post(
                f"{CLERK_API_BASE}/users",
                headers=self.headers,
                json=user_data,
                timeout=10
            )
            response.raise_for_status()
            return response.json()
        except Exception as e:
            logger.error(f"Error creating user: {str(e)}")
            raise

def lambda_handler(event: Dict[str, Any], context: Any) -> Dict[str, Any]:
    """Lambda handler for admin user management operations."""
    
    # Debug: log request basics and header keys (no secrets)
    try:
        method_dbg = event.get("httpMethod")
        path_dbg = event.get("path")
        headers_dbg = list((event.get("headers") or {}).keys())
        auth_present = any((k.lower() == 'authorization') for k in headers_dbg)
        logger.info(f"[ADMIN ENTRY] method={method_dbg}, path={path_dbg}, has_authorization={auth_present}, header_keys={headers_dbg}")
    except Exception:
        logger.info("[ADMIN ENTRY] Unable to log request preface")

    # Handle CORS preflight requests BEFORE authentication
    if event.get("httpMethod") == "OPTIONS":
        return {
            "statusCode": 200,
            "headers": {
                "Access-Control-Allow-Origin": "*",
                "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
                "Access-Control-Allow-Headers": "Content-Type, Authorization, x-api-key",
                "Access-Control-Max-Age": "86400"
            },
            "body": json.dumps({"message": "CORS preflight"})
        }
    
    # Apply admin authentication for non-OPTIONS requests
    return _authenticated_handler(event, context)

@require_admin
def _authenticated_handler(event: Dict[str, Any], context: Any) -> Dict[str, Any]:
    """Authenticated handler for admin operations."""
    
    try:
        http_method = event.get("httpMethod", "")
        path = event.get("path", "")
        path_parameters = event.get("pathParameters") or {}
        query_parameters = event.get("queryStringParameters") or {}
        
        # Parse request body
        body = event.get("body", "{}")
        if body:
            try:
                request_data = json.loads(body)
            except json.JSONDecodeError:
                return create_error_response("Invalid JSON in request body", 400)
        else:
            request_data = {}
        
        # Debug logging for routing
        logger.info(f"[ROUTING DEBUG] path='{path}', method='{http_method}', path_params={path_parameters}")
        logger.info(f"[ROUTING DEBUG] '/admin/brands' in path: {'/admin/brands' in path}")
        logger.info(f"[ROUTING DEBUG] '/users' in path: {'/users' in path}")
        
        # Route to appropriate handler
        if "/admin/users" in path:
            if http_method == "GET" and not path_parameters.get("userId"):
                return handle_get_users(query_parameters)
            elif http_method == "GET" and path_parameters.get("userId"):
                return handle_get_user(path_parameters["userId"])
            elif http_method == "POST":
                return handle_create_user(request_data)
            elif http_method == "PUT" and "/role" in path:
                return handle_update_user_role(path_parameters["userId"], request_data)
            elif http_method == "PUT" and "/brand" in path:
                return handle_assign_brand(path_parameters["userId"], request_data)
        elif "/admin/assignments" in path:
            # Parse userId from path since we're using {proxy+} route
            # Path format: /admin/assignments/userId or /admin/assignments/userId/brand
            logger.info(f"[ASSIGNMENTS ROUTING] path='{path}', method='{http_method}'")
            path_parts = path.strip('/').split('/')
            logger.info(f"[ASSIGNMENTS ROUTING] path_parts={path_parts}, length={len(path_parts)}")
            if len(path_parts) >= 3:  # ['admin', 'assignments', 'userId', ...]
                user_id = path_parts[2]
                logger.info(f"[ASSIGNMENTS ROUTING] user_id='{user_id}', method='{http_method}'")
                if http_method == "GET":
                    logger.info(f"[ASSIGNMENTS ROUTING] Routing to handle_get_user_assignments")
                    return handle_get_user_assignments(user_id, query_parameters)
                elif http_method == "PUT":
                    logger.info(f"[ASSIGNMENTS ROUTING] Routing to handle_update_user_assignments")
                    return handle_update_user_assignments(user_id, request_data)
                elif http_method == "DELETE" and len(path_parts) >= 4:
                    brand = path_parts[3]
                    logger.info(f"[ASSIGNMENTS ROUTING] Routing to handle_revoke_brand_assignment")
                    return handle_revoke_brand_assignment(user_id, brand)
            else:
                logger.error(f"[ASSIGNMENTS ROUTING] Invalid path structure: {path_parts}")
        elif "/admin/brands" in path:
            # Check if this is /admin/brands/{brand}/users
            logger.info(f"[BRANDS ROUTING] path='{path}', contains /users: {'/users' in path}")
            if "/users" in path:
                # Parse brand from path: /admin/brands/{brand}/users
                path_parts = path.strip('/').split('/')
                logger.info(f"[BRANDS ROUTING] path_parts={path_parts}, length={len(path_parts)}")
                if len(path_parts) >= 4:  # ['admin', 'brands', 'brand', 'users']
                    brand = path_parts[2]
                    logger.info(f"[BRANDS ROUTING] Routing to handle_get_brand_users with brand='{brand}'")
                    return handle_get_brand_users(brand, query_parameters)
                else:
                    logger.error(f"[BRANDS ROUTING] Invalid path structure for brand users: {path_parts}")
                    return create_error_response("Invalid path structure", 400)
            else:
                logger.info(f"[ADMIN BRANDS] Handling /admin/brands request")
                return handle_get_brands(query_parameters)
        elif "/admin/stats" in path:
            logger.info(f"[ADMIN STATS] Handling /admin/stats request")
            return handle_get_admin_stats(query_parameters)
        
        logger.error(f"[ADMIN ERROR] Endpoint not found for path: {path}")
        return create_error_response("Endpoint not found", 404)
        
    except Exception as e:
        logger.error(f"Error in admin user management: {str(e)}")
        return create_error_response(f"Internal server error: {str(e)}", 500)

def handle_get_users(query_params: Dict[str, str]) -> Dict[str, Any]:
    """Handle GET /admin/users - Get all users."""
    try:
        clerk_client = ClerkAPIClient()
        query = (query_params.get("query") or "").strip()
        limit = int(query_params.get("limit", "100"))
        offset = int(query_params.get("offset", "0"))

        # If a query is provided, perform a search; otherwise list with pagination
        if query:
            clerk_response = clerk_client.search_users(query=query, limit=limit)
        else:
            clerk_response = clerk_client.get_users(limit=limit, offset=offset)
        
        # Handle both dict and list responses from Clerk API
        if isinstance(clerk_response, dict):
            clerk_users = clerk_response.get("data", [])
            total_count = clerk_response.get("total_count", 0)
        elif isinstance(clerk_response, list):
            clerk_users = clerk_response
            total_count = len(clerk_response)
        else:
            clerk_users = []
            total_count = 0
        
        # Get brand assignments for all users from the correct table
        dynamodb = boto3.resource('dynamodb')
        assignments_table_name = os.environ.get('BRAND_ASSIGNMENTS_TABLE_NAME', 'brandsight-brand-assignments-development')
        assignments_table = dynamodb.Table(assignments_table_name)
        
        # Build a map of user_id -> assigned brands
        user_brand_assignments = {}
        try:
            # Scan the assignments table to get all active assignments
            assignments_response = assignments_table.scan(
                FilterExpression='#status = :status',
                ExpressionAttributeNames={'#status': 'status'},
                ExpressionAttributeValues={':status': 'active'}
            )
            
            for assignment in assignments_response.get('Items', []):
                user_id = assignment['user_id']
                brand_name = assignment['brand_name']
                
                if user_id not in user_brand_assignments:
                    user_brand_assignments[user_id] = []
                user_brand_assignments[user_id].append(brand_name)
                
        except Exception as e:
            logger.warning(f"Failed to load brand assignments: {str(e)}")
            user_brand_assignments = {}
        
        # Transform Clerk users to our format with brand assignments
        users = []
        for clerk_user in clerk_users:
            public_metadata = clerk_user.get("public_metadata", {})
            user_id = clerk_user["id"]
            
            # Get assigned brands from the assignments table (not Clerk metadata)
            assigned_brands = user_brand_assignments.get(user_id, [])
            assigned_brand = assigned_brands[0] if assigned_brands else None  # Take first brand for single assignment display
            
            user = {
                "id": user_id,
                "email": clerk_user.get("email_addresses", [{}])[0].get("email_address", ""),
                "firstName": clerk_user.get("first_name", ""),
                "lastName": clerk_user.get("last_name", ""),
                "role": public_metadata.get("role", "client"),
                "assignedBrand": assigned_brand,
                "assignedBrands": assigned_brands,  # Include all assigned brands
                "createdAt": clerk_user.get("created_at", ""),
                "lastSignIn": clerk_user.get("last_sign_in_at"),
                "status": "active" if not clerk_user.get("banned") else "inactive"
            }
            users.append(user)
        
        return create_success_response({
            "users": users,
            "total": total_count,
            "has_more": len(users) == limit
        })
        
    except Exception as e:
        logger.error(f"Error getting users: {str(e)}")
        return create_error_response(f"Failed to fetch users: {str(e)}", 500)

def handle_get_user(user_id: str) -> Dict[str, Any]:
    """Handle GET /admin/users/{userId} - Get specific user."""
    try:
        clerk_client = ClerkAPIClient()
        clerk_user_response = clerk_client.get_user(user_id)
        
        # Handle both dict and list responses from Clerk API
        if isinstance(clerk_user_response, dict):
            clerk_user = clerk_user_response
        elif isinstance(clerk_user_response, list) and len(clerk_user_response) > 0:
            clerk_user = clerk_user_response[0]
        else:
            return create_error_response(f"User {user_id} not found", 404)
        
        public_metadata = clerk_user.get("public_metadata", {})
        
        user = {
            "id": clerk_user["id"],
            "email": clerk_user.get("email_addresses", [{}])[0].get("email_address", ""),
            "firstName": clerk_user.get("first_name", ""),
            "lastName": clerk_user.get("last_name", ""),
            "role": public_metadata.get("role", "client"),
            "assignedBrand": public_metadata.get("assignedBrand"),
            "createdAt": clerk_user.get("created_at", ""),
            "lastSignIn": clerk_user.get("last_sign_in_at"),
            "status": "active" if not clerk_user.get("banned") else "inactive"
        }
        
        return create_success_response({"user": user})
        
    except Exception as e:
        logger.error(f"Error getting user {user_id}: {str(e)}")
        return create_error_response(f"Failed to fetch user: {str(e)}", 500)

def handle_create_user(request_data: Dict[str, Any]) -> Dict[str, Any]:
    """Handle POST /admin/users - Create new user."""
    try:
        # Validate required fields
        email = request_data.get("email")
        if not email:
            return create_error_response("Email is required", 400)
        
        first_name = request_data.get("firstName", "")
        last_name = request_data.get("lastName", "")
        role = request_data.get("role", "client")
        assigned_brand = request_data.get("assignedBrand")
        
        # Validate role
        if role not in ["admin", "client"]:
            return create_error_response("Role must be 'admin' or 'client'", 400)
        
        # Prepare metadata
        public_metadata = {"role": role}
        if assigned_brand and role == "client":
            public_metadata["assignedBrand"] = assigned_brand
        
        # Create user in Clerk
        clerk_client = ClerkAPIClient()
        clerk_user = clerk_client.create_user(
            email=email,
            first_name=first_name,
            last_name=last_name,
            public_metadata=public_metadata
        )
        
        return create_success_response({
            "userId": clerk_user["id"],
            "email": email,
            "role": role,
            "assignedBrand": assigned_brand,
            "status": "created"
        })
        
    except Exception as e:
        logger.error(f"Error creating user: {str(e)}")
        return create_error_response(f"Failed to create user: {str(e)}", 500)

def handle_update_user_role(user_id: str, request_data: Dict[str, Any]) -> Dict[str, Any]:
    """Handle PUT /admin/users/{userId}/role - Update user role."""
    try:
        role = request_data.get("role")
        if not role or role not in ["admin", "client"]:
            return create_error_response("Valid role ('admin' or 'client') is required", 400)
        
        clerk_client = ClerkAPIClient()
        
        # Get current user metadata
        current_user = clerk_client.get_user(user_id)
        current_metadata = current_user.get("public_metadata", {})
        
        # Update role and clear assignedBrand if changing to admin
        new_metadata = {**current_metadata, "role": role}
        if role == "admin":
            new_metadata.pop("assignedBrand", None)
        
        # Update in Clerk
        clerk_client.update_user_metadata(user_id, new_metadata)
        
        return create_success_response({
            "userId": user_id,
            "role": role,
            "status": "updated"
        })
        
    except Exception as e:
        logger.error(f"Error updating user role: {str(e)}")
        return create_error_response(f"Failed to update user role: {str(e)}", 500)

def handle_assign_brand(user_id: str, request_data: Dict[str, Any]) -> Dict[str, Any]:
    """Handle PUT /admin/users/{userId}/brand - Assign brand to user."""
    try:
        assigned_brand = request_data.get("assignedBrand")
        
        clerk_client = ClerkAPIClient()
        
        # Get current user metadata
        current_user = clerk_client.get_user(user_id)
        current_metadata = current_user.get("public_metadata", {})
        
        # Check if user is a client (only clients can have assigned brands)
        if current_metadata.get("role") == "admin":
            return create_error_response("Cannot assign brands to admin users", 400)
        
        # Update metadata
        new_metadata = {**current_metadata}
        if assigned_brand:
            new_metadata["assignedBrand"] = assigned_brand
        else:
            new_metadata.pop("assignedBrand", None)
        
        # Update in Clerk
        clerk_client.update_user_metadata(user_id, new_metadata)
        
        return create_success_response({
            "userId": user_id,
            "assignedBrand": assigned_brand,
            "status": "updated"
        })
        
    except Exception as e:
        logger.error(f"Error assigning brand: {str(e)}")
        return create_error_response(f"Failed to assign brand: {str(e)}", 500)

def handle_get_brands(query_params: Dict[str, str]) -> Dict[str, Any]:
    """Handle GET /admin/brands - Get available brands from database."""
    try:
        logger.info(f"[BRANDS] Starting handle_get_brands with query_params: {query_params}")
        # Initialize DynamoDB client
        dynamodb = boto3.resource('dynamodb')
        
        # Get table name from environment variables
        reports_table_name = os.getenv('REPORTS_TABLE_NAME', 'brandsight-reports')
        reports_table = dynamodb.Table(reports_table_name)
        
        # Get unique brands from reports table
        brands_response = reports_table.scan(
            ProjectionExpression='brand_name',
            Select='SPECIFIC_ATTRIBUTES'
        )
        
        unique_brands = set()
        for item in brands_response.get('Items', []):
            if 'brand_name' in item:
                unique_brands.add(item['brand_name'])
        
        # Continue scanning if there are more items
        while 'LastEvaluatedKey' in brands_response:
            brands_response = reports_table.scan(
                ProjectionExpression='brand_name',
                Select='SPECIFIC_ATTRIBUTES',
                ExclusiveStartKey=brands_response['LastEvaluatedKey']
            )
            for item in brands_response.get('Items', []):
                if 'brand_name' in item:
                    unique_brands.add(item['brand_name'])
        
        # Convert to sorted list
        brands = sorted(list(unique_brands))
        
        return create_success_response({
            "brands": brands,
            "total": len(brands)
        })
        
    except Exception as e:
        logger.error(f"Error getting brands: {str(e)}")
        return create_error_response(f"Failed to fetch brands: {str(e)}", 500)

def handle_get_admin_stats(query_params: Dict[str, str]) -> Dict[str, Any]:
    """Handle GET /admin/stats - Get admin dashboard statistics."""
    try:
        # Initialize DynamoDB client
        dynamodb = boto3.resource('dynamodb')
        
        # Get table names from environment variables
        reports_table_name = os.getenv('REPORTS_TABLE_NAME', 'brandsight-reports')
        access_requests_table_name = os.getenv('ACCESS_REQUESTS_TABLE_NAME', 'brandsight-access-requests')
        
        reports_table = dynamodb.Table(reports_table_name)
        access_requests_table = dynamodb.Table(access_requests_table_name)
        
        # Get Clerk users
        clerk_client = ClerkAPIClient()
        users_response = clerk_client.get_users(limit=1000)
        # Support both { data: [...] } and raw [ ... ] shapes
        if isinstance(users_response, dict):
            users = users_response.get("data", [])
        elif isinstance(users_response, list):
            users = users_response
        else:
            users = []
        
        # Calculate user stats
        total_users = len(users)
        
        # Count users by role
        def get_role(u: Dict[str, Any]) -> str:
            try:
                md = u.get("public_metadata", {})
                return md.get("role", "client")
            except Exception:
                return "client"
        admin_users = len([u for u in users if get_role(u) == "admin"])
        client_users = len([u for u in users if get_role(u) == "client"])
        
        # Calculate active users today (users who signed in within last 24 hours)
        today = datetime.now(timezone.utc)
        yesterday = today - timedelta(days=1)
        active_users_today = 0
        for u in users:
            try:
                last_sign_in = u.get("last_sign_in_at")
                if last_sign_in and isinstance(last_sign_in, str):
                    # Handle ISO format with or without Z
                    if last_sign_in.endswith('Z'):
                        last_sign_in = last_sign_in.replace('Z', '+00:00')
                    sign_in_time = datetime.fromisoformat(last_sign_in)
                    if sign_in_time > yesterday:
                        active_users_today += 1
            except Exception as e:
                logger.warning(f"Could not parse last_sign_in_at for user {u.get('id', 'unknown')}: {str(e)}")
                continue
        
        # Get total reports from DynamoDB
        try:
            reports_response = reports_table.scan(
                Select='COUNT'
            )
            total_reports = reports_response.get('Count', 0)
        except Exception as e:
            logger.warning(f"Could not fetch reports count: {str(e)}")
            total_reports = 0
        
        # Get unique brands from reports
        try:
            brands_response = reports_table.scan(
                ProjectionExpression='brand_name',
                Select='SPECIFIC_ATTRIBUTES'
            )
            unique_brands = set()
            for item in brands_response.get('Items', []):
                if 'brand_name' in item:
                    unique_brands.add(item['brand_name'])
            
            # Continue scanning if there are more items
            while 'LastEvaluatedKey' in brands_response:
                brands_response = reports_table.scan(
                    ProjectionExpression='brand_name',
                    Select='SPECIFIC_ATTRIBUTES',
                    ExclusiveStartKey=brands_response['LastEvaluatedKey']
                )
                for item in brands_response.get('Items', []):
                    if 'brand_name' in item:
                        unique_brands.add(item['brand_name'])
            
            total_brands = len(unique_brands)
        except Exception as e:
            logger.warning(f"Could not fetch brands count: {str(e)}")
            total_brands = 0
        
        # Get pending access requests
        try:
            pending_requests_response = access_requests_table.scan(
                FilterExpression='#status = :status',
                ExpressionAttributeNames={'#status': 'status'},
                ExpressionAttributeValues={':status': 'pending'},
                Select='COUNT'
            )
            pending_requests = pending_requests_response.get('Count', 0)
        except Exception as e:
            logger.warning(f"Could not fetch pending requests: {str(e)}")
            pending_requests = 0
        
        stats = {
            "total_users": total_users,
            "total_brands": total_brands,
            "total_reports": total_reports,
            "active_users_today": active_users_today,
            "admin_users": admin_users,
            "client_users": client_users,
            "pending_access_requests": pending_requests
        }
        
        return create_success_response({
            "stats": stats
        })
        
    except Exception as e:
        logger.error(f"Error getting admin stats: {str(e)}")
        return create_error_response(f"Failed to fetch admin stats: {str(e)}", 500)

def handle_get_user_assignments(user_id: str, query_params: Dict[str, str]) -> Dict[str, Any]:
    """Handle GET /admin/assignments/{userId} - Get user's assigned brands."""
    try:
        logger.info(f"[ASSIGNMENTS] Getting assignments for user: {user_id}")
        # Get user's current brand assignments from the correct DynamoDB table
        dynamodb = boto3.resource('dynamodb')
        assignments_table_name = os.environ.get('BRAND_ASSIGNMENTS_TABLE_NAME', 'brandsight-brand-assignments-development')
        assignments_table = dynamodb.Table(assignments_table_name)
        
        # Query table for all active assignments for this user
        # Table structure: user_id (HASH) + brand_name (RANGE)
        response = assignments_table.query(
            KeyConditionExpression='user_id = :user_id',
            FilterExpression='#status = :status',
            ExpressionAttributeNames={'#status': 'status'},
            ExpressionAttributeValues={
                ':user_id': user_id,
                ':status': 'active'  # Active assignments have 'active' status
            }
        )
        
        # Extract brand names from assignments
        brands = [item['brand_name'] for item in response.get('Items', [])]
        logger.info(f"[ASSIGNMENTS] Found {len(brands)} assignments for user {user_id}: {brands}")
        
        return create_success_response({
            "brands": brands,
            "total": len(brands)
        })
        
    except Exception as e:
        logger.error(f"Error getting user assignments for {user_id}: {str(e)}")
        return create_error_response(f"Failed to fetch user assignments: {str(e)}", 500)

def handle_update_user_assignments(user_id: str, request_data: Dict[str, Any]) -> Dict[str, Any]:
    """Handle PUT /admin/assignments/{userId} - Update user's brand assignments."""
    try:
        logger.info(f"[ASSIGNMENTS] Updating assignments for user: {user_id}")
        brands = request_data.get('brands', [])
        if not isinstance(brands, list):
            return create_error_response("Brands must be a list", 400)
        
        logger.info(f"[ASSIGNMENTS] Requested brands: {brands}")
        
        # Use the correct brand assignments table
        dynamodb = boto3.resource('dynamodb')
        assignments_table_name = os.environ.get('BRAND_ASSIGNMENTS_TABLE_NAME', 'brandsight-brand-assignments-development')
        assignments_table = dynamodb.Table(assignments_table_name)
        
        # First, get all current assignments for this user
        current_response = assignments_table.query(
            KeyConditionExpression='user_id = :user_id',
            ExpressionAttributeValues={
                ':user_id': user_id
            }
        )
        
        current_items = current_response.get('Items', [])
        current_brands = {item['brand_name'].lower() for item in current_items}
        requested_brands = {brand.lower() for brand in brands}
        
        # Calculate what needs to be added and removed
        brands_to_add = requested_brands - current_brands
        brands_to_remove = current_brands - requested_brands
        
        # Remove old assignments
        for item in current_items:
            if item['brand_name'].lower() in brands_to_remove:
                assignments_table.delete_item(
                    Key={
                        'user_id': user_id,
                        'brand_name': item['brand_name']
                    }
                )
                logger.info(f"[ASSIGNMENTS] Removed assignment: {user_id} -> {item['brand_name']}")
        
        # Add new assignments
        current_time = datetime.utcnow().isoformat() + '+00:00'
        for brand in brands_to_add:
            assignments_table.put_item(
                Item={
                    'user_id': user_id,
                    'brand_name': brand,
                    'status': 'active',
                    'assigned_at': current_time,
                    'assigned_by': 'admin',  # Could be enhanced to track which admin
                    'created_at': current_time,
                    'updated_at': current_time
                }
            )
            logger.info(f"[ASSIGNMENTS] Added assignment: {user_id} -> {brand}")
        
        logger.info(f"[ASSIGNMENTS] Updated assignments for user {user_id}: {brands}")
        return create_success_response({
            "message": "User assignments updated successfully",
            "assigned_brands": brands,
            "added": list(brands_to_add),
            "removed": list(brands_to_remove)
        })
        
    except Exception as e:
        logger.error(f"Error updating user assignments for {user_id}: {str(e)}")
        return create_error_response(f"Failed to update user assignments: {str(e)}", 500)

def handle_get_brand_users(brand: str, query_params: Dict[str, str]) -> Dict[str, Any]:
    """Handle GET /admin/brands/{brand}/users - Get users assigned to a specific brand."""
    try:
        logger.info(f"[BRAND USERS] Getting users for brand: {brand}")
        
        # Get pagination parameters
        last_key = query_params.get('lastKey')
        limit = min(int(query_params.get('limit', '50')), 100)  # Cap at 100
        
        # Get all access requests for this brand from DynamoDB
        dynamodb = boto3.resource('dynamodb')
        assignments_table = dynamodb.Table(os.environ.get('ACCESS_REQUESTS_TABLE_NAME', 'brandsight-access-requests-production'))
        
        # Scan for records with this brand
        scan_kwargs = {
            'FilterExpression': 'brand = :brand AND #status = :status',
            'ExpressionAttributeNames': {'#status': 'status'},
            'ExpressionAttributeValues': {
                ':brand': brand.lower(),
                ':status': 'approved'
            },
            'Limit': limit
        }
        
        if last_key:
            try:
                scan_kwargs['ExclusiveStartKey'] = json.loads(last_key)
            except:
                pass  # Invalid lastKey, ignore
        
        response = assignments_table.scan(**scan_kwargs)
        items = response.get('Items', [])
        
        # Fetch user details from Clerk for each user
        clerk_client = ClerkAPIClient()
        users = []
        
        for item in items:
            user_id = item.get('user_id', '')
            if not user_id:
                continue
                
            try:
                # Get user details from Clerk
                user_data = clerk_client.get_user(user_id)
                if user_data:
                    # Extract email and name from Clerk user data
                    email_addresses = user_data.get('email_addresses', [])
                    email = email_addresses[0].get('email_address', '') if email_addresses else ''
                    
                    # Get first and last name
                    first_name = user_data.get('first_name', '')
                    last_name = user_data.get('last_name', '')
                    full_name = f"{first_name} {last_name}".strip()
                    if not full_name:
                        full_name = user_data.get('username', 'Unknown User')
                    
                    users.append({
                        'user_id': user_id,
                        'user_email': email,
                        'name': full_name,
                        'brand': item.get('brand', ''),
                        'status': item.get('status', ''),
                        'created_at': item.get('created_at', ''),
                        'updated_at': item.get('updated_at', '')
                    })
                else:
                    # Fallback to stored data if Clerk fetch fails
                    users.append({
                        'user_id': user_id,
                        'user_email': item.get('user_email', ''),
                        'name': item.get('name', 'Unknown User'),
                        'brand': item.get('brand', ''),
                        'status': item.get('status', ''),
                        'created_at': item.get('created_at', ''),
                        'updated_at': item.get('updated_at', '')
                    })
                    
            except Exception as user_fetch_error:
                logger.warning(f"Failed to fetch user {user_id} from Clerk: {str(user_fetch_error)}")
                # Fallback to stored data
                users.append({
                    'user_id': user_id,
                    'user_email': item.get('user_email', ''),
                    'name': item.get('name', 'Unknown User'),
                    'brand': item.get('brand', ''),
                    'status': item.get('status', ''),
                    'created_at': item.get('created_at', ''),
                    'updated_at': item.get('updated_at', '')
                })
        
        result = {
            'users': users,
            'total': len(users)
        }
        
        # Add pagination info if available
        if 'LastEvaluatedKey' in response:
            result['lastKey'] = response['LastEvaluatedKey']
        
        logger.info(f"[BRAND USERS] Found {len(users)} users for brand {brand}")
        return create_success_response(result)
        
    except Exception as e:
        logger.error(f"Error getting users for brand {brand}: {str(e)}")
        return create_error_response(f"Failed to get users for brand: {str(e)}", 500)

def handle_revoke_brand_assignment(user_id: str, brand: str) -> Dict[str, Any]:
    """Handle DELETE /admin/assignments/{userId}/{brand} - Revoke brand access for user."""
    try:
        logger.info(f"[ASSIGNMENTS] Revoking brand {brand} for user {user_id}")
        
        # Use the correct brand assignments table
        dynamodb = boto3.resource('dynamodb')
        assignments_table_name = os.environ.get('BRAND_ASSIGNMENTS_TABLE_NAME', 'brandsight-brand-assignments-development')
        assignments_table = dynamodb.Table(assignments_table_name)
        
        # Check if the assignment exists
        try:
            existing = assignments_table.get_item(
                Key={
                    'user_id': user_id,
                    'brand_name': brand
                }
            )
            
            if 'Item' not in existing:
                return create_error_response(f"No assignment found for user {user_id} and brand {brand}", 404)
            
            # Delete the assignment record
            assignments_table.delete_item(
                Key={
                    'user_id': user_id,
                    'brand_name': brand
                }
            )
            
            logger.info(f"[ASSIGNMENTS] Revoked assignment: {user_id} -> {brand}")
            return create_success_response({
                "message": f"Brand access revoked for user {user_id} and brand {brand}"
            })
            
        except Exception as e:
            logger.error(f"Error accessing assignment record: {str(e)}")
            return create_error_response(f"Failed to access assignment record: {str(e)}", 500)
        
    except Exception as e:
        logger.error(f"Error revoking brand assignment for {user_id} -> {brand}: {str(e)}")
        return create_error_response(f"Failed to revoke brand assignment: {str(e)}", 500)