document.addEventListener('DOMContentLoaded', () => {
  const sourceText = document.getElementById('source-text');
  const targetText = document.getElementById('target-text');
  const charCount = document.getElementById('char-count');
  const swapBtn = document.getElementById('swap-lang');
  const sourceLang = document.getElementById('source-lang');
  const targetLang = document.getElementById('target-lang');
  const clearBtn = document.getElementById('clear-btn');
  const pasteBtn = document.getElementById('paste-btn');
  const copyBtn = document.getElementById('copy-btn');
  const translateBtn = document.getElementById('translate-btn');
  const outputEmpty = document.getElementById('output-empty');
  const maxChars = 5000;

  if (!sourceText) return; // Not on the translation page

  // Auto focus input on load
  sourceText.focus();

  // Auto-resize textarea (Disabled to allow native flex scrolling)
  const resizeTextarea = (el) => {
    // The user requested the toolbar remains pinned and the textarea scrolls internally.
    // CSS handles this via flex: 1 and overflow-y: auto.
  };

  // Update char count and resize
  const updateInputState = () => {
    const val = sourceText.value;
    charCount.textContent = `${val.length} / ${maxChars}`;
    resizeTextarea(sourceText);
  };

  sourceText.addEventListener('input', updateInputState);

  // Clear Button
  if (clearBtn) {
    clearBtn.addEventListener('click', () => {
      sourceText.value = '';
      updateInputState();
      
      // Reset output
      if (targetText) {
        targetText.value = '';
        targetText.style.display = 'none';
      }
      if (outputEmpty) {
        outputEmpty.style.display = 'flex';
      }
      
      sourceText.focus();
    });
  }

  // Paste Button
  if (pasteBtn) {
    pasteBtn.addEventListener('click', async () => {
      try {
        const text = await navigator.clipboard.readText();
        if (text) {
          sourceText.value += text;
          updateInputState();
          sourceText.focus();
        }
      } catch (err) {
        if (window.showToast) window.showToast('Failed to read clipboard', 'error');
      }
    });
  }

  // Copy Button
  if (copyBtn) {
    copyBtn.addEventListener('click', async () => {
      if (targetText && targetText.value) {
        try {
          await navigator.clipboard.writeText(targetText.value);
          if (window.showToast) window.showToast('Copied Successfully', 'success');
        } catch (err) {
          if (window.showToast) window.showToast('Failed to copy', 'error');
        }
      }
    });
  }

  // Download Button
  const downloadBtn = document.querySelector('[title="Download"]');
  if (downloadBtn) {
    downloadBtn.addEventListener('click', () => {
      if (targetText && targetText.value) {
        const blob = new Blob([targetText.value], { type: 'text/plain' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        const dateStr = new Date().toISOString().split('T')[0];
        a.download = `translation-${dateStr}.txt`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        if (window.showToast) window.showToast('Downloaded Successfully', 'success');
      } else {
        if (window.showToast) window.showToast('Nothing to download', 'error');
      }
    });
  }

  // Favorite Button
  const favoriteBtn = document.querySelector('[title="Favorite"]');
  if (favoriteBtn && window.StorageManager) {
    favoriteBtn.addEventListener('click', () => {
      if (targetText && targetText.value && sourceText.value) {
        const item = {
          id: Date.now().toString(),
          sourceLang: sourceLang.value,
          targetLang: targetLang.value,
          sourceText: sourceText.value,
          targetText: targetText.value,
          timestamp: new Date().toISOString()
        };
        const isFavorited = window.StorageManager.toggleFavorite(item);
        if (isFavorited) {
          favoriteBtn.style.color = 'var(--color-primary)';
          if (window.showToast) window.showToast('Favorite Added', 'success');
        } else {
          favoriteBtn.style.color = '';
          if (window.showToast) window.showToast('Favorite Removed', 'success');
        }
      }
    });
  }

  // Text to Speech (Speak)
  const speakBtn = document.querySelector('[title="Listen"]');
  if (speakBtn && 'speechSynthesis' in window) {
    speakBtn.addEventListener('click', () => {
      if (targetText && targetText.value) {
        window.speechSynthesis.cancel(); // Stop any ongoing speech
        const msg = new SpeechSynthesisUtterance(targetText.value);
        
        // Map targetLang to a somewhat valid locale if possible (best effort mapping)
        const langMap = {
          'en': 'en-US', 'es': 'es-ES', 'fr': 'fr-FR', 'de': 'de-DE',
          'hi': 'hi-IN', 'ja': 'ja-JP', 'te': 'te-IN', 'ta': 'ta-IN'
        };
        msg.lang = langMap[targetLang.value] || targetLang.value;
        
        const settings = window.StorageManager ? window.StorageManager.getSettings() : {};
        if (settings.voiceSpeed === 'Slow') msg.rate = 0.7;
        else if (settings.voiceSpeed === 'Fast') msg.rate = 1.3;
        else msg.rate = 1.0;

        window.speechSynthesis.speak(msg);
      }
    });
  }

  // Speech to Text (Mic)
  const micBtn = document.getElementById('mic-btn');
  if (micBtn) {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognition) {
      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = true;

      let isRecording = false;

      recognition.onstart = () => {
        isRecording = true;
        micBtn.style.color = 'var(--color-error)';
        micBtn.style.animation = 'skeletonLoading 1.5s infinite';
      };

      recognition.onresult = (event) => {
        let interimTranscript = '';
        let finalTranscript = '';

        for (let i = event.resultIndex; i < event.results.length; ++i) {
          if (event.results[i].isFinal) {
            finalTranscript += event.results[i][0].transcript;
          } else {
            interimTranscript += event.results[i][0].transcript;
          }
        }
        
        if (finalTranscript) {
          sourceText.value += (sourceText.value ? ' ' : '') + finalTranscript;
          updateInputState();
        }
      };

      recognition.onerror = (event) => {
        if (window.showToast) window.showToast('Microphone error: ' + event.error, 'error');
        stopRecording();
      };

      recognition.onend = () => {
        stopRecording();
      };

      const stopRecording = () => {
        isRecording = false;
        micBtn.style.color = '';
        micBtn.style.animation = '';
      };

      micBtn.addEventListener('click', () => {
        if (isRecording) {
          recognition.stop();
        } else {
          // Attempt to map source lang
          const langMap = {
            'en': 'en-US', 'es': 'es-ES', 'fr': 'fr-FR', 'de': 'de-DE',
            'hi': 'hi-IN', 'ja': 'ja-JP', 'te': 'te-IN', 'ta': 'ta-IN',
            'auto': navigator.language
          };
          recognition.lang = langMap[sourceLang.value] || 'en-US';
          try {
            recognition.start();
          } catch(e) {}
        }
      });
    } else {
      micBtn.addEventListener('click', () => {
        if (window.showToast) window.showToast('Speech to Text not supported in this browser', 'error');
      });
    }
  }

  // Swap Languages
  if (swapBtn && sourceLang && targetLang) {
    swapBtn.addEventListener('click', () => {
      // Rotate Animation on swap button
      swapBtn.style.transform = 'translate(-50%, -50%) rotate(180deg)';
      setTimeout(() => {
        swapBtn.style.transition = 'none';
        swapBtn.style.transform = 'translate(-50%, -50%) rotate(0deg)';
        setTimeout(() => { swapBtn.style.transition = 'all var(--transition-normal)'; }, 50);
      }, 300);

      const tempLang = sourceLang.value;
      if (tempLang === 'auto') {
          // If auto, maybe pick english as target and the previous target as source, or just swap if not auto
          sourceLang.value = targetLang.value;
          targetLang.value = 'en'; // Fallback
      } else {
          sourceLang.value = targetLang.value;
          targetLang.value = tempLang;
      }

      if (targetText && targetText.value && sourceText.value) {
        const tempText = sourceText.value;
        sourceText.value = targetText.value;
        targetText.value = tempText;
        updateInputState();
        resizeTextarea(targetText);
      }
    });
  }

  // Keyboard Shortcuts
  document.addEventListener('keydown', (e) => {
    // Ctrl + Enter to Translate
    if (e.ctrlKey && e.key === 'Enter') {
      if (document.activeElement === sourceText && translateBtn) {
        translateBtn.click();
      }
    }
    // Ctrl + Shift + C to Copy output
    if (e.ctrlKey && e.shiftKey && e.key === 'C') {
        if (copyBtn) copyBtn.click();
    }
    // Ctrl + Delete to Clear input
    if (e.ctrlKey && e.key === 'Delete') {
        if (clearBtn) clearBtn.click();
    }
  });

  // Loading and Empty State toggles
  const showLoading = () => {
    if (targetText) targetText.classList.add('skeleton');
    if (outputEmpty) outputEmpty.style.display = 'none';
    if (targetText) {
      targetText.style.display = 'block';
      targetText.value = '';
    }
  };

  const hideLoading = () => {
    if (targetText) targetText.classList.remove('skeleton');
  };

  // Translate Function (Phase 2 integration)
  if (translateBtn) {
    translateBtn.addEventListener('click', async () => {
      const textToTranslate = sourceText.value.trim();
      if (!textToTranslate) {
        if (window.showToast) window.showToast('Please enter text to translate', 'error');
        return;
      }
      
      const originalText = translateBtn.innerHTML;
      translateBtn.innerHTML = `<div class="loader"></div> Translating...`;
      translateBtn.disabled = true;
      
      showLoading();

      try {
        const response = await fetch('/translate', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                text: textToTranslate,
                source: sourceLang.value,
                target: targetLang.value
            })
        });

        const data = await response.json();

        translateBtn.innerHTML = originalText;
        translateBtn.disabled = false;
        hideLoading();

        if (data.success) {
            if (targetText) {
                targetText.value = data.translated_text;
                resizeTextarea(targetText);
                
                // Show Translation Info Card
                const infoCard = document.getElementById('translation-info-card');
                if (infoCard) {
                    infoCard.style.display = 'block';
                    
                    const langMap = {
                        'auto': 'Auto Detected',
                        'en': 'English', 'es': 'Spanish', 'fr': 'French', 'de': 'German',
                        'hi': 'Hindi', 'ja': 'Japanese', 'te': 'Telugu', 'ta': 'Tamil'
                    };
                    
                    document.getElementById('info-detected').textContent = langMap[data.source_language] || data.source_language;
                    document.getElementById('info-target').textContent = langMap[data.target_language] || data.target_language;
                    document.getElementById('info-chars').textContent = data.characters || 0;
                    document.getElementById('info-words').textContent = data.words || 0;
                    document.getElementById('info-time').textContent = data.translation_time || '0.00 sec';
                }

                // Add to history if StorageManager is available
                if (window.StorageManager) {
                    window.StorageManager.addHistory({
                        id: Date.now().toString(),
                        sourceLang: data.source_language,
                        targetLang: data.target_language,
                        sourceText: textToTranslate,
                        targetText: data.translated_text,
                        timestamp: new Date().toISOString()
                    });
                    
                    // Handle Auto Preferences
                    const settings = window.StorageManager.getSettings();
                    if (settings.autoCopy) {
                        navigator.clipboard.writeText(data.translated_text).catch(e => console.log('Auto-copy failed'));
                    }
                    if (settings.autoPlay && 'speechSynthesis' in window) {
                        const utterance = new SpeechSynthesisUtterance(data.translated_text);
                        utterance.lang = data.target_language === 'en' ? 'en-US' : (data.target_language === 'es' ? 'es-ES' : (data.target_language === 'fr' ? 'fr-FR' : 'hi-IN'));
                        if (settings.voiceSpeed === 'Slow') utterance.rate = 0.7;
                        if (settings.voiceSpeed === 'Fast') utterance.rate = 1.3;
                        window.speechSynthesis.speak(utterance);
                    }
                }
            }
            lucide.createIcons();
            
            // Notification logic check
            const notifyEnabled = window.StorageManager ? window.StorageManager.getSettings().notifications !== false : true;
            if (window.showToast && notifyEnabled) window.showToast('Translation complete', 'success');
        } else {
            if (window.showToast) window.showToast(data.message || 'Translation failed', 'error');
            if (outputEmpty) outputEmpty.style.display = 'flex';
            if (targetText) targetText.style.display = 'none';
            const infoCard = document.getElementById('translation-info-card');
            if (infoCard) infoCard.style.display = 'none';
        }
      } catch (error) {
        translateBtn.innerHTML = originalText;
        translateBtn.disabled = false;
        hideLoading();
        if (window.showToast) window.showToast('Server error or timeout', 'error');
        if (outputEmpty) outputEmpty.style.display = 'flex';
        if (targetText) targetText.style.display = 'none';
        const infoCard = document.getElementById('translation-info-card');
        if (infoCard) infoCard.style.display = 'none';
      }
    });
  }
});
