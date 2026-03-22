"""
Simulated LinkedIn scraping service for MVP.
Uses Playwright-style structure but returns mock data.
Can be replaced with real scraping logic later.
"""
import random


MOCK_PROFILES = [
    {
        "full_name": "Sarah Chen",
        "headline": "VP of Engineering at TechScale | Building distributed systems",
        "summary": "15+ years leading engineering teams at high-growth startups. Passionate about scalable architectures and developer experience.",
        "industry": "Technology",
        "location": "San Francisco, CA",
        "connections_count": 2500,
    },
    {
        "full_name": "Marcus Johnson",
        "headline": "Head of Sales | SaaS Growth Leader",
        "summary": "Driving revenue growth at B2B SaaS companies. Built and scaled teams from 5 to 50+.",
        "industry": "Software",
        "location": "New York, NY",
        "connections_count": 4200,
    },
    {
        "full_name": "Priya Patel",
        "headline": "CMO | Brand Strategist | Speaker",
        "summary": "Marketing executive with expertise in brand positioning, demand generation, and go-to-market strategy.",
        "industry": "Marketing",
        "location": "Austin, TX",
        "connections_count": 3100,
    },
    {
        "full_name": "David Kim",
        "headline": "CTO & Co-founder at DataVault",
        "summary": "Building the future of data infrastructure. Previously at AWS and Google Cloud.",
        "industry": "Cloud Computing",
        "location": "Seattle, WA",
        "connections_count": 1800,
    },
    {
        "full_name": "Elena Rodriguez",
        "headline": "Director of Product Management",
        "summary": "Product leader specializing in AI/ML products. Led launches reaching 10M+ users.",
        "industry": "Artificial Intelligence",
        "location": "Boston, MA",
        "connections_count": 2200,
    },
]


class ScrapingService:
    """Simulated scraping service for LinkedIn profile data."""

    async def scrape_profile(self, linkedin_url: str) -> dict:
        """
        Simulate scraping a LinkedIn profile.
        In production, this would use Playwright or similar.
        """
        profile = random.choice(MOCK_PROFILES).copy()
        profile["linkedin_url"] = linkedin_url
        return profile

    async def scrape_company(self, company_name: str) -> dict:
        """Simulate scraping company info."""
        industries = ["Technology", "Software", "Finance", "Healthcare", "Marketing"]
        return {
            "company_name": company_name,
            "industry": random.choice(industries),
            "website": f"https://www.{company_name.lower().replace(' ', '')}.com",
            "employee_count": random.randint(50, 5000),
            "revenue_range": random.choice(["$1M-$10M", "$10M-$50M", "$50M-$200M", "$200M+"]),
        }


scraping_service = ScrapingService()
