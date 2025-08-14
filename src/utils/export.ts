import { Story } from '../types/story';
import { StorageManager } from './storage';

export class ExportManager {
  static downloadAsText(story: Story): void {
    const content = StorageManager.exportStoryAsText(story);
    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    
    const a = document.createElement('a');
    a.href = url;
    a.download = `${story.title.replace(/[^a-z0-9]/gi, '_')}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }

  static async downloadAsPDF(story: Story): Promise<void> {
    // Simple PDF generation using browser print
    const content = StorageManager.exportStoryAsText(story);
    const printWindow = window.open('', '_blank');
    
    if (!printWindow) {
      alert('Please allow popups to export as PDF');
      return;
    }

    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>${story.title}</title>
          <style>
            body { 
              font-family: 'Times New Roman', serif; 
              line-height: 1.6; 
              max-width: 800px; 
              margin: 0 auto; 
              padding: 20px;
            }
            h1 { color: #6B46C1; border-bottom: 2px solid #6B46C1; }
            h2 { color: #0D9488; margin-top: 30px; }
            pre { white-space: pre-wrap; font-family: inherit; }
          </style>
        </head>
        <body>
          <pre>${content.replace(/</g, '&lt;').replace(/>/g, '&gt;')}</pre>
        </body>
      </html>
    `);
    
    printWindow.document.close();
    printWindow.focus();
    
    setTimeout(() => {
      printWindow.print();
      printWindow.close();
    }, 500);
  }

  static copyToClipboard(story: Story): void {
    const content = StorageManager.exportStoryAsText(story);
    navigator.clipboard.writeText(content).then(() => {
      alert('Story copied to clipboard!');
    }).catch(() => {
      alert('Failed to copy to clipboard');
    });
  }
}