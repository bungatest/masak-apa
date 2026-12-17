from pydantic import BaseModel
from typing import List, Optional

class RecommendRequest(BaseModel):
    user_id: int = 1
    ingredients: List[str]
    top_k: int = 10

class FeedbackRequest(BaseModel):
    user_id: int = 1
    recipe_id: int

class UserPreferencesRequest(BaseModel):
    user_id: int = 1
    diet: Optional[str] = None
    halal_only: Optional[bool] = False
    allergies: Optional[List[str]] = []
    favorite_ingredients: Optional[List[str]] = []
    disliked_ingredients: Optional[List[str]] = []
