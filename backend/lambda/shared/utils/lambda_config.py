"""Lambda-specific configuration without Pydantic dependencies."""

import os
import logging
from typing import Optional


def get_log_level() -> str:
    """Get log level from environment."""
    return os.getenv('LOG_LEVEL', 'INFO').upper()


def is_lambda_environment() -> bool:
    """Check if running in Lambda environment."""
    return bool(os.getenv('AWS_LAMBDA_FUNCTION_NAME'))


def configure_logging():
    """Configure logging for Lambda environment."""
    log_level = getattr(logging, get_log_level(), logging.INFO)
    
    # Configure root logger
    logging.basicConfig(
        level=log_level,
        format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
    )
    
    # Reduce noise from AWS SDK
    logging.getLogger('boto3').setLevel(logging.WARNING)
    logging.getLogger('botocore').setLevel(logging.WARNING)
    logging.getLogger('urllib3').setLevel(logging.WARNING)


def get_logger(name: str) -> logging.Logger:
    """Get a logger instance."""
    return logging.getLogger(name)


# Environment variables with defaults
DYNAMODB_TABLE_NAME = os.getenv('DYNAMODB_TABLE_NAME', 'brandsight-dev')
S3_BUCKET_NAME = os.getenv('S3_BUCKET_NAME', 'brandsight-pdf-reports-dev')
CLERK_SECRET_KEY = os.getenv('CLERK_SECRET_KEY', '')
AWS_REGION = os.getenv('AWS_REGION', 'us-east-1')
ENVIRONMENT = os.getenv('ENVIRONMENT', 'dev')