from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
training_complaints = [
    # Garbage
    "Garbage is piled up on the road",
    "Dustbins are overflowing",
    "Waste has not been collected",
    "There is rubbish near my house",
    "The garbage bin is full",
    "People are dumping waste on the street",
    "The area is filled with garbage",
    "Trash is scattered everywhere",

    # Road damage
    "There is a large pothole on the road",
    "The road is damaged",
    "Roads are full of cracks",
    "A pothole is causing problems",
    "The road surface is broken",
    "There are many potholes in my street",
    "The road needs repair",
    "The street is badly damaged",

    # Streetlight
    "Streetlights are not working",
    "There is no light on the street",
    "Streetlight is broken",
    "The street is dark at night",
    "The road lights are not working",
    "A street lamp is damaged",
    "There is no street lighting",
    "Streetlights are switched off",

    # Water supply
    "There is no water supply",
    "Water is not coming from the tap",
    "Drinking water is unavailable",
    "There is a water shortage",
    "Our area has no water",
    "The water supply is interrupted",
    "No water is reaching our houses",
    "Tap water has stopped coming",

    # Drainage
    "Drainage water is overflowing",
    "The drain is blocked",
    "Sewage water is flowing on the road",
    "The drainage system is clogged",
    "Dirty water is overflowing from drains",
    "There is a blocked sewage pipe",
    "The drain is full of waste",
    "Wastewater is accumulating on the street"
]

training_categories = (
    ["Garbage"] * 8 +
    ["Road damage"] * 8 +
    ["Streetlight"] * 8 +
    ["Water supply"] * 8 +
    ["Drainage"] * 8
)
vectorizer = TfidfVectorizer()

X = vectorizer.fit_transform(training_complaints)

model = LogisticRegression(max_iter=1000)

model.fit(X, training_categories)
def classify_complaint(description):

    if not isinstance(description, str) or not description.strip():
        return {
            "category": None,
            "confidence": 0.0,
            "needs_confirmation": True,
            "message": "Please enter a valid complaint description."
        }

    complaint_vector = vectorizer.transform([description])

    probabilities = model.predict_proba(complaint_vector)[0]

    best_index = probabilities.argmax()

    category = str(model.classes_[best_index])

    confidence = float(probabilities[best_index])

    if confidence < 0.60:
        return {
            "category": category,
            "confidence": round(confidence, 2),
            "needs_confirmation": True,
            "message": "Please confirm the complaint category."
        }

    return {
        "category": category,
        "confidence": round(confidence, 2),
        "needs_confirmation": False,
        "message": "Complaint category predicted successfully."
    }