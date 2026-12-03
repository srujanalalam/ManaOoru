# ManaOoru – AI Complaint Classifier

## 1. Overview
The ManaOoru Complaint Classifier is a machine-learning module that automatically predicts the category of a civic complaint based on its description.

## 2. Technologies Used
- Python
- Scikit-learn
- TF-IDF Vectorizer
- Logistic Regression

## 3. Complaint Categories
The classifier supports five categories:

1. Garbage
2. Road damage
3. Streetlight
4. Water supply
5. Drainage

## 4. Working Process
1. The user provides a complaint description.
2. TF-IDF converts the text into numerical features.
3. Logistic Regression predicts the complaint category.
4. The classifier calculates a confidence score.
5. If confidence is below 0.60, the system requests user confirmation.

## 5. Output Format

Example:

```json
{
  "category": "Garbage",
  "confidence": 0.43,
  "needs_confirmation": true,
  "message": "Please confirm the complaint category."
}
```

## 6. Testing
The classifier was tested with sample complaints covering all five categories.

Initial tests successfully predicted the expected category for each of the five category examples.

An unclear complaint also triggered the confirmation mechanism.

## 7. Current Limitations
- The current training dataset is small.
- Confidence scores are not yet calibrated.
- The classifier currently supports English training examples.
- Further testing with real-world complaints is required.

## 8. Future Improvements
- Expand the training dataset.
- Improve classification accuracy.
- Add multilingual complaint classification.
- Integrate the classifier with the Flask backend.
- Improve handling of unclear complaints.

## 9. Project Files
- `classifier.py` – Contains the machine-learning classifier.
- `test_classifier.py` – Contains sample test cases.
- `CLASSIFIER_README.md` – Documentation of the classifier.