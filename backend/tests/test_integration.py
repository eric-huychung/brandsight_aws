"""Integration tests for main Lambda functions."""

import pytest
import json
from unittest.mock import Mock, patch, AsyncMock
import sys
import os


class TestIntegration:
    """Integration tests for Lambda functions."""
    
    def test_brand_analyzer_to_mentions_tracker_flow(self, mock_lambda_context, sample_brand_data):
        """Test flow from brand analysis to mention tracking."""
        # Step 1: Brand analysis
        brand_event = {
            "httpMethod": "POST",
            "headers": {"Authorization": "Bearer admin_token"},
            "body": json.dumps({
                "brandName": sample_brand_data["brand_name"],
                "focusTopic": sample_brand_data["focus_topic"]
            })
        }
        
        with patch('brand_analyzer.validate_permissions') as mock_validate, \
             patch('brand_analyzer.analyze_brand_complete') as mock_analyze:
            
            # Mock admin permissions
            mock_permissions = Mock()
            mock_permissions.can_access_brand_analysis = True
            mock_permissions.user_id = sample_brand_data["user_id"]
            mock_permissions.to_dict.return_value = {"role": "admin"}
            mock_validate.return_value = mock_permissions
            
            # Mock analysis result
            mock_analyze.return_value = {
                "brand_name": sample_brand_data["brand_name"],
                "topic": sample_brand_data["focus_topic"],
                "status": "completed",
                "results": {
                    "analysis": {
                        "overall_score": 85,
                        "mention_count": 150,
                        "sentiment_score": 0.7
                    }
                }
            }
            
            from brand_analyzer import lambda_handler as brand_handler
            brand_result = brand_handler(brand_event, mock_lambda_context)
            
            assert brand_result["statusCode"] == 200
            brand_data = json.loads(brand_result["body"])
            
            # Step 2: Use brand analysis results for mention tracking
            mention_event = {
                "httpMethod": "POST",
                "path": "/track",
                "body": json.dumps({
                    "brand_name": brand_data["brand_name"],
                    "content": f"Analysis shows {brand_data['brand_name']} has strong market position",
                    "source": "analysis_system"
                })
            }
            
            with patch('mentions_tracker.bedrock_client') as mock_bedrock:
                mock_bedrock.analyze_brand_sentiment = AsyncMock(return_value={
                    "sentiment_score": 0.8
                })
                
                from mentions_tracker import lambda_handler as mentions_handler
                mention_result = mentions_handler(mention_event, mock_lambda_context)
                
                assert mention_result["statusCode"] == 200
                mention_data = json.loads(mention_result["body"])
                
                # Verify data consistency
                assert mention_data["brand_name"] == brand_data["brand_name"]
                assert mention_data["status"] == "tracked"
    
    def test_auth_middleware_integration(self, mock_lambda_context):
        """Test authentication middleware integration."""
        # Test with valid admin token
        admin_event = {
            "httpMethod": "POST",
            "headers": {"Authorization": "Bearer admin_token"},
            "body": json.dumps({"brandName": "Tesla", "focusTopic": "electric vehicles"})
        }
        
        with patch('clerk_auth_middleware.ClerkTokenValidator') as mock_validator_class:
            mock_validator = Mock()
            mock_validator.extract_token_from_event.return_value = "admin_token"
            mock_validator.validate_token.return_value = {
                "sub": "admin_user",
                "email": "admin@example.com",
                "public_metadata": {"role": "admin"}
            }
            mock_validator_class.return_value = mock_validator
            
            from clerk_auth_middleware import validate_permissions
            permissions = validate_permissions(admin_event, mock_lambda_context)
            
            assert permissions.is_admin
            assert permissions.can_access_brand_analysis
            
            # Test with client token
            client_event = {
                "httpMethod": "GET",
                "headers": {"Authorization": "Bearer client_token"},
                "queryStringParameters": {"brand_name": "Tesla"}
            }
            
            mock_validator.extract_token_from_event.return_value = "client_token"
            mock_validator.validate_token.return_value = {
                "sub": "client_user",
                "email": "client@example.com",
                "public_metadata": {"role": "client", "assignedBrand": "Tesla"}
            }
            
            with patch('clerk_auth_middleware.UserPermissions._check_brand_assignment', return_value="Tesla"):
                permissions = validate_permissions(client_event, mock_lambda_context)
                
                assert permissions.is_client
                assert not permissions.can_access_brand_analysis
                assert permissions.can_access_brand("Tesla")
    
    def test_error_handling_integration(self, mock_lambda_context):
        """Test error handling across Lambda functions."""
        # Test brand analyzer with invalid input
        invalid_event = {
            "httpMethod": "POST",
            "headers": {"Authorization": "Bearer admin_token"},
            "body": json.dumps({"brandName": "Tesla"})  # Missing focusTopic
        }
        
        with patch('brand_analyzer.validate_permissions') as mock_validate:
            mock_permissions = Mock()
            mock_permissions.can_access_brand_analysis = True
            mock_permissions.user_id = "admin_user"
            mock_validate.return_value = mock_permissions
            
            from brand_analyzer import lambda_handler as brand_handler
            result = brand_handler(invalid_event, mock_lambda_context)
            
            assert result["statusCode"] == 400
            error_data = json.loads(result["body"])
            assert "focusTopic is required" in error_data["message"]
        
        # Test mentions tracker with invalid input
        invalid_mention_event = {
            "httpMethod": "POST",
            "path": "/track",
            "body": json.dumps({"brand_name": "Tesla"})  # Missing content
        }
        
        from mentions_tracker import lambda_handler as mentions_handler
        result = mentions_handler(invalid_mention_event, mock_lambda_context)
        
        assert result["statusCode"] == 500  # Should handle error gracefully
    
    def test_cors_handling_integration(self, mock_lambda_context):
        """Test CORS handling across Lambda functions."""
        cors_event = {"httpMethod": "OPTIONS"}
        
        # Test brand analyzer CORS
        with patch('brand_analyzer.validate_permissions'):
            from brand_analyzer import lambda_handler as brand_handler
            result = brand_handler(cors_event, mock_lambda_context)
            
            assert result["statusCode"] == 200
            assert "Access-Control-Allow-Origin" in result["headers"]
            assert result["headers"]["Access-Control-Allow-Origin"] == "*"
        
        # Test mentions tracker CORS
        from mentions_tracker import lambda_handler as mentions_handler
        result = mentions_handler(cors_event, mock_lambda_context)
        
        assert result["statusCode"] == 200
        assert "Access-Control-Allow-Origin" in result["headers"]
    
    @pytest.mark.asyncio
    async def test_infrastructure_services_integration(self, mock_aws_services):
        """Test integration between infrastructure services."""
        from lambda_infrastructure import LambdaDynamoDBClient, LambdaBedrockClient, LambdaS3Client
        from lambda_models import CompetitorAnalysis
        
        # Initialize clients
        db_client = LambdaDynamoDBClient("test-table")
        bedrock_client = LambdaBedrockClient()
        s3_client = LambdaS3Client("test-bucket")
        
        # Test workflow: Analyze -> Store -> Generate Report
        
        # Step 1: Analyze with Bedrock
        mock_bedrock_response = {
            "content": [{
                "text": json.dumps({
                    "sentiment_score": 0.8,
                    "key_points": ["innovative", "market leader"],
                    "confidence": 0.9,
                    "tone": "positive"
                })
            }]
        }
        
        with patch.object(bedrock_client, '_invoke_model_async', return_value=mock_bedrock_response), \
             patch.object(bedrock_client.prompt_templates, 'sentiment_analysis_efficient', return_value="mock prompt"), \
             patch.object(bedrock_client.cost_tracker, 'track_usage'), \
             patch.object(bedrock_client.cost_tracker, 'get_usage_stats', return_value={}):
            
            sentiment_result = await bedrock_client.analyze_brand_sentiment(
                "Tesla", "electric vehicles", "Tesla is leading the EV market"
            )
            
            assert sentiment_result["sentiment_score"] == 0.8
        
        # Step 2: Store analysis in DynamoDB
        analysis = CompetitorAnalysis(
            brand_name="Tesla",
            user_id="test_user",
            competitor_name="Ford",
            year=2024,
            month=12,
            mentions=100,
            sentiment=sentiment_result["sentiment_score"],
            top_keywords=["electric", "vehicles"],
            comparison_score=0.9
        )
        
        await db_client.create_competitor_analysis(analysis)
        mock_aws_services['table'].put_item.assert_called_once()
        
        # Step 3: Generate and store PDF report
        pdf_content = b"Mock PDF report content"
        
        with patch.object(s3_client.s3, 'head_bucket'), \
             patch.object(s3_client.s3, 'put_object'), \
             patch.object(s3_client.s3, 'generate_presigned_url', return_value="https://test-url.com"):
            
            pdf_url = await s3_client.upload_pdf_report("tesla_analysis_2024.pdf", pdf_content)
            
            assert pdf_url == "https://test-url.com"
            s3_client.s3.put_object.assert_called_once()
    
    def test_data_consistency_across_services(self, sample_brand_data):
        """Test data consistency across different services."""
        from lambda_models import BrandMention, MonthlyMentionAggregate, SentimentAggregate
        
        # Create related data models
        mention = BrandMention(
            brand_name=sample_brand_data["brand_name"],
            user_id=sample_brand_data["user_id"],
            content="Tesla is revolutionizing electric vehicles",
            source="news",
            sentiment=0.8,
            keywords=sample_brand_data["keywords"],
            timestamp="2024-12-01T00:00:00Z"
        )
        
        monthly_aggregate = MonthlyMentionAggregate(
            brand_name=sample_brand_data["brand_name"],
            user_id=sample_brand_data["user_id"],
            year=2024,
            month=12,
            total_mentions=500,
            sources={"news": 200, "social_media": 300},
            daily_breakdown=[{"date": "2024-12-01", "count": 20}]
        )
        
        sentiment_aggregate = SentimentAggregate(
            brand_name=sample_brand_data["brand_name"],
            user_id=sample_brand_data["user_id"],
            year=2024,
            month=12,
            positive=70,
            negative=20,
            neutral=10,
            average_score=0.6,
            top_positive_keywords=["revolutionary", "innovative"],
            top_negative_keywords=["expensive"]
        )
        
        # Verify data consistency
        assert mention.brand_name == monthly_aggregate.brand_name == sentiment_aggregate.brand_name
        assert mention.user_id == monthly_aggregate.user_id == sentiment_aggregate.user_id
        
        # Verify data relationships
        assert mention.sentiment > 0  # Positive mention
        assert sentiment_aggregate.positive > sentiment_aggregate.negative  # Overall positive sentiment
        assert monthly_aggregate.total_mentions > 0  # Has mentions to aggregate