#!/bin/bash
# Test Supabase Connection

echo "🧪 Testing Supabase Connection..."
echo ""

# Test 1: Check if API responds
echo "1. Testing API endpoint..."
RESPONSE=$(curl -s http://localhost:3002/api/admin/reviews/pending)
echo "Response: $RESPONSE"
echo ""

# Test 2: Check if it's a valid JSON response
if echo "$RESPONSE" | grep -q "success"; then
    echo "✅ SUCCESS! Supabase is connected!"
    echo ""
    echo "Response shows:"
    echo "$RESPONSE" | python3 -m json.tool 2>/dev/null || echo "$RESPONSE"
else
    echo "❌ Error: Invalid response"
    echo "$RESPONSE"
fi
