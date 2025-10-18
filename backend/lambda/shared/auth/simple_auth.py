"""Simplified authentication for Lambda functions."""

import json
import logging
from typing import Dict, Any, Optional


def validate_clerk_token(event: Dict[str, Any]) -> Optional[Dict[str, Any]]:
    """
    Validate Clerk token from the event.
    For now, this is a simplified implementation for testing.
    """
    # Check for Authorization header
    headers = event.get("headers", {})
    auth_header = headers.get("Authorization") or headers.get("authorization")
    
    if not auth_header:
        logging.warning("No Authorization header found")
        return None
    
    # For testing purposes, accept any token that starts with "Bearer "
    if not auth_header.startswith("Bearer "):
        logging.warning("Invalid Authorization header format")
        return None
    
    token = auth_header.replace("Bearer ", "")
    
    # TODO: Implement actual Clerk token validation
    # For now, return a mock claims object for testing
    mock_claims = {
        "sub": "user_123",
        "email": "test@example.com",
        "iat": 1640995200,
        "exp": 1640998800
    }
    
    logging.info(f"Token validated successfully for user: {mock_claims.get('sub')}")
    return mock_claims


def extract_user_id_from_claims(claims: Dict[str, Any]) -> Optional[str]:
    """Extract user ID from JWT claims."""
    if not claims:
        return None
    
    # Try different possible user ID fields
    user_id = claims.get("sub") or claims.get("user_id") or claims.get("id")
    
    if not user_id:
        logging.warning("No user ID found in claims")
        return None
    
    return str(user_id)


def get_user_from_event(event: Dict[str, Any]) -> Optional[Dict[str, Any]]:
    """Get user information from the event."""
    claims = validate_clerk_token(event)
    if not claims:
        return None
    
    user_id = extract_user_id_from_claims(claims)
    if not user_id:
        return None
    
    return {
        "user_id": user_id,
        "email": claims.get("email"),
        "claims": claims
    }