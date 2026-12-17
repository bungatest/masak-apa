import pytest
from main import app, ml_engine

def test_vegan_constraint():
    profile = {'diet': 'vegan', 'halal_only': False, 'allergies': [], 'dislikes': [], 'favorites': []}
    
    # Mocking doc_tokens
    doc_tokens_vegan = ['tomat', 'bawang_putih']
    doc_tokens_non_vegan = ['1_2_ayam', 'bawang_putih']
    
    is_eligible_v, _ = ml_engine.check_eligibility(doc_tokens_vegan, profile)
    assert is_eligible_v == True, "Vegan ingredients should be eligible"
    
    is_eligible_nv, _ = ml_engine.check_eligibility(doc_tokens_non_vegan, profile)
    assert is_eligible_nv == False, "Non-vegan ingredients (ayam) must be blocked"

def test_halal_constraint():
    profile = {'diet': None, 'halal_only': True, 'allergies': [], 'dislikes': [], 'favorites': []}
    
    # Mocking the rule directly for testing
    ml_engine.ing_rules['babi'] = {'halal': False, 'vegetarian': False, 'vegan': False}
    
    doc_tokens_halal = ['ayam', 'bawang_putih']
    doc_tokens_non_halal = ['babi', 'bawang_putih']
    
    is_eligible_h, _ = ml_engine.check_eligibility(doc_tokens_halal, profile)
    assert is_eligible_h == True, "Halal ingredients should be eligible"
    
    is_eligible_nh, _ = ml_engine.check_eligibility(doc_tokens_non_halal, profile)
    assert is_eligible_nh == False, "Non-halal ingredients must be blocked"

def test_allergy_constraint():
    profile = {'diet': None, 'halal_only': False, 'allergies': ['kacang'], 'dislikes': [], 'favorites': []}
    
    doc_tokens_safe = ['ayam', 'bawang_putih']
    doc_tokens_danger = ['kacang', 'bawang_putih']
    
    is_eligible_s, _ = ml_engine.check_eligibility(doc_tokens_safe, profile)
    assert is_eligible_s == True, "Safe ingredients should be eligible"
    
    is_eligible_d, _ = ml_engine.check_eligibility(doc_tokens_danger, profile)
    assert is_eligible_d == False, "Allergen ingredients must be blocked"


def test_recommend_ayam_matches():
    profile = {'diet': None, 'halal_only': False, 'allergies': [], 'dislikes': [], 'favorites': []}
    res = ml_engine.recommend(['Ayam'], profile, top_k=10)
    assert len(res) > 0, "Should return recipes matching Ayam"
    assert all(r['ingredient_match_percent'] > 0 for r in res)
    assert all(len(r['matched_ingredients']) > 0 for r in res)


def test_recommend_case_and_spaces():
    profile = {'diet': None, 'halal_only': False, 'allergies': [], 'dislikes': [], 'favorites': []}
    res1 = ml_engine.recommend(['ayam'], profile, top_k=5)
    res2 = ml_engine.recommend(['  aYaM  '], profile, top_k=5)
    assert [r['recipe_id'] for r in res1] == [r['recipe_id'] for r in res2]


def test_recommend_empty_selection():
    profile = {'diet': None, 'halal_only': False, 'allergies': [], 'dislikes': [], 'favorites': []}
    res = ml_engine.recommend([], profile, top_k=5)
    assert len(res) == 5
    assert all(r['ingredient_match_percent'] is None for r in res)


def test_recommend_nonexistent_ingredient():
    profile = {'diet': None, 'halal_only': False, 'allergies': [], 'dislikes': [], 'favorites': []}
    res = ml_engine.recommend(['bahan_tidak_ada_xyz_123'], profile, top_k=5)
    assert res == []
