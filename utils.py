import cv2
import numpy as np

def denoise_image(image_bytes, strength=10, detail_preserve=10):
    """
    Denoises an image using Fast Non-Local Means Denoising.
    Preserves edges and critical structural details.
    
    Args:
        image_bytes: Raw bytes of the image file
        strength: Filter strength (h variable in OpenCV). Higher means more noise removal but less detail.
        detail_preserve: Detail preservation weight (hForColorComponents).
        
    Returns:
        Denoised image in bytes (JPEG format)
    """
    # Convert bytes to numpy array
    nparr = np.frombuffer(image_bytes, np.uint8)
    
    # Check if empty
    if nparr.size == 0:
        raise ValueError("Empty image data provided")
        
    # Read the image
    img = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
    
    if img is None:
        raise ValueError("Could not decode image")
        
    # Fast Non-Local Means Denoising for color images
    # This algorithm is excellent for removing noise while preserving edges
    denoised = cv2.fastNlMeansDenoisingColored(
        img, 
        None, 
        h=strength, 
        hColor=detail_preserve, 
        templateWindowSize=7, 
        searchWindowSize=21
    )
    
    # Encode the image back to JPEG bytes
    success, encoded_image = cv2.imencode('.jpg', denoised)
    if not success:
        raise RuntimeError("Failed to encode processed image")
        
    return encoded_image.tobytes()
