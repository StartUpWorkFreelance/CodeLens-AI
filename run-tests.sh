#!/bin/bash
# Simple test runner for the rule engine

echo "🧪 Running Rule Engine Tests..."
cd packages/rule-engine && pnpm vitest run
