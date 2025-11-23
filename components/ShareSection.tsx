import React, { useState } from 'react';
import { Button } from './Button';

interface ShareSectionProps {
  imageUrl: string | null;
  level: number;
  inputText: string;
}

// Helper: Convert Base64 Data URL to a File object synchronously
const base64ToFile = (dataUrl: string, filename: string): File => {
  const arr = dataUrl.split(',');
  const mime = arr[0].match(/:(.*?);/)?.[1] || 'image/png';
  const bstr = atob(arr[1]);
  let n = bstr.length;
  const u8arr = new Uint8Array(n);
  while (n--) {
    u8arr[n] = bstr.charCodeAt(n);
  }
  return new File([u8arr], filename, { type: mime });
};

// Helper: Composite text and overlay onto the image
const createCompositeImage = (
  originalImageUrl: string, 
  level: number, 
  text: string
): Promise<string> => {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        reject(new Error("Could not get canvas context"));
        return;
      }

      // Set canvas size to match image (assuming square)
      const size = 1024; 
      canvas.width = size;
      canvas.height = size;

      // 1. Draw Original Image
      ctx.drawImage(img, 0, 0, size, size);

      // 2. Add Gradient Overlay at Bottom for text readability
      const gradient = ctx.createLinearGradient(0, size * 0.6, 0, size);
      gradient.addColorStop(0, 'rgba(0,0,0,0)');
      gradient.addColorStop(0.4, 'rgba(0,0,0,0.6)');
      gradient.addColorStop(1, 'rgba(0,0,0,0.9)');
      ctx.fillStyle = gradient;
      ctx.fillRect(0, size * 0.6, size, size * 0.4);

      // 3. Draw Level Badge (Top Left)
      ctx.save();
      ctx.fillStyle = '#ffffff';
      ctx.shadowColor = 'rgba(0,0,0,0.5)';
      ctx.shadowBlur = 10;
      ctx.font = 'bold 60px "Fredoka", sans-serif'; // Fallback to sans-serif
      ctx.fillText(`Level ${level}`, 40, 90);
      ctx.fillStyle = '#FFD700'; // Gold color for stars/highlight
      ctx.font = '40px "Fredoka", sans-serif';
      let rankText = "Prototype";
      if (level === 2) rankText = "Basic";
      if (level === 3) rankText = "Fresh";
      if (level === 4) rankText = "Stylish";
      if (level === 5) rankText = "Icon";
      ctx.fillText(rankText, 40, 140);
      ctx.restore();

      // 4. Draw Input Text (Bottom Area)
      ctx.fillStyle = '#ffffff';
      ctx.font = 'italic 40px "Inter", sans-serif';
      ctx.textAlign = 'center';
      
      // Text Wrapping Logic
      const maxWidth = size - 100;
      const words = text.split(' ');
      let line = '';
      const lines = [];
      
      // Limit text length to prevent overcrowding
      const maxChars = 80;
      let truncatedText = text;
      if (text.length > maxChars) {
          truncatedText = text.substring(0, maxChars) + "...";
      }
      const truncatedWords = truncatedText.split(' ');

      for (let n = 0; n < truncatedWords.length; n++) {
        const testLine = line + truncatedWords[n] + ' ';
        const metrics = ctx.measureText(testLine);
        const testWidth = metrics.width;
        if (testWidth > maxWidth && n > 0) {
          lines.push(line);
          line = truncatedWords[n] + ' ';
        } else {
          line = testLine;
        }
      }
      lines.push(line);

      // Draw lines
      let y = size - 160 - (lines.length * 50);
      for (let i = 0; i < lines.length; i++) {
        ctx.fillText(`"${lines[i].trim()}"`, size / 2, y);
        y += 50;
      }

      // 5. Draw Hashtag (Bottom Edge)
      ctx.fillStyle = '#F43F5E'; // Brand color
      ctx.font = 'bold 40px "Inter", sans-serif';
      ctx.fillText('#whichisyourENGLISHfigure', size / 2, size - 60);

      resolve(canvas.toDataURL('image/jpeg', 0.9));
    };
    img.onerror = (err) => reject(err);
    img.src = originalImageUrl;
  });
};

export const ShareSection: React.FC<ShareSectionProps> = ({ imageUrl, level, inputText }) => {
  const [isSharing, setIsSharing] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleShare = async (platform: 'instagram' | 'generic') => {
    if (!imageUrl) return;
    setIsSharing(true);

    try {
      // 1. Copy Link to Clipboard
      try {
        await navigator.clipboard.writeText(window.location.href);
        setCopied(true);
        setTimeout(() => setCopied(false), 3000);
      } catch (err) {
        console.warn("Clipboard write failed", err);
      }

      // 2. Generate Composite Image with Text overlays
      const compositeBase64 = await createCompositeImage(imageUrl, level, inputText);
      const file = base64ToFile(compositeBase64, `lingua-morph-share.jpg`);

      // 3. Construct Share Data
      const shareData: ShareData = {
        files: [file],
        title: 'My LinguaMorph Avatar', 
      };

      // 4. Trigger Native Share
      if (navigator.canShare && navigator.canShare(shareData)) {
        await navigator.share(shareData);
      } else {
        throw new Error("Web Share API not supported or data not valid");
      }

    } catch (error) {
      console.error("Share failed:", error);
      
      // Fallback: Force download
      const link = document.createElement('a');
      link.href = imageUrl; // Download original if composite fails or fallback needed
      link.download = `lingua-morph-level-${level}.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
      if (/iPhone|iPad|iPod|Android/i.test(navigator.userAgent)) {
         alert("Could not open Share Menu. The image has been downloaded instead!");
      }
    } finally {
      setIsSharing(false);
    }
  };

  if (!imageUrl) return null;

  return (
    <div className="mt-6 text-center animate-[fadeIn_0.5s_ease-out_0.2s] fill-mode-backwards">
      <div className="p-4 bg-white/60 backdrop-blur-sm rounded-2xl border border-white shadow-sm inline-block w-full md:w-auto max-w-full">
        <p className="text-sm text-gray-500 mb-4 font-medium">
          Show off your collectible!
        </p>
        
        <div className="flex flex-col md:flex-row gap-3 justify-center">
          {/* Instagram Button */}
          <Button 
            onClick={() => handleShare('instagram')} 
            isLoading={isSharing}
            className="bg-gradient-to-tr from-purple-600 via-pink-600 to-yellow-500 text-white shadow-pink-500/30 w-full md:w-auto justify-center"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" viewBox="0 0 24 24" fill="currentColor">
               <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/>
            </svg>
            Insta Story
          </Button>

           {/* Generic Share Button */}
           <Button 
            onClick={() => handleShare('generic')} 
            isLoading={isSharing}
            variant="secondary"
            className="w-full md:w-auto justify-center"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" viewBox="0 0 20 20" fill="currentColor">
               <path d="M15 8a3 3 0 10-2.977-2.63l-4.94 2.47a3 3 0 100 4.319l4.94 2.47a3 3 0 10.895-1.789l-4.94-2.47a3.027 3.027 0 000-.74l4.94-2.47C13.456 7.68 14.19 8 15 8z" />
            </svg>
            Other
          </Button>
        </div>

        {copied && (
          <div className="mt-3 text-xs text-green-700 font-bold bg-green-100 py-2 px-3 rounded-lg animate-pulse border border-green-200">
            ✅ Link copied! Select "Stories" then paste the link 🔗
          </div>
        )}
        
        <p className="text-xs text-gray-400 mt-3 px-2">
           Tip: The app link is copied automatically. Just paste it into your Story!
        </p>
      </div>
    </div>
  );
};
