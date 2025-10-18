"""Tests for mentions tracker Lambda function."""

import pytest
import json
from unittest.mock import Mock, patch, AsyncMock
import sys
import os

# Add lambda functions to path
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..', 'lambda', 'functions'))
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..', 'lambda', 'shared', 'utils'))


class TestMentionsTracker:
    """Test mentions tracker functionality."""
    
    @pytest.fixture
    def mock_context(self):
        """Mock Lambda context."""
        context = Mock()
        context.aws_request_id = "test-request-id"
        return context
    
    def test_track_mentions_post(self, mock_context):
        """Test tracking new mentions."""
        event = {
            "httpMethod": "POST",
            "path": "/track",
            "body": json.dumps({
                "brand_name": "Tesla",
                "content": "Tesla makes great electric cars",
                "source": "social_media"
            })
        }
        
        with patch('mentions_tracker.bedrock_client') as mock_bedrock:
            mock_bedrock.analyze_brand_sentiment = AsyncMock(return_value={
                "sentiment_score": 0.8
            })
            
            from mentions_tracker import lambda_handler
            
            result = lambda_handler(event, mock_context)
            
            assert result["statusCode"] == 200
            response_data = json.loads(result["body"])
            assert response_data["brand_name"] == "Tesla"
            assert response_data["status"] == "tracked"
            assert response_data["sentiment_score"] == 0.8
    
    def test_get_mention_aggregates(self, mock_context):
        """Test getting mention aggregates."""
        event = {
            "httpMethod": "GET",
            "path": "/aggregate",
            "queryStringParameters": {
                "brand_name": "Tesla",
                "year": "2024",
                "month": "12"
            }
        }
        
        from mentions_tracker import lambda_handler
        
        result = lambda_handler(event, mock_context)
        
        assert result["statusCode"] == 200
        response_data = json.loads(result["body"])
        assert response_data["brand_name"] == "Tesla"
        assert response_data["period"] == "2024-12"
        assert "aggregate_data" in response_data
        assert "summary" in response_data
    
    def test_get_sentiment_analysis(self, mock_context):
        """Test getting sentiment analysis."""
        event = {
            "httpMethod": "GET",
            "path": "/sentiment",
            "queryStringParameters": {
                "brand_name": "Tesla",
                "year": "2024",
                "month": "12"
            }
        }
        
        from mentions_tracker import lambda_handler
        
        result = lambda_handler(event, mock_context)
        
        assert result["statusCode"] == 200
        response_data = json.loads(result["body"])
        assert response_data["brand_name"] == "Tesla"
        assert "sentiment_analysis" in response_data
        assert "insights" in response_data
    
    def test_mentions_overview(self, mock_context):
        """Test getting mentions overview."""
        event = {
            "httpMethod": "GET",
            "queryStringParameters": {
                "brand_name": "Tesla"
            }
        }
        
        from mentions_tracker import lambda_handler
        
        result = lambda_handler(event, mock_context)
        
        assert result["statusCode"] == 200
        response_data = json.loads(result["body"])
        assert response_data["brand_name"] == "Tesla"
        assert "overview" in response_data
        assert "recent_activity" in response_data
        assert "sentiment_summary" in response_data
    
    def test_extract_keywords(self):
        """Test keyword extraction utility."""
        from mentions_tracker import _extract_keywords
        
        text = "Tesla makes amazing electric vehicles with great performance and innovative technology"
        keywords = _extract_keywords(text)
        
        assert isinstance(keywords, list)
        assert len(keywords) > 0
        assert "tesla" in keywords
        assert "electric" in keywords
        assert "vehicles" in keywords
        # Stop words should be filtered out
        assert "the" not in keywords
        assert "and" not in keywords
    
    def test_cors_preflight(self, mock_context):
        """Test CORS preflight request."""
        event = {"httpMethod": "OPTIONS"}
        
        from mentions_tracker import lambda_handler
        
        result = lambda_handler(event, mock_context)
        
        assert result["statusCode"] == 200
        assert "Access-Control-Allow-Origin" in result["headers"]
        assert "Access-Control-Allow-Methods" in result["headers"]