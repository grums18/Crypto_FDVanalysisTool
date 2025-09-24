#!/bin/bash

echo "Setting up Crypto Analyzer..."

# Create React app
npx create-react-app crypto-analyzer
cd crypto-analyzer

# Install dependencies
npm install recharts lucide-react

# Install Tailwind CSS
npm install -D tailwindcss postcss autoprefixer
npx tailwindcss init -p

# Create components directory
mkdir src/components

echo "Setup complete! Now:"
echo "1. Copy the CryptoAnalyzer component to src/components/CryptoAnalyzer.jsx"
echo "2. Update src/App.js to import and use CryptoAnalyzer"
echo "3. Add Tailwind directives to src/index.css"
echo "4. Run 'npm start' to launch the app"