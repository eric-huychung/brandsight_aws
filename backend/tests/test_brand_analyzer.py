"""Tests for brand analyzer Lambda function."""

import pytest
import json
from unittest.mock import Mock, patch, AsyncMock
import sys
import os

# Add lambda functions to path
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..', 'lambda', 'functions'))
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..', 'lambda', 'shared', 'auth'))
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..', 'lambda', 'shared', 'utils'))


class TestBrandAnalyzer:
    """Test brand analyzer functionality."""
    
    @pytest.fixture
    def mock_event(self):
        """Mock Lambda event."""
        return {
            "httpMethod": "POST",
            "headers": {"Authorization": "Bearer test_token"},
            "body": json.dumps({
                "brandName": "Tesla",
                "focusTopic": "electric vehicles"
            })
        }
    
    @pytest.fixture
    def mock_context(self):
        """Mock Lambda context."""
        context = Mock()
        context.aws_request_id = "test-request-id"
        return context
    
    @patch('brand_analyzer.validate_permissions')
    @patch('brand_analyzer.analyze_brand_complete')
    def test_lambda_handler_success(self, mock_analyze, mock_validate, mock_event, mock_context):
        """Test successful brand analysis."""
        # Mock permissions
        mock_permissions = Mock()
        mock_permissions.can_access_brand_analysis = True
        mock_permissions.user_id = "test_user"
        mock_permissions.to_dict.return_value = {"role": "admin"}
        mock_validate.return_value = mock_permissions
        
        # Mock analysis result
        mock_analyze.return_value = {
            "brand_name": "Tesla",
            "topic": "electric vehicles",
            "status": "completed",
            "results": {"analysis": {"overall_score": 85}}
        }
        
        from brand_analyzer import lambda_handler
        
        result = lambda_handler(mock_event, mock_context)
        
        assert result["statusCode"] == 200
        response_data = json.loads(result["body"])
        assert response_data["brand_name"] == "Tesla"
        assert response_data["topic"] == "electric vehicles"
    
    @patch('brand_analyzer.validate_permissions')
    def test_lambda_handler_permission_denied(self, mock_validate, mock_event, mock_context):
        """Test permission denied for non-admin user."""
        mock_permissions = Mock()
        mock_permissions.can_access_brand_analysis = False
        mock_validate.return_value = mock_permissions
        
        from brand_analyzer import lambda_handler
        
        result = lambda_handler(mock_event, mock_context)
        
        assert result["statusCode"] == 403
        response_data = json.loads(result["body"])
        assert "admin access" in response_data["message"].lower()
    
    def test_lambda_handler_missing_params(self, mock_context):
        """Test missing required parameters."""
        event = {
            "httpMethod": "POST",
            "headers": {"Authorization": "Bearer test_token"},
            "body": json.dumps({"brandName": "Tesla"})  # Missing focusTopic
        }
        
        with patch('brand_analyzer.validate_permissions') as mock_validate:
            mock_permissions = Mock()
            mock_permissions.can_access_brand_analysis = True
            mock_permissions.user_id = "test_user"
            mock_validate.return_value = mock_permissions
            
            from brand_analyzer import lambda_handler
            
            result = lambda_handler(event, mock_context)
            
            assert result["statusCode"] == 400
            response_data = json.loads(result["body"])
            assert "focusTopic is required" in response_data["message"]
    
    @patch('brand_analyzer.call_claude_with_validation')
    @pytest.mark.asyncio
    async def test_generate_questions(self, mock_claude):
        """Test question generation."""
        mock_claude.return_value = [
            "What is Tesla's market position in electric vehicles?",
            "Who are Tesla's main competitors?",
            "What are Tesla's key advantages?"
        ]
        
        from brand_analyzer import generate_questions, BrandAnalysisSession
        
        session = BrandAnalysisSession("Tesla", "electric vehicles", "test_user")
        questions = await generate_questions(session)
        
        assert len(questions) == 3
        assert all("Tesla" in q for q in questions)
        assert session.questions == questions
    
    @patch('brand_analyzer.call_claude_with_validation')
    @pytest.mark.asyncio
    async def test_analyze_sentiment_from_responses(self, mock_claude):
        """Test sentiment analysis."""
        mock_claude.return_value = {
            "sentiment_score": 0.75,
            "positive_aspects": ["innovative", "market leader"],
            "negative_aspects": ["expensive"],
            "overall_tone": "positive",
            "confidence": 0.9,
            "key_insights": ["Strong brand perception"]
        }
        
        from brand_analyzer import analyze_sentiment_from_responses, BrandAnalysisSession
        
        session = BrandAnalysisSession("Tesla", "electric vehicles", "test_user")
        session.question_responses = ["Response 1", "Response 2", "Response 3"]
        
        result = await analyze_sentiment_from_responses(session)
        
        assert result["sentiment_score"] == 0.75
        assert result["overall_tone"] == "positive"
        assert len(result["positive_aspects"]) == 2