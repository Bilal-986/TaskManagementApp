#!/bin/bash

echo "🔧 Fixing common frontend issues..."

cd frontend

echo "📦 Cleaning up node_modules and package-lock.json..."
rm -rf node_modules package-lock.json

echo "🔄 Reinstalling dependencies..."
npm install

echo "🔧 Checking PostCSS configuration..."
if [ -f "postcss.config.js" ] && [ -f "postcss.config.cjs" ]; then
    echo "⚠️  Found both PostCSS config files. Using ES module version..."
    rm postcss.config.cjs
elif [ -f "postcss.config.cjs" ]; then
    echo "🔄 Converting PostCSS config to ES module format..."
    mv postcss.config.cjs postcss.config.js
    sed -i 's/module.exports/export default/' postcss.config.js
fi

echo "✅ Frontend setup completed!"
echo ""
echo "🚀 To start the frontend server:"
echo "   cd frontend && npm run dev"
echo ""
echo "🌐 The application will be available at: http://localhost:5173" 