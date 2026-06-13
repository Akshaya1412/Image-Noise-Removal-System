document.addEventListener('DOMContentLoaded', () => {
    const dropArea = document.getElementById('drop-area');
    const fileInput = document.getElementById('image-upload');
    const fileNameSpan = document.getElementById('file-name');
    const form = document.getElementById('upload-form');
    
    // Sliders
    const strengthSlider = document.getElementById('strength-slider');
    const detailSlider = document.getElementById('detail-slider');
    const strengthVal = document.getElementById('strength-val');
    const detailVal = document.getElementById('detail-val');
    
    // UI Elements
    const processBtn = document.getElementById('process-btn');
    const loadingDiv = document.getElementById('loading');
    const imageContainer = document.getElementById('image-container');
    const placeholderText = document.querySelector('.placeholder-text');
    const comparisonSlider = document.getElementById('comparison-slider');
    const originalImage = document.getElementById('original-image');
    const processedImage = document.getElementById('processed-image');
    
    // Update Slider Values
    strengthSlider.addEventListener('input', (e) => strengthVal.textContent = e.target.value);
    detailSlider.addEventListener('input', (e) => detailVal.textContent = e.target.value);

    // File Drag and Drop
    ['dragenter', 'dragover', 'dragleave', 'drop'].forEach(eventName => {
        dropArea.addEventListener(eventName, preventDefaults, false);
    });

    function preventDefaults(e) {
        e.preventDefault();
        e.stopPropagation();
    }

    ['dragenter', 'dragover'].forEach(eventName => {
        dropArea.addEventListener(eventName, () => dropArea.style.borderColor = 'var(--primary)', false);
    });

    ['dragleave', 'drop'].forEach(eventName => {
        dropArea.addEventListener(eventName, () => dropArea.style.borderColor = '', false);
    });

    dropArea.addEventListener('drop', handleDrop, false);

    function handleDrop(e) {
        let dt = e.dataTransfer;
        let files = dt.files;
        handleFiles(files);
    }
    
    fileInput.addEventListener('change', function() {
        handleFiles(this.files);
    });

    function handleFiles(files) {
        if (files.length > 0) {
            const file = files[0];
            if (file.type.startsWith('image/')) {
                fileInput.files = files; // Assign to input
                fileNameSpan.textContent = file.name;
                
                // Show preview immediately
                const reader = new FileReader();
                reader.onload = (e) => {
                    originalImage.src = e.target.result;
                    // Reset processed view if we had one previously
                    processedImage.src = '';
                    comparisonSlider.classList.add('hidden');
                    placeholderText.style.display = 'block';
                    imageContainer.classList.add('empty');
                };
                reader.readAsDataURL(file);
            } else {
                alert('Please upload an image file (JPEG, PNG, etc).');
            }
        }
    }

    // Form Submission
    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        if (!fileInput.files.length) {
            alert('Please select an image first.');
            return;
        }

        const formData = new FormData(form);
        
        // Setup UI for processing
        processBtn.classList.add('hidden');
        loadingDiv.classList.remove('hidden');
        
        try {
            // Note: Since we're hosting on Flask, we can use relative path
            const response = await fetch('/api/process-image', {
                method: 'POST',
                body: formData
            });
            
            const data = await response.json();
            
            if (data.success) {
                // Show the processed image
                processedImage.src = data.processed_image;
                
                // Setup comparison view
                placeholderText.style.display = 'none';
                imageContainer.classList.remove('empty');
                comparisonSlider.classList.remove('hidden');
                
                // Initialize the slider logic now that images are loaded
                initSlider();
            } else {
                alert('Error processing image: ' + (data.error || 'Unknown error'));
            }
        } catch (error) {
            console.error('Error:', error);
            alert('A network error occurred while processing the image.');
        } finally {
            // Restore UI
            processBtn.classList.remove('hidden');
            loadingDiv.classList.add('hidden');
        }
    });

    // Comparison Slider Logic
    function initSlider() {
        const sliderHandle = document.getElementById('slider-handle');
        const processedWrapper = document.getElementById('processed-wrapper');
        const container = document.getElementById('image-container');
        
        let isDragging = false;
        
        // Reset to 50%
        sliderHandle.style.left = '50%';
        processedWrapper.style.width = '50%';
        
        sliderHandle.addEventListener('mousedown', (e) => {
            isDragging = true;
            e.preventDefault(); 
        });
        
        window.addEventListener('mouseup', () => {
            isDragging = false;
        });
        
        container.addEventListener('mousemove', (e) => {
            if (!isDragging) return;
            
            // Calculate percentage
            const rect = container.getBoundingClientRect();
            let x = e.clientX - rect.left;
            
            // Constrain
            if (x < 0) x = 0;
            if (x > rect.width) x = rect.width;
            
            const percent = (x / rect.width) * 100;
            
            sliderHandle.style.left = percent + '%';
            processedWrapper.style.width = percent + '%';
        });
        
        // Touch support
        sliderHandle.addEventListener('touchstart', (e) => {
            isDragging = true;
        });
        
        window.addEventListener('touchend', () => {
            isDragging = false;
        });
        
        container.addEventListener('touchmove', (e) => {
            if (!isDragging) return;
            
            const rect = container.getBoundingClientRect();
            let x = e.touches[0].clientX - rect.left;
            
            if (x < 0) x = 0;
            if (x > rect.width) x = rect.width;
            
            const percent = (x / rect.width) * 100;
            
            sliderHandle.style.left = percent + '%';
            processedWrapper.style.width = percent + '%';
        });
        
        // Sync dimensions for the processed image inside the wrapper
        // The original image sets the main height/width.
        processedImage.style.width = originalImage.offsetWidth + 'px';
        processedImage.style.height = originalImage.offsetHeight + 'px';
        
        window.addEventListener('resize', () => {
            processedImage.style.width = originalImage.offsetWidth + 'px';
        processedImage.style.height = originalImage.offsetHeight + 'px';
        });
        
        // Check once they are actually loaded
        originalImage.onload = () => {
            processedImage.style.width = originalImage.offsetWidth + 'px';
            processedImage.style.height = originalImage.offsetHeight + 'px';
        };
    }
});
