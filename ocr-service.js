/**
 * OCR Service - Handles image text extraction via Tesseract.js
 * Falls back to manual upload if Tesseract not available
 */

class OCRService {
    constructor() {
        this.tesseractReady = false;
        this.tesseractWorker = null;
        this.initTesseract();
    }

    /**
     * Initialize Tesseract worker (lazy load)
     */
    async initTesseract() {
        try {
            if (typeof Tesseract === 'undefined') {
                console.warn('Tesseract.js not loaded. Image OCR will use file reader as fallback.');
                return;
            }

            // Tesseract is available
            this.tesseractWorker = await Tesseract.createWorker({
                // Use slower but more accurate engine
                corePath: 'https://cdn.jsdelivr.net/npm/tesseract.js-core@v5/tesseract-core.wasm.js'
            });

            await this.tesseractWorker.load();
            await this.tesseractWorker.loadLanguage('eng+hin'); // English + Hindi for Indian receipts
            await this.tesseractWorker.initialize('eng+hin');
            this.tesseractReady = true;
            console.log('✅ Tesseract.js OCR initialized');
        } catch (error) {
            console.warn('Could not initialize Tesseract:', error);
            this.tesseractReady = false;
        }
    }

    /**
     * Extract text from image file
     */
    async extractFromImage(imageFile) {
        if (!this.tesseractReady || !this.tesseractWorker) {
            return this.fallbackImageRead(imageFile);
        }

        try {
            const result = await this.tesseractWorker.recognize(imageFile);
            const text = result.data.text;
            
            if (!text || text.trim().length < 5) {
                console.warn('OCR produced minimal text, using fallback');
                return this.fallbackImageRead(imageFile);
            }

            console.log('✅ OCR succeeded, extracted text length:', text.length);
            return {
                success: true,
                text: text,
                method: 'tesseract',
                confidence: result.data.confidence || 0.8
            };
        } catch (error) {
            console.error('Tesseract extraction failed:', error);
            return this.fallbackImageRead(imageFile);
        }
    }

    /**
     * Fallback: show image and ask user to manually describe
     */
    fallbackImageRead(imageFile) {
        return {
            success: true,
            text: '',
            method: 'fallback',
            message: 'Unable to extract text from image. Please describe the receipt below:',
            confidence: 0
        };
    }

    /**
     * Cleanup
     */
    async terminate() {
        if (this.tesseractWorker) {
            await this.tesseractWorker.terminate();
        }
    }
}

// Export service
window.OCRService = OCRService;
