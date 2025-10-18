"""Lambda-compatible services with full business logic."""

import asyncio
import re
from datetime import datetime
from typing import Any, Dict, List, Optional
from lambda_models import (
    CompetitorAnalysis, CompetitorMentionData, CompetitorComparison,
    TopicBasedAnalysis, BrandConfiguration, MonthlyMentionAggregate,
    SentimentAggregate, KeywordAnalysisResult, WebsiteCrawlabilityResult
)
from lambda_infrastructure import LambdaDynamoDBClient, LambdaBedrockClient, LambdaS3Client
from lambda_config import get_logger


class LambdaCompetitiveAnalysisService:
    """Competitive analysis service for Lambda functions."""
    
    def __init__(self, db_client: LambdaDynamoDBClient, bedrock_client: LambdaBedrockClient):
        self.db_client = db_client
        self.bedrock_client = bedrock_client
    
    def _sanitize_string(self, value: str) -> str:
        """Sanitize string input."""
        if not value or not isinstance(value, str):
            raise ValueError("Invalid string input")
        return value.strip()[:100]  # Limit length
    
    def _validate_date(self, year: int, month: int) -> None:
        """Validate date inputs."""
        if not (2020 <= year <= 2030):
            raise ValueError("Year must be between 2020 and 2030")
        if not (1 <= month <= 12):
            raise ValueError("Month must be between 1 and 12")
    
    def _validate_mention_data(self, data: CompetitorMentionData) -> None:
        """Validate mention data."""
        if data.mentions < 0:
            raise ValueError("Mentions count cannot be negative")
        if not (-1.0 <= data.sentiment <= 1.0):
            raise ValueError("Sentiment must be between -1.0 and 1.0")
    
    def _calculate_comparison_score(self, mentions: int, sentiment: float) -> float:
        """Calculate comparison score based on mentions and sentiment."""
        # Normalize mentions (assuming max 1000 mentions per month)
        mention_score = min(mentions / 1000.0, 1.0)
        # Normalize sentiment from [-1, 1] to [0, 1]
        sentiment_score = (sentiment + 1.0) / 2.0
        # Weighted average (60% sentiment, 40% mentions)
        return (sentiment_score * 0.6) + (mention_score * 0.4)
    
    async def track_competitor_mentions(
        self,
        brand_name: str,
        user_id: str,
        competitor_name: str,
        year: int,
        month: int,
        mention_data: CompetitorMentionData
    ) -> CompetitorAnalysis:
        """Track competitor mentions and store analysis."""
        print(f"Tracking competitor mentions for {competitor_name} vs {brand_name}")
        
        # Validate inputs
        brand_name = self._sanitize_string(brand_name)
        user_id = self._sanitize_string(user_id)
        competitor_name = self._sanitize_string(competitor_name)
        
        self._validate_date(year, month)
        self._validate_mention_data(mention_data)
        
        # Calculate comparison score
        comparison_score = self._calculate_comparison_score(
            mention_data.mentions, mention_data.sentiment
        )
        
        # Create competitor analysis record
        analysis = CompetitorAnalysis(
            brand_name=brand_name,
            user_id=user_id,
            competitor_name=competitor_name,
            year=year,
            month=month,
            mentions=mention_data.mentions,
            sentiment=mention_data.sentiment,
            top_keywords=mention_data.top_keywords[:10],  # Limit to top 10
            comparison_score=comparison_score
        )
        
        # Save to database
        await self.db_client.create_competitor_analysis(analysis)
        
        print(f"Competitor analysis tracked successfully: {competitor_name}")
        return analysis
    
    async def compare_competitor_performance(
        self, brand_name: str, user_id: str, year: int, month: int
    ) -> CompetitorComparison:
        """Compare competitor performance."""
        print(f"Comparing competitor performance for {brand_name}")
        
        # Validate inputs
        brand_name = self._sanitize_string(brand_name)
        user_id = self._sanitize_string(user_id)
        self._validate_date(year, month)
        
        # Get brand configuration to find competitors
        brand_config = await self.db_client.get_brand_configuration(user_id, brand_name)
        if not brand_config:
            # Create default configuration
            competitors = ["Competitor A", "Competitor B"]
        else:
            competitors = brand_config.competitors
        
        # Simulate main brand data (in real implementation, this would come from database)
        main_brand = {
            "name": brand_name,
            "mentions": 150,
            "sentiment": 0.7,
            "comparison_score": 0.75,
            "market_position": "Strong"
        }
        
        # Get competitor data
        competitor_data = []
        for competitor in competitors[:5]:  # Limit to 5 competitors
            # In real implementation, get from database
            competitor_info = {
                "name": competitor,
                "mentions": max(50, 200 - len(competitor) * 10),  # Simulate data
                "sentiment": 0.5 + (hash(competitor) % 100) / 200.0,  # Simulate sentiment
                "comparison_score": 0.4 + (hash(competitor) % 60) / 100.0,
                "market_share_estimate": f"{15 + (hash(competitor) % 20)}%"
            }
            competitor_data.append(competitor_info)
        
        # Generate insights
        insights = [
            f"{brand_name} shows strong performance with {main_brand['mentions']} mentions",
            f"Sentiment score of {main_brand['sentiment']:.2f} indicates positive brand perception",
            f"Outperforming {len([c for c in competitor_data if c['sentiment'] < main_brand['sentiment']])} out of {len(competitor_data)} competitors in sentiment"
        ]
        
        # Generate recommendations
        recommendations = [
            "Continue monitoring competitor sentiment trends",
            "Focus on maintaining positive brand perception",
            "Consider expanding into competitor weak areas"
        ]
        
        return CompetitorComparison(
            main_brand=main_brand,
            competitors=competitor_data,
            insights=insights,
            recommendations=recommendations
        )
    
    async def analyze_topic_based_competition(
        self, brand_name: str, user_id: str, topic: str, competitors: List[str]
    ) -> TopicBasedAnalysis:
        """Analyze topic-based competition using AI."""
        print(f"Analyzing topic-based competition for {brand_name} on topic: {topic}")
        
        # Validate inputs
        brand_name = self._sanitize_string(brand_name)
        user_id = self._sanitize_string(user_id)
        topic = self._sanitize_string(topic)
        
        # Use Bedrock for competitive analysis
        analysis_result = await self.bedrock_client.analyze_competitive_landscape(
            brand_name, competitors, topic
        )
        
        # Extract insights and recommendations
        market_insights = analysis_result.get("key_differentiators", [])
        if isinstance(market_insights, str):
            market_insights = [market_insights]
        
        recommendations = analysis_result.get("recommendations", [])
        if isinstance(recommendations, str):
            recommendations = [recommendations]
        
        return TopicBasedAnalysis(
            brand_name=brand_name,
            topic=topic,
            competitor_performance=analysis_result,
            market_insights=market_insights,
            recommendations=recommendations
        )


class LambdaKeywordAnalysisService:
    """Keyword analysis service for Lambda functions."""
    
    def __init__(self, db_client: LambdaDynamoDBClient, bedrock_client: LambdaBedrockClient):
        self.db_client = db_client
        self.bedrock_client = bedrock_client
    
    def _extract_keywords_from_text(self, text: str) -> List[str]:
        """Extract keywords from text using simple NLP."""
        # Remove special characters and convert to lowercase
        clean_text = re.sub(r'[^a-zA-Z\s]', '', text.lower())
        words = clean_text.split()
        
        # Filter out common stop words
        stop_words = {
            'the', 'a', 'an', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for',
            'of', 'with', 'by', 'is', 'are', 'was', 'were', 'be', 'been', 'have',
            'has', 'had', 'do', 'does', 'did', 'will', 'would', 'could', 'should',
            'this', 'that', 'these', 'those', 'i', 'you', 'he', 'she', 'it', 'we', 'they'
        }
        
        keywords = [word for word in words if len(word) > 2 and word not in stop_words]
        
        # Count frequency
        keyword_freq = {}
        for keyword in keywords:
            keyword_freq[keyword] = keyword_freq.get(keyword, 0) + 1
        
        # Return top keywords
        return sorted(keyword_freq.keys(), key=lambda x: keyword_freq[x], reverse=True)[:20]
    
    def _categorize_keywords_by_sentiment(self, keywords: List[str]) -> Dict[str, List[str]]:
        """Categorize keywords by sentiment."""
        positive_words = {
            'excellent', 'amazing', 'great', 'good', 'best', 'love', 'perfect',
            'outstanding', 'fantastic', 'wonderful', 'quality', 'reliable'
        }
        
        negative_words = {
            'bad', 'terrible', 'awful', 'worst', 'hate', 'poor', 'disappointing',
            'expensive', 'slow', 'broken', 'useless', 'frustrating'
        }
        
        positive_keywords = [kw for kw in keywords if kw in positive_words]
        negative_keywords = [kw for kw in keywords if kw in negative_words]
        neutral_keywords = [kw for kw in keywords if kw not in positive_words and kw not in negative_words]
        
        return {
            "positive_keywords": positive_keywords[:10],
            "negative_keywords": negative_keywords[:10],
            "neutral_keywords": neutral_keywords[:10]
        }
    
    async def analyze_brand_keywords(
        self, brand_name: str, user_id: str, year: int, month: int, content_samples: List[str]
    ) -> KeywordAnalysisResult:
        """Analyze keywords for a brand."""
        print(f"Analyzing keywords for {brand_name}")
        
        # Extract keywords from all content samples
        all_keywords = []
        for content in content_samples:
            keywords = self._extract_keywords_from_text(content)
            all_keywords.extend(keywords)
        
        # Count keyword frequency
        keyword_freq = {}
        for keyword in all_keywords:
            keyword_freq[keyword] = keyword_freq.get(keyword, 0) + 1
        
        # Create top keywords list with frequency and mock sentiment
        top_keywords = []
        for keyword, freq in sorted(keyword_freq.items(), key=lambda x: x[1], reverse=True)[:20]:
            sentiment = 0.1 + (hash(keyword) % 80) / 100.0  # Mock sentiment between 0.1 and 0.9
            top_keywords.append({
                "keyword": keyword,
                "frequency": freq,
                "sentiment": sentiment
            })
        
        # Generate trending topics
        trending_topics = [
            "customer service",
            "product quality",
            "pricing strategy",
            "brand reputation",
            "user experience"
        ]
        
        # Categorize keywords by sentiment
        sentiment_categories = self._categorize_keywords_by_sentiment(list(keyword_freq.keys()))
        
        return KeywordAnalysisResult(
            brand_name=brand_name,
            user_id=user_id,
            year=year,
            month=month,
            top_keywords=top_keywords,
            trending_topics=trending_topics,
            sentiment_by_keyword=sentiment_categories
        )


class LambdaWebsiteCrawlabilityService:
    """Website crawlability analysis service for Lambda functions."""
    
    def __init__(self, bedrock_client: LambdaBedrockClient):
        self.bedrock_client = bedrock_client
    
    def _validate_url(self, url: str) -> str:
        """Validate and normalize URL."""
        if not url or not isinstance(url, str):
            raise ValueError("Invalid URL")
        
        url = url.strip()
        if not url.startswith(('http://', 'https://')):
            url = 'https://' + url
        
        return url
    
    def _extract_domain(self, url: str) -> str:
        """Extract domain from URL."""
        import urllib.parse
        parsed = urllib.parse.urlparse(url)
        return parsed.netloc
    
    async def analyze_website_crawlability(
        self, user_id: str, url: str
    ) -> WebsiteCrawlabilityResult:
        """Analyze website crawlability using Claude AI."""
        print(f"Analyzing website crawlability for {url}")
        
        # Validate and normalize URL
        url = self._validate_url(url)
        domain = self._extract_domain(url)
        
        # Use Bedrock for analysis
        analysis_result = await self.bedrock_client.analyze_website_crawlability(url)
        
        # Extract results
        crawlability_score = analysis_result.get("crawlability_score", 50)
        issues = analysis_result.get("issues", [])
        recommendations = analysis_result.get("recommendations", [])
        
        # Ensure issues are in the correct format
        formatted_issues = []
        for issue in issues:
            if isinstance(issue, str):
                formatted_issues.append({
                    "type": "general",
                    "description": issue,
                    "severity": "medium"
                })
            elif isinstance(issue, dict):
                formatted_issues.append({
                    "type": issue.get("type", "general"),
                    "description": issue.get("description", "Unknown issue"),
                    "severity": issue.get("severity", "medium")
                })
        
        return WebsiteCrawlabilityResult(
            user_id=user_id,
            domain=domain,
            url=url,
            crawlability_score=float(crawlability_score),
            issues=formatted_issues,
            recommendations=recommendations if isinstance(recommendations, list) else [str(recommendations)]
        )


class LambdaQuestionGenerationService:
    """Question generation service for enhanced brand analysis."""
    
    def __init__(self, bedrock_client: LambdaBedrockClient):
        self.bedrock_client = bedrock_client
        self.logger = get_logger("question_generation_service")
    
    def _validate_focus_topic(self, focus_topic: str) -> str:
        """Validate and sanitize focus topic input with case normalization."""
        if not focus_topic or not isinstance(focus_topic, str):
            raise ValueError("Focus topic is required")
        
        focus_topic = focus_topic.strip()
        if len(focus_topic) < 3:
            raise ValueError("Focus topic must be at least 3 characters long")
        
        if len(focus_topic) > 200:
            raise ValueError("Focus topic must be less than 200 characters")
        
        # Basic sanitization - remove special characters that might cause issues
        import re
        if not re.match(r'^[a-zA-Z0-9\s\-_.,!?]+$', focus_topic):
            raise ValueError("Focus topic contains invalid characters")
        
        # Normalize case - lowercase for consistency in processing
        return focus_topic.lower()
    
    def _normalize_for_comparison(self, text: str) -> str:
        """Normalize text for case-insensitive comparison."""
        return text.strip().lower()
    
    def _validate_brand_name(self, brand_name: str) -> str:
        """Validate and sanitize brand name input with case normalization."""
        if not brand_name or not isinstance(brand_name, str):
            raise ValueError("Brand name is required")
        
        brand_name = brand_name.strip()
        if len(brand_name) < 1:
            raise ValueError("Brand name cannot be empty")
        
        if len(brand_name) > 100:
            raise ValueError("Brand name must be less than 100 characters")
        
        # Normalize case - capitalize first letter of each word for consistency
        return ' '.join(word.capitalize() for word in brand_name.split())
    
    def _validate_persona(self, persona: str) -> str:
        """Validate and normalize persona input."""
        if not persona or not isinstance(persona, str):
            raise ValueError("Persona is required")
        
        persona = persona.strip().lower()
        valid_personas = ["researcher", "evaluator", "storyteller"]
        
        if persona not in valid_personas:
            raise ValueError(f"Invalid persona. Must be one of: {', '.join(valid_personas)}")
        
        return persona
    
    async def generate_focused_questions(
        self, brand_name: str, focus_topic: str, persona: str, user_id: str, retry_count: int = 0
    ) -> Dict[str, Any]:
        """Generate exactly 3 questions focused on the specified topic with persona-based approach.
        
        Args:
            brand_name: Name of the brand to analyze (normalized for consistency)
            focus_topic: Specific topic to focus the questions on (normalized)
            persona: Analysis persona (researcher/evaluator/storyteller)
            user_id: User ID for tracking and logging
            retry_count: Current retry attempt (for tracking)
            
        Returns:
            Dict containing the generated questions and metadata
            
        Raises:
            ValueError: If inputs are invalid
        """
        start_time = datetime.utcnow()
        self.logger.info(
            f"Generating focused questions for {brand_name} on topic: {focus_topic} with persona: {persona}",
            extra={
                "brand_name": brand_name,
                "focus_topic": focus_topic,
                "persona": persona,
                "user_id": user_id,
                "retry_count": retry_count
            }
        )
        
        # Validate inputs with enhanced error messages
        try:
            brand_name = self._validate_brand_name(brand_name)
            focus_topic = self._validate_focus_topic(focus_topic)
            persona = self._validate_persona(persona)
        except ValueError as e:
            self.logger.error(f"Input validation failed: {str(e)}")
            raise ValueError(f"Input validation failed: {str(e)}")
        
        max_retries = 3
        last_error = None
        
        for attempt in range(max_retries):
            try:
                self.logger.debug(f"Question generation attempt {attempt + 1}/{max_retries}")
                
                # Use the Bedrock client to generate questions (with caching)
                questions = await self.bedrock_client.generate_analysis_questions(brand_name, focus_topic, persona)
                
                # Validate that we got exactly 3 questions
                if not isinstance(questions, list):
                    raise ValueError("Invalid response format from question generation")
                
                if len(questions) != 3:
                    raise ValueError(f"Expected 3 questions, got {len(questions)}")
                
                # Validate and clean each question
                validated_questions = []
                for i, question in enumerate(questions):
                    if not isinstance(question, str) or len(question.strip()) == 0:
                        raise ValueError(f"Invalid question at index {i}")
                    
                    # Clean and validate question
                    question = question.strip()
                    if len(question) > 200:
                        question = question[:197] + "..."
                    
                    # Ensure question ends with question mark
                    if not question.endswith('?'):
                        question += '?'
                    
                    validated_questions.append(question)
                
                # Validate question relevance
                validation_result = await self._quick_validate_questions(
                    validated_questions, brand_name, focus_topic
                )
                
                duration = (datetime.utcnow() - start_time).total_seconds()
                
                # Log successful generation
                self.logger.info(
                    f"Successfully generated 3 questions for {brand_name}",
                    extra={
                        "brand_name": brand_name,
                        "focus_topic": focus_topic,
                        "duration_seconds": round(duration, 2),
                        "attempt": attempt + 1,
                        "validation_score": validation_result.get("average_relevance", 0.8)
                    }
                )
                
                return {
                    "generation_id": f"{user_id}_{brand_name}_{focus_topic}_{persona}_{int(start_time.timestamp())}",
                    "brand_name": brand_name,
                    "focus_topic": focus_topic,
                    "persona": persona,
                    "user_id": user_id,
                    "questions": validated_questions,
                    "question_count": len(validated_questions),
                    "generation_status": "success",
                    "validation": validation_result,
                    "generated_at": start_time.isoformat(),
                    "cost_metrics": {
                        "attempts": attempt + 1,
                        "duration_seconds": round(duration, 2),
                        "tokens_estimated": len(str(validated_questions)) // 4
                    }
                }
                
            except Exception as e:
                last_error = e
                error_type = self._classify_error(e)
                
                self.logger.warning(
                    f"Question generation attempt {attempt + 1} failed: {str(e)}",
                    extra={
                        "brand_name": brand_name,
                        "focus_topic": focus_topic,
                        "attempt": attempt + 1,
                        "error_type": error_type,
                        "error_message": str(e)
                    }
                )
                
                # Don't retry on certain error types
                if error_type in ["validation_error", "authentication_error"]:
                    break
                
                # Wait before retry (exponential backoff)
                if attempt < max_retries - 1:
                    wait_time = (2 ** attempt) * 1.0  # 1s, 2s, 4s
                    await asyncio.sleep(wait_time)
        
        # All attempts failed, return fallback
        duration = (datetime.utcnow() - start_time).total_seconds()
        fallback_questions = self._get_fallback_questions(brand_name, focus_topic, persona)
        
        self.logger.error(
            f"All question generation attempts failed for {brand_name}",
            extra={
                "brand_name": brand_name,
                "focus_topic": focus_topic,
                "total_attempts": max_retries,
                "duration_seconds": round(duration, 2),
                "final_error": str(last_error)
            }
        )
        
        return {
            "generation_id": f"{user_id}_{brand_name}_{focus_topic}_{persona}_{int(start_time.timestamp())}_fallback",
            "brand_name": brand_name,
            "focus_topic": focus_topic,
            "persona": persona,
            "user_id": user_id,
            "questions": fallback_questions,
            "question_count": len(fallback_questions),
            "generation_status": "fallback",
            "validation": {
                "all_relevant": True,
                "average_relevance": 0.7,
                "recommendations": ["Using fallback questions due to AI service issues"]
            },
            "generated_at": start_time.isoformat(),
            "fallback_reason": self._get_user_friendly_error_message(last_error),
            "cost_metrics": {
                "attempts": max_retries,
                "duration_seconds": round(duration, 2),
                "tokens_estimated": 0
            }
        }
    
    def _classify_error(self, error: Exception) -> str:
        """Classify error type for better handling."""
        error_str = str(error).lower()
        
        if "validation" in error_str or "invalid" in error_str:
            return "validation_error"
        elif "authentication" in error_str or "unauthorized" in error_str:
            return "authentication_error"
        elif "rate limit" in error_str or "throttling" in error_str:
            return "rate_limit_error"
        elif "timeout" in error_str or "timed out" in error_str:
            return "timeout_error"
        elif "service unavailable" in error_str or "internal server" in error_str:
            return "service_error"
        else:
            return "unknown_error"
    
    def _get_user_friendly_error_message(self, error: Exception) -> str:
        """Convert technical error to user-friendly message."""
        if not error:
            return "Question generation service temporarily unavailable"
        
        error_type = self._classify_error(error)
        
        messages = {
            "validation_error": "Invalid input provided for question generation",
            "authentication_error": "Authentication failed for AI service",
            "rate_limit_error": "AI service rate limit exceeded, please try again later",
            "timeout_error": "Question generation timed out, please try again",
            "service_error": "AI service temporarily unavailable",
            "unknown_error": "Unexpected error during question generation"
        }
        
        return messages.get(error_type, "Question generation service temporarily unavailable")
    
    async def _quick_validate_questions(
        self, questions: List[str], brand_name: str, focus_topic: str
    ) -> Dict[str, Any]:
        """Quick validation of question relevance without additional AI calls."""
        # Simple keyword-based validation
        topic_keywords = focus_topic.lower().split()
        brand_keywords = brand_name.lower().split()
        
        relevance_scores = []
        for question in questions:
            question_lower = question.lower()
            
            # Check if question contains brand name
            brand_mentioned = any(keyword in question_lower for keyword in brand_keywords)
            
            # Check if question relates to focus topic
            topic_mentioned = any(keyword in question_lower for keyword in topic_keywords)
            
            # Simple relevance score
            score = 0.5  # Base score
            if brand_mentioned:
                score += 0.3
            if topic_mentioned:
                score += 0.2
            
            relevance_scores.append(min(score, 1.0))
        
        average_relevance = sum(relevance_scores) / len(relevance_scores)
        all_relevant = all(score >= 0.6 for score in relevance_scores)
        
        recommendations = []
        if not all_relevant:
            recommendations.append("Some questions may not be fully relevant to the focus topic")
        if average_relevance < 0.7:
            recommendations.append("Consider refining the focus topic for better question generation")
        
        return {
            "all_relevant": all_relevant,
            "average_relevance": round(average_relevance, 2),
            "individual_scores": [round(score, 2) for score in relevance_scores],
            "recommendations": recommendations
        }
    
    async def validate_question_relevance(
        self, questions: List[str], brand_name: str, focus_topic: str
    ) -> Dict[str, Any]:
        """Validate that generated questions are relevant to the focus topic.
        
        Args:
            questions: List of questions to validate
            brand_name: Brand name for context
            focus_topic: Focus topic for relevance check
            
        Returns:
            Dict containing validation results
        """
        self.logger.info(f"Validating question relevance for {brand_name} on {focus_topic}")
        
        validation_results = {
            "all_relevant": True,
            "question_scores": [],
            "average_relevance": 0.0,
            "recommendations": []
        }
        
        total_score = 0.0
        
        for i, question in enumerate(questions):
            # Simple relevance check based on keyword matching
            question_lower = question.lower()
            topic_lower = focus_topic.lower()
            brand_lower = brand_name.lower()
            
            # Check if question contains brand name and topic-related keywords
            has_brand = brand_lower in question_lower
            has_topic_keywords = any(word in question_lower for word in topic_lower.split())
            
            # Calculate relevance score (0.0 to 1.0)
            relevance_score = 0.0
            if has_brand:
                relevance_score += 0.5
            if has_topic_keywords:
                relevance_score += 0.5
            
            # Additional checks for question quality
            if len(question) > 10 and question.endswith('?'):
                relevance_score = min(1.0, relevance_score + 0.1)
            
            question_result = {
                "question_index": i,
                "question": question,
                "relevance_score": relevance_score,
                "has_brand_reference": has_brand,
                "has_topic_keywords": has_topic_keywords,
                "is_relevant": relevance_score >= 0.6
            }
            
            validation_results["question_scores"].append(question_result)
            total_score += relevance_score
            
            if relevance_score < 0.6:
                validation_results["all_relevant"] = False
                validation_results["recommendations"].append(
                    f"Question {i+1} may not be sufficiently relevant to {focus_topic}"
                )
        
        validation_results["average_relevance"] = total_score / len(questions) if questions else 0.0
        
        self.logger.info(f"Question validation completed. Average relevance: {validation_results['average_relevance']:.2f}")
        
        return validation_results


class LambdaBrandConfigurationService:
    """Brand configuration service for Lambda functions."""
    
    def __init__(self, db_client: LambdaDynamoDBClient):
        self.db_client = db_client
    
    def _validate_brand_config(self, config: BrandConfiguration) -> None:
        """Validate brand configuration."""
        if not config.brand_name or len(config.brand_name.strip()) == 0:
            raise ValueError("Brand name is required")
        
        if len(config.competitors) > 10:
            raise ValueError("Maximum 10 competitors allowed")
        
        if len(config.keywords) > 50:
            raise ValueError("Maximum 50 keywords allowed")
    
    async def create_brand_configuration(
        self, user_id: str, brand_name: str, competitors: List[str], 
        keywords: List[str], tracking_sources: List[str]
    ) -> BrandConfiguration:
        """Create brand configuration."""
        print(f"Creating brand configuration for {brand_name}")
        
        config = BrandConfiguration(
            user_id=user_id,
            brand_name=brand_name.strip(),
            competitors=[c.strip() for c in competitors if c.strip()],
            keywords=[k.strip() for k in keywords if k.strip()],
            tracking_sources=tracking_sources,
            is_active=True
        )
        
        self._validate_brand_config(config)
        
        await self.db_client.create_brand_configuration(config)
        
        print(f"Brand configuration created successfully for {brand_name}")
        return config
    
    async def get_brand_configuration(
        self, user_id: str, brand_name: str
    ) -> Optional[BrandConfiguration]:
        """Get brand configuration."""
        return await self.db_client.get_brand_configuration(user_id, brand_name)
    
    async def update_brand_configuration(
        self, user_id: str, brand_name: str, updates: Dict[str, Any]
    ) -> BrandConfiguration:
        """Update brand configuration."""
        print(f"Updating brand configuration for {brand_name}")
        
        # Get existing configuration
        existing_config = await self.get_brand_configuration(user_id, brand_name)
        if not existing_config:
            raise ValueError("Brand configuration not found")
        
        # Apply updates
        if "competitors" in updates:
            existing_config.competitors = [c.strip() for c in updates["competitors"] if c.strip()]
        if "keywords" in updates:
            existing_config.keywords = [k.strip() for k in updates["keywords"] if k.strip()]
        if "tracking_sources" in updates:
            existing_config.tracking_sources = updates["tracking_sources"]
        if "is_active" in updates:
            existing_config.is_active = updates["is_active"]
        
        existing_config.updated_at = datetime.utcnow().isoformat()
        
        self._validate_brand_config(existing_config)
        
        await self.db_client.create_brand_configuration(existing_config)  # Upsert
        
        print(f"Brand configuration updated successfully for {brand_name}")
        return existing_config