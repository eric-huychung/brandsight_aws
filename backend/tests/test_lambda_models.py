"""Tests for Lambda data models."""

import pytest
from datetime import datetime
import sys
import os

# Add models to path
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..', 'lambda', 'shared', 'models'))


class TestLambdaModels:
    """Test Lambda data models."""
    
    def test_competitor_analysis_model(self):
        """Test CompetitorAnalysis model."""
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
        
        assert analysis.brand_name == "Tesla"
        assert analysis.competitor_name == "Ford"
        assert analysis.mentions == 100
        assert analysis.sentiment == 0.7
        assert analysis.created_at is not None
        
        # Test to_dict conversion
        data = analysis.to_dict()
        assert data["brand_name"] == "Tesla"
        assert data["mentions"] == 100
        assert "created_at" in data
    
    def test_brand_mention_model(self):
        """Test BrandMention model."""
        from lambda_models import BrandMention
        
        mention = BrandMention(
            brand_name="Tesla",
            user_id="test_user",
            content="Tesla makes great cars",
            source="social_media",
            sentiment=0.8,
            keywords=["tesla", "cars", "great"],
            timestamp="2024-12-01T00:00:00"
        )
        
        assert mention.brand_name == "Tesla"
        assert mention.content == "Tesla makes great cars"
        assert mention.sentiment == 0.8
        assert len(mention.keywords) == 3
        
        data = mention.to_dict()
        assert data["source"] == "social_media"
        assert data["sentiment"] == 0.8
    
    def test_monthly_mention_aggregate_model(self):
        """Test MonthlyMentionAggregate model."""
        from lambda_models import MonthlyMentionAggregate
        
        aggregate = MonthlyMentionAggregate(
            brand_name="Tesla",
            user_id="test_user",
            year=2024,
            month=12,
            total_mentions=500,
            sources={"social_media": 300, "news": 200},
            daily_breakdown=[
                {"date": "2024-12-01", "count": 20},
                {"date": "2024-12-02", "count": 25}
            ]
        )
        
        assert aggregate.brand_name == "Tesla"
        assert aggregate.total_mentions == 500
        assert aggregate.sources["social_media"] == 300
        assert len(aggregate.daily_breakdown) == 2
        assert aggregate.created_at is not None
        
        data = aggregate.to_dict()
        assert data["year"] == 2024
        assert data["month"] == 12
    
    def test_sentiment_aggregate_model(self):
        """Test SentimentAggregate model."""
        from lambda_models import SentimentAggregate
        
        sentiment = SentimentAggregate(
            brand_name="Tesla",
            user_id="test_user",
            year=2024,
            month=12,
            positive=70,
            negative=20,
            neutral=10,
            average_score=0.6,
            top_positive_keywords=["great", "amazing"],
            top_negative_keywords=["expensive"]
        )
        
        assert sentiment.positive == 70
        assert sentiment.negative == 20
        assert sentiment.neutral == 10
        assert sentiment.average_score == 0.6
        assert "great" in sentiment.top_positive_keywords
        assert "expensive" in sentiment.top_negative_keywords
        
        data = sentiment.to_dict()
        assert data["positive"] == 70
        assert data["average_score"] == 0.6
    
    def test_brand_configuration_model(self):
        """Test BrandConfiguration model."""
        from lambda_models import BrandConfiguration
        
        config = BrandConfiguration(
            user_id="test_user",
            brand_name="Tesla",
            competitors=["Ford", "GM", "BMW"],
            keywords=["electric", "vehicles", "sustainable"],
            tracking_sources=["social_media", "news", "blogs"],
            is_active=True
        )
        
        assert config.brand_name == "Tesla"
        assert len(config.competitors) == 3
        assert len(config.keywords) == 3
        assert config.is_active is True
        assert config.created_at is not None
        assert config.updated_at is not None
        
        data = config.to_dict()
        assert data["is_active"] is True
        assert "Ford" in data["competitors"]
    
    def test_website_crawlability_result_model(self):
        """Test WebsiteCrawlabilityResult model."""
        from lambda_models import WebsiteCrawlabilityResult
        
        result = WebsiteCrawlabilityResult(
            user_id="test_user",
            domain="tesla.com",
            url="https://tesla.com",
            crawlability_score=85.5,
            issues=[
                {"type": "warning", "description": "Slow loading"},
                {"type": "error", "description": "Blocked content"}
            ],
            recommendations=["Optimize images", "Fix robots.txt"],
            claude_model="claude-3-haiku"
        )
        
        assert result.domain == "tesla.com"
        assert result.crawlability_score == 85.5
        assert len(result.issues) == 2
        assert len(result.recommendations) == 2
        assert result.claude_model == "claude-3-haiku"
        assert result.analyzed_at is not None
        
        data = result.to_dict()
        assert data["crawlability_score"] == 85.5
        assert data["issues"][0]["type"] == "warning"
    
    def test_keyword_analysis_result_model(self):
        """Test KeywordAnalysisResult model."""
        from lambda_models import KeywordAnalysisResult
        
        result = KeywordAnalysisResult(
            brand_name="Tesla",
            user_id="test_user",
            year=2024,
            month=12,
            top_keywords=[
                {"keyword": "electric", "count": 100, "sentiment": 0.8},
                {"keyword": "vehicles", "count": 80, "sentiment": 0.7}
            ],
            trending_topics=["sustainability", "innovation"],
            sentiment_by_keyword={
                "electric": ["positive", "innovative"],
                "expensive": ["negative", "costly"]
            }
        )
        
        assert result.brand_name == "Tesla"
        assert len(result.top_keywords) == 2
        assert result.top_keywords[0]["keyword"] == "electric"
        assert len(result.trending_topics) == 2
        assert "positive" in result.sentiment_by_keyword["electric"]
        assert result.created_at is not None
        
        data = result.to_dict()
        assert data["year"] == 2024
        assert len(data["top_keywords"]) == 2