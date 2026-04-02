"use server";

import { exec } from 'child_process';
import { promisify } from 'util';

const execAsync = promisify(exec);

export async function getInstagramMedia(url: string) {
  try {
    if (!url.includes('instagram.com')) {
      return { success: false, error: 'Invalid URL' };
    }

    // Use yt-dlp with optimized flags for faster extraction
    // -J (dump-single-json) is faster for single items
    // Other flags skip unnecessary checks and overhead
    const command = `py -m yt_dlp -J -f "best" --no-playlist --no-check-certificate --no-warnings --no-call-home --no-cache-dir "${url}"`;
    
    const { stdout, stderr } = await execAsync(command);

    if (stderr && !stdout) {
      console.error('yt-dlp error:', stderr);
      return { success: false, error: 'Failed to fetch media information.' };
    }

    const info = JSON.parse(stdout);

    // With -f best, info.url should be the direct combined URL
    if (info.entries) {
      const firstEntry = info.entries[0];
      return {
        success: true,
        type: firstEntry.vcodec === 'none' ? 'image' : 'video',
        url: firstEntry.url,
        thumbnail: firstEntry.thumbnail || info.thumbnail,
        description: info.description || info.title
      };
    }

    return {
      success: true,
      type: info.vcodec === 'none' ? 'image' : 'video',
      url: info.url,
      thumbnail: info.thumbnail,
      description: info.description || info.title
    };

  } catch (error: any) {
    console.error('Download error:', error);
    
    // Fallback error message if yt-dlp fails (e.g. private account)
    if (error.message?.includes('Private')) {
        return { success: false, error: 'This account is private. Cannot download media.' };
    }

    return { success: false, error: 'Media not found or supported. Please check the URL.' };
  }
}

