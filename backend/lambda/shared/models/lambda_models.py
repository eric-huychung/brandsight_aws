"""Lambda-compatible data models without Pydantic dependencies."""

from datetime import datetime
from typing import Any, Dict, List, Optional
from dataclasses import dataclass, asdict


@dataclass
class CompetitorAnalysis:
    """Competitor analysis data model."""
    brand_name: str
    user_id: str
    competitor_name: str
    year: int
    month: int
    mentions: int
    sentiment: float
    top_keywords: List[str]
    comparison_score: float
    created_at: Optional[str] = None
    
    def __post_init__(self):
        if self.created_at is None:
            self.created_at = datetime.utcnow().isoformat()
    
    def to_dict(self) -> Dict[str, Any]:
        return asdict(self)


@dataclass
class BrandMention:
    """Brand mention data model."""
    brand_name: str
    user_id: str
    content: str
    source: str
    sentiment: float
    keywords: List[str]
    timestamp: str
    mention_id: Optional[str] = None
    
    def to_dict(self) -> Dict[str, Any]:
        return asdict(self)


@dataclass
class MonthlyMentionAggregate:
    """Monthly mention aggregate data model."""
    brand_name: str
    user_id: str
    year: int
    month: int
    total_mentions: int
    sources: Dict[str, int]
    daily_breakdown: List[Dict[str, Any]]
    created_at: Optional[str] = None
    
    def __post_init__(self):
        if self.created_at is None:
            self.created_at = datetime.utcnow().isoformat()
    
    def to_dict(self) -> Dict[str, Any]:
        return asdict(self)


@dataclass
class SentimentAggregate:
    """Sentiment aggregate data model."""
    brand_name: str
    user_id: str
    year: int
    month: int
    positive: int
    negative: int
    neutral: int
    average_score: float
    top_positive_keywords: List[str]
    top_negative_keywords: List[str]
    created_at: Optional[str] = None
    
    def __post_init__(self):
        if self.created_at is None:
            self.created_at = datetime.utcnow().isoformat()
    
    def to_dict(self) -> Dict[str, Any]:
        return asdict(self)


@dataclass
class BrandConfiguration:
    """Brand configuration data model."""
    user_id: str
    brand_name: str
    competitors: List[str]
    keywords: List[str]
    tracking_sources: List[str]
    is_active: bool = True
    created_at: Optional[str] = None
    updated_at: Optional[str] = None
    
    def __post_init__(self):
        if self.created_at is None:
            self.created_at = datetime.utcnow().isoformat()
        if self.updated_at is None:
            self.updated_at = datetime.utcnow().isoformat()
    
    def to_dict(self) -> Dict[str, Any]:
        return asdict(self)


@dataclass
class WebsiteCrawlabilityResult:
    """Website crawlability result data model."""
    user_id: str
    domain: str
    url: str
    crawlability_score: float
    issues: List[Dict[str, str]]
    recommendations: List[str]
    analyzed_at: Optional[str] = None
    claude_model: str = "claude-3-haiku"
    
    def __post_init__(self):
        if self.analyzed_at is None:
            self.analyzed_at = datetime.utcnow().isoformat()
    
    def to_dict(self) -> Dict[str, Any]:
        return asdict(self)


# Helper classes for service operations
@dataclass
class CompetitorMentionData:
    """Data class for competitor mention data."""
    competitor_name: str
    mentions: int
    sentiment: float
    top_keywords: List[str]
    sources: Optional[Dict[str, int]] = None
    
    def __post_init__(self):
        if self.sources is None:
            self.sources = {}


@dataclass
class CompetitorComparison:
    """Data class for competitor comparison results."""
    main_brand: Dict[str, Any]
    competitors: List[Dict[str, Any]]
    insights: List[str]
    recommendations: List[str]


@dataclass
class TopicBasedAnalysis:
    """Data class for topic-based analysis results."""
    brand_name: str
    topic: str
    competitor_performance: Dict[str, Any]
    market_insights: List[str]
    recommendations: List[str]
    analysis_date: Optional[str] = None
    
    def __post_init__(self):
        if self.analysis_date is None:
            self.analysis_date = datetime.utcnow().isoformat()


@dataclass
class KeywordAnalysisResult:
    """Keyword analysis result data model."""
    brand_name: str
    user_id: str
    year: int
    month: int
    top_keywords: List[Dict[str, Any]]
    trending_topics: List[str]
    sentiment_by_keyword: Dict[str, List[str]]
    created_at: Optional[str] = None
    
    def __post_init__(self):
        if self.created_at is None:
            self.created_at = datetime.utcnow().isoformat()
    
    def to_dict(self) -> Dict[str, Any]:
        return asdict(self)