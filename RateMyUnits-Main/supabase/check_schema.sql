-- ================================================
-- SCRIPT TO CHECK CURRENT DATABASE SCHEMA
-- Run this in Supabase SQL Editor to see all columns
-- ================================================

-- 1. Check all columns in the reviews table
SELECT 
    column_name,
    data_type,
    character_maximum_length,
    is_nullable,
    column_default
FROM 
    information_schema.columns
WHERE 
    table_name = 'reviews'
ORDER BY 
    ordinal_position;

-- 2. Check if content_clarity column exists
SELECT 
    COUNT(*) as content_clarity_exists
FROM 
    information_schema.columns
WHERE 
    table_name = 'reviews' 
    AND column_name = 'content_clarity';

-- 3. Show sample review data (if any exists)
SELECT 
    id,
    overall_rating,
    instructional_clarity,
    difficulty,
    workload,
    assessment_fairness,
    content_clarity,
    support_access,
    value_for_effort,
    enjoyment,
    stress,
    career_relevance,
    learning_value,
    satisfaction,
    review_text,
    created_at
FROM 
    reviews
LIMIT 1;

-- 4. Count total reviews
SELECT COUNT(*) as total_reviews FROM reviews;
