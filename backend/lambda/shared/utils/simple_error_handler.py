"""Simplified error handling for Lambda functions without external dependencies."""

import json
import logging
import traceback
import time
import os
from datetime import datetime
from functools import wraps
from typing import Any, Callable, Dict, Optional


def get_cors_headers(origin: str = None) -> Dict[str, str]:
    """Get CORS headers based on environment configuration."""
    cors_origins = os.environ.get("CORS_ORIGINS", "*")
    
    # Always allow localhost for development
    if origin and ("localhost" in origin or "127.0.0.1" in origin):
        allow_origin = origin
    elif cors_origins == "*":
        allow_origin = "*"
    elif origin and cors_origins != "*":
        allowed_origins = [o.strip() for o in cors_origins.split(",")]
        if origin in allowed_origins:
            allow_origin = origin
        else:
            allow_origin = "*"  # Be permissive for development
    else:
        allow_origin = "*"
    
    return {
        "Access-Control-Allow-Origin": allow_origin,
        "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
        "Access-Control-Allow-Headers": "Content-Type, Authorization, x-api-key, X-Requested-With, Accept",
        "Access-Control-Max-Age": "86400",
        "Access-Control-Allow-Credentials": "false"
    }


def lambda_error_handler(function_name: str):
    """Decorator for Lambda function error handling."""
    def decorator(func: Callable) -> Callable:
        @wraps(func)
        def wrapper(event: Dict[str, Any], context: Any) -> Dict[str, Any]:
            try:
                return func(event, context)
            except Exception as e:
                logging.error(f"Lambda function {function_name} error: {str(e)}")
                logging.error(f"Traceback: {traceback.format_exc()}")
                
                # Extract origin from headers for CORS
                headers = event.get("headers", {})
                origin = headers.get("Origin") or headers.get("origin")
                
                return {
                    "statusCode": 500,
                    "headers": {
                        "Content-Type": "application/json",
                        **get_cors_headers(origin)
                    },
                    "body": json.dumps({
                        "error": {
                            "code": "INTERNAL_ERROR",
                            "message": "An internal error occurred"
                        },
                        "requestId": getattr(context, 'aws_request_id', 'unknown'),
                        "timestamp": datetime.utcnow().isoformat()
                    })
                }
        return wrapper
    return decorator


def lambda_cors_handler(origin: str = None) -> Dict[str, Any]:
    """Handle CORS preflight requests."""
    return {
        "statusCode": 200,
        "headers": get_cors_headers(origin),
        "body": ""
    }


class LambdaErrorHandler:
    """Simple error handler for Lambda responses."""
    
    @staticmethod
    def create_success_response(data: Any, origin: str = None) -> Dict[str, Any]:
        """Create a successful response."""
        headers = {
            "Content-Type": "application/json",
            **get_cors_headers(origin)
        }
        return {
            "statusCode": 200,
            "headers": headers,
            "body": json.dumps(data)
        }
    
    @staticmethod
    def create_error_response(
        status_code: int,
        error_code: str,
        message: str,
        request_id: str = "unknown",
        origin: str = None
    ) -> Dict[str, Any]:
        """Create an error response."""
        headers = {
            "Content-Type": "application/json",
            **get_cors_headers(origin)
        }
        return {
            "statusCode": status_code,
            "headers": headers,
            "body": json.dumps({
                "error": {
                    "code": error_code,
                    "message": message
                },
                "requestId": request_id,
                "timestamp": datetime.utcnow().isoformat()
            })
        }


class LambdaMetrics:
    """Simple metrics logging for Lambda functions."""
    
    @staticmethod
    def log_performance_metrics(
        operation: str,
        duration_ms: float,
        status: str,
        additional_metrics: Optional[Dict[str, Any]] = None
    ):
        """Log performance metrics."""
        metrics = {
            "operation": operation,
            "duration_ms": duration_ms,
            "status": status,
            "timestamp": datetime.utcnow().isoformat()
        }
        
        if additional_metrics:
            metrics.update(additional_metrics)
        
        logging.info(f"Performance metrics: {json.dumps(metrics)}")
    
    @staticmethod
    def log_business_metrics(
        metric_name: str,
        value: float,
        dimensions: Optional[Dict[str, str]] = None
    ):
        """Log business metrics."""
        metrics = {
            "metric_name": metric_name,
            "value": value,
            "timestamp": datetime.utcnow().isoformat()
        }
        
        if dimensions:
            metrics["dimensions"] = dimensions
        
        logging.info(f"Business metrics: {json.dumps(metrics)}")


def with_retry(max_attempts: int = 3, operation_name: str = "operation"):
    """Decorator for retry logic."""
    def decorator(func: Callable) -> Callable:
        @wraps(func)
        def wrapper(*args, **kwargs):
            last_exception = None
            
            for attempt in range(max_attempts):
                try:
                    return func(*args, **kwargs)
                except Exception as e:
                    last_exception = e
                    if attempt < max_attempts - 1:
                        wait_time = (2 ** attempt) * 0.1  # Exponential backoff
                        time.sleep(wait_time)
                        logging.warning(f"Retry {attempt + 1}/{max_attempts} for {operation_name}: {str(e)}")
                    else:
                        logging.error(f"All {max_attempts} attempts failed for {operation_name}")
            
            raise last_exception
        return wrapper
    return decorator