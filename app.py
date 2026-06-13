import os
from flask import Flask, render_template, request, jsonify, send_file
from flask_cors import CORS
import io
import base64
from utils import denoise_image

app = Flask(__name__)
CORS(app)

# Serve the main interface
@app.route('/')
def index():
    return render_template('index.html')

# API endpoint for image processing
@app.route('/api/process-image', methods=['POST'])
def process_image():
    if 'image' not in request.files:
        return jsonify({'error': 'No image file provided'}), 400
        
    file = request.files['image']
    
    if file.filename == '':
        return jsonify({'error': 'No selected file'}), 400
        
    # Get parameters from request, use defaults if not provided
    try:
        strength = int(request.form.get('strength', 10))
        detail = int(request.form.get('detail', 10))
    except ValueError:
        return jsonify({'error': 'Invalid parameter types'}), 400
        
    try:
        # Read the raw bytes
        img_bytes = file.read()
        
        # Process the image
        processed_bytes = denoise_image(img_bytes, strength, detail)
        
        # Encode back to base64 so frontend can easily display it
        encoded_img = base64.b64encode(processed_bytes).decode('utf-8')
        mime_type = "image/jpeg"
        
        img_url = f"data:{mime_type};base64,{encoded_img}"
        
        return jsonify({
            'success': True,
            'message': 'Image processed successfully',
            'processed_image': img_url
        })
        
    except Exception as e:
        import traceback
        traceback.print_exc()
        return jsonify({'error': str(e)}), 500

if __name__ == '__main__':
    # Make sure templates and static folders exist
    os.makedirs('templates', exist_ok=True)
    os.makedirs('static/css', exist_ok=True)
    os.makedirs('static/js', exist_ok=True)
    
    app.run(debug=True, port=5000)
