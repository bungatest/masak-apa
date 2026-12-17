import os
import ast
import re
import json
import collections
import numpy as np
import pandas as pd
import scipy.sparse as sp
from sklearn.feature_extraction.text import TfidfVectorizer

class RecommendationEngine:
    _instance = None

    def __new__(cls):
        if cls._instance is None:
            cls._instance = super(RecommendationEngine, cls).__new__(cls)
            cls._instance.initialize_engine()
        return cls._instance

    def initialize_engine(self):
        print("Initializing Machine Learning Engine (V6)...")
        # Ensure paths are correct relative to project root
        # Paths
        base_dir = os.path.dirname(__file__)
        dataset_path = os.path.join(base_dir, 'datasets', 'clean', 'merge_processed_gemini.csv')
        metadata_path = os.path.join(base_dir, 'datasets', 'metadata', 'master_ingredients_clean.json')

        # Load Dataset
        self.df = pd.read_csv(dataset_path)
        if 'title' in self.df.columns: self.df = self.df.rename(columns={'title': 'recipe_name'})
        
        # USE GEMINI CLEANED INGREDIENTS AS SOURCE OF TRUTH
        if 'ingredients_cleaned' in self.df.columns:
            if 'ingredients_clean' in self.df.columns:
                self.df = self.df.drop(columns=['ingredients_clean'])
            self.df = self.df.rename(columns={'ingredients_cleaned': 'ingredients_clean'})
        elif 'ingredients_stemmed' in self.df.columns:
            if 'ingredients_clean' in self.df.columns:
                self.df = self.df.drop(columns=['ingredients_clean'])
            self.df = self.df.rename(columns={'ingredients_stemmed': 'ingredients_clean'})
            
        self.df['recipe_name'] = self.df['recipe_name'].str.replace(r'#\\w+\\s*', '', regex=True).str.strip()
        self.df = self.df.dropna(subset=['recipe_name', 'ingredients_clean'])
        self.df = self.df[self.df['recipe_name'] != '']
        self.df = self.df[self.df['ingredients_clean'].apply(lambda x: len(str(x)) > 2)].reset_index(drop=True)

        def parse_ingredients(ing_str):
            try:
                if isinstance(ing_str, str):
                    if ing_str.startswith('['): return ast.literal_eval(ing_str)
                    return [i.strip() for i in ing_str.split(',')]
                return ing_str if isinstance(ing_str, list) else []
            except: return []

        self.df['parsed_ingredients'] = self.df['ingredients_clean'].apply(parse_ingredients)

        # Load Metadata
        self.alias_dict = {}
        self.expansion_dict = collections.defaultdict(list)
        self.ing_rules = {}
        self.ingredient_taxonomy = {}
        self.CATEGORY_WEIGHTS = {"UNKNOWN": 0.1}

        alias_path = os.path.join(base_dir, 'datasets', 'metadata', 'ingredient_aliases.json')

        try:
            with open(metadata_path, 'r', encoding='utf-8') as f:
                master_data = json.load(f)
            for cat, weight in master_data.get('bobot', {}).items():
                cat_upper = cat.upper()
                if cat_upper == 'PROTEIN':
                    self.CATEGORY_WEIGHTS['ANIMAL_PROTEIN'] = float(weight)
                    self.CATEGORY_WEIGHTS['PLANT_PROTEIN'] = float(weight)
                else:
                    self.CATEGORY_WEIGHTS[cat_upper] = float(weight)
                    
            for cat, items in master_data.get('kategori', {}).items():
                cat_upper = cat.upper()
                for item in items:
                    key = item.get('key', '').lower()
                    display_name = item.get('display', '').lower()
                    if key and display_name:
                        self.expansion_dict[key].append(display_name)
                        halal = item.get('halal', True)
                        veg = item.get('vegetarian', True)
                        is_vegan = veg and (cat_upper not in ['SUSU_TELUR', 'DAIRY', 'EGG'])
                        self.ing_rules[key] = {'halal': halal, 'vegetarian': veg, 'vegan': is_vegan}
                        if cat_upper == 'PROTEIN':
                            self.ingredient_taxonomy[key] = 'PLANT_PROTEIN' if veg else 'ANIMAL_PROTEIN'
                        else:
                            self.ingredient_taxonomy[key] = cat_upper
        except Exception as e:
            print("Failed to load metadata:", e)

        try:
            with open(alias_path, 'r', encoding='utf-8') as f:
                self.alias_dict = json.load(f)
        except Exception as e:
            print("Failed to load alias dict:", e)

        self.df['canonical_ingredients'] = self.df['parsed_ingredients'].apply(self.resolve_aliases)
        self.df['tokens'] = self.df['canonical_ingredients'].apply(self.tokenize_ingredients)
        self.df['corpus'] = self.df['tokens'].apply(lambda x: ' '.join(x))

        # Vectorization
        self.vectorizer = TfidfVectorizer(token_pattern=r'(?u)\b\w+\b')
        self.tfidf_matrix_base = self.vectorizer.fit_transform(self.df['corpus'])
        self.feature_names = self.vectorizer.get_feature_names_out()

        # Co-occurrence
        dtm_binary = (self.tfidf_matrix_base > 0).astype(int)
        self.coocc_matrix = dtm_binary.T.dot(dtm_binary)
        self.coocc_matrix.setdiag(0)

        token_categories = {token: self.get_category(token) for token in self.feature_names}
        self.semantic_weights = np.array([self.CATEGORY_WEIGHTS.get(token_categories[t], 0.1) for t in self.feature_names])
        self.semantic_tfidf = self.tfidf_matrix_base.dot(sp.diags(self.semantic_weights))
        print("Engine initialized successfully.")

    def resolve_aliases(self, ingredient_list):
        resolved = []
        for ing in ingredient_list:
            ing_clean = str(ing).lower().strip()
            if ing_clean in self.alias_dict:
                resolved.extend(self.alias_dict[ing_clean])
            else:
                matched = False
                for alias, roots in self.alias_dict.items():
                    if alias in ing_clean:
                        resolved.extend(roots)
                        matched = True
                        break
                if not matched:
                    resolved.append(ing_clean)
        return list(set(resolved))

    def tokenize_ingredients(self, ing_list):
        return [re.sub(r'[^a-z0-9]', '_', i) for i in ing_list if len(i) > 0]

    def get_category(self, token):
        if token in self.ingredient_taxonomy: return self.ingredient_taxonomy[token]
        for key, cat in self.ingredient_taxonomy.items():
            if key in token: return cat
        return "UNKNOWN"

    def check_eligibility(self, tokens, profile):
        is_eligible = True
        soft_penalty = 0.0
        
        for t in tokens:
            t_clean = t.replace('_', ' ')
            rule = self.ing_rules.get(t_clean)
            if rule is None:
                for key, r in self.ing_rules.items():
                    # Match exact words to prevent 'kacang' matching 'kacang panjang'
                    if key == t_clean or f" {key} " in f" {t_clean} ":
                        rule = r
                        break
                if rule is None:
                    # Fallback to simple substring
                    for key, r in self.ing_rules.items():
                        if key in t_clean:
                            rule = r
                            break
            if rule is None:
                rule = {'halal': True, 'vegetarian': True, 'vegan': True}
            
            if profile.get('diet') == 'vegan' and not rule.get('vegan', True): is_eligible = False
            elif profile.get('diet') == 'vegetarian' and not rule.get('vegetarian', True): is_eligible = False
            if profile.get('halal_only') and not rule.get('halal', True): is_eligible = False
            if profile.get('allergies') and any(al == t_clean for al in profile['allergies']): is_eligible = False
            if profile.get('dislikes') and any(dl in t_clean for dl in profile['dislikes']): soft_penalty += 0.05
                
        return is_eligible, soft_penalty

    def expand_query_weighted(self, query_list, profile):
        raw_q_tokens = self.tokenize_ingredients(self.resolve_aliases(query_list))
        query_weights = collections.defaultdict(float)
        
        for t in raw_q_tokens:
            t_clean = t.replace('_', ' ')
            rule = self.ing_rules.get(t_clean, {'halal': True, 'vegetarian': True, 'vegan': True})
            if profile.get('diet') == 'vegan' and not rule.get('vegan', True): continue
            if profile.get('diet') == 'vegetarian' and not rule.get('vegetarian', True): continue
            if profile.get('halal_only') and not rule.get('halal', True): continue
            
            query_weights[t] = max(query_weights[t], 1.0)
            
            aliases = self.expansion_dict.get(t_clean, [])
            for alias in aliases:
                a_token = self.tokenize_ingredients([alias])[0]
                query_weights[a_token] = max(query_weights.get(a_token, 0), 0.7)
                
            # Co-occurrence
            try:
                idx = self.vectorizer.vocabulary_[t]
                row = self.coocc_matrix.getrow(idx).toarray()[0]
                top_indices = row.argsort()[-2:][::-1]
                cooccurs = [self.feature_names[i] for i in top_indices if row[i] > 0]
                for c_token in cooccurs:
                    c_clean = c_token.replace('_', ' ')
                    c_rule = self.ing_rules.get(c_clean, {'halal': True, 'vegetarian': True, 'vegan': True})
                    if profile.get('diet') == 'vegan' and not c_rule.get('vegan', True): continue
                    if profile.get('diet') == 'vegetarian' and not c_rule.get('vegetarian', True): continue
                    if profile.get('halal_only') and not c_rule.get('halal', True): continue
                    query_weights[c_token] = max(query_weights.get(c_token, 0), 0.3)
            except KeyError:
                pass
                
        return dict(query_weights)

    def calculate_weighted_coverage(self, query_tokens, doc_tokens):
        if not query_tokens: return 0.0
        q_set = set(query_tokens)
        d_set = set(doc_tokens)
        intersection = q_set.intersection(d_set)
        
        intersect_weight = sum([self.CATEGORY_WEIGHTS.get(self.get_category(t), 0.1) for t in intersection])
        total_q_weight = sum([self.CATEGORY_WEIGHTS.get(self.get_category(t), 0.1) for t in q_set])
        return intersect_weight / total_q_weight if total_q_weight > 0 else 0.0

    def apply_ingredient_rocchio(self, q_vec_dense, feedback, top_n=10):
        q_new = np.copy(q_vec_dense)
        
        dtm_binary = (self.tfidf_matrix_base > 0).astype(int)
        
        liked_idx = feedback.get('liked_recipes', [])
        if liked_idx:
            sub_dtm = dtm_binary[liked_idx].toarray()
            freq = np.sum(sub_dtm, axis=0)
            top_idx = freq.argsort()[-5:][::-1]
            for i in top_idx:
                if freq[i] > 0:
                    t = self.feature_names[i]
                    w = self.CATEGORY_WEIGHTS.get(self.get_category(t), 0.1)
                    q_new[i] += 0.75 * w
                    
        disliked_idx = feedback.get('disliked_recipes', [])
        if disliked_idx:
            sub_dtm = dtm_binary[disliked_idx].toarray()
            freq = np.sum(sub_dtm, axis=0)
            top_idx = freq.argsort()[-5:][::-1]
            for i in top_idx:
                if freq[i] > 0:
                    t = self.feature_names[i]
                    w = self.CATEGORY_WEIGHTS.get(self.get_category(t), 0.1)
                    q_new[i] -= 0.25 * w
                    
        q_new[q_new < 0] = 0
        if np.count_nonzero(q_new) > top_n * 2:
            cutoff = np.sort(q_new)[-(top_n * 2)]
            q_new[q_new < cutoff] = 0
        return q_new

    @staticmethod
    def get_recipe_image(recipe_name: str) -> str:
        name = str(recipe_name).lower()
        mapping = [
            ('sate', '/images/recipes/sate.jpg'),
            ('ayam bakar', '/images/recipes/ayam-bakar.jpg'),
            ('ayam', '/images/recipes/ayam-goreng.jpg'),
            ('chicken', '/images/recipes/ayam-goreng.jpg'),
            ('ikan', '/images/recipes/ikan.jpg'),
            ('lele', '/images/recipes/ikan.jpg'),
            ('nila', '/images/recipes/ikan.jpg'),
            ('udang', '/images/recipes/ikan.jpg'),
            ('telur', '/images/recipes/telur-dadar.jpg'),
            ('dadar', '/images/recipes/telur-dadar.jpg'),
            ('perkedel', '/images/recipes/perkedel.jpg'),
            ('soto', '/images/recipes/soto.jpg'),
            ('nasi', '/images/recipes/nasi-goreng.jpg'),
            ('tumis', '/images/recipes/tumis-sayur.jpg'),
            ('sayur', '/images/recipes/tumis-sayur.jpg'),
            ('sup', '/images/recipes/sup.jpg'),
            ('sop', '/images/recipes/sup.jpg'),
            ('sambal', '/images/recipes/sambal.jpg'),
            ('kue', '/images/recipes/kue.jpg'),
            ('bolu', '/images/recipes/kue.jpg'),
        ]
        import re
        for kw, path in mapping:
            if re.search(rf'\b{re.escape(kw)}\b', name):
                return path
        return '/images/recipes/default-dish.jpg'

    @staticmethod
    def normalize_ingredient(name: str) -> str:
        return " ".join(str(name).lower().strip().split())

    def recommend(self, query_list, profile, feedback=None, top_k=20):
        norm_queries = [self.normalize_ingredient(q) for q in (query_list or []) if self.normalize_ingredient(q)]
        has_selection = len(norm_queries) > 0

        q_dict = self.expand_query_weighted(norm_queries, profile) if has_selection else {}
        q_tokens_expanded = list(q_dict.keys())
        
        q_vec = np.zeros(len(self.feature_names))
        for t, w in q_dict.items():
            try:
                idx = self.vectorizer.vocabulary_[t]
                q_vec[idx] = w * self.CATEGORY_WEIGHTS.get(self.get_category(t), 0.1)
            except KeyError:
                pass
                
        if feedback and (feedback.get('liked_recipes') or feedback.get('disliked_recipes')):
            q_vec_final = self.apply_ingredient_rocchio(q_vec, feedback)
        else:
            q_vec_final = q_vec
            
        base_sims = self.semantic_tfidf.dot(q_vec_final) if has_selection else np.zeros(len(self.df))
        
        results = []
        for idx in range(len(self.df)):
            doc_tokens = self.df['tokens'].iloc[idx]
            norm_doc = [self.normalize_ingredient(t) for t in doc_tokens if self.normalize_ingredient(t)]
            unique_doc = list(dict.fromkeys(norm_doc))
            
            is_eligible, soft_penalty = self.check_eligibility(doc_tokens, profile)
            if not is_eligible: continue

            if has_selection:
                matched = [
                    t for t in unique_doc
                    if any(q == t or q in t or t in q for q in norm_queries)
                ]
                missing = [t for t in unique_doc if t not in matched]
                total_ing = len(unique_doc)
                match_percent = round((len(matched) / total_ing) * 100) if total_ing > 0 else 0
                if match_percent <= 0:
                    continue
            else:
                matched = []
                missing = unique_doc
                total_ing = len(unique_doc)
                match_percent = None
                
            item_coverage = self.calculate_weighted_coverage(q_tokens_expanded, doc_tokens) if has_selection else 0.0
            
            fav_match = 0.0
            favs = profile.get('favorites', [])
            if favs and has_selection:
                fav_tokens = list(self.expand_query_weighted(favs, profile).keys())
                fav_match = self.calculate_weighted_coverage(fav_tokens, doc_tokens)
                
            exp_bonus = 1.0 if len(q_tokens_expanded) > len(norm_queries) else 0.0
            
            hybrid_score = (0.50 * base_sims[idx]) + (0.25 * item_coverage) + (0.15 * fav_match) + (0.10 * exp_bonus) - soft_penalty
            
            raw_img = str(self.df['image_url'].iloc[idx]) if 'image_url' in self.df.columns and pd.notna(self.df['image_url'].iloc[idx]) else ''
            image_url = raw_img if raw_img else self.get_recipe_image(self.df['recipe_name'].iloc[idx])
            rating = str(self.df['rating'].iloc[idx]) if 'rating' in self.df.columns and pd.notna(self.df['rating'].iloc[idx]) else '4.5'

            results.append({
                'recipe_id': int(idx),
                'recipe_name': str(self.df['recipe_name'].iloc[idx]),
                'hybrid_score': float(hybrid_score),
                'image_url': image_url,
                'rating': rating,
                'matched_ingredients': matched,
                'missing_ingredients': missing,
                'total_ingredients': total_ing,
                'ingredient_match_percent': match_percent
            })
            
        results.sort(key=lambda x: (
            -(x['ingredient_match_percent'] if x['ingredient_match_percent'] is not None else 0),
            len(x['missing_ingredients']),
            -x['hybrid_score'],
            x['recipe_name'].lower()
        ))
        return results[:top_k]
