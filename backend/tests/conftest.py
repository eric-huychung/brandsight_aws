"""Pytest configuration and shared fixtures."""

import pytest
import os
import sys
from unittest.mock import Mock, patch

# Add all necessary paths for imports
backend_root = os.path.dirname(os.path.dirname(__file__))
sys.path.insert(0, os.path.join(backend_root, 'lambda', 'functions'))
sys.path.insert(0, os.path.join(backend_root, 'lambda', 'shared', 'auth'))
sys.path.insert(0, os.path.join(backend_root, 'lambda', 'shared', 'models'))
sys.path.insert(0, os.path.join(backend_root, 'lambda', 'shared', 'services'))
sys.path.insert(0, os.path.join(backend_root, 'lambda', 'shared', 'utils'))

# Set environment variables for testing
os.environ.setdefault('DYNAMODB_TABLE_NAME', 'brandsight-test')
os.environ.setdefault('S3_BUCKET_NAME', 'brandsight-test-bucket')
os.environ.setdefault('CLERK_SECRET_KEY', 'test_clerk_secret')
os.environ.setdefault('AWS_REGION', 'us-east-1')
os.environ.setdefault('ENVIRONMENT', 'test')
os.environ.setdefault('LOG_LEVEL', 'INFO')


@pytest.fixture(autouse=True)
def mock_aws_services():
    """Mock AWS services for all tests."""
    with patch('boto3.client') as mock_client, \
         patch('boto3.resource') as mock_resource:
        
        # Mock Bedrock client
        mock_bedrock = Mock()
        mock_bedrock.invoke_model.return_value = {
            'body': Mock()
        }
        
        # Mock DynamoDB resource
        mock_dynamodb = Mock()
        mock_table = Mock()
        mock_dynamodb.Table.return_value = mock_table
        
        # Mock S3 client
        mock_s3 = Mock()
        
        def client_side_effect(service_name, **kwargs):
            if service_name == 'bedrock-runtime':
                return mock_bedrock
            elif service_name == 's3':
                return mock_s3
            return Mock()
        
        def resource_side_effect(service_name, **kwargs):
            if service_name == 'dynamodb':
                return mock_dynamodb
            return Mock()
        
        mock_client.side_effect = client_side_effect
        mock_resource.side_effect = resource_side_effect
        
        yield {
            'bedrock': mock_bedrock,
            'dynamodb': mock_dynamodb,
            'table': mock_table,
            's3': mock_s3
        }


@pytest.fixture
def sample_brand_data():
    """Sample brand data for testing."""
    return {
        "brand_name": "Tesla",
        "focus_topic": "electric vehicles",
        "user_id": "test_user_123",
        "competitors": ["Ford", "GM", "BMW"],
        "keywords": ["electric", "vehicles", "sustainable", "innovation"]
    }


@pytest.fixture
def sample_mention_data():
    """Sample mention data for testing."""
    return {
        "brand_name": "Tesla",
        "content": "Tesla makes amazing electric vehicles with cutting-edge technology",
        "source": "social_media",
        "sentiment": 0.8,
        "keywords": ["tesla", "electric", "vehicles", "technology"],
        "timestamp": "2024-12-01T00:00:00Z"
    }


@pytest.fixture
def sample_user_claims():
    """Sample user claims for authentication testing."""
    return {
        "sub": "user_123",
        "email": "test@example.com",
        "given_name": "Test",
        "family_name": "User",
        "public_metadata": {
            "role": "admin",
            "assignedBrand": "Tesla"
        }
    }


@pytest.fixture
def mock_lambda_context():
    """Mock Lambda context."""
    context = Mock()
    context.aws_request_id = "test-request-id-123"
    context.function_name = "test-function"
    context.function_version = "1"
    context.invoked_function_arn = "arn:aws:lambda:us-east-1:123456789012:function:test"
    context.memory_limit_in_mb = 128
    context.get_remaining_time_in_millis.return_value = 30000
    return context


@pytest.fixture
def mock_api_gateway_event():
    """Mock API Gateway event."""
    return {
        "httpMethod": "POST",
        "path": "/test",
        "resource": "/test",
        "headers": {
            "Content-Type": "application/json",
            "Authorization": "Bearer test_token"
        },
        "queryStringParameters": None,
        "body": None,
        "isBase64Encoded": False,
        "requestContext": {
            "requestId": "test-request-id",
            "stage": "test",
            "httpMethod": "POST",
            "path": "/test"
        }
    }


# Mock external dependencies that might not be available in test environment
@pytest.fixture(autouse=True)
def mock_external_imports():
    """Mock external imports that might not be available."""
    # Create mock modules with necessary attributes
    mock_optimized_prompts = Mock()
    mock_optimized_prompts.OptimizedPromptTemplates = Mock()
    mock_optimized_prompts.PromptOptimizer = Mock()
    mock_optimized_prompts.CostTracker = Mock()
    
    mock_jwt = Mock()
    mock_jwt.decode = Mock(return_value={"sub": "test_user"})
    
    mock_requests = Mock()
    mock_response = Mock()
    mock_response.status_code = 200
    mock_response.json.return_value = {"test": "data"}
    mock_requests.get.return_value = mock_response
    mock_requests.post.return_value = mock_response
    
    with patch.dict('sys.modules', {
        'optimized_prompts': mock_optimized_prompts,
        'jwt': mock_jwt,
        'requests': mock_requests
    }):
        yield


# Configure pytest to handle async tests
pytest_plugins = ['pytest_asyncio']