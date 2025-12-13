-- ============================================
-- 📋 GET REVIEWS TABLE STRUCTURE
-- ============================================
-- Run this in Supabase SQL Editor to see the exact column order and details

SELECT 
    column_name,
    ordinal_position,
    data_type,
    is_nullable,
    column_default
FROM 
    information_schema.columns
WHERE 
    table_name = 'reviews'
    AND table_schema = 'public'
ORDER BY 
    ordinal_position;

-- ============================================
-- This will show you:
-- - column_name: The exact name of each column
-- - ordinal_position: The order (1, 2, 3, ...)
-- - data_type: The type (uuid, numeric, text, etc.)
-- - is_nullable: YES or NO
-- - column_default: Default value if any
-- ============================================
