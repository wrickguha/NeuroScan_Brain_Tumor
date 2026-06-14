# model/
# Place your trained model file here:
#   model/model.keras
#
# The model is loaded once at startup via a singleton pattern.
# It must accept input shape (None, 224, 224, 3) and predict over 4 classes:
#   Index 0 → Glioma
#   Index 1 → Meningioma
#   Index 2 → Pituitary
#   Index 3 → No Tumor
#
# Do NOT commit the model.keras file to version control (large binary).
# Add it to .gitignore or use Git LFS.
