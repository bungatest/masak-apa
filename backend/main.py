import uvicorn
import os
import json
from fastapi import FastAPI, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from sqlalchemy.exc import IntegrityError
from contextlib import asynccontextmanager

import models, schemas
from database import engine, get_db
from services import RecommendationEngine

# Create database tables
models.Base.metadata.create_all(bind=engine)

ml_engine = RecommendationEngine()

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Load ML Engine on startup
    ml_engine.initialize_engine()
    yield
    # Cleanup on shutdown (if any)
    pass

app = FastAPI(title="MasakApa Recommendation API V6 (FastAPI)", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

def get_user_profile(db: Session, user_id: int):
    user = db.query(models.UserProfile).filter(models.UserProfile.id == user_id).first()
    if not user:
        user = models.UserProfile(id=user_id, diet=None, halal_only=False)
        db.add(user)
        try:
            db.commit()
            db.refresh(user)
        except IntegrityError:
            db.rollback()
            user = db.query(models.UserProfile).filter(models.UserProfile.id == user_id).first()
            
    profile_dict = {
        'diet': user.diet,
        'halal_only': user.halal_only,
        'allergies': [a.ingredient_name for a in user.allergies],
        'favorites': [f.ingredient_name for f in user.favorites],
        'dislikes': [d.ingredient_name for d in user.dislikes],
    }
    return profile_dict

@app.post("/api/recommend/")
def recommend(request: schemas.RecommendRequest, db: Session = Depends(get_db)):
    profile = get_user_profile(db, request.user_id)
    
    feedbacks = db.query(models.UserRecipeFeedback).filter(models.UserRecipeFeedback.user_id == request.user_id).all()
    liked_ids = [f.recipe_id for f in feedbacks if f.liked]
    disliked_ids = [f.recipe_id for f in feedbacks if not f.liked]
    
    results = ml_engine.recommend(
        query_list=request.ingredients,
        profile=profile,
        feedback={
            'liked_recipes': liked_ids,
            'disliked_recipes': disliked_ids
        },
        top_k=request.top_k
    )
    
    return {"user_id": request.user_id, "recommendations": results}

@app.post("/api/feedback/like/")
def like_recipe(request: schemas.FeedbackRequest, db: Session = Depends(get_db)):
    get_user_profile(db, request.user_id) # ensure user exists
    
    existing = db.query(models.UserRecipeFeedback).filter(
        models.UserRecipeFeedback.user_id == request.user_id,
        models.UserRecipeFeedback.recipe_id == request.recipe_id
    ).first()
    
    if existing:
        existing.liked = True
    else:
        fb = models.UserRecipeFeedback(user_id=request.user_id, recipe_id=request.recipe_id, liked=True)
        db.add(fb)
    db.commit()
    return {"status": "success", "message": f"Recipe {request.recipe_id} liked"}

@app.post("/api/feedback/dislike/")
def dislike_recipe(request: schemas.FeedbackRequest, db: Session = Depends(get_db)):
    get_user_profile(db, request.user_id)
    
    existing = db.query(models.UserRecipeFeedback).filter(
        models.UserRecipeFeedback.user_id == request.user_id,
        models.UserRecipeFeedback.recipe_id == request.recipe_id
    ).first()
    
    if existing:
        existing.liked = False
    else:
        fb = models.UserRecipeFeedback(user_id=request.user_id, recipe_id=request.recipe_id, liked=False)
        db.add(fb)
    db.commit()
    return {"status": "success", "message": f"Recipe {request.recipe_id} disliked"}

@app.post("/api/user/preferences/")
def update_preferences(request: schemas.UserPreferencesRequest, db: Session = Depends(get_db)):
    user = db.query(models.UserProfile).filter(models.UserProfile.id == request.user_id).first()
    if not user:
        user = models.UserProfile(id=request.user_id)
        db.add(user)
    
    if request.diet is not None:
        user.diet = request.diet if request.diet else None
    user.halal_only = request.halal_only
    
    db.query(models.UserAllergy).filter(models.UserAllergy.user_id == user.id).delete()
    for al in request.allergies:
        db.add(models.UserAllergy(user_id=user.id, ingredient_name=al))
        
    db.query(models.UserFavoriteIngredient).filter(models.UserFavoriteIngredient.user_id == user.id).delete()
    for f in request.favorite_ingredients:
        db.add(models.UserFavoriteIngredient(user_id=user.id, ingredient_name=f))
        
    db.query(models.UserDislikedIngredient).filter(models.UserDislikedIngredient.user_id == user.id).delete()
    for d in request.disliked_ingredients:
        db.add(models.UserDislikedIngredient(user_id=user.id, ingredient_name=d))
        
    db.commit()
    return {"status": "success", "message": "Preferences updated"}

@app.get("/")
def read_root():
    from fastapi.responses import FileResponse, RedirectResponse
    index_path = os.path.join(os.path.dirname(__file__), "static", "index.html")
    if os.path.isfile(index_path):
        return FileResponse(index_path)
    return RedirectResponse(url="/docs")

@app.get("/api/recipes")
def get_all_recipes(page: int = 1, per_page: int = 20):
    start = (page - 1) * per_page
    end = start + per_page
    
    recipes = []
    for idx in range(start, min(end, len(ml_engine.df))):
        recipes.append({
            "id": int(idx),
            "title": ml_engine.df['recipe_name'].iloc[idx],
            "ingredients_clean": ml_engine.df['parsed_ingredients'].iloc[idx]
        })
    return {"recipes": recipes, "total": len(ml_engine.df)}

@app.get("/api/categories")
def get_categories():
    return {"categories": []}

@app.get("/api/ingredients")
def get_ingredients():
    # Mengambil master ingredients yang sudah bersih untuk UI
    base_dir = os.path.dirname(__file__)
    metadata_path = os.path.join(base_dir, 'datasets', 'metadata', 'master_ingredients_clean.json')
    try:
        with open(metadata_path, 'r', encoding='utf-8') as f:
            master_data = json.load(f)
        ingredients = []
        for cat, items in master_data.get('kategori', {}).items():
            for item in items:
                ingredients.append(item['display'])
        # Hilangkan duplikat dan urutkan
        return {"ingredients": sorted(list(set(ingredients)))}
    except Exception as e:
        print("Error loading master ingredients:", e)
        # Fallback ke feature names jika file tidak ditemukan
        return {"ingredients": list(ml_engine.feature_names)}

@app.post("/api/expand-query")
def expand_query(request: dict):
    q = request.get('query', '')
    profile = {'diet': None, 'halal_only': False}
    expanded = ml_engine.expand_query_weighted([q], profile)
    return {"expanded_query": list(expanded.keys())}

@app.get("/api/recipes/{recipe_id}")
def get_recipe_detail(recipe_id: int, user_id: int = None, db: Session = Depends(get_db)):
    import pandas as pd
    import re
    if recipe_id < 0 or recipe_id >= len(ml_engine.df):
        raise HTTPException(status_code=404, detail="Recipe not found")
    
    row = ml_engine.df.iloc[recipe_id]
    
    def safe_parse_list(val):
        if not val or pd.isna(val):
            return []
        if isinstance(val, list):
            return val
        if isinstance(val, str):
            val = val.strip()
            if val.startswith('['):
                try:
                    import ast
                    return ast.literal_eval(val)
                except:
                    pass
            return [v.strip() for v in val.split(',')]
        return []

    orig_ingredients = safe_parse_list(row.get('ingredients_list', ''))
    steps = safe_parse_list(row.get('steps_clean', ''))
    
    parsed_ingredients = []
    for s in orig_ingredients:
        s = s.strip()
        match = re.match(r'^([\d\/\s\.,-]+)?\s*(sdm|sdt|gr|gram|kg|siung|butir|lembar|batang|buah|ekor|liter|ml|bungkus|cup|gelas|sendok makan|sendok teh|ruas)?\s*(.*)$', s, re.IGNORECASE)
        if match:
            qty = (match.group(1) or '').strip()
            unit = (match.group(2) or '').strip()
            name = (match.group(3) or s).strip()
            parsed_ingredients.append({
                "name": name.capitalize(),
                "qty": qty,
                "unit": unit
            })
        else:
            parsed_ingredients.append({
                "name": s.capitalize(),
                "qty": "",
                "unit": ""
            })
            
    servings = int(row.get('servings', 4)) if 'servings' in row and not pd.isna(row.get('servings')) else 4
    cook_time = int(row.get('cook_time', 30)) if 'cook_time' in row and not pd.isna(row.get('cook_time')) else 30
    calories = int(row.get('calories', 250)) if 'calories' in row and not pd.isna(row.get('calories')) else 250
    
    description = row.get('gemini_notes', '')
    if pd.isna(description) or not description:
        description = row.get('recipe_name', '')
        
    image_url = row.get('image_url', '')
    if pd.isna(image_url) or not image_url:
        image_url = 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=600&q=80'
        
    conflicts = []
    if user_id:
        profile = get_user_profile(db, user_id)
        tokens = row.get('tokens', [])
        for t in tokens:
            t_clean = t.replace('_', ' ')
            rule = ml_engine.ing_rules.get(t_clean)
            if rule is None:
                for key, r in ml_engine.ing_rules.items():
                    if key == t_clean or f" {key} " in f" {t_clean} ":
                        rule = r
                        break
                if rule is None:
                    for key, r in ml_engine.ing_rules.items():
                        if key in t_clean:
                            rule = r
                            break
            if rule is None:
                rule = {'halal': True, 'vegetarian': True, 'vegan': True}
                
            if profile.get('diet') == 'vegan' and not rule.get('vegan', True):
                conflicts.append(t_clean.capitalize())
            elif profile.get('diet') == 'vegetarian' and not rule.get('vegetarian', True):
                conflicts.append(t_clean.capitalize())
            if profile.get('halal_only') and not rule.get('halal', True):
                conflicts.append(t_clean.capitalize())
            if profile.get('allergies') and any(al.lower() == t_clean.lower() for al in profile['allergies']):
                conflicts.append(t_clean.capitalize())
                
    conflicts = list(set(conflicts))
    
    return {
        "recipe_id": recipe_id,
        "recipe_name": row.get('recipe_name', ''),
        "servings": servings,
        "cookTime": cook_time,
        "calories": calories,
        "description": description,
        "ingredients": parsed_ingredients,
        "steps": [s.capitalize() for s in steps if s],
        "image_url": image_url,
        "conflicts": conflicts,
        "hasConflict": len(conflicts) > 0
    }


# Serve built React frontend (backend/static) when deployed as a single app
_static_dir = os.path.join(os.path.dirname(__file__), "static")
if os.path.isdir(_static_dir):
    from fastapi.staticfiles import StaticFiles
    from fastapi.responses import FileResponse

    _assets_dir = os.path.join(_static_dir, "assets")
    if os.path.isdir(_assets_dir):
        app.mount("/assets", StaticFiles(directory=_assets_dir), name="assets")

    @app.get("/{full_path:path}")
    def serve_spa(full_path: str):
        if full_path.startswith("api/") or full_path == "api":
            raise HTTPException(status_code=404, detail="Not Found")
        file_path = os.path.join(_static_dir, full_path)
        if full_path and os.path.isfile(file_path):
            return FileResponse(file_path)
        return FileResponse(os.path.join(_static_dir, "index.html"))


if __name__ == "__main__":
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
