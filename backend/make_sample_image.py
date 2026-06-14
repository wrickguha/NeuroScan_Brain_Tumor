import cv2
import numpy as np

# Create a 224x224 dark gray image
img = np.zeros((224, 224, 3), dtype=np.uint8) + 20

# Draw an outer skull (ellipse)
cv2.ellipse(img, (112, 112), (80, 100), 0, 0, 360, (220, 220, 220), 4)

# Draw internal brain structure (some overlapping semi-transparent circles/blobs)
cv2.circle(img, (112, 90), 40, (100, 100, 100), -1)
cv2.circle(img, (90, 130), 30, (80, 80, 80), -1)
cv2.circle(img, (134, 130), 30, (80, 80, 80), -1)

# Draw a simulated hyperintense tumor region (bright white blob)
cv2.circle(img, (120, 110), 15, (240, 240, 240), -1)

# Save the generated sample image
output_path = "sample_mri.png"
cv2.imwrite(output_path, img)
print(f"Sample MRI image generated at: {output_path}")
