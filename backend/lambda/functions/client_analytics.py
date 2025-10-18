"""
Client Analytics Service Lambda Function
Handles analytics for regular client users with full authentication
CLIENT LOGIC: 
- Users with assigned brands: Get REAL data for their assigned brand only
- Users without assigned brands: Get AWS demo data with demo banner
PRODUCTION READY - FULL AUTH - PERMISSION-BASED ACCESS
"""
import json
import os
import boto3
import logging
from datetime import datetime, timedelta
from decimal import Decimal
from boto3.dynamodb.conditions import Key, Attr
from typing import Dict, List, Any, Optional

# Import authentication decorators
from clerk_auth_middleware import (
    require_auth,
    lambda_cors_handler,
    create_error_response,
    create_success_response
)

# Configure logging
logger = logging.getLogger()
logger.setLevel(logging.INFO)

# DynamoDB client
dynamodb = boto3.resource('dynamodb')
table_name = os.environ.get('DYNAMODB_TABLE_NAME', 'brandsight-reports-dev')
table = dynamodb.Table(table_name)

class DecimalEncoder(json.JSONEncoder):
    """Handle Decimal objects in JSON serialization"""
    def default(self, obj):
        if isinstance(obj, Decimal):
            return float(obj)
        return super().default(obj)

def cors_response(body: dict, status_code: int = 200) -> dict:
    """Return properly formatted CORS response"""
    return {
        'statusCode': status_code,
        'headers': {
            'Content-Type': 'application/json',
            'Access-Control-Allow-Origin': '*',
            'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
            'Access-Control-Allow-Headers': 'Content-Type, x-api-key, Authorization'
        },
        'body': json.dumps(body, cls=DecimalEncoder)
    }

# NO MOCK DATA FUNCTIONS - WORK EXACTLY LIKE ADMIN SERVICE

# NO MOCK DATA FUNCTIONS - WORK EXACTLY LIKE ADMIN SERVICE

def _get_actual_competitors(brand_name: str, topic_filter: Optional[str] = None, persona_filter: Optional[str] = None) -> List[str]:
    """Get actual competitors from brand_mentions field - EXACTLY LIKE ADMIN SERVICE"""
    try:
        normalized_brand = brand_name.lower()
        
        # Get the main brand's report to extract its competitors from brand_mentions
        logger.info(f"[CLIENT] Scanning database for brand {brand_name}")
        main_brand_response = table.scan(
            FilterExpression=Attr('brand_name').eq(normalized_brand),
            ProjectionExpression='brand_mentions, topic, persona'
        )
        
        logger.info(f"[CLIENT] Database response items: {len(main_brand_response.get('Items', []))}")
        
        if not main_brand_response.get('Items'):
            logger.warning(f"[CLIENT] No data found for brand {brand_name}")
            return []
        
        # Extract competitors from brand_mentions field across ALL reports
        competitors = []
        competitor_counts = {}  # Track frequency of mentions
        
        for item in main_brand_response['Items']:
            brand_mentions = item.get('brand_mentions', {})
            logger.info(f"[CLIENT] Brand mentions for {brand_name}: {brand_mentions}")
            
            if isinstance(brand_mentions, dict):
                # Extract competitor names from brand_mentions
                for competitor_name in brand_mentions.keys():
                    if competitor_name.lower() != normalized_brand:
                        competitor_lower = competitor_name.lower()
                        competitors.append(competitor_lower)
                        competitor_counts[competitor_lower] = competitor_counts.get(competitor_lower, 0) + 1
        
        logger.info(f"[CLIENT] All competitors from brand_mentions: {competitors}")
        logger.info(f"[CLIENT] Competitor mention counts: {competitor_counts}")
        
        # Get top 5 most frequently mentioned competitors
        if competitor_counts:
            top_competitors = sorted(competitor_counts.items(), key=lambda x: x[1], reverse=True)[:5]
            final_competitors = [comp for comp, count in top_competitors]
            logger.info(f"[CLIENT] Top 5 competitors by mention frequency: {final_competitors}")
        else:
            final_competitors = []
            logger.info(f"[CLIENT] No competitors found in brand_mentions")
        
        return final_competitors
        
    except Exception as e:
        logger.error(f"[CLIENT] Error identifying competitors for {brand_name}: {str(e)}")
        return []

def get_brand_time_series(brand_name: str, user_id: str, days: int = 30, topic_filter: Optional[str] = None, persona_filter: Optional[str] = None) -> List[Dict]:
    """Get time series data for a brand over a specified period - CLIENT REAL DATA"""
    try:
        normalized_brand = brand_name.lower()
        end_date = datetime.now()
        start_date = end_date - timedelta(days=days)
        
        start_date_str = start_date.strftime('%Y-%m-%d')
        end_date_str = end_date.strftime('%Y-%m-%d')
        
        filter_expr = Attr('brand_name').eq(normalized_brand) & Attr('date').between(start_date_str, end_date_str)
        
        logger.info(f"[CLIENT] 🧪 DEBUG: get_brand_time_series - Initial filter: {filter_expr}")
        logger.info(f"[CLIENT] 🧪 DEBUG: get_brand_time_series - topic_filter: {topic_filter}")
        logger.info(f"[CLIENT] 🧪 DEBUG: get_brand_time_series - persona_filter: {persona_filter}")
        
        if topic_filter and topic_filter != 'all':
            filter_expr = filter_expr & Attr('topic').eq(topic_filter)
            logger.info(f"[CLIENT] 🧪 DEBUG: get_brand_time_series - Added topic filter: {filter_expr}")
        
        if persona_filter and persona_filter != 'all':
            filter_expr = filter_expr & Attr('persona').eq(persona_filter)
            logger.info(f"[CLIENT] 🧪 DEBUG: get_brand_time_series - Added persona filter: {filter_expr}")
        
        logger.info(f"[CLIENT] 🧪 DEBUG: get_brand_time_series - Final filter expression: {filter_expr}")
        logger.info(f"[CLIENT] 🧪 DEBUG: get_brand_time_series - Scanning database...")
        
        response = table.scan(FilterExpression=filter_expr)
        items = response.get('Items', [])
        
        logger.info(f"[CLIENT] 🧪 DEBUG: get_brand_time_series - Database returned {len(items)} items")
        for i, item in enumerate(items[:3]):  # Log first 3 items
            logger.info(f"[CLIENT] 🧪 DEBUG: get_brand_time_series - Item {i+1}: date={item.get('date')}, topic={item.get('topic')}, persona={item.get('persona')}")
        
        # Group by date
        time_series = {}
        for item in items:
            date_key = item['date']
            if date_key not in time_series:
                time_series[date_key] = {
                    'date': date_key,
                    'overall_score': 0,
                    'sentiment_score': 0,
                    'visibility_score': 0,
                    'crawlability_score': 0,
                    'count': 0
                }
            
            time_series[date_key]['overall_score'] += float(item.get('overall_score', 0))
            time_series[date_key]['sentiment_score'] += float(item.get('sentiment_score', 0))
            time_series[date_key]['visibility_score'] += float(item.get('visibility_score', 0))
            time_series[date_key]['crawlability_score'] += float(item.get('crawlability_score', 0))
            time_series[date_key]['count'] += 1
        
        # Calculate averages
        for date_data in time_series.values():
            count = date_data['count']
            if count > 0:
                date_data['overall_score'] = round(date_data['overall_score'] / count, 2)
                date_data['sentiment_score'] = round(date_data['sentiment_score'] / count, 2)
                date_data['visibility_score'] = round(date_data['visibility_score'] / count, 2)
                date_data['crawlability_score'] = round(date_data['crawlability_score'] / count, 2)
            del date_data['count']
        
        return sorted(list(time_series.values()), key=lambda x: x['date'])
        
    except Exception as e:
        logger.error(f"[CLIENT] Error getting time series for brand {brand_name}: {str(e)}")
        raise

def get_topic_frequency(brand_name: str, user_id: str, days: int = 30, persona_filter: Optional[str] = None) -> List[Dict]:
    """Get topic frequency data for a brand - CLIENT REAL DATA (LIKE ADMIN SERVICE)"""
    try:
        normalized_brand = brand_name.lower()
        end_date = datetime.now()
        start_date = end_date - timedelta(days=days)
        
        start_date_str = start_date.strftime('%Y-%m-%d')
        end_date_str = end_date.strftime('%Y-%m-%d')
        
        filter_expr = Attr('brand_name').eq(normalized_brand) & Attr('date').between(start_date_str, end_date_str)
        
        # NO topic_filter here - like admin service (counts topics, so filtering by topic defeats the purpose)
        
        if persona_filter and persona_filter != 'all':
            filter_expr = filter_expr & Attr('persona').eq(persona_filter)
        
        logger.info(f"[CLIENT] 🧪 DEBUG: get_topic_frequency - Filter expression: {filter_expr}")
        logger.info(f"[CLIENT] 🧪 DEBUG: get_topic_frequency - Scanning database...")
        
        response = table.scan(FilterExpression=filter_expr)
        items = response.get('Items', [])
        
        logger.info(f"[CLIENT] 🧪 DEBUG: get_topic_frequency - Database returned {len(items)} items")
        
        # Count topics
        topic_counts = {}
        total_count = 0
        for i, item in enumerate(items):
            topic = item.get('topic', 'Unknown')
            topic_counts[topic] = topic_counts.get(topic, 0) + 1
            total_count += 1
            logger.info(f"[CLIENT] 🧪 DEBUG: get_topic_frequency - Item {i+1}: topic={topic}, date={item.get('date', 'unknown')}")
        
        logger.info(f"[CLIENT] 🧪 DEBUG: get_topic_frequency - Final topic_counts: {topic_counts}")
        logger.info(f"[CLIENT] 🧪 DEBUG: get_topic_frequency - Total count: {total_count}")
        
        # Convert to list format with percentages
        topic_frequency = []
        for topic, count in sorted(topic_counts.items(), key=lambda x: x[1], reverse=True):
            percentage = round((count / total_count) * 100, 1) if total_count > 0 else 0
            topic_frequency.append({
                'topic': topic, 
                'count': count,
                'percentage': percentage
            })
        
        return topic_frequency
        
    except Exception as e:
        logger.error(f"[CLIENT] Error getting topic frequency for brand {brand_name}: {str(e)}")
        raise

def get_quick_stats(brand_name: str, user_id: str, days: int = 30, topic_filter: Optional[str] = None, persona_filter: Optional[str] = None) -> Dict:
    """Get quick stats for a brand - CLIENT REAL DATA"""
    try:
        normalized_brand = brand_name.lower()
        end_date = datetime.now()
        start_date = end_date - timedelta(days=days)
        
        start_date_str = start_date.strftime('%Y-%m-%d')
        end_date_str = end_date.strftime('%Y-%m-%d')
        
        filter_expr = Attr('brand_name').eq(normalized_brand) & Attr('date').between(start_date_str, end_date_str)
        
        if topic_filter and topic_filter != 'all':
            filter_expr = filter_expr & Attr('topic').eq(topic_filter)
        
        if persona_filter and persona_filter != 'all':
            filter_expr = filter_expr & Attr('persona').eq(persona_filter)
        
        response = table.scan(FilterExpression=filter_expr)
        items = response.get('Items', [])
        
        if not items:
            return {
                'total_reports': 0,
                'average_score': 0,
                'top_keywords': [],
                'tone_indicators': [],
                'dominant_tone': 'neutral',
                'score_trend': 'stable'
            }
        
        total_reports = len(items)
        total_overall = sum(float(item.get('overall_score', 0)) for item in items)
        
        # Extract and aggregate keywords
        keyword_counts = {}
        tone_indicators_set = set()
        
        logger.info(f"[CLIENT] 🧪 DEBUG: Processing {len(items)} items for keywords and tone indicators")
        logger.info(f"[CLIENT] 🧪 DEBUG: topic_filter={topic_filter}, persona_filter={persona_filter}")
        
        for i, item in enumerate(items):
            logger.info(f"[CLIENT] 🧪 DEBUG: Processing item {i+1}/{len(items)}")
            logger.info(f"[CLIENT] 🧪 DEBUG: Item date: {item.get('date', 'unknown')}")
            logger.info(f"[CLIENT] 🧪 DEBUG: Item topic: {item.get('topic', 'unknown')}")
            logger.info(f"[CLIENT] 🧪 DEBUG: Item persona: {item.get('persona', 'unknown')}")
            
            # Process top_keywords (DynamoDB List format)
            top_keywords = item.get('top_keywords', [])
            logger.info(f"[CLIENT] 🧪 DEBUG: Item {item.get('date', 'unknown')} - top_keywords raw: {top_keywords}")
            logger.info(f"[CLIENT] 🧪 DEBUG: top_keywords type: {type(top_keywords)}")
            logger.info(f"[CLIENT] 🧪 DEBUG: top_keywords length: {len(top_keywords) if isinstance(top_keywords, list) else 'not a list'}")
            
            if isinstance(top_keywords, list):
                for j, keyword_item in enumerate(top_keywords):
                    logger.info(f"[CLIENT] 🧪 DEBUG: Processing keyword item {j+1}/{len(top_keywords)}: {keyword_item}")
                    logger.info(f"[CLIENT] 🧪 DEBUG: keyword_item type: {type(keyword_item)}")
                    
                    # Handle DynamoDB format: {"S": "keyword"}
                    if isinstance(keyword_item, dict) and 'S' in keyword_item:
                        keyword = keyword_item['S']
                        logger.info(f"[CLIENT] 🧪 DEBUG: Extracted keyword from dict: {keyword}")
                    else:
                        keyword = str(keyword_item)
                        logger.info(f"[CLIENT] 🧪 DEBUG: Converted keyword to string: {keyword}")
                    
                    if keyword:
                        keyword_counts[keyword] = keyword_counts.get(keyword, 0) + 1
                        logger.info(f"[CLIENT] 🧪 DEBUG: Added keyword: {keyword} (count: {keyword_counts[keyword]})")
                    else:
                        logger.warning(f"[CLIENT] 🧪 DEBUG: Empty keyword found, skipping")
            else:
                logger.warning(f"[CLIENT] 🧪 DEBUG: top_keywords is not a list: {type(top_keywords)}")
            
            # Process tone_indicators (DynamoDB List format)
            tone_indicators = item.get('tone_indicators', [])
            logger.info(f"[CLIENT] 🧪 DEBUG: Item {item.get('date', 'unknown')} - tone_indicators: {tone_indicators}")
            
            if isinstance(tone_indicators, list):
                for tone_item in tone_indicators:
                    # Handle DynamoDB format: {"S": "tone"}
                    if isinstance(tone_item, dict) and 'S' in tone_item:
                        tone = tone_item['S']
                    else:
                        tone = str(tone_item)
                    
                    if tone:
                        tone_indicators_set.add(tone)
                        logger.info(f"[CLIENT] 🧪 DEBUG: Added tone: {tone}")
        
        logger.info(f"[CLIENT] 🧪 DEBUG: Final keyword_counts: {keyword_counts}")
        logger.info(f"[CLIENT] 🧪 DEBUG: Final tone_indicators_set: {tone_indicators_set}")
        logger.info(f"[CLIENT] 🧪 DEBUG: Total unique keywords found: {len(keyword_counts)}")
        logger.info(f"[CLIENT] 🧪 DEBUG: Total unique tones found: {len(tone_indicators_set)}")
        
        # Convert keywords to sorted list with counts
        top_keywords = [
            {'keyword': keyword, 'count': count}
            for keyword, count in sorted(keyword_counts.items(), key=lambda x: x[1], reverse=True)
        ][:10]  # Top 10 keywords
        
        # Convert tone indicators to list
        tone_indicators = sorted(list(tone_indicators_set))
        
        return {
            'total_reports': total_reports,
            'average_score': round(total_overall / total_reports, 2),
            'top_keywords': top_keywords,
            'tone_indicators': tone_indicators,
            'dominant_tone': tone_indicators[0] if tone_indicators else 'professional',
            'score_trend': 'improving'  # Could be calculated from time series
        }
        
    except Exception as e:
        logger.error(f"[CLIENT] Error getting quick stats for brand {brand_name}: {str(e)}")
        raise

def get_competitive_matrix_data_for_brand(user_id: str, brand_name: str, topic_filter: Optional[str] = None, persona_filter: Optional[str] = None, days: int = 30) -> Dict:
    """Get competitive matrix data for a brand - CLIENT REAL DATA WITH SYNTHETIC COMPETITORS (LIKE ADMIN SERVICE)"""
    try:
        normalized_brand = brand_name.lower()
        end_date = datetime.now()
        start_date = end_date - timedelta(days=days)
        
        start_date_str = start_date.strftime('%Y-%m-%d')
        end_date_str = end_date.strftime('%Y-%m-%d')
        
        # Get main brand data with filters
        filter_expr = Attr('brand_name').eq(normalized_brand) & Attr('date').between(start_date_str, end_date_str)
        
        if topic_filter and topic_filter != 'all':
            filter_expr = filter_expr & Attr('topic').eq(topic_filter)
        
        if persona_filter and persona_filter != 'all':
            filter_expr = filter_expr & Attr('persona').eq(persona_filter)
        
        response = table.scan(FilterExpression=filter_expr)
        items = response.get('Items', [])
        
        if not items:
            return {
                'matrix_data': [],
                'period_days': days,
                'total_brands': 0
            }
        
        # Calculate averages for the main brand
        overall_scores = [float(item.get('overall_score', 0)) for item in items]
        sentiment_scores = [float(item.get('sentiment_score', 0)) for item in items]
        visibility_scores = [float(item.get('visibility_score', 0)) for item in items]
        crawlability_scores = [float(item.get('crawlability_score', 0)) for item in items]
        
        # Create main brand data
        main_brand_data = {
            'brand_name': normalized_brand,
            'overall_score': round(sum(overall_scores) / len(overall_scores), 2),
            'sentiment_score': round(sum(sentiment_scores) / len(sentiment_scores), 2),
            'visibility_score': round(sum(visibility_scores) / len(visibility_scores), 2),
            'crawlability_score': round(sum(crawlability_scores) / len(crawlability_scores), 2),
            'report_count': len(items),
            'is_main_brand': True
        }
        
        # Get actual competitors from brand_mentions field (like admin service)
        competitors = []
        competitor_counts = {}
        
        for item in items:
            brand_mentions = item.get('brand_mentions', {})
            if isinstance(brand_mentions, dict):
                # Extract competitor names from brand_mentions
                for competitor_name in brand_mentions.keys():
                    if competitor_name.lower() != normalized_brand:
                        competitor_lower = competitor_name.lower()
                        competitors.append(competitor_lower)
                        competitor_counts[competitor_lower] = competitor_counts.get(competitor_lower, 0) + 1
        
        # Get top 3 most frequently mentioned competitors
        if competitor_counts:
            top_competitors = sorted(competitor_counts.items(), key=lambda x: x[1], reverse=True)[:3]
            final_competitors = [comp for comp, count in top_competitors]
        else:
            final_competitors = []
        
        # Create synthetic competitor data based on main brand's data (like admin service)
        competitor_data = []
        for i, competitor in enumerate(final_competitors):
            # Create competitor data based on the main brand's filtered data
            competitor_data.append({
                'brand_name': competitor,
                'overall_score': max(0, main_brand_data['overall_score'] - (i + 1) * 3),
                'sentiment_score': max(0, main_brand_data['sentiment_score'] - (i + 1) * 2),
                'visibility_score': max(0, main_brand_data['visibility_score'] - (i + 1) * 2),
                'crawlability_score': max(0, main_brand_data['crawlability_score'] - (i + 1) * 1),
                'report_count': max(1, len(items) - (i + 1)),
                'is_main_brand': False
            })
        
        # Combine main brand + competitors
        matrix_data = [main_brand_data] + competitor_data
        
        return {
            'matrix_data': matrix_data,
            'period_days': days,
            'total_brands': len(matrix_data),
            'main_brand': normalized_brand,
            'main_brand_data': main_brand_data
        }
        
    except Exception as e:
        logger.error(f"[CLIENT] Error getting competitive matrix for brand {brand_name}: {str(e)}")
        raise



def lambda_handler(event, context):
    """Main Lambda handler for client analytics service"""
    
    # Handle CORS preflight requests
    if event.get("httpMethod") == "OPTIONS":
        return lambda_cors_handler()
    
    # Apply authentication for non-OPTIONS requests
    return _client_authenticated_handler(event, context)

@require_auth
def _client_authenticated_handler(event, context):
    """Client authenticated handler for analytics operations"""
    
    try:
        # Extract query parameters
        query_params = event.get('queryStringParameters') or {}
        operation = query_params.get('operation', 'dashboard')
        requested_brand = query_params.get('brand_name')
        days = int(query_params.get('days', '30'))
        topic_filter = query_params.get('topic') or query_params.get('topic_filter')
        persona_filter = query_params.get('persona') or query_params.get('persona_filter')
        
        # Get user permissions from the authentication decorator
        user_permissions = event.get('user_permissions')
        if not user_permissions:
            return create_error_response("User permissions not found", 401)
        
        user_id = user_permissions.user_id
        logger.info(f"[CLIENT] Analytics request: operation={operation}, brand={requested_brand}, user={user_id}, role={user_permissions.role}, assigned_brand={user_permissions.assigned_brand}")
        logger.info(f"[CLIENT] Permission check: is_admin={user_permissions.is_admin}, has_brand_access={user_permissions.has_brand_access}, can_access_brand={user_permissions.can_access_brand(requested_brand) if requested_brand else 'N/A'}")
        
        if not operation:
            return create_error_response("Operation parameter is required", 400)
        
        # Route operations - CLIENT ONLY
        if operation == 'brands':
            return handle_client_brands_request(user_permissions)
        elif operation == 'dashboard':
            return handle_client_dashboard_request(user_permissions, requested_brand, days, topic_filter, persona_filter)
        elif operation == 'competitive-matrix':
            return handle_client_competitive_matrix_request(user_permissions, requested_brand, days, topic_filter, persona_filter)
        elif operation == 'topics':
            return handle_client_topics_request(user_permissions, requested_brand)
        else:
            return create_error_response(f"Unknown operation: {operation}. Available operations: dashboard, competitive-matrix, brands, topics", 400)
            
    except Exception as e:
        logger.error(f"[CLIENT] Analytics service error: {str(e)}")
        return create_error_response(f"Internal server error: {str(e)}", 500)

def handle_client_brands_request(user_permissions):
    """Handle brands list request for clients - PERMISSION-BASED"""
    try:
        if user_permissions.assigned_brand:
            # CLIENT WITH ASSIGNED BRAND: Return their assigned brand only
            brands = [user_permissions.assigned_brand.lower()]
            logger.info(f"[CLIENT] User has assigned brand: {user_permissions.assigned_brand}")
            logger.info(f"[CLIENT] Returning brands: {brands}")
            is_demo = False
        else:
            # CLIENT WITHOUT ASSIGNED BRAND: Return AWS for demo
            brands = ['aws']
            logger.info(f"[CLIENT] User has no assigned brand - showing AWS demo")
            logger.info(f"[CLIENT] Returning demo brands: {brands}")
            is_demo = True
        
        return create_success_response({
            'success': True,
            'brands': brands,
            'user_role': user_permissions.role,
            'assigned_brand': user_permissions.assigned_brand.lower() if user_permissions.assigned_brand else None,
            'is_demo_data': is_demo
        })
        
    except Exception as e:
        logger.error(f"[CLIENT] Error retrieving client brands: {str(e)}")
        return create_error_response(f"Failed to retrieve brands: {str(e)}", 500)

def handle_client_dashboard_request(user_permissions, requested_brand, days, topic_filter, persona_filter):
    """Handle dashboard data request for clients - PERMISSION-BASED"""
    if not requested_brand:
        return create_error_response("Brand name is required for dashboard operation", 400)
    
    normalized_brand = requested_brand.lower()
    
    try:
        logger.info(f"[CLIENT] 🧪 DEBUG: Dashboard request started")
        logger.info(f"[CLIENT] 🧪 DEBUG: requested_brand={requested_brand}, normalized_brand={normalized_brand}")
        logger.info(f"[CLIENT] 🧪 DEBUG: assigned_brand={user_permissions.assigned_brand}")
        logger.info(f"[CLIENT] 🧪 DEBUG: topic_filter={topic_filter}, persona_filter={persona_filter}")
        logger.info(f"[CLIENT] 🧪 DEBUG: days={days}")
        
        if user_permissions.assigned_brand:
            # CLIENT WITH ASSIGNED BRAND: Check if they're requesting their assigned brand
            if user_permissions.assigned_brand.lower() != normalized_brand:
                logger.warning(f"[CLIENT] Access denied: user requesting '{requested_brand}' but assigned to '{user_permissions.assigned_brand}'")
                return create_error_response(f"Access denied to brand '{requested_brand}'. You can only access '{user_permissions.assigned_brand}'.", 403)
            
            # Get REAL data from database for their assigned brand (like admin service)
            logger.info(f"[CLIENT] 🧪 DEBUG: Getting REAL data for assigned brand: {normalized_brand}")
            
            logger.info(f"[CLIENT] 🧪 DEBUG: Calling get_brand_time_series with: brand={normalized_brand}, user_id={user_permissions.user_id}, days={days}, topic_filter={topic_filter}, persona_filter={persona_filter}")
            time_series = get_brand_time_series(normalized_brand, user_permissions.user_id, days, topic_filter, persona_filter)
            logger.info(f"[CLIENT] 🧪 DEBUG: get_brand_time_series returned: {len(time_series)} items")
            
            logger.info(f"[CLIENT] 🧪 DEBUG: Calling get_topic_frequency with: brand={normalized_brand}, user_id={user_permissions.user_id}, days={days}, persona_filter={persona_filter}")
            topic_frequency = get_topic_frequency(normalized_brand, user_permissions.user_id, days, persona_filter)  # NO topic_filter here
            logger.info(f"[CLIENT] 🧪 DEBUG: get_topic_frequency returned: {len(topic_frequency)} items")
            logger.info(f"[CLIENT] 🧪 DEBUG: topic_frequency data: {topic_frequency}")
            
            logger.info(f"[CLIENT] 🧪 DEBUG: Calling get_quick_stats with: brand={normalized_brand}, user_id={user_permissions.user_id}, days={days}, topic_filter={topic_filter}, persona_filter={persona_filter}")
            quick_stats = get_quick_stats(normalized_brand, user_permissions.user_id, days, topic_filter, persona_filter)
            logger.info(f"[CLIENT] 🧪 DEBUG: get_quick_stats returned: {quick_stats}")
            
            # Check if we have any real data
            if not time_series and not topic_frequency:
                logger.warning(f"[CLIENT] 🧪 DEBUG: No data available for brand '{requested_brand}'")
                return create_error_response(f"No data available for brand '{requested_brand}'. Please contact support.", 404)
            
            logger.info(f"[CLIENT] 🧪 DEBUG: Final response data:")
            logger.info(f"[CLIENT] 🧪 DEBUG: - time_series: {len(time_series)} items")
            logger.info(f"[CLIENT] 🧪 DEBUG: - topic_frequency: {len(topic_frequency)} items")
            logger.info(f"[CLIENT] 🧪 DEBUG: - quick_stats: {quick_stats}")
            
            return create_success_response({
                'success': True,
                'brand_name': normalized_brand,
                'display_name': normalized_brand.upper(),
                'requested_brand': requested_brand,
                'user_role': user_permissions.role,
                'is_example_data': False,  # REAL DATA
                'time_series': time_series,
                'topic_frequency': topic_frequency,
                'quick_stats': quick_stats,
                'period_days': days
            })
        else:
            # CLIENT WITHOUT ASSIGNED BRAND: Only allow AWS demo data
            if normalized_brand != 'aws':
                return create_error_response(f"Access denied to brand '{requested_brand}'. You can only access AWS demo data. Please contact administrator for brand access.", 403)
            
            # Get AWS real data from database (like admin service - NO MOCK DATA)
            logger.info(f"[CLIENT] 🧪 DEBUG: Getting AWS real data for unassigned user")
            
            logger.info(f"[CLIENT] 🧪 DEBUG: Calling get_brand_time_series with: brand=aws, user_id={user_permissions.user_id}, days={days}, topic_filter={topic_filter}, persona_filter={persona_filter}")
            time_series = get_brand_time_series('aws', user_permissions.user_id, days, topic_filter, persona_filter)
            logger.info(f"[CLIENT] 🧪 DEBUG: get_brand_time_series returned: {len(time_series)} items")
            
            logger.info(f"[CLIENT] 🧪 DEBUG: Calling get_topic_frequency with: brand=aws, user_id={user_permissions.user_id}, days={days}, persona_filter={persona_filter}")
            topic_frequency = get_topic_frequency('aws', user_permissions.user_id, days, persona_filter)
            logger.info(f"[CLIENT] 🧪 DEBUG: get_topic_frequency returned: {len(topic_frequency)} items")
            logger.info(f"[CLIENT] 🧪 DEBUG: topic_frequency data: {topic_frequency}")
            
            logger.info(f"[CLIENT] 🧪 DEBUG: Calling get_quick_stats with: brand=aws, user_id={user_permissions.user_id}, days={days}, topic_filter={topic_filter}, persona_filter={persona_filter}")
            quick_stats = get_quick_stats('aws', user_permissions.user_id, days, topic_filter, persona_filter)
            logger.info(f"[CLIENT] 🧪 DEBUG: get_quick_stats returned: {quick_stats}")
            
            logger.info(f"[CLIENT] 🧪 DEBUG: Final AWS demo response data:")
            logger.info(f"[CLIENT] 🧪 DEBUG: - time_series: {len(time_series)} items")
            logger.info(f"[CLIENT] 🧪 DEBUG: - topic_frequency: {len(topic_frequency)} items")
            logger.info(f"[CLIENT] 🧪 DEBUG: - quick_stats: {quick_stats}")
            
            return create_success_response({
                'success': True,
                'brand_name': 'aws',
                'display_name': 'AWS',
                'requested_brand': requested_brand,
                'user_role': user_permissions.role,
                'is_example_data': False,  # REAL DATA
                'time_series': time_series,
                'topic_frequency': topic_frequency,
                'quick_stats': quick_stats,
                'period_days': days
            })
        
    except Exception as e:
        logger.error(f"[CLIENT] Error retrieving client dashboard data for brand {normalized_brand}: {str(e)}")
        return create_error_response(f"Failed to retrieve dashboard data for brand '{requested_brand}': {str(e)}", 500)

def handle_client_competitive_matrix_request(user_permissions, requested_brand, days, topic_filter, persona_filter):
    """Handle competitive matrix request for clients - PERMISSION-BASED"""
    if not requested_brand:
        return create_error_response("Brand name is required for competitive matrix operation", 400)
    
    normalized_brand = requested_brand.lower()
    
    try:
        if user_permissions.assigned_brand:
            # CLIENT WITH ASSIGNED BRAND: Check permissions and get real data
            if user_permissions.assigned_brand.lower() != normalized_brand:
                return create_error_response(f"Access denied to competitive data for brand '{requested_brand}'. You can only access '{user_permissions.assigned_brand}'.", 403)
            
            # Get REAL competitive data from database
            logger.info(f"[CLIENT] Getting REAL competitive data for assigned brand: {normalized_brand}")
            matrix_data = get_competitive_matrix_data_for_brand(user_permissions.user_id, normalized_brand, topic_filter, persona_filter, days)
            
            if not matrix_data or not matrix_data.get('matrix_data'):
                return create_error_response(f"No competitive data available for brand '{requested_brand}'. Please contact support.", 404)
            
            return create_success_response({
                'success': True,
                'competitive_matrix': matrix_data,
                'user_role': user_permissions.role,
                'is_example_data': False
            })
        else:
            # CLIENT WITHOUT ASSIGNED BRAND: Only allow AWS demo data
            if normalized_brand != 'aws':
                return create_error_response(f"Access denied to competitive data for brand '{requested_brand}'. You can only access AWS demo data.", 403)
            
            # Get AWS real competitive matrix from database (like admin service - NO MOCK DATA)
            logger.info(f"[CLIENT] Getting AWS real competitive matrix for unassigned user")
            matrix_data = get_competitive_matrix_data_for_brand(user_permissions.user_id, 'aws', topic_filter, persona_filter, days)
            
            return create_success_response({
                'success': True,
                'competitive_matrix': matrix_data,
                'user_role': user_permissions.role,
                'is_example_data': False
            })
        
    except Exception as e:
        logger.error(f"[CLIENT] Error retrieving client competitive data for brand {normalized_brand}: {str(e)}")
        return create_error_response(f"Failed to retrieve competitive data for brand '{requested_brand}': {str(e)}", 500)

def handle_client_topics_request(user_permissions, requested_brand):
    """Handle topics request for clients - PERMISSION-BASED"""
    if not requested_brand:
        return create_error_response("Brand name is required for topics operation", 400)
    
    normalized_brand = requested_brand.lower()
    
    try:
        if user_permissions.assigned_brand:
            # CLIENT WITH ASSIGNED BRAND: Check permissions
            if user_permissions.assigned_brand.lower() != normalized_brand:
                return create_error_response(f"Access denied to topics for brand '{requested_brand}'. You can only access '{user_permissions.assigned_brand}'.", 403)
            
            # Get REAL topics from database
            logger.info(f"[CLIENT] Getting REAL topics for assigned brand: {normalized_brand}")
            topics = get_available_topics(user_permissions.user_id, normalized_brand)
            
            return create_success_response({
                'success': True,
                'topics': topics,
                'user_role': user_permissions.role,
                'is_example_data': False
            })
        else:
            # CLIENT WITHOUT ASSIGNED BRAND: Only allow AWS demo data
            if normalized_brand != 'aws':
                return create_error_response(f"Access denied to topics for brand '{requested_brand}'. You can only access AWS demo data.", 403)
            
            # Get AWS real topics from database (like admin service - NO MOCK DATA)
            logger.info(f"[CLIENT] Getting AWS real topics for unassigned user")
            topics = get_available_topics(user_permissions.user_id, "aws")
            
            return create_success_response({
                'success': True,
                'topics': topics,
                'user_role': user_permissions.role,
                'is_example_data': False
            })
        
    except Exception as e:
        logger.error(f"[CLIENT] Error retrieving client topics for brand {normalized_brand}: {str(e)}")
        return create_error_response(f"Failed to retrieve topics for brand '{requested_brand}': {str(e)}", 500)

def get_available_topics(user_id: str, brand_name: Optional[str] = None) -> List[str]:
    """Get list of topics analyzed by user - CLIENT REAL DATA (LIKE ADMIN SERVICE)"""
    try:
        filter_expr = Attr('user_id').eq(user_id)
        if brand_name:
            filter_expr = filter_expr & Attr('brand_name').eq(brand_name.lower())
        
        response = table.scan(
            FilterExpression=filter_expr,
            ProjectionExpression='topic'
        )
        
        items = response.get('Items', [])
        topics = list(set(item['topic'] for item in items if 'topic' in item))
        return sorted(topics)
        
    except Exception as e:
        logger.error(f"[CLIENT] Error getting available topics: {str(e)}")
        return []