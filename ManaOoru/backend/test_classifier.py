from classifier import classify_complaint

test_complaints = [
    "Garbage is overflowing near my house",
    "There is a huge pothole on the road",
    "Streetlights are not working",
    "There is no water coming from the tap",
    "The drainage is blocked and overflowing",
    "Something is wrong in my area"
]

for complaint in test_complaints:

    result = classify_complaint(complaint)

    print("\nComplaint:", complaint)
    print("Result:", result)