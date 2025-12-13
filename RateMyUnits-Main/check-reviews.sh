#!/bin/bash
# Get pending reviews and show their IDs

echo "🔍 Fetching pending reviews..."
echo ""

# Get pending reviews
RESPONSE=$(curl -s http://localhost:3002/api/admin/reviews/pending)

# Check if successful
if echo "$RESPONSE" | grep -q '"success":true'; then
    echo "✅ Found pending reviews!"
    echo ""
    echo "$RESPONSE" | python3 -c "
import sys, json
data = json.load(sys.stdin)
reviews = data.get('reviews', [])
count = data.get('count', 0)

print(f'Total pending reviews: {count}')
print()

if count > 0:
    for i, review in enumerate(reviews, 1):
        print(f'Review #{i}:')
        print(f'  ID: {review.get(\"id\")}')
        print(f'  Unit: {review.get(\"unit_code\")} - {review.get(\"unit_name\")}')
        print(f'  Rating: {review.get(\"rating_overall\")}/5')
        print(f'  Status: {review.get(\"status\")}')
        print(f'  Created: {review.get(\"created_at\")}')
        print()
        print(f'  To approve: curl -X POST http://localhost:3002/api/admin/reviews/approve -H \"Content-Type: application/json\" -d \\'{\"reviewId\":\"{review.get(\"id\")}\"}\\\"')
        print()
else:
    print('No pending reviews found. Try submitting a review first!')
    print('Go to: http://localhost:3002/university/usyd/unit/aero2705/review')
"
else
    echo "❌ Error fetching reviews:"
    echo "$RESPONSE"
fi
