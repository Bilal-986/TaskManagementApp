#!/bin/bash

echo "🔍 Debugging API Connection Issues..."
echo ""

echo "1. Checking if servers are running..."
echo "Frontend (localhost:5173):"
curl -s http://localhost:5173 > /dev/null && echo "✅ Running" || echo "❌ Not responding"

echo "Backend (localhost:8000):"
curl -s http://localhost:8000/api/auth/login/ > /dev/null && echo "✅ Running" || echo "❌ Not responding"

echo ""
echo "2. Testing login API directly..."
LOGIN_RESPONSE=$(curl -s -X POST http://localhost:8000/api/auth/login/ \
  -H "Content-Type: application/json" \
  -d '{"username": "admin", "password": "admin123"}')

if echo "$LOGIN_RESPONSE" | grep -q "access"; then
    echo "✅ Login API working correctly"
    echo "Response: $(echo "$LOGIN_RESPONSE" | head -c 100)..."
else
    echo "❌ Login API failed"
    echo "Response: $LOGIN_RESPONSE"
fi

echo ""
echo "3. Testing CORS headers..."
CORS_RESPONSE=$(curl -s -X OPTIONS http://localhost:8000/api/auth/login/ \
  -H "Origin: http://localhost:5173" \
  -H "Access-Control-Request-Method: POST" \
  -H "Access-Control-Request-Headers: Content-Type" \
  -v 2>&1)

if echo "$CORS_RESPONSE" | grep -q "Access-Control-Allow-Origin"; then
    echo "✅ CORS headers present"
else
    echo "❌ CORS headers missing"
fi

echo ""
echo "4. Checking network connectivity..."
ping -c 1 localhost > /dev/null && echo "✅ Localhost connectivity OK" || echo "❌ Localhost connectivity failed"

echo ""
echo "5. Checking for port conflicts..."
echo "Port 5173 (Frontend):"
lsof -i :5173 2>/dev/null | head -2 || echo "No processes found"

echo "Port 8000 (Backend):"
lsof -i :8000 2>/dev/null | head -2 || echo "No processes found"

echo ""
echo "🎯 Troubleshooting Tips:"
echo "1. Clear browser cache and cookies"
echo "2. Try opening the app in an incognito/private window"
echo "3. Check browser console for CORS errors"
echo "4. Ensure both servers are running:"
echo "   - Frontend: cd frontend && npm run dev"
echo "   - Backend: cd backend && python3 manage.py runserver"
echo ""
echo "5. Test the API manually:"
echo "   curl -X POST http://localhost:8000/api/auth/login/ \\"
echo "     -H 'Content-Type: application/json' \\"
echo "     -d '{\"username\": \"admin\", \"password\": \"admin123\"}'" 