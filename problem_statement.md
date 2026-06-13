# Problem Statement: Image Noise Removal System

## Background
A prominent medical imaging company frequently acquires Magnetic Resonance Imaging (MRI) scans from various hospitals and diagnostic centers. Due to sensor limitations, hardware anomalies, and varying patient movements, the raw MRI images often contain significant amounts of noise (e.g., Gaussian noise, Rician noise, speckle).

## Objective
The goal is to develop an advanced **Image Noise Removal System** that effectively reduces visual noise from MRI images while meticulously preserving critical clinical details, such as structural edges, tissue boundaries, and subtle pathological features. Preserving these details is paramount because aggressive smoothing may blur out life-saving diagnostic information.

## Solution Approach
This project implements a web-based application utilizing a Flask backend and an interactive frontend. 
The core image processing layer employs the **Fast Non-Local Means Denoising** algorithm via OpenCV. This algorithm compares patches across the entire image instead of just neighboring pixels, excelling at filtering out noise in medical imaging applications without destroying structural details.

## Deliverables
1. An attractive and interactive web UI for uploading images and visualizing the results.
2. An efficient Python backend processing pipeline.
3. Clean, well-documented source code and project structure.
