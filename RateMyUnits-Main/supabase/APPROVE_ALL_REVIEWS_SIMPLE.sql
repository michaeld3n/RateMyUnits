-- SIMPLE APPROVE ALL PENDING REVIEWS
-- This script updates all reviews with 'pending' status to 'approved'.
-- Since calculations are handled automatically, this is all that is needed.

UPDATE reviews
SET 
  status = 'approved',
  moderated_at = NOW(),
  moderated_by = '00000000-0000-0000-0000-000000000000'::uuid -- Simulating system auto-approval
WHERE 
  status = 'pending';

-- Verify results
SELECT count(*) as pending_remaining FROM reviews WHERE status = 'pending';
