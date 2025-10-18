"""
Access Request Handler Lambda Function
Handles access requests from non-admin users who need brand access approval.
"""

import json
import os
import logging
import boto3
from datetime import datetime, timezone
from typing import Dict, Any, Optional
from botocore.exceptions import ClientError
from clerk_auth_middleware import (
    validate_permissions, 
    ClerkAuthError, 
    PermissionError,
    create_error_response,
    create_success_response
)

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# AWS clients
dynamodb = boto3.resource('dynamodb')

# Environment variables
ACCESS_REQUESTS_TABLE = os.getenv('ACCESS_REQUESTS_TABLE_NAME', 'brandsight-access-requests')

def lambda_handler(event: Dict[str, Any], context: Any) -> Dict[str, Any]:
    """Lambda handler for access request operations."""
    
    # Handle CORS preflight requests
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
    
    try:
        http_method = event.get("httpMethod", "")
        path = event.get("path", "")
        
        # Parse request body
        body = event.get("body", "{}")
        if body:
            try:
                request_data = json.loads(body)
            except json.JSONDecodeError:
                return create_error_response("Invalid JSON in request body", 400)
        else:
            request_data = {}
        
        # Validate user permission using clerk auth middleware
        try:
            permissions = validate_permissions(event, context)
        except ClerkAuthError as e:
            logger.error(f"Authentication failed: {str(e)}")
            return create_error_response(str(e), 401)
        except PermissionError as e:
            logger.error(f"Permission denied: {str(e)}")
            return create_error_response(str(e), 403)
        
        user_id = permissions.user_id
        user_email = permissions.email
        
        # Extract path parameters
        path_parameters = event.get("pathParameters") or {}
        
        # Route to appropriate handler (check admin paths first to avoid conflicts)
        if "/admin/access-requests" in path:
            # Admin-only endpoints
            if not permissions.is_admin:
                return create_error_response("Admin access required", 403)
                
            if http_method == "GET" and not path_parameters:
                return handle_admin_get_all_requests(user_id, user_email)
            elif http_method == "PUT" and "/status" in path:
                target_user_id = path_parameters.get("userId")
                return handle_admin_update_request_status(user_id, user_email, target_user_id, request_data)
            else:
                return create_error_response("Admin endpoint not found", 404)
        elif "/access-request" in path:
            # User endpoints
            if http_method == "POST":
                return handle_submit_access_request(user_id, user_email, request_data)
            elif http_method == "GET":
                return handle_get_access_request(user_id)
            else:
                return create_error_response("Endpoint not found", 404)
        else:
            return create_error_response("Endpoint not found", 404)
                
    except Exception as e:
        logger.error(f"Internal server error: {str(e)}")
        return create_error_response(f"Internal server error: {str(e)}", 500)

def handle_submit_access_request(user_id: str, user_email: str, request_data: Dict[str, Any]) -> Dict[str, Any]:
    """Handle POST /access-request - Submit or update access request."""
    try:
        # Validate required fields
        name = request_data.get("name", "").strip()
        brand = request_data.get("brand", "").strip()
        
        if not name:
            return create_error_response("Name is required", 400)
        
        if not brand:
            return create_error_response("Brand is required", 400)
        
        # Get DynamoDB table
        table = dynamodb.Table(ACCESS_REQUESTS_TABLE)
        
        # Check if user already has a request
        try:
            response = table.get_item(Key={"user_id": user_id})
            existing_request = response.get("Item")
        except ClientError as e:
            logger.error(f"Error checking existing request: {str(e)}")
            existing_request = None
        
        current_time = datetime.now(timezone.utc).isoformat()
        
        # Prepare request data
        request_item = {
            "user_id": user_id,
            "user_email": user_email,
            "name": name,
            "brand": brand,
            "status": "pending",
            "updated_at": current_time
        }
        
        # If this is a new request, set created_at
        if not existing_request:
            request_item["created_at"] = current_time
            action = "created"
        else:
            # Check if the request is the same (case insensitive)
            existing_name = existing_request.get("name", "").lower()
            existing_brand = existing_request.get("brand", "").lower()
            
            if existing_name == name.lower() and existing_brand == brand.lower():
                # Same request, no update needed
                return create_success_response({
                    "message": "Access request already exists with the same details",
                    "request": {
                        "user_id": user_id,
                        "name": existing_request.get("name"),
                        "brand": existing_request.get("brand"),
                        "status": existing_request.get("status"),
                        "created_at": existing_request.get("created_at"),
                        "updated_at": existing_request.get("updated_at")
                    }
                })
            else:
                # Different request, update it
                request_item["created_at"] = existing_request.get("created_at", current_time)
                action = "updated"
        
        # Save to DynamoDB
        table.put_item(Item=request_item)
        
        logger.info(f"Access request {action} for user {user_id}: {name} - {brand}")
        
        return create_success_response({
            "message": f"Access request {action} successfully",
            "request": request_item
        })
        
    except Exception as e:
        logger.error(f"Error submitting access request: {str(e)}")
        return create_error_response(f"Failed to submit access request: {str(e)}", 500)

def handle_get_access_request(user_id: str) -> Dict[str, Any]:
    """Handle GET /access-request - Get user's access request status."""
    try:
        table = dynamodb.Table(ACCESS_REQUESTS_TABLE)
        
        response = table.get_item(Key={"user_id": user_id})
        request_item = response.get("Item")
        
        if not request_item:
            return create_success_response({
                "request": None,
                "has_request": False
            })
        
        return create_success_response({
            "request": {
                "user_id": request_item["user_id"],
                "name": request_item["name"],
                "brand": request_item["brand"],
                "status": request_item["status"],
                "created_at": request_item["created_at"],
                "updated_at": request_item["updated_at"]
            },
            "has_request": True
        })
        
    except Exception as e:
        logger.error(f"Error getting access request: {str(e)}")
        return create_error_response(f"Failed to get access request: {str(e)}", 500)

def handle_admin_get_all_requests(admin_user_id: str, admin_email: str) -> Dict[str, Any]:
    """Handle GET /admin/access-requests - Get all access requests (admin only)."""
    try:
        # TODO: Add admin permission check here
        # For now, assume the API Gateway handles admin authentication
        
        table = dynamodb.Table(ACCESS_REQUESTS_TABLE)
        
        # Scan all requests
        response = table.scan()
        requests = response.get('Items', [])
        
        # Sort by created_at descending (newest first)
        requests.sort(key=lambda x: x.get('created_at', ''), reverse=True)
        
        return create_success_response({
            "requests": requests,
            "total": len(requests)
        })
        
    except Exception as e:
        logger.error(f"Error getting all access requests: {str(e)}")
        return create_error_response(f"Failed to get access requests: {str(e)}", 500)

def handle_admin_update_request_status(admin_user_id: str, admin_email: str, target_user_id: str, request_data: Dict[str, Any]) -> Dict[str, Any]:
    """Handle PUT /admin/access-requests/{userId}/status - Update request status (admin only)."""
    try:
        # TODO: Add admin permission check here
        # For now, assume the API Gateway handles admin authentication
        
        if not target_user_id:
            return create_error_response("User ID is required", 400)
        
        status = request_data.get("status")
        if status not in ["approved", "rejected"]:
            return create_error_response("Status must be 'approved' or 'rejected'", 400)
        
        table = dynamodb.Table(ACCESS_REQUESTS_TABLE)
        
        # Check if request exists
        response = table.get_item(Key={"user_id": target_user_id})
        if "Item" not in response:
            return create_error_response("Access request not found", 404)
        
        # Update the status
        current_time = datetime.now(timezone.utc).isoformat()
        
        table.update_item(
            Key={"user_id": target_user_id},
            UpdateExpression="SET #status = :status, updated_at = :updated_at",
            ExpressionAttributeNames={"#status": "status"},
            ExpressionAttributeValues={
                ":status": status,
                ":updated_at": current_time
            }
        )
        
        logger.info(f"Access request status updated by admin {admin_user_id}: user={target_user_id}, status={status}")
        
        return create_success_response({
            "message": f"Access request {status} successfully",
            "user_id": target_user_id,
            "status": status,
            "updated_by": admin_user_id,
            "updated_at": current_time
        })
        
    except Exception as e:
        logger.error(f"Error updating access request status: {str(e)}")
        return create_error_response(f"Failed to update access request status: {str(e)}", 500)