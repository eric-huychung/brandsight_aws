"""Tests for Lambda infrastructure services."""

import pytest
import json
from unittest.mock import Mock, patch, AsyncMock
import sys
import os

# Add shared modules to path
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..', 'lambda', 'shared', 'services'))
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..', 'lambda', 'shared', 'models'))
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..', 'lambda', 'shared', 'utils'))


class TestLambdaDynamoDBClient:
    """Test DynamoDB client functionality."""
    
    @pytest.fixture
    def mock_table(self):
        """Mock DynamoDB table."""
        table = Mock()
        return table
    
    @pytest.fixture
    def db_client(self, mock_table):
        """Create DynamoDB client with mocked table."""
        with patch('lambda_infrastructure.boto3.resource') as mock_resource:
            mock_dynamodb = Mock()
            mock_dynamodb.Table.return_value = mock_table
            mock_resource.return_value = mock_dynamodb
            
            from lambda_infrastructure import LambdaDynamoDBClient
            return LambdaDynamoDBClient("test-table")
    
    @pytest.mark.asyncio
    async def test_create_competitor_analysis(self, db_client, mock_table):
        """Test creating competitor analysis record."""
        from lambda_models import CompetitorAnalysis
        
        analysis = CompetitorAnalysis(
            brand_name="Tesla",
            user_id="test_user",
            competitor_name="Ford",
            year=2024,
            month=12,
            mentions=100,
            sentiment=0.7,
            top_keywords=["electric", "cars"],
            comparison_score=0.8
        )
        
        await db_client.create_competitor_analysis(analysis)
        
        mock_table.put_item.assert_called_once()
        call_args = mock_table.put_item.call_args[1]
        item = call_args["Item"]
        
        assert item["brand_name"] == "Tesla"
        assert item["competitor_name"] == "Ford"
        assert "PK" in item
        assert "SK" in item
    
    @pytest.mark.asyncio
    async def test_get_competitor_analysis(self, db_client, mock_table):
        """Test getting competitor analysis record."""
        mock_table.get_item.return_value = {
            "Item": {
                "brand_name": "Tesla",
                "user_id": "test_user",
                "competitor_name": "Ford",
                "year": 2024,
                "month": 12,
                "mentions": 100,
                "sentiment": 0.7,
                "top_keywords": ["electric", "cars"],
                "comparison_score": 0.8,
                "created_at": "2024-12-01T00:00:00"
            }
        }
        
        result = await db_client.get_competitor_analysis("Tesla", "test_user", "Ford", 2024, 12)
        
        assert result is not None
        assert result.brand_name == "Tesla"
        assert result.competitor_name == "Ford"
        assert result.mentions == 100
    
    @pytest.mark.asyncio
    async def test_get_competitor_analysis_not_found(self, db_client, mock_table):
        """Test getting non-existent competitor analysis."""
        mock_table.get_item.return_value = {}
        
        result = await db_client.get_competitor_analysis("Tesla", "test_user", "Ford", 2024, 12)
        
        assert result is None


class TestLambdaBedrockClient:
    """Test Bedrock client functionality."""
    
    @pytest.fixture
    def bedrock_client(self):
        """Create Bedrock client with mocked boto3."""
        with patch('lambda_infrastructure.boto3.client') as mock_client, \
             patch('lambda_infrastructure.OptimizedPromptTemplates') as mock_templates, \
             patch('lambda_infrastructure.CostTracker') as mock_tracker:
            
            from lambda_infrastructure import LambdaBedrockClient
            return LambdaBedrockClient()
    
    @pytest.mark.asyncio
    async def test_analyze_brand_sentiment(self, bedrock_client):
        """Test brand sentiment analysis."""
        mock_response = {
            "content": [{
                "text": json.dumps({
                    "sentiment_score": 0.8,
                    "key_points": ["innovative", "market leader"],
                    "confidence": 0.9,
                    "tone": "positive"
                })
            }]
        }
        
        with patch.object(bedrock_client, '_invoke_model_async', return_value=mock_response), \
             patch.object(bedrock_client.prompt_templates, 'sentiment_analysis_efficient', return_value="mock prompt"), \
             patch.object(bedrock_client.cost_tracker, 'track_usage'), \
             patch.object(bedrock_client.cost_tracker, 'get_usage_stats', return_value={}):
            
            result = await bedrock_client.analyze_brand_sentiment("Tesla", "electric vehicles", "Tesla is amazing")
            
            assert result["sentiment_score"] == 0.8
            assert "positive_aspects" in result
    
    @pytest.mark.asyncio
    async def test_generate_analysis_questions(self, bedrock_client):
        """Test analysis question generation."""
        mock_response = {
            "content": [{
                "text": json.dumps([
                    "What is Tesla's market position?",
                    "Who are Tesla's competitors?",
                    "What are Tesla's advantages?"
                ])
            }]
        }
        
        with patch.object(bedrock_client, '_invoke_model_async', return_value=mock_response):
            questions = await bedrock_client.generate_analysis_questions("Tesla", "electric vehicles")
            
            assert len(questions) == 3
            assert all("Tesla" in q for q in questions)
    
    @pytest.mark.asyncio
    async def test_analyze_competitive_landscape(self, bedrock_client):
        """Test competitive landscape analysis."""
        mock_response = {
            "content": [{
                "text": json.dumps({
                    "market_position": "Leader",
                    "competitive_advantages": ["Innovation", "Brand"],
                    "market_share_estimate": 25,
                    "recommendations": ["Expand market"],
                    "competitor_strengths": {"Ford": "Traditional"}
                })
            }]
        }
        
        with patch.object(bedrock_client, '_invoke_model_async', return_value=mock_response), \
             patch.object(bedrock_client.prompt_templates, 'competitive_analysis_focused', return_value="mock prompt"), \
             patch.object(bedrock_client.cost_tracker, 'track_usage'), \
             patch.object(bedrock_client.cost_tracker, 'get_usage_stats', return_value={}):
            
            result = await bedrock_client.analyze_competitive_landscape("Tesla", ["Ford", "GM"], "electric vehicles")
            
            assert result["market_positioning"] == "Leader"
            assert "competitive_advantages" in result


class TestLambdaS3Client:
    """Test S3 client functionality."""
    
    @pytest.fixture
    def s3_client(self):
        """Create S3 client with mocked boto3."""
        with patch('lambda_infrastructure.boto3.client') as mock_client:
            from lambda_infrastructure import LambdaS3Client
            return LambdaS3Client("test-bucket")
    
    @pytest.mark.asyncio
    async def test_upload_pdf_report(self, s3_client):
        """Test PDF report upload."""
        pdf_content = b"fake pdf content"
        
        with patch.object(s3_client.s3, 'head_bucket'), \
             patch.object(s3_client.s3, 'put_object'), \
             patch.object(s3_client.s3, 'generate_presigned_url', return_value="https://test-url.com"):
            
            url = await s3_client.upload_pdf_report("test.pdf", pdf_content)
            
            assert url == "https://test-url.com"
            s3_client.s3.put_object.assert_called_once()
    
    @pytest.mark.asyncio
    async def test_upload_pdf_report_bucket_not_exists(self, s3_client):
        """Test PDF upload when bucket doesn't exist."""
        pdf_content = b"fake pdf content"
        
        # Mock bucket doesn't exist, but creation fails
        with patch.object(s3_client.s3, 'head_bucket', side_effect=Exception("Bucket not found")), \
             patch.object(s3_client.s3, 'create_bucket', side_effect=Exception("Cannot create")):
            
            url = await s3_client.upload_pdf_report("test.pdf", pdf_content)
            
            # Should return mock URL even if upload fails
            assert "test-bucket" in url
            assert "test.pdf" in url
    
    @pytest.mark.asyncio
    async def test_get_pdf_report(self, s3_client):
        """Test getting PDF report."""
        mock_response = {
            "Body": Mock()
        }
        mock_response["Body"].read.return_value = b"pdf content"
        
        with patch.object(s3_client.s3, 'get_object', return_value=mock_response):
            content = await s3_client.get_pdf_report("test.pdf")
            
            assert content == b"pdf content"
            s3_client.s3.get_object.assert_called_once_with(
                Bucket="test-bucket",
                Key="test.pdf"
            )