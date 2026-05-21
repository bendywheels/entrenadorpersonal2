#!/usr/bin/env python3
"""
Backend API Test Suite for entrenadorpersonal.cat
Tests all endpoints with real-looking data
"""

import requests
import json
import time
import sys

# Base URL from environment
BASE_URL = "https://entrenador-swipe.preview.emergentagent.com/api"

# Test results tracking
test_results = {
    "passed": [],
    "failed": [],
    "warnings": []
}

def log_test(test_name, passed, message=""):
    """Log test result"""
    if passed:
        test_results["passed"].append(test_name)
        print(f"✅ {test_name}: PASSED {message}")
    else:
        test_results["failed"].append(test_name)
        print(f"❌ {test_name}: FAILED - {message}")

def log_warning(test_name, message):
    """Log warning (minor issue)"""
    test_results["warnings"].append(f"{test_name}: {message}")
    print(f"⚠️  {test_name}: WARNING - {message}")

print("=" * 80)
print("BACKEND API TEST SUITE - entrenadorpersonal.cat")
print("=" * 80)
print(f"Base URL: {BASE_URL}\n")

# ============================================================================
# TEST 1: GET /api/sports
# ============================================================================
print("\n[TEST 1] GET /api/sports - Verify 47 sports with Paris 2024")
print("-" * 80)
try:
    response = requests.get(f"{BASE_URL}/sports", timeout=10)
    print(f"Status: {response.status_code}")
    
    if response.status_code == 200:
        data = response.json()
        sports = data.get("sports", [])
        print(f"Sports count: {len(sports)}")
        
        # Check count
        if len(sports) >= 47:
            log_test("GET /api/sports - Count", True, f"({len(sports)} sports)")
        else:
            log_test("GET /api/sports - Count", False, f"Expected >=47, got {len(sports)}")
        
        # Check structure
        if sports and all(s.get("id") and s.get("name") and s.get("emoji") for s in sports):
            log_test("GET /api/sports - Structure", True, "(id, name, emoji present)")
        else:
            log_test("GET /api/sports - Structure", False, "Missing required fields")
        
        # Check Paris 2024 sports
        sport_ids = [s["id"] for s in sports]
        paris_2024_sports = ["breaking", "escalada", "skateboard", "surf", "voleiplatja"]
        missing = [s for s in paris_2024_sports if s not in sport_ids]
        
        if not missing:
            log_test("GET /api/sports - Paris 2024", True, "(breaking, escalada, skateboard, surf, voleiplatja)")
        else:
            log_test("GET /api/sports - Paris 2024", False, f"Missing: {missing}")
        
        # Store some sports for later tests
        test_sport = sports[0]["id"] if sports else "boxa"
        print(f"Sample sport for testing: {test_sport}")
    else:
        log_test("GET /api/sports", False, f"Status {response.status_code}")
except Exception as e:
    log_test("GET /api/sports", False, str(e))

# ============================================================================
# TEST 2: POST /api/auth/register - Trainer
# ============================================================================
print("\n[TEST 2] POST /api/auth/register - Create Trainer")
print("-" * 80)
trainer_id = None
try:
    payload = {
        "name": "Carla Martínez",
        "role": "trainer",
        "sport": "boxa",
        "city": "Barcelona",
        "bio": "Entrenadora de boxa amb 8 anys d'experiència. Especialitzada en tècnica i condicionament físic."
    }
    print(f"Payload: {json.dumps(payload, indent=2)}")
    
    response = requests.post(f"{BASE_URL}/auth/register", json=payload, timeout=10)
    print(f"Status: {response.status_code}")
    
    if response.status_code == 200:
        data = response.json()
        user = data.get("user", {})
        print(f"User created: {json.dumps(user, indent=2)[:200]}...")
        
        # Check UUID format
        trainer_id = user.get("id")
        if trainer_id and len(trainer_id) == 36 and trainer_id.count("-") == 4:
            log_test("POST /api/auth/register (trainer) - UUID", True, f"({trainer_id[:8]}...)")
        else:
            log_test("POST /api/auth/register (trainer) - UUID", False, f"Invalid UUID: {trainer_id}")
        
        # Check sport enrichment
        if user.get("sportName") == "Boxa" and user.get("sportEmoji") == "🥊":
            log_test("POST /api/auth/register (trainer) - Sport enrichment", True, "(sportName, sportEmoji)")
        else:
            log_test("POST /api/auth/register (trainer) - Sport enrichment", False, f"sportName={user.get('sportName')}, sportEmoji={user.get('sportEmoji')}")
        
        # Check photo and rating
        if user.get("photo") and user.get("rating"):
            log_test("POST /api/auth/register (trainer) - Photo & Rating", True)
        else:
            log_test("POST /api/auth/register (trainer) - Photo & Rating", False, "Missing photo or rating")
    else:
        log_test("POST /api/auth/register (trainer)", False, f"Status {response.status_code}")
except Exception as e:
    log_test("POST /api/auth/register (trainer)", False, str(e))

# ============================================================================
# TEST 3: POST /api/auth/register - Gym
# ============================================================================
print("\n[TEST 3] POST /api/auth/register - Create Gym")
print("-" * 80)
gym_id = None
try:
    payload = {
        "name": "Força Barcelona",
        "role": "gym",
        "sport": "halterofilia",
        "city": "Barcelona",
        "bio": "Centre d'entrenament especialitzat en halterofília i força. Equipament olímpic complet."
    }
    print(f"Payload: {json.dumps(payload, indent=2)}")
    
    response = requests.post(f"{BASE_URL}/auth/register", json=payload, timeout=10)
    print(f"Status: {response.status_code}")
    
    if response.status_code == 200:
        data = response.json()
        user = data.get("user", {})
        gym_id = user.get("id")
        print(f"Gym created: {json.dumps(user, indent=2)[:200]}...")
        
        if gym_id and user.get("role") == "gym":
            log_test("POST /api/auth/register (gym)", True, f"({gym_id[:8]}...)")
        else:
            log_test("POST /api/auth/register (gym)", False, "Invalid gym creation")
    else:
        log_test("POST /api/auth/register (gym)", False, f"Status {response.status_code}")
except Exception as e:
    log_test("POST /api/auth/register (gym)", False, str(e))

# ============================================================================
# TEST 4: GET /api/deck - Verify deck filtering
# ============================================================================
print("\n[TEST 4] GET /api/deck - Swipe deck with filtering")
print("-" * 80)
deck_user_id = None
try:
    if not trainer_id:
        print("⚠️  Skipping deck test - no trainer_id from registration")
        log_warning("GET /api/deck", "Skipped - no trainer_id")
    else:
        # Test 1: Get deck for trainer (should return gyms)
        response = requests.get(f"{BASE_URL}/deck?userId={trainer_id}&role=trainer&sport=all", timeout=10)
        print(f"Status: {response.status_code}")
        
        if response.status_code == 200:
            data = response.json()
            deck = data.get("deck", [])
            print(f"Deck size: {len(deck)}")
            
            if len(deck) > 0:
                log_test("GET /api/deck - Returns users", True, f"({len(deck)} users)")
                
                # Check all are gyms (opposite role)
                all_gyms = all(u.get("role") == "gym" for u in deck)
                if all_gyms:
                    log_test("GET /api/deck - Opposite role filter", True, "(all gyms for trainer)")
                else:
                    log_test("GET /api/deck - Opposite role filter", False, "Found non-gym users")
                
                # Store first user for swipe test
                deck_user_id = deck[0].get("id")
                print(f"Sample deck user: {deck_user_id}")
            else:
                log_warning("GET /api/deck", "Empty deck - may need more seed data")
        else:
            log_test("GET /api/deck", False, f"Status {response.status_code}")
        
        # Test 2: Sport filter
        response = requests.get(f"{BASE_URL}/deck?userId={trainer_id}&role=trainer&sport=boxa", timeout=10)
        if response.status_code == 200:
            data = response.json()
            deck_filtered = data.get("deck", [])
            # Check if filtering works (all should have sport=boxa)
            if deck_filtered:
                all_boxa = all(u.get("sport") == "boxa" for u in deck_filtered)
                if all_boxa:
                    log_test("GET /api/deck - Sport filter", True, f"(filtered to boxa: {len(deck_filtered)} users)")
                else:
                    log_test("GET /api/deck - Sport filter", False, "Sport filter not working correctly")
            else:
                log_warning("GET /api/deck - Sport filter", "No users with sport=boxa in deck")
except Exception as e:
    log_test("GET /api/deck", False, str(e))

# ============================================================================
# TEST 5: POST /api/swipe - Test swipe and match creation
# ============================================================================
print("\n[TEST 5] POST /api/swipe - Swipe and match logic")
print("-" * 80)
match_id = None
try:
    if not trainer_id or not deck_user_id:
        print("⚠️  Skipping swipe test - missing trainer_id or deck_user_id")
        log_warning("POST /api/swipe", "Skipped - missing IDs")
    else:
        # Test 1: First swipe (trainer likes gym) - should NOT create match
        payload = {
            "fromId": trainer_id,
            "toId": deck_user_id,
            "action": "like"
        }
        print(f"First swipe (trainer → gym): {json.dumps(payload, indent=2)}")
        
        response = requests.post(f"{BASE_URL}/swipe", json=payload, timeout=10)
        print(f"Status: {response.status_code}")
        
        if response.status_code == 200:
            data = response.json()
            print(f"Response: {json.dumps(data, indent=2)}")
            
            if data.get("ok") and data.get("match") is None:
                log_test("POST /api/swipe - First like (no match)", True, "(match=null)")
            else:
                log_test("POST /api/swipe - First like (no match)", False, f"Unexpected match: {data.get('match')}")
        else:
            log_test("POST /api/swipe - First like", False, f"Status {response.status_code}")
        
        # Test 2: Reciprocal swipe (gym likes trainer back) - SHOULD create match
        payload = {
            "fromId": deck_user_id,
            "toId": trainer_id,
            "action": "like"
        }
        print(f"\nReciprocal swipe (gym → trainer): {json.dumps(payload, indent=2)}")
        
        response = requests.post(f"{BASE_URL}/swipe", json=payload, timeout=10)
        print(f"Status: {response.status_code}")
        
        if response.status_code == 200:
            data = response.json()
            print(f"Response: {json.dumps(data, indent=2)[:300]}...")
            
            match = data.get("match")
            if match and match.get("id"):
                match_id = match["id"]
                # Check UUID format
                if len(match_id) == 36 and match_id.count("-") == 4:
                    log_test("POST /api/swipe - Match creation", True, f"(match_id={match_id[:8]}...)")
                else:
                    log_test("POST /api/swipe - Match creation", False, f"Invalid match UUID: {match_id}")
                
                # Check userIds array
                user_ids = match.get("userIds", [])
                if len(user_ids) == 2 and trainer_id in user_ids and deck_user_id in user_ids:
                    log_test("POST /api/swipe - Match userIds", True, "(both users in match)")
                else:
                    log_test("POST /api/swipe - Match userIds", False, f"Invalid userIds: {user_ids}")
                
                # Check other user details
                if match.get("other"):
                    log_test("POST /api/swipe - Match enrichment", True, "(other user details included)")
                else:
                    log_test("POST /api/swipe - Match enrichment", False, "Missing other user details")
            else:
                log_test("POST /api/swipe - Match creation", False, "Match not created on reciprocal like")
        else:
            log_test("POST /api/swipe - Reciprocal like", False, f"Status {response.status_code}")
        
        # Test 3: Pass action
        payload = {
            "fromId": trainer_id,
            "toId": gym_id if gym_id else deck_user_id,
            "action": "pass"
        }
        response = requests.post(f"{BASE_URL}/swipe", json=payload, timeout=10)
        if response.status_code == 200:
            log_test("POST /api/swipe - Pass action", True)
        else:
            log_test("POST /api/swipe - Pass action", False, f"Status {response.status_code}")
except Exception as e:
    log_test("POST /api/swipe", False, str(e))

# ============================================================================
# TEST 6: GET /api/deck - Verify swiped users excluded
# ============================================================================
print("\n[TEST 6] GET /api/deck - Verify swiped users excluded")
print("-" * 80)
try:
    if not trainer_id or not deck_user_id:
        print("⚠️  Skipping exclusion test - missing IDs")
        log_warning("GET /api/deck - Exclusion", "Skipped - missing IDs")
    else:
        response = requests.get(f"{BASE_URL}/deck?userId={trainer_id}&role=trainer&sport=all", timeout=10)
        if response.status_code == 200:
            data = response.json()
            deck = data.get("deck", [])
            deck_ids = [u.get("id") for u in deck]
            
            # Check that swiped user is NOT in deck
            if deck_user_id not in deck_ids:
                log_test("GET /api/deck - Swiped exclusion", True, "(swiped user not in deck)")
            else:
                log_test("GET /api/deck - Swiped exclusion", False, "Swiped user still appears in deck")
        else:
            log_test("GET /api/deck - Swiped exclusion", False, f"Status {response.status_code}")
except Exception as e:
    log_test("GET /api/deck - Swiped exclusion", False, str(e))

# ============================================================================
# TEST 7: GET /api/matches - List matches
# ============================================================================
print("\n[TEST 7] GET /api/matches - List matches with enrichment")
print("-" * 80)
try:
    if not trainer_id:
        print("⚠️  Skipping matches test - no trainer_id")
        log_warning("GET /api/matches", "Skipped - no trainer_id")
    else:
        response = requests.get(f"{BASE_URL}/matches?userId={trainer_id}", timeout=10)
        print(f"Status: {response.status_code}")
        
        if response.status_code == 200:
            data = response.json()
            matches = data.get("matches", [])
            print(f"Matches count: {len(matches)}")
            
            if len(matches) > 0:
                log_test("GET /api/matches - Returns matches", True, f"({len(matches)} matches)")
                
                # Check structure
                first_match = matches[0]
                print(f"First match: {json.dumps(first_match, indent=2)[:300]}...")
                
                # Check required fields
                has_id = first_match.get("id") is not None
                has_user_ids = len(first_match.get("userIds", [])) == 2
                has_other = first_match.get("other") is not None
                has_last_message = "lastMessage" in first_match  # Can be null
                
                if has_id and has_user_ids and has_other and has_last_message:
                    log_test("GET /api/matches - Structure", True, "(id, userIds, other, lastMessage)")
                else:
                    log_test("GET /api/matches - Structure", False, f"Missing fields: id={has_id}, userIds={has_user_ids}, other={has_other}, lastMessage={has_last_message}")
                
                # Check ordering (newest first)
                if len(matches) > 1:
                    first_date = matches[0].get("createdAt", "")
                    second_date = matches[1].get("createdAt", "")
                    if first_date >= second_date:
                        log_test("GET /api/matches - Ordering", True, "(newest first)")
                    else:
                        log_test("GET /api/matches - Ordering", False, "Not ordered by createdAt desc")
            else:
                log_warning("GET /api/matches", "No matches found (may be expected if no reciprocal swipes)")
        else:
            log_test("GET /api/matches", False, f"Status {response.status_code}")
except Exception as e:
    log_test("GET /api/matches", False, str(e))

# ============================================================================
# TEST 8: POST /api/messages - Create message
# ============================================================================
print("\n[TEST 8] POST /api/messages - Create message")
print("-" * 80)
message_id = None
try:
    if not match_id:
        print("⚠️  Skipping message creation test - no match_id")
        log_warning("POST /api/messages", "Skipped - no match_id")
    else:
        payload = {
            "matchId": match_id,
            "fromId": trainer_id,
            "text": "Hola! M'agradaria parlar sobre possibles col·laboracions."
        }
        print(f"Payload: {json.dumps(payload, indent=2)}")
        
        response = requests.post(f"{BASE_URL}/messages", json=payload, timeout=10)
        print(f"Status: {response.status_code}")
        
        if response.status_code == 200:
            data = response.json()
            message = data.get("message", {})
            print(f"Message created: {json.dumps(message, indent=2)}")
            
            message_id = message.get("id")
            # Check UUID
            if message_id and len(message_id) == 36:
                log_test("POST /api/messages - UUID", True, f"({message_id[:8]}...)")
            else:
                log_test("POST /api/messages - UUID", False, f"Invalid UUID: {message_id}")
            
            # Check fields
            if message.get("matchId") == match_id and message.get("fromId") == trainer_id and message.get("text"):
                log_test("POST /api/messages - Fields", True, "(matchId, fromId, text, createdAt)")
            else:
                log_test("POST /api/messages - Fields", False, "Missing or incorrect fields")
        else:
            log_test("POST /api/messages", False, f"Status {response.status_code}")
except Exception as e:
    log_test("POST /api/messages", False, str(e))

# ============================================================================
# TEST 9: GET /api/messages - Retrieve messages
# ============================================================================
print("\n[TEST 9] GET /api/messages - Retrieve messages")
print("-" * 80)
try:
    if not match_id:
        print("⚠️  Skipping message retrieval test - no match_id")
        log_warning("GET /api/messages", "Skipped - no match_id")
    else:
        response = requests.get(f"{BASE_URL}/messages?matchId={match_id}", timeout=10)
        print(f"Status: {response.status_code}")
        
        if response.status_code == 200:
            data = response.json()
            messages = data.get("messages", [])
            print(f"Messages count: {len(messages)}")
            
            if len(messages) > 0:
                log_test("GET /api/messages - Returns messages", True, f"({len(messages)} messages)")
                
                # Check ordering (oldest first)
                if len(messages) > 1:
                    first_date = messages[0].get("createdAt", "")
                    last_date = messages[-1].get("createdAt", "")
                    if first_date <= last_date:
                        log_test("GET /api/messages - Ordering", True, "(oldest first)")
                    else:
                        log_test("GET /api/messages - Ordering", False, "Not ordered by createdAt asc")
                else:
                    log_test("GET /api/messages - Ordering", True, "(single message)")
            else:
                log_warning("GET /api/messages", "No messages found")
        else:
            log_test("GET /api/messages", False, f"Status {response.status_code}")
except Exception as e:
    log_test("GET /api/messages", False, str(e))

# ============================================================================
# TEST 10: POST /api/ai-chat - AI Coach (GPT-5)
# ============================================================================
print("\n[TEST 10] POST /api/ai-chat - Flam AI Coach (PATIENT - may take 5-40s)")
print("-" * 80)
session_id = None
try:
    payload = {
        "message": "Hola Flam, recomana'm una rutina HIIT de 10 minuts per cremar greix"
    }
    print(f"Payload: {json.dumps(payload, indent=2)}")
    print("⏳ Waiting for GPT-5 response (timeout: 90s)...")
    
    start_time = time.time()
    response = requests.post(f"{BASE_URL}/ai-chat", json=payload, timeout=90)
    elapsed = time.time() - start_time
    print(f"Status: {response.status_code} (took {elapsed:.1f}s)")
    
    if response.status_code == 200:
        data = response.json()
        session_id = data.get("sessionId")
        reply = data.get("reply", "")
        messages = data.get("messages", [])
        
        print(f"Session ID: {session_id}")
        print(f"Reply length: {len(reply)} chars")
        print(f"Reply preview: {reply[:200]}...")
        
        # Check sessionId (UUID)
        if session_id and len(session_id) == 36:
            log_test("POST /api/ai-chat - Session ID", True, f"({session_id[:8]}...)")
        else:
            log_test("POST /api/ai-chat - Session ID", False, f"Invalid sessionId: {session_id}")
        
        # Check reply is non-empty
        if len(reply) > 10:
            log_test("POST /api/ai-chat - Reply content", True, f"({len(reply)} chars)")
        else:
            log_test("POST /api/ai-chat - Reply content", False, f"Reply too short or empty: {reply}")
        
        # Check messages array
        if len(messages) >= 2:  # user + assistant
            log_test("POST /api/ai-chat - Messages history", True, f"({len(messages)} messages)")
        else:
            log_test("POST /api/ai-chat - Messages history", False, f"Expected >=2 messages, got {len(messages)}")
        
        # Test 2: Follow-up message with session context
        if session_id:
            print("\n[TEST 10b] POST /api/ai-chat - Follow-up with context")
            print("-" * 80)
            payload2 = {
                "sessionId": session_id,
                "message": "I de força? Quins exercicis recomanes?"
            }
            print(f"Payload: {json.dumps(payload2, indent=2)}")
            print("⏳ Waiting for GPT-5 response (timeout: 90s)...")
            
            start_time = time.time()
            response2 = requests.post(f"{BASE_URL}/ai-chat", json=payload2, timeout=90)
            elapsed = time.time() - start_time
            print(f"Status: {response2.status_code} (took {elapsed:.1f}s)")
            
            if response2.status_code == 200:
                data2 = response2.json()
                reply2 = data2.get("reply", "")
                messages2 = data2.get("messages", [])
                
                print(f"Reply length: {len(reply2)} chars")
                print(f"Reply preview: {reply2[:200]}...")
                
                # Check reply references context
                if len(reply2) > 10:
                    log_test("POST /api/ai-chat - Follow-up reply", True, f"({len(reply2)} chars)")
                else:
                    log_test("POST /api/ai-chat - Follow-up reply", False, "Reply too short")
                
                # Check messages accumulated (should be 4: user1, ai1, user2, ai2)
                if len(messages2) >= 4:
                    log_test("POST /api/ai-chat - Context preservation", True, f"({len(messages2)} messages in history)")
                else:
                    log_test("POST /api/ai-chat - Context preservation", False, f"Expected >=4 messages, got {len(messages2)}")
            else:
                log_test("POST /api/ai-chat - Follow-up", False, f"Status {response2.status_code}")
    else:
        log_test("POST /api/ai-chat", False, f"Status {response.status_code}")
except requests.exceptions.Timeout:
    log_test("POST /api/ai-chat", False, "Timeout after 90s (GPT-5 may be slow)")
except Exception as e:
    log_test("POST /api/ai-chat", False, str(e))

# ============================================================================
# TEST 11: POST /api/reseed - Reseed data
# ============================================================================
print("\n[TEST 11] POST /api/reseed - Reseed demo users")
print("-" * 80)
try:
    response = requests.post(f"{BASE_URL}/reseed", json={}, timeout=15)
    print(f"Status: {response.status_code}")
    
    if response.status_code == 200:
        data = response.json()
        if data.get("ok"):
            log_test("POST /api/reseed", True)
            
            # Verify sports still available after reseed
            response2 = requests.get(f"{BASE_URL}/sports", timeout=10)
            if response2.status_code == 200:
                sports = response2.json().get("sports", [])
                if len(sports) >= 47:
                    log_test("POST /api/reseed - Sports preserved", True, f"({len(sports)} sports)")
                else:
                    log_test("POST /api/reseed - Sports preserved", False, f"Only {len(sports)} sports after reseed")
        else:
            log_test("POST /api/reseed", False, "Response ok=false")
    else:
        log_test("POST /api/reseed", False, f"Status {response.status_code}")
except Exception as e:
    log_test("POST /api/reseed", False, str(e))

# ============================================================================
# SUMMARY
# ============================================================================
print("\n" + "=" * 80)
print("TEST SUMMARY")
print("=" * 80)
print(f"✅ PASSED: {len(test_results['passed'])}")
print(f"❌ FAILED: {len(test_results['failed'])}")
print(f"⚠️  WARNINGS: {len(test_results['warnings'])}")

if test_results['failed']:
    print("\nFailed tests:")
    for test in test_results['failed']:
        print(f"  - {test}")

if test_results['warnings']:
    print("\nWarnings (minor issues):")
    for warning in test_results['warnings']:
        print(f"  - {warning}")

print("\n" + "=" * 80)

# Exit with appropriate code
sys.exit(0 if len(test_results['failed']) == 0 else 1)
