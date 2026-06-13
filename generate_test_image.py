import numpy as np
import cv2

# Create a mock brain MRI-like image
# Let's draw a few shapes and add gaussian noise

width, height = 400, 400
image = np.zeros((height, width, 3), np.uint8)

# Background
image[:] = (20, 20, 20)

# Brain shape (ellipse)
cv2.ellipse(image, (200, 200), (120, 160), 0, 0, 360, (150, 150, 150), -1)

# Inner details (ventricles, etc)
cv2.ellipse(image, (170, 180), (15, 40), -15, 0, 360, (40, 40, 40), -1)
cv2.ellipse(image, (230, 180), (15, 40), 15, 0, 360, (40, 40, 40), -1)
cv2.circle(image, (200, 260), 50, (100, 100, 100), -1)

# Adding edges to simulate tissue boundaries
cv2.ellipse(image, (200, 200), (120, 160), 0, 0, 360, (180, 180, 180), 3)

# Add Gaussian Noise
mean = 0
stddev = 40
noise = np.zeros(image.shape, np.int16)
cv2.randn(noise, mean, stddev)

noisy_image = cv2.add(image, noise, dtype=cv2.CV_8UC3)

# Save the original noisy image
cv2.imwrite('noisy_mri_test.jpg', noisy_image)
print("Noisy test MRI image generated as 'noisy_mri_test.jpg'")
