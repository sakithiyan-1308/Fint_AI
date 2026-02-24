"""
Recommendations Engine — English & Tamil advisory text generation.
"""

from typing import Dict, Any

RECOMMENDATIONS = {
    "High": {
        "en": [
            "🔴 Immediately reduce credit card usage to below 30% of your limit.",
            "💳 Set up auto-pay to avoid missed payment penalties.",
            "📞 Request a meeting with your Relationship Manager for debt restructuring options.",
            "🚫 Avoid taking new loans or credit cards until your score improves.",
            "📊 Track all expenses monthly using your bank's mobile app.",
        ],
        "ta": [
            "🔴 உங்கள் கடன் அட்டை பயன்பாட்டை உடனடியாக 30%-க்கு குறைக்கவும்.",
            "💳 தவறவிட்ட கட்டணங்களைத் தவிர்க்க தானியங்கி கட்டண திட்டம் அமைக்கவும்.",
            "📞 கடன் மறுசீரமைப்பு விருப்பங்களுக்கு உங்கள் வங்கி நிர்வாகியிடம் ஆலோசிக்கவும்.",
            "🚫 மதிப்பெண் மேம்படும் வரை புதிய கடன்களை வாங்காதீர்கள்.",
            "📊 உங்கள் வங்கி பயன்பாட்டைப் பயன்படுத்தி மாதாந்திர செலவுகளை கண்காணிக்கவும்.",
        ]
    },
    "Medium": {
        "en": [
            "🟡 Work to bring credit utilization below 50% within 3 months.",
            "💰 Increase monthly savings by at least 5% of income.",
            "📅 Review all EMI payments — consider consolidating loans.",
            "🏦 Explore fixed deposits or recurring deposits for stable returns.",
            "📈 Build an emergency fund of at least 3 months' expenses.",
        ],
        "ta": [
            "🟡 3 மாதங்களுக்குள் கடன் பயன்பாட்டை 50%-க்கு கீழ் கொண்டு வரவும்.",
            "💰 மாதாந்திர சேமிப்பை வருமானத்தின் குறைந்தது 5% அதிகரிக்கவும்.",
            "📅 அனைத்து EMI கட்டணங்களையும் மதிப்பாய்வு செய்யுங்கள் — கடன் ஒருங்கிணைப்பை பரிசீலிக்கவும்.",
            "🏦 நிலையான வருவாய்க்கு நிலை வைப்பு அல்லது ஆவர்த்தன வைப்பை ஆராயுங்கள்.",
            "📈 குறைந்தது 3 மாத செலவுகளுக்கான அவசரகால நிதியை உருவாக்குங்கள்.",
        ]
    },
    "Low": {
        "en": [
            "🟢 Excellent financial health! Maintain your current habits.",
            "📈 Consider increasing investments in mutual funds or equity SIPs.",
            "🏠 You qualify for premium home loan rates — explore pre-approved offers.",
            "💎 Upgrade to a premium credit card for better rewards and cashback.",
            "🌍 Diversify savings across FDs, mutual funds, and insurance for long-term security.",
        ],
        "ta": [
            "🟢 சிறந்த நிதி ஆரோக்கியம்! உங்கள் தற்போதைய பழக்கங்களை தொடருங்கள்.",
            "📈 பரஸ்பர நிதி அல்லது சம-SIPல் முதலீட்டை அதிகரிக்கவும்.",
            "🏠 உங்களுக்கு சிறந்த வீட்டு கடன் வட்டி விகிதங்கள் கிடைக்கும் — முன்அனுமதிக்கப்பட்ட சலுகைகளை ஆராயுங்கள்.",
            "💎 சிறந்த வெகுமதிகளுக்கு பிரீமியம் கடன் அட்டைக்கு மேம்படுத்துங்கள்.",
            "🌍 நீண்ட கால பாதுகாப்பிற்காக FD, பரஸ்பர நிதி மற்றும் காப்பீட்டில் சேமிப்பை பரவலாக்குங்கள்.",
        ]
    }
}


CHAT_RESPONSES = {
    "improve score": {
        "en": "To improve your Financial Wellness Score:\n1. Reduce credit card usage below 30%\n2. Never miss payment due dates\n3. Increase monthly savings\n4. Avoid multiple loan applications",
        "ta": "உங்கள் மதிப்பெண்ணை மேம்படுத்த:\n1. கடன் அட்டை பயன்பாட்டை 30%-க்கு குறைக்கவும்\n2. கட்டண தேதிகளை ஒருபோதும் தவறவிடாதீர்கள்\n3. மாதாந்திர சேமிப்பை அதிகரிக்கவும்\n4. பல கடன் விண்ணப்பங்களை தவிர்க்கவும்"
    },
    "credit card": {
        "en": "Credit card tips:\n• Pay full balance monthly to avoid interest\n• Keep utilization below 30%\n• Never pay only the minimum — it leads to debt traps",
        "ta": "கடன் அட்டை குறிப்புகள்:\n• வட்டி தவிர்க்க முழு தொகையை மாதாமாதம் செலுத்துங்கள்\n• பயன்பாட்டை 30%-க்கு கீழ் வைத்திருங்கள்\n• குறைந்தபட்ச தொகை மட்டும் செலுத்தாதீர்கள்"
    },
    "loan": {
        "en": "Loan management tips:\n• EMI should not exceed 40% of your income\n• Consider loan consolidation if you have multiple loans\n• Always read foreclosure charges before prepaying",
        "ta": "கடன் மேலாண்மை குறிப்புகள்:\n• EMI உங்கள் வருமானத்தின் 40%-ஐ தாண்டாமல் இருக்க வேண்டும்\n• பல கடன்கள் இருந்தால் ஒருங்கிணைப்பை பரிசீலிக்கவும்\n• முன்கூட்டியே செலுத்துவதற்கு முன் கட்டணங்களை சரிபாருங்கள்"
    },
    "savings": {
        "en": "Savings strategies:\n• 50-30-20 rule: 50% needs, 30% wants, 20% savings\n• Automate savings on salary credit date\n• Use recurring deposits (RD) for disciplined saving",
        "ta": "சேமிப்பு வழிமுறைகள்:\n• 50-30-20 விதி: 50% தேவைகள், 30% விரும்பினவை, 20% சேமிப்பு\n• சம்பளம் வந்த நாளே சேமிப்பை தானியங்கியாக்குங்கள்\n• கட்டுப்படுத்தப்பட்ட சேமிப்பிற்கு ஆவர்த்தன வைப்பை பயன்படுத்துங்கள்"
    },
    "investment": {
        "en": "Investment options available:\n• Mutual Funds SIP from ₹500/month\n• Fixed Deposits at 7–8% per annum\n• PPF for tax-free long-term savings\n• National Pension System (NPS)",
        "ta": "முதலீட்டு விருப்பங்கள்:\n• ₹500/மாதம் முதல் பரஸ்பர நிதி SIP\n• 7-8% வட்டியில் நிலை வைப்பு\n• வரி-இல்லா நீண்ட கால சேமிப்பிற்கு PPF\n• தேசிய ஓய்வூதிய திட்டம் (NPS)"
    },
}


def get_recommendations(features: dict, risk_tier: str, lang: str = "en") -> list:
    """
    Get recommendations with potential score impact based on current features.
    Score = 0.4*(1-CU) + 0.3*SR + 0.3*(1-DR)
    """
    recs = []
    cu = features.get("credit_utilization", 0.5)
    sr = features.get("savings_ratio", 0.1)
    dr = features.get("delinquency_risk", 0.2)

    if risk_tier == "High":
        if lang == "en":
            # Reduce CU to 0.3
            impact_cu = round(0.4 * max(0, cu - 0.3) * 100)
            recs.append({"text": "🔴 Immediately reduce credit card usage to below 30% of your limit.", "impact": impact_cu})
            
            # Reduce DR by 0.1
            impact_dr = round(0.3 * min(dr, 0.1) * 100)
            recs.append({"text": "💳 Set up auto-pay to avoid missed payment penalties.", "impact": impact_dr})
            
            recs.append({"text": "📞 Request a meeting with your RM for debt restructuring.", "impact": 5})
            recs.append({"text": "🚫 Avoid taking new loans until your score improves.", "impact": 0})
        else:
            impact_cu = round(0.4 * max(0, cu - 0.3) * 100)
            recs.append({"text": "🔴 உங்கள் கடன் அட்டை பயன்பாட்டை உடனடியாக 30%-க்கு குறைக்கவும்.", "impact": impact_cu})
            recs.append({"text": "💳 தவறவிட்ட கட்டணங்களைத் தவிர்க்க தானியங்கி செலுத்துதல் அமைக்கவும்.", "impact": 3})

    elif risk_tier == "Medium":
        if lang == "en":
            # Reduce CU to 0.4
            impact_cu = round(0.4 * max(0, cu - 0.4) * 100)
            recs.append({"text": "🟡 Work to bring credit utilization below 40% within 3 months.", "impact": impact_cu})
            
            # Increase SR by 0.1
            recs.append({"text": "💰 Increase monthly savings by at least 10% of income.", "impact": 3})
            
            # Build emergency fund (DR reduction simulation)
            recs.append({"text": "📈 Build an emergency fund of at least 3 months' expenses.", "impact": 4})
        else:
            recs.append({"text": "🟡 3 மாதங்களுக்குள் கடன் பயன்பாட்டை 40%-க்கு கீழ் கொண்டு வரவும்.", "impact": 5})
            recs.append({"text": "💰 மாதாந்திர சேமிப்பை வருமானத்தின் 10% அதிகரிக்கவும்.", "impact": 3})

    else: # Low Risk
        if lang == "en":
            recs.append({"text": "🟢 Excellent financial health! Maintain your current habits.", "impact": 0})
            recs.append({"text": "📈 Consider increasing investments in mutual funds or SIPs.", "impact": 2})
            recs.append({"text": "🏠 You qualify for premium home loan rates — explore offers.", "impact": 0})
        else:
            recs.append({"text": "🟢 சிறந்த நிதி ஆரோக்கியம்! இதேபோல் தொடருங்கள்.", "impact": 0})

    return recs


def get_chat_response(query: str, lang: str = "both") -> str:
    """Match a customer query to a predefined response."""
    query_lower = query.lower()
    for keyword, responses in CHAT_RESPONSES.items():
        if keyword in query_lower:
            if lang == "ta":
                return responses["ta"]
            elif lang == "en":
                return responses["en"]
            else:
                return f"🇬🇧 **English:**\n{responses['en']}\n\n🇮🇳 **Tamil / தமிழ்:**\n{responses['ta']}"

    fallback_en = "I didn't quite understand that. Try asking about: credit card, loan, savings, investment, or how to improve your score."
    fallback_ta = "புரியவில்லை. இவற்றில் கேளுங்கள்: கடன் அட்டை, கடன், சேமிப்பு, முதலீடு அல்லது மதிப்பெண்ணை மேம்படுத்துவது எப்படி."
    if lang == "ta":
        return fallback_ta
    elif lang == "en":
        return fallback_en
    return f"🇬🇧 {fallback_en}\n\n🇮🇳 {fallback_ta}"
