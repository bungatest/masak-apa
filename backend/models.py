from sqlalchemy import Boolean, Column, ForeignKey, Integer, String, Float, DateTime
from sqlalchemy.orm import relationship
from datetime import datetime
from database import Base

class UserProfile(Base):
    __tablename__ = "user_profiles"

    id = Column(Integer, primary_key=True, index=True)
    username = Column(String, unique=True, index=True)
    diet = Column(String, nullable=True) # vegan, vegetarian
    halal_only = Column(Boolean, default=False)
    
    allergies = relationship("UserAllergy", back_populates="user")
    favorites = relationship("UserFavoriteIngredient", back_populates="user")
    dislikes = relationship("UserDislikedIngredient", back_populates="user")
    feedbacks = relationship("UserRecipeFeedback", back_populates="user")

class UserAllergy(Base):
    __tablename__ = "user_allergies"
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("user_profiles.id"))
    ingredient_name = Column(String, index=True)
    user = relationship("UserProfile", back_populates="allergies")

class UserFavoriteIngredient(Base):
    __tablename__ = "user_favorite_ingredients"
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("user_profiles.id"))
    ingredient_name = Column(String, index=True)
    user = relationship("UserProfile", back_populates="favorites")

class UserDislikedIngredient(Base):
    __tablename__ = "user_disliked_ingredients"
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("user_profiles.id"))
    ingredient_name = Column(String, index=True)
    user = relationship("UserProfile", back_populates="dislikes")

class UserRecipeFeedback(Base):
    __tablename__ = "user_recipe_feedbacks"
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("user_profiles.id"))
    recipe_id = Column(Integer, index=True)
    liked = Column(Boolean)
    timestamp = Column(DateTime, default=datetime.utcnow)
    user = relationship("UserProfile", back_populates="feedbacks")
