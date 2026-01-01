#!/bin/bash

# Test script for the Master CRM API /api/crm/leads endpoint
# This script tests the endpoint with various scenarios

API_URL="http://localhost:3000/api/crm/leads"
VALID_API_KEY="waukesha-secret-key-2026"

echo "========================================="
echo "Master CRM API Endpoint Test Script"
echo "========================================="
echo ""

# Test 1: Valid submission with all fields
echo "Test 1: Valid submission with all fields"
curl -X POST "$API_URL" \
  -H "Content-Type: application/json" \
  -H "x-api-key: $VALID_API_KEY" \
  -d '{
    "name": "Test User",
    "email": "test@example.com",
    "phone": "+1-555-1234",
    "message": "I am interested in your equipment",
    "equipmentInterest": "Waukesha Generator",
    "source": "waukesha"
  }'
echo -e "\n"

# Test 2: Valid submission with only required fields
echo "Test 2: Valid submission with only required fields"
curl -X POST "$API_URL" \
  -H "Content-Type: application/json" \
  -H "x-api-key: $VALID_API_KEY" \
  -d '{
    "name": "Minimal User",
    "email": "minimal@example.com",
    "source": "powerpro"
  }'
echo -e "\n"

# Test 3: Missing API key (should fail)
echo "Test 3: Missing API key (should fail)"
curl -X POST "$API_URL" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "No Auth User",
    "email": "noauth@example.com",
    "source": "waukesha"
  }'
echo -e "\n"

# Test 4: Invalid API key (should fail)
echo "Test 4: Invalid API key (should fail)"
curl -X POST "$API_URL" \
  -H "Content-Type: application/json" \
  -H "x-api-key: invalid-key-12345" \
  -d '{
    "name": "Invalid Auth User",
    "email": "invalid@example.com",
    "source": "waukesha"
  }'
echo -e "\n"

# Test 5: Missing required field - name (should fail)
echo "Test 5: Missing required field - name (should fail)"
curl -X POST "$API_URL" \
  -H "Content-Type: application/json" \
  -H "x-api-key: $VALID_API_KEY" \
  -d '{
    "email": "noname@example.com",
    "source": "waukesha"
  }'
echo -e "\n"

# Test 6: Invalid email format (should fail)
echo "Test 6: Invalid email format (should fail)"
curl -X POST "$API_URL" \
  -H "Content-Type: application/json" \
  -H "x-api-key: $VALID_API_KEY" \
  -d '{
    "name": "Bad Email User",
    "email": "not-an-email",
    "source": "waukesha"
  }'
echo -e "\n"

echo "========================================="
echo "Test script completed"
echo "========================================="
