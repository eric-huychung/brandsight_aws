"""Lambda-compatible infrastructure clients."""

import json
import os
import time
import hashlib
import boto3
from typing import Any, Dict, List, Optional
from lambda_config import get_logger
from optimized_prompts import OptimizedPromptTemplates, PromptOptimizer, CostTracker
from lambda_models import (
    CompetitorAnalysis, BrandMention, MonthlyMentionAggregate,
    SentimentAggregate, BrandConfiguration, WebsiteCrawlabilityResult
)


class LambdaDynamoDBClient:
    """Simplified DynamoDB client for Lambda functions."""
    
    def __init__(self, table_name: str):
        self.table_name = table_name
        self.dynamodb = boto3.resource('dynamodb', region_name=os.getenv('AWS_REGION', 'us-east-1'))
        self.table = self.dynamodb.Table(table_name)
    
    async def create_competitor_analysis(self, analysis: CompetitorAnalysis) -> None:
        """Create competitor analysis record."""
        pk = f"BRAND#{analysis.brand_name}#USER#{analysis.user_id}"
        sk = f"COMPETITOR#{analysis.competitor_name}#{analysis.year}#{analysis.month:02d}"
        
        item = {
            'PK': pk,
            'SK': sk,
            'GSI1PK': f"COMPETITOR#{analysis.year}#{analysis.month:02d}",
            'GSI1SK': f"BRAND#{analysis.brand_name}#USER#{analysis.user_id}",
            **analysis.to_dict()
        }
        
        self.table.put_item(Item=item)
    
    async def get_competitor_analysis(
        self, brand_name: str, user_id: str, competitor_name: str, year: int, month: int
    ) -> Optional[CompetitorAnalysis]:
        """Get competitor analysis record."""
        pk = f"BRAND#{brand_name}#USER#{user_id}"
        sk = f"COMPETITOR#{competitor_name}#{year}#{month:02d}"
        
        try:
            response = self.table.get_item(Key={'PK': pk, 'SK': sk})
            if 'Item' in response:
                item = response['Item']
                return CompetitorAnalysis(
                    brand_name=item['brand_name'],
                    user_id=item['user_id'],
                    competitor_name=item['competitor_name'],
                    year=item['year'],
                    month=item['month'],
                    mentions=item['mentions'],
                    sentiment=item['sentiment'],
                    top_keywords=item['top_keywords'],
                    comparison_score=item['comparison_score'],
                    created_at=item.get('created_at')
                )
        except Exception as e:
            print(f"Error getting competitor analysis: {e}")
        
        return None
    
    async def create_brand_configuration(self, config: BrandConfiguration) -> None:
        """Create brand configuration record."""
        pk = f"USER#{config.user_id}"
        sk = f"BRAND#{config.brand_name}"
        
        item = {
            'PK': pk,
            'SK': sk,
            'GSI1PK': f"BRAND#{config.brand_name}",
            'GSI1SK': f"USER#{config.user_id}",
            **config.to_dict()
        }
        
        self.table.put_item(Item=item)
    
    async def get_brand_configuration(
        self, user_id: str, brand_name: str
    ) -> Optional[BrandConfiguration]:
        """Get brand configuration."""
        pk = f"USER#{user_id}"
        sk = f"BRAND#{brand_name}"
        
        try:
            response = self.table.get_item(Key={'PK': pk, 'SK': sk})
            if 'Item' in response:
                item = response['Item']
                return BrandConfiguration(
                    user_id=item['user_id'],
                    brand_name=item['brand_name'],
                    competitors=item['competitors'],
                    keywords=item['keywords'],
                    tracking_sources=item['tracking_sources'],
                    is_active=item.get('is_active', True),
                    created_at=item.get('created_at'),
                    updated_at=item.get('updated_at')
                )
        except Exception as e:
            print(f"Error getting brand configuration: {e}")
        
        return None
    
    async def create_mention_aggregate(self, aggregate: MonthlyMentionAggregate) -> None:
        """Create monthly mention aggregate."""
        pk = f"BRAND#{aggregate.brand_name}#USER#{aggregate.user_id}"
        sk = f"MENTIONS#{aggregate.year}#{aggregate.month:02d}"
        
        item = {
            'PK': pk,
            'SK': sk,
            'GSI1PK': f"MENTIONS#{aggregate.year}#{aggregate.month:02d}",
            'GSI1SK': f"BRAND#{aggregate.brand_name}#USER#{aggregate.user_id}",
            **aggregate.to_dict()
        }
        
        self.table.put_item(Item=item)
    
    async def create_sentiment_aggregate(self, aggregate: SentimentAggregate) -> None:
        """Create sentiment aggregate."""
        pk = f"BRAND#{aggregate.brand_name}#USER#{aggregate.user_id}"
        sk = f"SENTIMENT#{aggregate.year}#{aggregate.month:02d}"
        
        item = {
            'PK': pk,
            'SK': sk,
            'GSI1PK': f"SENTIMENT#{aggregate.year}#{aggregate.month:02d}",
            'GSI1SK': f"BRAND#{aggregate.brand_name}#USER#{aggregate.user_id}",
            **aggregate.to_dict()
        }
        
        self.table.put_item(Item=item)


class LambdaBedrockClient:
    """Simplified Bedrock client for Lambda functions with caching support."""
    
    def __init__(self):
        self.bedrock = boto3.client('bedrock-runtime', region_name=os.getenv('AWS_REGION', 'us-east-1'))
        # Use Claude 3 Haiku for cost optimization (cheapest Claude model)
        # Can be overridden via CLAUDE_MODEL_ID environment variable
        self.model_id = os.getenv('CLAUDE_MODEL_ID', "anthropic.claude-3-haiku-20240307-v1:0")
        self.logger = get_logger("bedrock_client")
        self.cost_tracker = CostTracker()
        self.prompt_templates = OptimizedPromptTemplates()
        # NO CACHE - Always use fresh data
        self.logger.info(f"Initialized Bedrock client with model: {self.model_id} - NO CACHING")
    
    async def _invoke_model_async(self, prompt: str, max_tokens: int = 600) -> Dict[str, Any]:
        """Async wrapper for Bedrock model invocation."""
        import asyncio
        loop = asyncio.get_event_loop()
        
        def _invoke():
            return self.bedrock.invoke_model(
                modelId=self.model_id,
                body=json.dumps({
                    "anthropic_version": "bedrock-2023-05-31",
                    "max_tokens": max_tokens,
                    "messages": [{"role": "user", "content": prompt}]
                })
            )
        
        response = await loop.run_in_executor(None, _invoke)
        return json.loads(response['body'].read())
    
    async def analyze_brand_sentiment(self, brand_name: str, topic: str, content: str) -> Dict[str, Any]:
        """Analyze brand sentiment using optimized Claude prompts - NO CACHING."""
        
        # Use optimized prompt template - NO CACHE CHECK
        prompt = self.prompt_templates.sentiment_analysis_efficient(brand_name, topic, content)
        
        # Estimate input tokens for cost tracking
        input_tokens = PromptOptimizer.estimate_tokens(prompt)
        
        try:
            response = await self._invoke_model_async(prompt, max_tokens=300)
            response_content = response['content'][0]['text']
            
            # Estimate output tokens and track cost
            output_tokens = PromptOptimizer.estimate_tokens(response_content)
            self.cost_tracker.track_usage(input_tokens, output_tokens)
            
            # Extract JSON from response
            parsed_response = PromptOptimizer.extract_json_from_response(response_content)
            
            # Transform to expected format for backward compatibility
            result = {
                "sentiment_score": parsed_response.get("sentiment_score", 0.0),
                "overall_sentiment_score": parsed_response.get("sentiment_score", 0.0),
                "positive_aspects": parsed_response.get("key_points", []),
                "negative_aspects": [],
                "topics_discussed": [topic],
                "recommendations": ["Optimize brand presence for " + topic],
                "confidence": parsed_response.get("confidence", 0.8),
                "tone": parsed_response.get("tone", "neutral"),
                "cost_metrics": self.cost_tracker.get_usage_stats()
            }
            
            # NO CACHING - Return result immediately
            return result
        
        except Exception as e:
            self.logger.error(f"Error calling Bedrock: {e}")
            return {
                "sentiment_score": 0.0,
                "overall_sentiment_score": 0.0,
                "positive_aspects": [],
                "negative_aspects": [],
                "topics_discussed": [topic],
                "recommendations": [],
                "error": str(e)
            }
    
    async def generate_analysis_questions(self, brand_name: str, focus_topic: str, persona: str = "researcher") -> List[str]:
        """Generate exactly 3 focused questions for brand analysis - NO CACHE."""
        
        # CACHE DISABLED - Always generate fresh questions
        # Generate new questions
        prompt = self.prompt_templates.generate_analysis_questions(brand_name, focus_topic, persona)
        
        input_tokens = PromptOptimizer.estimate_tokens(prompt)
        
        try:
            result = await self._invoke_model_async(prompt, max_tokens=150)
            response_content = result['content'][0]['text']
            
            output_tokens = PromptOptimizer.estimate_tokens(response_content)
            self.cost_tracker.track_usage(input_tokens, output_tokens)
            
            # Extract JSON array of questions
            try:
                questions = json.loads(response_content)
                if isinstance(questions, list) and len(questions) == 3:
                    self.logger.info(f"Generated 3 questions for {brand_name} on {focus_topic} with persona {persona}")
                    return questions
                else:
                    # No fallback - throw error if wrong format
                    error_msg = f"Expected 3 questions, got {len(questions) if isinstance(questions, list) else 'invalid format'}"
                    self.logger.error(error_msg)
                    raise ValueError(error_msg)
            except json.JSONDecodeError as e:
                error_msg = f"Failed to parse questions JSON: {str(e)}"
                self.logger.error(error_msg)
                raise ValueError(error_msg)
        
        except Exception as e:
            self.logger.error(f"Error generating questions: {e}")
            raise Exception(f"Question generation failed: {str(e)}")
    
    async def analyze_competitive_landscape(
        self, brand_name: str, competitors: List[str], topic: str
    ) -> Dict[str, Any]:
        """Analyze competitive landscape using optimized prompts - NO CACHE."""
        
        # Generate new analysis - no cache lookup
        prompt = self.prompt_templates.competitive_analysis_focused(brand_name, competitors, topic)
        input_tokens = PromptOptimizer.estimate_tokens(prompt)
        
        try:
            result = await self._invoke_model_async(prompt, max_tokens=400)
            response_content = result['content'][0]['text']
            
            output_tokens = PromptOptimizer.estimate_tokens(response_content)
            self.cost_tracker.track_usage(input_tokens, output_tokens)
            
            parsed_response = PromptOptimizer.extract_json_from_response(response_content)
            
            # Transform to expected format for backward compatibility
            analysis_result = {
                "market_positioning": parsed_response.get("market_position", "Unknown"),
                "competitive_advantages": {brand_name: parsed_response.get("competitive_advantages", [])},
                "market_share_estimates": {brand_name: parsed_response.get("market_share_estimate", 0)},
                "key_differentiators": parsed_response.get("competitive_advantages", []),
                "recommendations": parsed_response.get("recommendations", []),
                "competitor_strengths": parsed_response.get("competitor_strengths", {}),
                "cost_metrics": self.cost_tracker.get_usage_stats()
            }
            
            # NO CACHE - Return result directly
            return analysis_result
        
        except Exception as e:
            self.logger.error(f"Error calling Bedrock for competitive analysis: {e}")
            # NO FALLBACK - Throw error
            raise Exception(f"Competitive analysis failed: {str(e)}")
    
    async def combined_brand_analysis(
        self, brand_name: str, focus_topic: str, competitors: List[str], questions: List[str]
    ) -> Dict[str, Any]:
        """Perform MULTI-STEP analysis instead of single step - with comprehensive logging."""
        
        print(f"🚀 STARTING MULTI-STEP ANALYSIS for {brand_name} on {focus_topic}")
        print(f"📝 Competitors: {competitors}")
        print(f"❓ Questions: {questions}")
        
        # STEP 1: Answer questions and analyze sentiment
        print("🔄 STEP 1: Answering questions and analyzing sentiment...")
        step1_prompt = self.prompt_templates.answer_questions_simple(brand_name, focus_topic, questions)
        
        try:
            step1_result = await self._invoke_model_async(step1_prompt, max_tokens=600)
            step1_content = step1_result['content'][0]['text']
            step1_data = PromptOptimizer.extract_json_from_response(step1_content)
            
            print(f"✅ STEP 1 SUCCESS: {list(step1_data.keys()) if isinstance(step1_data, dict) else 'Invalid data'}")
            
            if 'error' in step1_data:
                print(f"❌ STEP 1 ERROR: {step1_data['error']}")
                raise Exception(f"Step 1 failed: {step1_data}")
                
        except Exception as e:
            print(f"❌ STEP 1 FAILED: {str(e)}")
            raise Exception(f"Step 1 (questions/sentiment) failed: {str(e)}")
        
        # STEP 2: Competitive analysis
        print("🔄 STEP 2: Analyzing competitive position...")
        step2_prompt = self.prompt_templates.analyze_competitive_position(brand_name, focus_topic, competitors)
        
        try:
            step2_result = await self._invoke_model_async(step2_prompt, max_tokens=600)
            step2_content = step2_result['content'][0]['text']
            step2_data = PromptOptimizer.extract_json_from_response(step2_content)
            
            print(f"✅ STEP 2 SUCCESS: {list(step2_data.keys()) if isinstance(step2_data, dict) else 'Invalid data'}")
            
            if 'error' in step2_data:
                print(f"❌ STEP 2 ERROR: {step2_data['error']}")
                raise Exception(f"Step 2 failed: {step2_data}")
                
        except Exception as e:
            print(f"❌ STEP 2 FAILED: {str(e)}")
            raise Exception(f"Step 2 (competitive analysis) failed: {str(e)}")
        
        # STEP 3: Website insights and visibility (use Step 2 mention counts for consistency)
        print("🔄 STEP 3: Finding website and analyzing visibility...")
        step2_mentions = step2_data.get('top_brands_mentions', {})
        print(f"🔄 STEP 3: Using Step 2 mention counts: {step2_mentions}")
        
        # Create Step 3 prompt that uses Step 2 mention counts
        step3_prompt = f"""Use these exact mention counts from competitive analysis to calculate visibility for {brand_name} in {focus_topic}:

Mention counts: {step2_mentions}

Calculate visibility score and provide website insights. Return ONLY this JSON:
{{
  "brand_mention_analysis": {{
    "top_brands_mentions": {step2_mentions},
    "total_mentions": CALCULATE_SUM_OF_ALL_MENTIONS,
    "your_brand_mentions": {step2_mentions.get(brand_name, 0)},
    "visibility_score": CALCULATE_AS_({brand_name}_mentions / total_mentions)
  }},
  "website_url": "https://www.{brand_name.replace(' ', '').lower()}.com",
  "key_insights": [
    "Insight about {brand_name} visibility in {focus_topic}",
    "Market position based on mention analysis",
    "Competitive insight from data"
  ],
  "recommendations": [
    "Strategy to improve visibility",
    "Competitive positioning advice",
    "Market opportunity identification"
  ],
  "topic_relevance": 0.85
}}

CRITICAL: Use the EXACT mention counts provided above. Calculate total_mentions and visibility_score accurately."""
        
        try:
            step3_result = await self._invoke_model_async(step3_prompt, max_tokens=600)
            step3_content = step3_result['content'][0]['text']
            step3_data = PromptOptimizer.extract_json_from_response(step3_content)
            
            print(f"✅ STEP 3 SUCCESS: {list(step3_data.keys()) if isinstance(step3_data, dict) else 'Invalid data'}")
            
            if 'error' in step3_data:
                print(f"❌ STEP 3 ERROR: {step3_data['error']}")
                raise Exception(f"Step 3 failed: {step3_data}")
                
        except Exception as e:
            print(f"❌ STEP 3 FAILED: {str(e)}")
            raise Exception(f"Step 3 (website insights) failed: {str(e)}")
        
        # STEP 4: Website crawlability
        print("🔄 STEP 4: Analyzing website crawlability...")
        website_url = step3_data.get('website_url', f"https://www.{brand_name.replace(' ', '').lower()}.com")
        step4_prompt = self.prompt_templates.analyze_website_crawlability(brand_name, website_url)
        
        try:
            step4_result = await self._invoke_model_async(step4_prompt, max_tokens=600)
            step4_content = step4_result['content'][0]['text']
            step4_data = PromptOptimizer.extract_json_from_response(step4_content)
            
            print(f"✅ STEP 4 SUCCESS: {list(step4_data.keys()) if isinstance(step4_data, dict) else 'Invalid data'}")
            
            if 'error' in step4_data:
                print(f"❌ STEP 4 ERROR: {step4_data['error']}")
                raise Exception(f"Step 4 failed: {step4_data}")
                
        except Exception as e:
            print(f"❌ STEP 4 FAILED: {str(e)}")
            raise Exception(f"Step 4 (crawlability) failed: {str(e)}")
        
        # STEP 5: Keywords and tone
        print("🔄 STEP 5: Extracting keywords and tone...")
        question_answers = step1_data.get('question_answers', [])
        step5_prompt = self.prompt_templates.extract_keywords_and_tone(brand_name, focus_topic, question_answers)
        
        try:
            step5_result = await self._invoke_model_async(step5_prompt, max_tokens=600)
            step5_content = step5_result['content'][0]['text']
            step5_data = PromptOptimizer.extract_json_from_response(step5_content)
            
            print(f"✅ STEP 5 SUCCESS: {list(step5_data.keys()) if isinstance(step5_data, dict) else 'Invalid data'}")
            
            if 'error' in step5_data:
                print(f"❌ STEP 5 ERROR: {step5_data['error']}")
                raise Exception(f"Step 5 failed: {step5_data}")
                
        except Exception as e:
            print(f"❌ STEP 5 FAILED: {str(e)}")
            raise Exception(f"Step 5 (keywords/tone) failed: {str(e)}")
        
        # COMBINE ALL RESULTS
        print("🔄 COMBINING ALL STEP RESULTS...")
        
        # Extract sentiment from step 1
        sentiment_analysis = step1_data.get('sentiment_analysis', {})
        sentiment_score = sentiment_analysis.get('sentiment_score', 0.5)
        
        # Extract visibility from step 3
        brand_mention_analysis = step3_data.get('brand_mention_analysis', {})
        visibility_score = brand_mention_analysis.get('visibility_score', 0.3)
        
        # Extract crawlability from step 4
        crawlability_score = step4_data.get('overall_crawlability_score', 50)
        ai_readability = step4_data.get('ai_readability_score', 50)
        
        # USE CONSISTENT MENTION DATA: Get from step 3 for both mention_count and market_share
        step3_mentions = brand_mention_analysis.get('top_brands_mentions', {})
        mention_count = brand_mention_analysis.get('your_brand_mentions', 0)
        
        # For market share, use step 3 data (which should match step 2 now)
        # If step 3 is empty, fallback to step 2
        if step3_mentions:
            market_share_data = step3_mentions
            print(f"🔢 Using Step 3 mention data: {market_share_data}")
        else:
            market_share_data = step2_data.get('top_brands_mentions', {})
            print(f"🔢 Fallback to Step 2 mention data: {market_share_data}")
            # Update mention_count to match
            mention_count = market_share_data.get(brand_name, 0)
        
        # Extract keywords and tone from step 5
        keywords = step5_data.get('keywords', {})
        tone = step5_data.get('tone', 'neutral')
        
        combined_result = {
            # Core scores
            "sentiment_score": sentiment_score,
            "visibility_score": visibility_score,
            "crawlability_score": crawlability_score,
            "ai_readability": ai_readability,
            "mention_count": mention_count,
            
            # Details from each step
            "question_answers": step1_data.get('question_answers', []),
            "sentiment_analysis": sentiment_analysis,
            "competitive_position": step2_data.get('competitive_position', ''),
            "competitor_comparison": step2_data.get('competitor_comparison', {}),
            "market_share_estimate": market_share_data,
            "website_url": step3_data.get('website_url', ''),
            "key_insights": step3_data.get('key_insights', []),
            "recommendations": step3_data.get('recommendations', []),
            "topic_relevance": step3_data.get('topic_relevance', 0.85),
            "keywords": keywords,
            "tone": tone,
            "website_analysis": {
                "ai_readability": ai_readability,
                "crawlability_analysis": step4_data.get('crawlability_analysis', {}),
                "specific_issues": step4_data.get('specific_issues', []),
                "crawlability_summary": step4_data.get('crawlability_summary', '')
            },
            
            # Debug info
            "multi_step_debug": {
                "step1_keys": list(step1_data.keys()) if isinstance(step1_data, dict) else "ERROR",
                "step2_keys": list(step2_data.keys()) if isinstance(step2_data, dict) else "ERROR",
                "step3_keys": list(step3_data.keys()) if isinstance(step3_data, dict) else "ERROR",
                "step4_keys": list(step4_data.keys()) if isinstance(step4_data, dict) else "ERROR",
                "step5_keys": list(step5_data.keys()) if isinstance(step5_data, dict) else "ERROR"
            }
        }
        
        print(f"🎯 FINAL COMBINED RESULT with {len(combined_result)} fields")
        print(f"📊 Scores: sentiment={sentiment_score}, visibility={visibility_score}, crawlability={crawlability_score}")
        print(f"📈 Mention count: {mention_count}")
        
        return combined_result
    
    async def analyze_website_crawlability(self, url: str) -> Dict[str, Any]:
        """Analyze website crawlability using Claude."""
        prompt = f"""
        Analyze the crawlability of this website for AI/LLM systems: {url}
        
        Please provide:
        1. Crawlability score (0-100)
        2. Issues that might prevent effective crawling
        3. Recommendations for improvement
        4. Content accessibility assessment
        5. Technical SEO considerations
        
        Respond in JSON format.
        """
        
        try:
            response = self.bedrock.invoke_model(
                modelId=self.model_id,
                body=json.dumps({
                    "anthropic_version": "bedrock-2023-05-31",
                    "max_tokens": 1000,
                    "messages": [
                        {
                            "role": "user",
                            "content": prompt
                        }
                    ]
                })
            )
            
            result = json.loads(response['body'].read())
            content = result['content'][0]['text']
            
            try:
                return json.loads(content)
            except json.JSONDecodeError:
                return {
                    "crawlability_score": 50,
                    "issues": [],
                    "recommendations": [],
                    "content_accessibility": "Unknown",
                    "technical_seo": [],
                    "raw_response": content
                }
        
        except Exception as e:
            print(f"Error analyzing website crawlability: {e}")
            return {
                "crawlability_score": 0,
                "issues": [{"type": "error", "description": str(e)}],
                "recommendations": ["Fix technical issues before analysis"],
                "content_accessibility": "Error",
                "technical_seo": [],
                "error": str(e)
            }


class LambdaS3Client:
    """Simplified S3 client for Lambda functions."""
    
    def __init__(self, bucket_name: str):
        self.bucket_name = bucket_name
        self.s3 = boto3.client('s3', region_name=os.getenv('AWS_REGION', 'us-east-1'))
    
    async def upload_pdf_report(self, key: str, pdf_content: bytes) -> str:
        """Upload PDF report to S3."""
        try:
            # First check if bucket exists, create if it doesn't
            try:
                self.s3.head_bucket(Bucket=self.bucket_name)
            except Exception as bucket_error:
                print(f"Bucket {self.bucket_name} doesn't exist, attempting to create...")
                try:
                    self.s3.create_bucket(Bucket=self.bucket_name)
                    print(f"Created bucket {self.bucket_name}")
                except Exception as create_error:
                    print(f"Failed to create bucket: {create_error}")
                    # Return a mock URL for now
                    return f"https://s3.amazonaws.com/{self.bucket_name}/{key}"
            
            self.s3.put_object(
                Bucket=self.bucket_name,
                Key=key,
                Body=pdf_content,
                ContentType='application/pdf'
            )
            
            # Generate presigned URL for download
            url = self.s3.generate_presigned_url(
                'get_object',
                Params={'Bucket': self.bucket_name, 'Key': key},
                ExpiresIn=3600  # 1 hour
            )
            
            return url
        
        except Exception as e:
            print(f"Error uploading PDF to S3: {e}")
            # Return a mock URL instead of failing
            return f"https://s3.amazonaws.com/{self.bucket_name}/{key}"
    
    async def get_pdf_report(self, key: str) -> bytes:
        """Get PDF report from S3."""
        try:
            response = self.s3.get_object(Bucket=self.bucket_name, Key=key)
            return response['Body'].read()
        
        except Exception as e:
            print(f"Error getting PDF from S3: {e}")
            raise